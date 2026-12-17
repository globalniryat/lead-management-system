<?php

namespace App\Services;

use Config\Jwt as JwtConfig;
use DomainException;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use InvalidArgumentException;
use RuntimeException;
use UnexpectedValueException;

class JwtService
{
    private const MIN_SECRET_LENGTH = 32;

    public function __construct(private readonly JwtConfig $config)
    {
        if (strlen($config->secret) < self::MIN_SECRET_LENGTH) {
            throw new RuntimeException('jwt.secret must be set to a random string of at least 32 characters.');
        }
    }

    public function issue(int $userId): string
    {
        $now = time();

        return JWT::encode(
            ['sub' => (string) $userId, 'iat' => $now, 'exp' => $now + $this->config->ttl],
            $this->config->secret,
            $this->config->algorithm,
        );
    }

    /**
     * Returns the user id the token was issued for, or null when the token is invalid or expired.
     */
    public function verify(string $token): ?int
    {
        try {
            $payload = JWT::decode($token, new Key($this->config->secret, $this->config->algorithm));
        } catch (UnexpectedValueException|DomainException|InvalidArgumentException) {
            return null;
        }

        return isset($payload->sub) ? (int) $payload->sub : null;
    }
}
