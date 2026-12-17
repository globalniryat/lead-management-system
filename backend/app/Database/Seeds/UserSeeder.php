<?php

namespace App\Database\Seeds;

use App\Models\UserModel;
use CodeIgniter\Database\Seeder;

/**
 * Local demo accounts only. Create real accounts through the admin screen.
 */
class UserSeeder extends Seeder
{
    private const ACCOUNTS = [
        ['name' => 'Admin',        'email' => 'admin@example.com', 'password' => 'Admin@123', 'role' => UserModel::ROLE_ADMIN],
        ['name' => 'Priya Sharma', 'email' => 'user@example.com',  'password' => 'User@1234', 'role' => UserModel::ROLE_USER],
        ['name' => 'Rahul Verma',  'email' => 'user2@example.com', 'password' => 'User@1234', 'role' => UserModel::ROLE_USER],
    ];

    public function run(): void
    {
        $users = model(UserModel::class);

        foreach (self::ACCOUNTS as $account) {
            if ($users->findByEmail($account['email']) !== null) {
                continue;
            }

            $users->insert([
                'name'          => $account['name'],
                'email'         => $account['email'],
                'password_hash' => password_hash($account['password'], PASSWORD_BCRYPT),
                'role'          => $account['role'],
                'is_active'     => 1,
            ]);
        }
    }
}
