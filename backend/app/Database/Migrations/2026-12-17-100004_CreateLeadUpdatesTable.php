<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class CreateLeadUpdatesTable extends Migration
{
    public function up(): void
    {
        $this->forge->addField([
            'id'                    => ['type' => 'INT', 'constraint' => 10, 'unsigned' => true, 'auto_increment' => true],
            'lead_id'               => ['type' => 'INT', 'constraint' => 10, 'unsigned' => true],
            'status_id'             => ['type' => 'INT', 'constraint' => 10, 'unsigned' => true],
            'message'               => ['type' => 'TEXT'],
            'next_interaction_date' => ['type' => 'DATE', 'null' => true],
            'created_by'            => ['type' => 'INT', 'constraint' => 10, 'unsigned' => true],
            'created_at'            => ['type' => 'DATETIME', 'null' => true],
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addKey('lead_id', false, false, 'idx_lead_updates_lead_id');
        $this->forge->addKey('next_interaction_date', false, false, 'idx_lead_updates_next_date');
        $this->forge->addForeignKey('lead_id', 'leads', 'id', 'RESTRICT', 'CASCADE', 'fk_lead_updates_lead');
        $this->forge->addForeignKey('status_id', 'lead_statuses', 'id', 'RESTRICT', 'RESTRICT', 'fk_lead_updates_status');
        $this->forge->addForeignKey('created_by', 'users', 'id', 'RESTRICT', 'RESTRICT', 'fk_lead_updates_user');
        $this->forge->createTable('lead_updates');
    }

    public function down(): void
    {
        $this->forge->dropTable('lead_updates', true);
    }
}
