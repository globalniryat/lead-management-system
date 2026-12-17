<?php

namespace App\Database\Seeds;

use App\Models\LeadStatusModel;
use App\Models\UserModel;
use CodeIgniter\Database\Seeder;
use Config\Services;
use RuntimeException;

/**
 * Production bootstrap: the default statuses on an empty database and the first admin account, taken from
 * ADMIN_EMAIL, ADMIN_PASSWORD and optionally ADMIN_NAME. Does nothing once an admin exists, so it is safe on every start.
 */
class AdminBootstrapSeeder extends Seeder
{
    private const DEFAULT_NAME = 'Administrator';

    public function run(): void
    {
        if (model(LeadStatusModel::class)->countAllResults() === 0) {
            $this->call(StatusSeeder::class);
        }

        $users = model(UserModel::class);

        if ($users->where('role', UserModel::ROLE_ADMIN)->countAllResults() > 0) {
            return;
        }

        $input = [
            'name'     => trim((string) env('ADMIN_NAME')) ?: self::DEFAULT_NAME,
            'email'    => strtolower(trim((string) env('ADMIN_EMAIL'))),
            'password' => (string) env('ADMIN_PASSWORD'),
        ];

        $errors = $this->errors($input);

        if ($errors !== []) {
            throw new RuntimeException('Cannot create the first admin: ' . implode(' ', $errors));
        }

        $users->insert([
            'name'          => $input['name'],
            'email'         => $input['email'],
            'password_hash' => password_hash($input['password'], PASSWORD_BCRYPT),
            'role'          => UserModel::ROLE_ADMIN,
            'is_active'     => 1,
        ]);
    }

    /**
     * @param array<string, string> $input
     *
     * @return array<string, string>
     */
    private function errors(array $input): array
    {
        $validation = Services::validation(null, false);
        $validation->setRules([
            'name'     => ['label' => 'ADMIN_NAME', 'rules' => 'max_length[100]'],
            'email'    => ['label' => 'ADMIN_EMAIL', 'rules' => 'required|valid_email|max_length[190]|is_unique[users.email]'],
            'password' => ['label' => 'ADMIN_PASSWORD', 'rules' => 'required|min_length[' . UserModel::PASSWORD_MIN . ']|max_length[' . UserModel::PASSWORD_MAX . ']'],
        ]);
        $validation->run($input);

        return $validation->getErrors();
    }
}
