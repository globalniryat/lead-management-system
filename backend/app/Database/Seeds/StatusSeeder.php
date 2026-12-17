<?php

namespace App\Database\Seeds;

use App\Models\LeadStatusModel;
use CodeIgniter\Database\Seeder;

class StatusSeeder extends Seeder
{
    private const STATUSES = ['New', 'Contacted', 'Interested', 'Follow-up', 'Converted', 'Not Interested'];

    public function run(): void
    {
        $statuses = model(LeadStatusModel::class);

        foreach (self::STATUSES as $index => $name) {
            if ($statuses->where('name', $name)->countAllResults() > 0) {
                continue;
            }

            $statuses->insert(['name' => $name, 'sort_order' => $index + 1, 'is_active' => 1]);
        }
    }
}
