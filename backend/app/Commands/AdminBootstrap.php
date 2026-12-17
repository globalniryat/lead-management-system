<?php

namespace App\Commands;

use App\Database\Seeds\AdminBootstrapSeeder;
use CodeIgniter\CLI\BaseCommand;
use CodeIgniter\CLI\CLI;
use Config\Database;
use RuntimeException;

/**
 * Runs AdminBootstrapSeeder and fails with a non-zero exit code when its settings are unusable
 * (`spark db:seed` only prints seeder errors and exits 0).
 */
class AdminBootstrap extends BaseCommand
{
    protected $group       = 'App';
    protected $name        = 'admin:bootstrap';
    protected $description = 'Creates the default statuses and the first admin from ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_NAME.';

    public function run(array $params): int
    {
        try {
            Database::seeder()->call(AdminBootstrapSeeder::class);
        } catch (RuntimeException $e) {
            CLI::error($e->getMessage());

            return EXIT_ERROR;
        }

        return EXIT_SUCCESS;
    }
}
