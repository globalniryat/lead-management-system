<?php

namespace App\Services;

use App\Models\LeadModel;
use App\Models\LeadStatusModel;
use CodeIgniter\Database\Exceptions\DatabaseException;
use Generator;
use InvalidArgumentException;
use Throwable;

class LeadImportService
{
    public const REQUIRED_HEADERS = ['name', 'country_code', 'phone', 'status'];

    public const MAX_REPORTED_ERRORS = 200;

    public function __construct(
        private readonly ImportFileReader $reader,
        private readonly LeadModel $leads,
        private readonly LeadStatusModel $statuses,
        private readonly LeadValidator $validator,
    ) {
    }

    /**
     * Imports valid rows and reports the invalid ones. Only the first MAX_REPORTED_ERRORS problems are listed;
     * `failed` always counts every rejected row.
     *
     * @return array{total: int, success: int, failed: int, errors: list<array{row: int, field: string, message: string}>, errors_truncated: bool}
     *
     * @throws InvalidArgumentException when the file cannot be read or the header row is wrong
     */
    public function import(string $path, SpreadsheetFormat $format, int $createdBy): array
    {
        $rows    = $this->reader->rows($path, $format);
        $columns = $this->readHeader($rows);

        $rows->next();

        return $this->importRows($rows, $columns, $createdBy);
    }

    /**
     * @param Generator<int, list<string>> $rows positioned on the header row
     *
     * @return array<string, int> header name => column index
     */
    private function readHeader(Generator $rows): array
    {
        if (! $rows->valid()) {
            throw new InvalidArgumentException('The file is empty.');
        }

        $header    = $rows->current();
        $header[0] = preg_replace('/^\xEF\xBB\xBF/', '', $header[0] ?? '');
        $columns   = array_flip(array_map(static fn (string $name): string => strtolower(trim($name)), $header));
        $missing   = array_diff(self::REQUIRED_HEADERS, array_keys($columns));

        if ($missing !== []) {
            throw new InvalidArgumentException(
                'Missing required column(s): ' . implode(', ', $missing) . '. Expected header: ' . implode(',', self::REQUIRED_HEADERS),
            );
        }

        return $columns;
    }

    /**
     * @param Generator<int, list<string>> $rows    positioned on the first data row
     * @param array<string, int>           $columns
     *
     * @return array{total: int, success: int, failed: int, errors: list<array{row: int, field: string, message: string}>, errors_truncated: bool}
     */
    private function importRows(Generator $rows, array $columns, int $createdBy): array
    {
        $statusIds = $this->activeStatusIds();
        $seen      = [];
        $summary   = ['total' => 0, 'success' => 0, 'failed' => 0, 'errors' => [], 'errors_truncated' => false];
        $rowNumber = 1;
        $db        = db_connect();

        $db->transBegin();

        try {
            for (; $rows->valid(); $rows->next()) {
                $cells = $rows->current();
                $rowNumber++;

                if (trim(implode('', $cells)) === '') {
                    continue;
                }

                $summary['total']++;
                $rowErrors = $this->checkRow($this->mapRow($cells, $columns), $statusIds, $seen, $clean);

                if ($rowErrors === []) {
                    $rowErrors = $this->save($clean + ['created_by' => $createdBy]);
                }

                if ($rowErrors === []) {
                    $seen[LeadModel::phoneKey($clean['country_code'], $clean['phone'])] = true;
                    $summary['success']++;

                    continue;
                }

                $summary['failed']++;
                $this->report($summary, $rowNumber, $rowErrors);
            }

            $db->transCommit();
        } catch (Throwable $e) {
            $db->transRollback();

            throw $e;
        }

        return $summary;
    }

    /**
     * Inside a transaction a failed insert returns false instead of throwing. A phone number that already exists
     * is caught here by the unique key; that is a row error, anything else aborts the import.
     *
     * @param array<string, mixed> $lead
     *
     * @return array<string, string> field => message; empty when saved
     */
    private function save(array $lead): array
    {
        if ($this->leads->insert($lead) !== false) {
            return [];
        }

        $db    = db_connect();
        $error = $db->error();

        if (! DuplicateKey::matches($error['code'])) {
            throw new DatabaseException($error['message'], (int) $error['code']);
        }

        $db->resetTransStatus();

        return ['phone' => LeadValidator::PHONE_TAKEN_MESSAGE];
    }

    /**
     * @param array<string, string>     $row
     * @param array<string, int>        $statusIds lower-cased status name => id
     * @param array<string, true>       $seen      phone keys already saved from this file
     * @param array<string, mixed>|null $clean
     *
     * @return array<string, string> field => message
     */
    private function checkRow(array $row, array $statusIds, array $seen, ?array &$clean): array
    {
        $clean  = $this->validator->normalise($row);
        $errors = $this->validator->fieldErrors($clean);
        $status = strtolower(trim($row['status']));

        if ($status === '') {
            $errors['status'] = 'Status is required.';
        } elseif (! isset($statusIds[$status])) {
            $errors['status'] = "Unknown or inactive status '{$row['status']}'.";
        } else {
            $clean['status_id'] = $statusIds[$status];
        }

        if (! isset($errors['country_code'], $errors['phone']) && isset($seen[LeadModel::phoneKey($clean['country_code'], $clean['phone'])])) {
            $errors['phone'] = 'Duplicate phone number (repeated in this file).';
        }

        return $errors;
    }

    /**
     * @param list<string>       $cells
     * @param array<string, int> $columns
     *
     * @return array<string, string>
     */
    private function mapRow(array $cells, array $columns): array
    {
        $row = [];

        foreach (self::REQUIRED_HEADERS as $header) {
            $row[$header] = trim($cells[$columns[$header]] ?? '');
        }

        return $row;
    }

    /**
     * @param array<string, mixed>  $summary
     * @param array<string, string> $fieldErrors
     */
    private function report(array &$summary, int $row, array $fieldErrors): void
    {
        foreach ($fieldErrors as $field => $message) {
            if (count($summary['errors']) >= self::MAX_REPORTED_ERRORS) {
                $summary['errors_truncated'] = true;

                return;
            }

            $summary['errors'][] = ['row' => $row, 'field' => $field, 'message' => $message];
        }
    }

    /**
     * @return array<string, int>
     */
    private function activeStatusIds(): array
    {
        $ids = [];

        foreach ($this->statuses->active() as $status) {
            $ids[strtolower($status['name'])] = $status['id'];
        }

        return $ids;
    }
}
