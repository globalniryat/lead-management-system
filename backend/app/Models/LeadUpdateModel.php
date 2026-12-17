<?php

namespace App\Models;

use CodeIgniter\Model;

class LeadUpdateModel extends Model
{
    protected $table         = 'lead_updates';
    protected $primaryKey    = 'id';
    protected $returnType    = 'array';
    protected $allowedFields = ['lead_id', 'status_id', 'message', 'next_interaction_date', 'created_by'];
    protected $useTimestamps = true;
    protected $createdField  = 'created_at';
    protected $updatedField  = '';

    /**
     * @return list<array<string, mixed>>
     */
    public function forLead(int $leadId): array
    {
        return $this->withDetails()
            ->where('lead_updates.lead_id', $leadId)
            ->orderBy('lead_updates.id', 'DESC')
            ->findAll();
    }

    public function findDetailed(int $id): ?array
    {
        return $this->withDetails()->where('lead_updates.id', $id)->first();
    }

    private function withDetails(): static
    {
        return $this->select('lead_updates.*, lead_statuses.name AS status_name, users.name AS created_by_name')
            ->join('lead_statuses', 'lead_statuses.id = lead_updates.status_id')
            ->join('users', 'users.id = lead_updates.created_by');
    }
}
