<?php

namespace App\Models;

use CodeIgniter\Model;

class LeadStatusModel extends Model
{
    protected $table         = 'lead_statuses';
    protected $primaryKey    = 'id';
    protected $returnType    = 'array';
    protected $allowedFields = ['name', 'sort_order', 'is_active'];
    protected $useTimestamps = true;
    protected array $casts   = ['is_active' => 'bool'];

    /**
     * @return list<array<string, mixed>>
     */
    public function active(): array
    {
        return $this->where('is_active', 1)->orderBy('sort_order', 'ASC')->orderBy('id', 'ASC')->findAll();
    }

    /**
     * Active statuses, plus inactive ones that still have records, so that every record is counted under some status.
     *
     * @param list<int> $usedIds
     *
     * @return list<array<string, mixed>>
     */
    public function activeOrUsed(array $usedIds): array
    {
        $this->groupStart()->where('is_active', 1);

        if ($usedIds !== []) {
            $this->orWhereIn('id', $usedIds);
        }

        return $this->groupEnd()->orderBy('sort_order', 'ASC')->orderBy('id', 'ASC')->findAll();
    }

    /**
     * Whether a status may be assigned: it exists and is active, or it is the one the record already has.
     */
    public function isAssignable(int $id, ?int $currentId = null): bool
    {
        $this->where('id', $id)->groupStart()->where('is_active', 1);

        if ($currentId !== null) {
            $this->orWhere('id', $currentId);
        }

        return $this->groupEnd()->countAllResults() > 0;
    }

    public function isInUse(int $id): bool
    {
        $db = $this->db;

        return $db->table('leads')->where('status_id', $id)->countAllResults() > 0
            || $db->table('lead_updates')->where('status_id', $id)->countAllResults() > 0;
    }
}
