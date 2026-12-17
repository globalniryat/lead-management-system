<?php

namespace App\Models;

use CodeIgniter\Model;

class UserModel extends Model
{
    public const ROLE_ADMIN = 'admin';

    public const ROLE_USER = 'user';

    public const PASSWORD_MIN = 8;

    public const PASSWORD_MAX = 72;

    public const PUBLIC_COLUMNS = 'users.id, users.name, users.email, users.role, users.is_active, users.created_at, users.updated_at';

    protected $table            = 'users';
    protected $primaryKey       = 'id';
    protected $returnType       = 'array';
    protected $allowedFields    = ['name', 'email', 'password_hash', 'role', 'is_active'];
    protected $useTimestamps    = true;
    protected array $casts      = ['is_active' => 'bool'];

    public function findPublic(int $id): ?array
    {
        return $this->select(self::PUBLIC_COLUMNS)->find($id);
    }

    public function findByEmail(string $email): ?array
    {
        return $this->where('email', $email)->first();
    }

    public function emailTaken(string $email, ?int $exceptId = null): bool
    {
        $builder = $this->where('email', $email);

        if ($exceptId !== null) {
            $builder->where('id !=', $exceptId);
        }

        return $builder->countAllResults() > 0;
    }

    /**
     * @return array{rows: list<array<string, mixed>>, total: int}
     */
    public function paginateWithLeadCount(int $page, int $perPage): array
    {
        $total = $this->countAllResults();
        $rows  = $this->select(self::PUBLIC_COLUMNS . ', (SELECT COUNT(*) FROM leads WHERE leads.created_by = users.id) AS lead_count')
            ->orderBy('users.id', 'ASC')
            ->findAll($perPage, ($page - 1) * $perPage);

        return ['rows' => $rows, 'total' => $total];
    }
}
