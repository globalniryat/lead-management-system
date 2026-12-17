<?php

namespace App\Controllers\Api;

use App\Services\DuplicateKey;
use CodeIgniter\Controller;
use CodeIgniter\Database\Exceptions\DatabaseException;
use CodeIgniter\HTTP\Exceptions\HTTPException;
use CodeIgniter\HTTP\ResponseInterface;

abstract class ApiController extends Controller
{
    protected const DEFAULT_PER_PAGE = 10;

    protected const MAX_PER_PAGE = 100;

    protected const MAX_PAGE = 100000;

    /**
     * @return array<string, mixed>
     */
    protected function user(): array
    {
        return service('currentUser')->get();
    }

    /**
     * Request body as a flat array. Scalars become strings (booleans become "1"/"0") so validation rules behave predictably.
     *
     * @return array<string, string|null>
     */
    protected function payload(): array
    {
        try {
            $body = $this->request->is('json') ? $this->request->getJSON(true) : $this->request->getPost();
        } catch (HTTPException) {
            return [];
        }

        if (! is_array($body)) {
            return [];
        }

        return array_map(static fn ($value) => match (true) {
            is_bool($value)   => $value ? '1' : '0',
            is_scalar($value) => (string) $value,
            default           => null,
        }, $body);
    }

    /**
     * @return array{0: int, 1: int} page and per_page
     */
    protected function pageParams(): array
    {
        return [$this->positiveInt('page', 1, self::MAX_PAGE), $this->positiveInt('per_page', self::DEFAULT_PER_PAGE, self::MAX_PER_PAGE)];
    }

    /**
     * Query parameter as an integer from 1 to $max; anything that is not a positive integer gives $default.
     */
    protected function positiveInt(string $name, int $default, int $max): int
    {
        $value = filter_var($this->request->getGet($name), FILTER_VALIDATE_INT);

        return $value === false || $value < 1 ? $default : min($value, $max);
    }

    protected function ok(mixed $data, int $status = 200): ResponseInterface
    {
        return $this->response->setStatusCode($status)->setJSON(['data' => $data]);
    }

    /**
     * @param list<array<string, mixed>> $rows
     */
    protected function paginated(array $rows, int $total, int $page, int $perPage): ResponseInterface
    {
        return $this->response->setJSON([
            'data' => $rows,
            'meta' => [
                'current_page' => $page,
                'per_page'     => $perPage,
                'total'        => $total,
                'total_pages'  => (int) ceil($total / $perPage),
            ],
        ]);
    }

    protected function error(string $message, int $status): ResponseInterface
    {
        return $this->response->setStatusCode($status)->setJSON(['message' => $message]);
    }

    protected function notFound(): ResponseInterface
    {
        return $this->error('Not found', 404);
    }

    /**
     * @param array<string, string> $errors
     */
    protected function invalid(array $errors): ResponseInterface
    {
        return $this->response->setStatusCode(422)->setJSON(['message' => 'Validation failed', 'errors' => $errors]);
    }

    /**
     * A concurrent request can take a unique value between validation and save; report it as a field error.
     */
    protected function duplicate(DatabaseException $e, string $field, string $message): ResponseInterface
    {
        if (! DuplicateKey::matches($e->getCode())) {
            throw $e;
        }

        return $this->invalid([$field => $message]);
    }

    /**
     * @param array<string, mixed>                     $data
     * @param array<string, string|array<string, mixed>> $rules
     *
     * @return array<string, string> field => message; empty when valid
     */
    protected function errorsFor(array $data, array $rules): array
    {
        $this->validateData($data, $rules);

        return $this->validator->getErrors();
    }
}
