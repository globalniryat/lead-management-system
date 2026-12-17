<?php

use App\Services\JwtService;
use CodeIgniter\Test\CIUnitTestCase;
use Config\Jwt;

/**
 * @internal
 */
final class JwtServiceTest extends CIUnitTestCase
{
    private function config(string $secret, int $ttl = 60): Jwt
    {
        $config         = new Jwt();
        $config->secret = $secret;
        $config->ttl    = $ttl;

        return $config;
    }

    public function testTokenRoundTripReturnsTheUserId(): void
    {
        $service = new JwtService($this->config(str_repeat('s', 40)));

        $this->assertSame(42, $service->verify($service->issue(42)));
    }

    public function testTokenFromAnotherSecretIsRejected(): void
    {
        $token = (new JwtService($this->config(str_repeat('a', 40))))->issue(1);

        $this->assertNull((new JwtService($this->config(str_repeat('b', 40))))->verify($token));
    }

    public function testExpiredTokenIsRejected(): void
    {
        $service = new JwtService($this->config(str_repeat('s', 40), -10));

        $this->assertNull($service->verify($service->issue(1)));
    }

    /**
     * @dataProvider unsafeSecrets
     */
    public function testUnsafeSecretIsRefused(string $secret): void
    {
        $this->expectException(RuntimeException::class);

        new JwtService($this->config($secret));
    }

    /**
     * @return iterable<string, array{string}>
     */
    public static function unsafeSecrets(): iterable
    {
        yield 'empty'     => [''];
        yield 'too short' => ['too-short'];
    }
}
