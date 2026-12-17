<?php

namespace App\Services;

use App\Models\LeadModel;
use Generator;
use OpenSpout\Common\Entity\Row;
use OpenSpout\Writer\XLSX\Writer;

class LeadExportService
{
    private const COLUMNS = ['id', 'name', 'country_code', 'phone', 'status', 'created_by', 'created_at', 'updated_at'];

    private const CHUNK_SIZE = 1000;

    private const FORMULA_PREFIXES = ['=', '+', '-', '@', "\t", "\r"];

    public function __construct(private readonly LeadModel $leads)
    {
    }

    /**
     * Writes the leads the user may see, in id order, to $path. Leads are read in chunks, so memory use
     * does not grow with the number of leads.
     *
     * @param array{id: int, role: string}                 $user
     * @param array{search?: string, status_id?: int|null} $filters
     */
    public function write(array $user, array $filters, SpreadsheetFormat $format, string $path): void
    {
        match ($format) {
            SpreadsheetFormat::Csv  => $this->writeCsv($this->leadRows($user, $filters), $path),
            SpreadsheetFormat::Xlsx => $this->writeXlsx($this->leadRows($user, $filters), $path),
        };
    }

    /**
     * @param Generator<int, array<string, mixed>> $leads
     */
    private function writeCsv(Generator $leads, string $path): void
    {
        $handle = fopen($path, 'wb');

        fwrite($handle, "\xEF\xBB\xBF");
        fputcsv($handle, self::COLUMNS, ',', '"', '', "\r\n");

        foreach ($leads as $lead) {
            fputcsv($handle, $this->cells($lead, $this->neutraliseFormula(...)), ',', '"', '', "\r\n");
        }

        fclose($handle);
    }

    /**
     * Every cell is a string cell (never a number or a formula), so phone numbers and "+91" stay as they are.
     *
     * @param Generator<int, array<string, mixed>> $leads
     */
    private function writeXlsx(Generator $leads, string $path): void
    {
        $writer = new Writer();
        $writer->openToFile($path);
        $writer->addRow(Row::fromValues(self::COLUMNS, detectFormulas: false));

        foreach ($leads as $lead) {
            $writer->addRow(Row::fromValues($this->cells($lead, static fn (string $text): string => $text), detectFormulas: false));
        }

        $writer->close();
    }

    /**
     * @param array{id: int, role: string}                 $user
     * @param array{search?: string, status_id?: int|null} $filters
     *
     * @return Generator<int, array<string, mixed>>
     */
    private function leadRows(array $user, array $filters): Generator
    {
        $afterId = 0;

        do {
            $chunk = $this->leads->exportChunkFor($user, $filters, $afterId, self::CHUNK_SIZE);

            foreach ($chunk as $lead) {
                yield $lead;
            }

            $last    = end($chunk);
            $afterId = $last === false ? $afterId : (int) $last['id'];
        } while (count($chunk) === self::CHUNK_SIZE);
    }

    /**
     * @param array<string, mixed>     $lead
     * @param callable(string): string $text applied to the free-text columns
     *
     * @return list<string>
     */
    private function cells(array $lead, callable $text): array
    {
        return [
            (string) $lead['id'], $text($lead['name']), $lead['country_code'], $lead['phone'],
            $text($lead['status_name']), $text($lead['created_by_name']), (string) $lead['created_at'], (string) $lead['updated_at'],
        ];
    }

    /**
     * Free-text cells that start like a spreadsheet formula get a leading quote; numeric and date columns are left alone.
     */
    private function neutraliseFormula(string $cell): string
    {
        return $cell !== '' && in_array($cell[0], self::FORMULA_PREFIXES, true) ? "'" . $cell : $cell;
    }
}
