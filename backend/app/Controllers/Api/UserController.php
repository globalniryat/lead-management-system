<?php

namespace App\Controllers\Api;

use App\Models\UserModel;
use CodeIgniter\Database\Exceptions\DatabaseException;
use CodeIgniter\HTTP\ResponseInterface;

class UserController extends ApiController
{
    private const EMAIL_TAKEN_MESSAGE = 'This email is already in use.';

    private UserModel $users;

    public function __construct()
    {
        $this->users = model(UserModel::class);
    }

    public function index(): ResponseInterface
    {
        [$page, $perPage] = $this->pageParams();
        $result           = $this->users->paginateWithLeadCount($page, $perPage);

        return $this->paginated($result['rows'], $result['total'], $page, $perPage);
    }

    public function create(): ResponseInterface
    {
        $input  = $this->payload();
        $errors = $this->errorsFor($input, $this->rules(passwordRequired: true));

        if ($errors !== []) {
            return $this->invalid($errors);
        }

        try {
            $id = $this->users->insert([
                'name'          => trim($input['name']),
                'email'         => strtolower(trim($input['email'])),
                'password_hash' => password_hash($input['password'], PASSWORD_BCRYPT),
                'role'          => $input['role'],
                'is_active'     => 1,
            ]);
        } catch (DatabaseException $e) {
            return $this->duplicate($e, 'email', self::EMAIL_TAKEN_MESSAGE);
        }

        return $this->ok($this->users->findPublic($id), 201);
    }

    public function update(int $id): ResponseInterface
    {
        if ($this->users->find($id) === null) {
            return $this->notFound();
        }

        $input  = $this->payload();
        $errors = $this->errorsFor(array_merge($input, ['id' => (string) $id]), $this->rules(passwordRequired: false));

        if (($input['role'] ?? '') !== UserModel::ROLE_ADMIN && $id === $this->user()['id']) {
            $errors['role'] = 'You cannot remove your own admin role.';
        }

        if ($errors !== []) {
            return $this->invalid($errors);
        }

        $changes = [
            'name'  => trim($input['name']),
            'email' => strtolower(trim($input['email'])),
            'role'  => $input['role'],
        ];

        if (($input['password'] ?? '') !== '') {
            $changes['password_hash'] = password_hash($input['password'], PASSWORD_BCRYPT);
        }

        try {
            $this->users->update($id, $changes);
        } catch (DatabaseException $e) {
            return $this->duplicate($e, 'email', self::EMAIL_TAKEN_MESSAGE);
        }

        return $this->ok($this->users->findPublic($id));
    }

    public function updateStatus(int $id): ResponseInterface
    {
        if ($this->users->find($id) === null) {
            return $this->notFound();
        }

        $input  = $this->payload();
        $errors = $this->errorsFor($input, [
            'is_active' => ['label' => 'Active flag', 'rules' => 'required|in_list[0,1]', 'errors' => ['required' => 'Active flag is required.', 'in_list' => 'Active flag must be true or false.']],
        ]);

        if ($errors === [] && $input['is_active'] === '0' && $id === $this->user()['id']) {
            $errors['is_active'] = 'You cannot deactivate your own account.';
        }

        if ($errors !== []) {
            return $this->invalid($errors);
        }

        $this->users->update($id, ['is_active' => (int) $input['is_active']]);

        return $this->ok($this->users->findPublic($id));
    }

    /**
     * @return array<string, array<string, mixed>>
     */
    private function rules(bool $passwordRequired): array
    {
        $password = 'min_length[' . UserModel::PASSWORD_MIN . ']|max_length[' . UserModel::PASSWORD_MAX . ']';

        return [
            'id'   => 'permit_empty',
            'name' => [
                'label'  => 'Name',
                'rules'  => 'required|max_length[100]',
                'errors' => ['required' => 'Name is required.', 'max_length' => 'Name must be at most 100 characters.'],
            ],
            'email' => [
                'label'  => 'Email',
                'rules'  => 'required|valid_email|max_length[190]|is_unique[users.email,id,{id}]',
                'errors' => [
                    'required'    => 'Email is required.',
                    'valid_email' => 'Enter a valid email address.',
                    'max_length'  => 'Email must be at most 190 characters.',
                    'is_unique'   => self::EMAIL_TAKEN_MESSAGE,
                ],
            ],
            'role' => [
                'label'  => 'Role',
                'rules'  => 'required|in_list[' . UserModel::ROLE_ADMIN . ',' . UserModel::ROLE_USER . ']',
                'errors' => ['required' => 'Role is required.', 'in_list' => 'Role must be admin or user.'],
            ],
            'password' => [
                'label'  => 'Password',
                'rules'  => ($passwordRequired ? 'required|' : 'permit_empty|') . $password,
                'errors' => [
                    'required'   => 'Password is required.',
                    'min_length' => 'Password must be at least ' . UserModel::PASSWORD_MIN . ' characters.',
                    'max_length' => 'Password must be at most ' . UserModel::PASSWORD_MAX . ' characters.',
                ],
            ],
        ];
    }
}
