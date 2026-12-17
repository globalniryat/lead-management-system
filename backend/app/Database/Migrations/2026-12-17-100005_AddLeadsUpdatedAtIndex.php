<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class AddLeadsUpdatedAtIndex extends Migration
{
    private const INDEX = 'idx_leads_updated_at';

    public function up(): void
    {
        $this->forge->addKey('updated_at', false, false, self::INDEX);
        $this->forge->processIndexes('leads');
    }

    public function down(): void
    {
        $this->forge->dropKey('leads', self::INDEX, false);
    }
}
