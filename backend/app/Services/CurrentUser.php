<?php

namespace App\Services;

use RuntimeException;

class CurrentUser
{
    /** @var array<string, mixed>|null */
    private ?array $user = null;

    /**
     * @param array<string, mixed>|null $user
     */
    public function set(?array $user): void
    {
        $this->user = $user;
    }

    /**
     * @return array<string, mixed>
     */
    public function get(): array
    {
        return $this->user ?? throw new RuntimeException('No authenticated user for this request.');
    }
}
