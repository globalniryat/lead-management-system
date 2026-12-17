<?php

namespace App\Controllers\Api;

use App\Models\LeadModel;
use App\Services\LeadValidator;
use App\Services\SpreadsheetFormat;
use CodeIgniter\Database\Exceptions\DatabaseException;
use CodeIgniter\HTTP\Exceptions\HTTPException;
use CodeIgniter\HTTP\ResponseInterface;
use InvalidArgumentException;

class LeadController extends ApiController
{
    private const MAX_UPLOAD_KB = 2048;

    private LeadModel $leads;

    public function __construct()
    {
        $this->leads = model(LeadModel::class);
    }

    public function index(): ResponseInterface
    {
        [$page, $perPage] = $this->pageParams();
        $result           = $this->leads->listFor($this->user(), $this->filters(), $page, $perPage);

        return $this->paginated($result['rows'], $result['total'], $page, $perPage);
    }

    public function show(int $id): ResponseInterface
    {
        $lead = service('leadAccess')->find($id);

        return $lead === null ? $this->notFound() : $this->ok($lead);
    }

    public function create(): ResponseInterface
    {
        [$data, $errors] = service('leadValidator')->validate($this->payload());

        if ($errors !== []) {
            return $this->invalid($errors);
        }

        try {
            $id = $this->leads->insert($data + ['created_by' => $this->user()['id']]);
        } catch (DatabaseException $e) {
            return $this->duplicate($e, 'phone', LeadValidator::PHONE_TAKEN_MESSAGE);
        }

        return $this->ok(service('leadAccess')->find((int) $id), 201);
    }

    public function update(int $id): ResponseInterface
    {
        $lead = service('leadAccess')->find($id);

        if ($lead === null) {
            return $this->notFound();
        }

        [$data, $errors] = service('leadValidator')->validate($this->payload(), $lead);

        if ($errors !== []) {
            return $this->invalid($errors);
        }

        try {
            $this->leads->update($id, $data);
        } catch (DatabaseException $e) {
            return $this->duplicate($e, 'phone', LeadValidator::PHONE_TAKEN_MESSAGE);
        }

        return $this->ok(service('leadAccess')->find($id));
    }

    public function delete(int $id): ResponseInterface
    {
        if (service('leadAccess')->find($id) === null) {
            return $this->notFound();
        }

        $this->leads->delete($id);

        return $this->ok(['id' => $id]);
    }

    public function export(): ResponseInterface
    {
        $requested = $this->request->getGet('format') ?? SpreadsheetFormat::Csv->value;
        $format    = is_string($requested) ? SpreadsheetFormat::tryFrom(strtolower($requested)) : null;

        if ($format === null) {
            return $this->invalid(['format' => 'Format must be csv or xlsx.']);
        }

        $path = tempnam(sys_get_temp_dir(), 'lms');
        register_shutdown_function(static fn (): bool => @unlink($path));

        service('leadExport')->write($this->user(), $this->filters(), $format, $path);

        return $this->response->download($path, null)
            ->setFileName('leads-' . gmdate('Ymd-His') . '.' . $format->value)
            ->setContentType($format->contentType(), $format === SpreadsheetFormat::Csv ? 'utf-8' : '');
    }

    public function import(): ResponseInterface
    {
        try {
            $valid = $this->validate(['file' => 'uploaded[file]|ext_in[file,' . SpreadsheetFormat::extensions() . ']|max_size[file,' . self::MAX_UPLOAD_KB . ']']);
        } catch (HTTPException) {
            $valid = false;
            $this->validator->setError('file', 'Upload a CSV or XLSX file as multipart form data.');
        }

        if (! $valid) {
            return $this->invalid($this->validator->getErrors());
        }

        $file = $this->request->getFile('file');

        try {
            $summary = service('leadImport')->import($file->getTempName(), SpreadsheetFormat::from(strtolower($file->getClientExtension())), $this->user()['id']);
        } catch (InvalidArgumentException $e) {
            return $this->invalid(['file' => $e->getMessage()]);
        }

        return $this->ok($summary);
    }

    /**
     * @return array{search: string, status_id: int|null}
     */
    private function filters(): array
    {
        $search = $this->request->getGet('search');

        return [
            'search'    => is_string($search) ? $search : '',
            'status_id' => $this->positiveInt('status_id', 0, PHP_INT_MAX) ?: null,
        ];
    }
}
