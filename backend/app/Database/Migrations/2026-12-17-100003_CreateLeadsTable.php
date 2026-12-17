<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class CreateLeadsTable extends Migration
{
    public function up(): void
    {
        $this->forge->addField([
            'id'           => ['type' => 'INT', 'constraint' => 10, 'unsigned' => true, 'auto_increment' => true],
            'name'         => ['type' => 'VARCHAR', 'constraint' => 150],
            'country_code' => ['type' => 'VARCHAR', 'constraint' => 5],
            'phone'        => ['type' => 'VARCHAR', 'constraint' => 15],
            'status_id'    => ['type' => 'INT', 'constraint' => 10, 'unsigned' => true],
            'created_by'   => ['type' => 'INT', 'constraint' => 10, 'unsigned' => true],
            'created_at'   => ['type' => 'DATETIME', 'null' => true],
            'updated_at'   => ['type' => 'DATETIME', 'null' => true],
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addUniqueKey(['country_code', 'phone'], 'uq_leads_phone');
        $this->forge->addKey('created_by', false, false, 'idx_leads_created_by');
        $this->forge->addKey('status_id', false, false, 'idx_leads_status_id');
        $this->forge->addForeignKey('status_id', 'lead_statuses', 'id', 'RESTRICT', 'RESTRICT', 'fk_leads_status');
        $this->forge->addForeignKey('created_by', 'users', 'id', 'RESTRICT', 'RESTRICT', 'fk_leads_user');
        $this->forge->createTable('leads');
    }

    public function down(): void
    {
        $this->forge->dropTable('leads', true);
    }
}
