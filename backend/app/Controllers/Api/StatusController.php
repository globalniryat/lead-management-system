<?php

namespace App\Controllers\Api;

use App\Models\LeadStatusModel;
use CodeIgniter\Database\Exceptions\DatabaseException;
use CodeIgniter\HTTP\ResponseInterface;

class StatusController extends ApiController
{
    private const NAME_MAX = 50;

    private const NAME_TAKEN_MESSAGE = 'A status with this name already exists.';

    private LeadStatusModel $statuses;

    public function __construct()
    {
        $this->statuses = model(LeadStatusModel::class);
    }

    public function active(): ResponseInterface
    {
        return $this->ok($this->statuses->active());
    }

    public function index(): ResponseInterface
    {
        return $this->ok($this->statuses->orderBy('sort_order', 'ASC')->orderBy('id', 'ASC')->findAll());
    }

    public function create(): ResponseInterface
    {
        $input  = $this->payload();
        $errors = $this->errorsFor($input, $this->rules());

        if ($errors !== []) {
            return $this->invalid($errors);
        }

        try {
            $id = $this->statuses->insert([
                'name'       => trim($input['name']),
                'sort_order' => (int) ($input['sort_order'] ?? $this->nextSortOrder()),
                'is_active'  => (int) ($input['is_active'] ?? 1),
            ]);
        } catch (DatabaseException $e) {
            return $this->duplicate($e, 'name', self::NAME_TAKEN_MESSAGE);
        }

        return $this->ok($this->statuses->find($id), 201);
    }

    public function update(int $id): ResponseInterface
    {
        $status = $this->statuses->find($id);

        if ($status === null) {
            return $this->notFound();
        }

        $input  = $this->payload();
        $errors = $this->errorsFor(array_merge($input, ['id' => (string) $id]), $this->rules());

        if ($errors !== []) {
            return $this->invalid($errors);
        }

        try {
            $this->statuses->update($id, [
                'name'       => trim($input['name']),
                'sort_order' => (int) ($input['sort_order'] ?? $status['sort_order']),
                'is_active'  => (int) ($input['is_active'] ?? $status['is_active']),
            ]);
        } catch (DatabaseException $e) {
            return $this->duplicate($e, 'name', self::NAME_TAKEN_MESSAGE);
        }

        return $this->ok($this->statuses->find($id));
    }

    public function delete(int $id): ResponseInterface
    {
        if ($this->statuses->find($id) === null) {
            return $this->notFound();
        }

        if ($this->statuses->isInUse($id)) {
            return $this->error('Status is in use; deactivate it instead', 409);
        }

        $this->statuses->delete($id);

        return $this->ok(['id' => $id]);
    }

    private function nextSortOrder(): int
    {
        return ((int) ($this->statuses->selectMax('sort_order')->first()['sort_order'] ?? 0)) + 1;
    }

    /**
     * @return array<string, array<string, mixed>>
     */
    private function rules(): array
    {
        return [
            'id'   => 'permit_empty',
            'name' => [
                'label'  => 'Name',
                'rules'  => 'required|max_length[' . self::NAME_MAX . ']|is_unique[lead_statuses.name,id,{id}]',
                'errors' => [
                    'required'   => 'Name is required.',
                    'max_length' => 'Name must be at most ' . self::NAME_MAX . ' characters.',
                    'is_unique'  => self::NAME_TAKEN_MESSAGE,
                ],
            ],
            'sort_order' => [
                'label'  => 'Sort order',
                'rules'  => 'permit_empty|is_natural',
                'errors' => ['is_natural' => 'Sort order must be a whole number, 0 or more.'],
            ],
            'is_active' => [
                'label'  => 'Active flag',
                'rules'  => 'permit_empty|in_list[0,1]',
                'errors' => ['in_list' => 'Active flag must be true or false.'],
            ],
        ];
    }
}
