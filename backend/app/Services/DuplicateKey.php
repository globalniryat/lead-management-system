<?php

namespace App\Services;

final class DuplicateKey
{
    private const MYSQL_ERROR = 1062;

    public static function matches(int|string $errorCode): bool
    {
        return (int) $errorCode === self::MYSQL_ERROR;
    }
}
