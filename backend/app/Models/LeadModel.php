<?php

namespace App\Models;

use CodeIgniter\Model;

class LeadModel extends Model
{
    protected $table         = 'leads';
    protected $primaryKey    = 'id';
    protected $returnType    = 'array';
    protected $allowedFields = ['name', 'country_code', 'phone', 'status_id', 'created_by'];
    protected $useTimestamps = true;

    /**
     * Every lead query must start here: admins see all leads, others only their own.
     *
     * @param array{id: int, role: string} $user
     */
    public function scopedFor(array $user): static
    {
        if ($user['role'] !== UserModel::ROLE_ADMIN) {
            $this->where('leads.created_by', $user['id']);
        }

        return $this;
    }

    public function withDetails(): static
    {
        return $this->select('leads.*, lead_statuses.name AS status_name, users.name AS created_by_name')
            ->join('lead_statuses', 'lead_statuses.id = leads.status_id')
            ->join('users', 'users.id = leads.created_by');
    }

    /**
     * @param array{id: int, role: string} $user
     */
    public function findFor(array $user, int $id): ?array
    {
        return $this->scopedFor($user)->withDetails()->where('leads.id', $id)->first();
    }

    /**
     * @param array{id: int, role: string}                   $user
     * @param array{search?: string, status_id?: int|null}   $filters
     *
     * @return array{rows: list<array<string, mixed>>, total: int}
     */
    public function listFor(array $user, array $filters, int $page, int $perPage): array
    {
        $total = $this->scopedFor($user)->applyFilters($filters)->countAllResults();
        $rows  = $this->scopedFor($user)->withDetails()->applyFilters($filters)
            ->orderBy('leads.id', 'DESC')
            ->findAll($perPage, ($page - 1) * $perPage);

        return ['rows' => $rows, 'total' => $total];
    }

    /**
     * One page of the export, ordered by id; pass the last id of the previous page to get the next one.
     *
     * @param array{id: int, role: string}                   $user
     * @param array{search?: string, status_id?: int|null}   $filters
     *
     * @return list<array<string, mixed>>
     */
    public function exportChunkFor(array $user, array $filters, int $afterId, int $limit): array
    {
        return $this->scopedFor($user)->withDetails()->applyFilters($filters)
            ->where('leads.id >', $afterId)
            ->orderBy('leads.id', 'ASC')
            ->findAll($limit);
    }

    /**
     * @param array{id: int, role: string} $user
     *
     * @return list<array<string, mixed>>
     */
    public function recentFor(array $user, int $limit): array
    {
        return $this->scopedFor($user)->withDetails()->orderBy('leads.updated_at', 'DESC')->orderBy('leads.id', 'DESC')->findAll($limit);
    }

    /**
     * @param array{id: int, role: string} $user
     *
     * @return array<int, int> status id => lead count
     */
    public function countsByStatusFor(array $user): array
    {
        $rows = $this->scopedFor($user)->select('leads.status_id, COUNT(*) AS total')->groupBy('leads.status_id')->findAll();

        return array_column($rows, 'total', 'status_id');
    }

    /**
     * @param array{id: int, role: string} $user
     *
     * @return list<array<string, mixed>>
     */
    public function upcomingFollowupsFor(array $user, string $since, int $limit): array
    {
        return $this->scopedFor($user)
            ->select('leads.id AS lead_id, leads.name AS lead_name, lead_updates.next_interaction_date, lead_statuses.name AS status_name')
            ->join('lead_updates', 'lead_updates.lead_id = leads.id')
            ->join('lead_statuses', 'lead_statuses.id = leads.status_id')
            ->where('lead_updates.id = (SELECT MAX(lu.id) FROM lead_updates lu WHERE lu.lead_id = leads.id)', null, false)
            ->where('lead_updates.next_interaction_date >=', $since)
            ->orderBy('lead_updates.next_interaction_date', 'ASC')
            ->orderBy('leads.id', 'ASC')
            ->findAll($limit);
    }

    public function phoneTaken(string $countryCode, string $phone, ?int $exceptId = null): bool
    {
        $builder = $this->where('country_code', $countryCode)->where('phone', $phone);

        if ($exceptId !== null) {
            $builder->where('leads.id !=', $exceptId);
        }

        return $builder->countAllResults() > 0;
    }

    public static function phoneKey(string $countryCode, string $phone): string
    {
        return $countryCode . ':' . $phone;
    }

    /**
     * @param array{search?: string, status_id?: int|null} $filters
     */
    private function applyFilters(array $filters): static
    {
        if (($filters['status_id'] ?? null) !== null) {
            $this->where('leads.status_id', $filters['status_id']);
        }

        $search = trim($filters['search'] ?? '');

        if ($search !== '') {
            $this->groupStart()->where($this->searchCondition($search), null, false)->groupEnd();
        }

        return $this;
    }

    private function searchCondition(string $search): string
    {
        $like   = fn (string $term): string => "'%" . $this->db->escapeLikeString($term) . "%'";
        $clause = "leads.name LIKE {$like($search)} ESCAPE '!'";
        $digits = preg_replace('/\D/', '', $search);

        if (preg_match('/^[\d+\s\-()]+$/', $search) === 1 && strlen($digits) >= 2) {
            $clause .= " OR leads.phone LIKE {$like($digits)} ESCAPE '!'"
                . " OR CONCAT(REPLACE(leads.country_code, '+', ''), leads.phone) LIKE {$like($digits)} ESCAPE '!'";
        }

        return $clause;
    }
}
