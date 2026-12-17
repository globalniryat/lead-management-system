<?php

namespace Tests\Feature;

use App\Models\UserModel;
use Config\Jwt;
use Firebase\JWT\JWT as FirebaseJwt;
use Tests\Support\ApiTestCase;

/**
 * @internal
 */
final class AuthTest extends ApiTestCase
{
    public function testLoginReturnsTokenAndPublicUser(): void
    {
        $response = $this->api(null, 'POST', 'auth/login', ['email' => 'alice@test.local', 'password' => self::PASSWORD]);

        $response->assertStatus(200);
        $data = $this->json($response)['data'];
        $this->assertNotEmpty($data['token']);
        $this->assertSame('alice@test.local', $data['user']['email']);
        $this->assertSame('user', $data['user']['role']);
        $this->assertTrue($data['user']['is_active']);
        $this->assertArrayNotHasKey('password_hash', $data['user']);
    }

    public function testLoginEmailIsCaseInsensitive(): void
    {
        $this->api(null, 'POST', 'auth/login', ['email' => 'ALICE@test.local', 'password' => self::PASSWORD])->assertStatus(200);
    }

    public function testWrongPasswordIsRejected(): void
    {
        $response = $this->api(null, 'POST', 'auth/login', ['email' => 'alice@test.local', 'password' => 'wrong-password']);

        $response->assertStatus(401);
        $this->assertSame('Invalid email or password', $this->json($response)['message']);
    }

    public function testUnknownEmailGetsSameError(): void
    {
        $response = $this->api(null, 'POST', 'auth/login', ['email' => 'nobody@test.local', 'password' => self::PASSWORD]);

        $response->assertStatus(401);
        $this->assertSame('Invalid email or password', $this->json($response)['message']);
    }

    public function testInactiveUserCannotLogin(): void
    {
        $this->createUser('Dormant', 'dormant@test.local', UserModel::ROLE_USER, false);

        $response = $this->api(null, 'POST', 'auth/login', ['email' => 'dormant@test.local', 'password' => self::PASSWORD]);

        $response->assertStatus(403);
        $this->assertSame('Account is deactivated', $this->json($response)['message']);
    }

    public function testLoginRequiresEmailAndPassword(): void
    {
        $response = $this->api(null, 'POST', 'auth/login', ['email' => 'not-an-email']);

        $response->assertStatus(422);
        $errors = $this->json($response)['errors'];
        $this->assertArrayHasKey('email', $errors);
        $this->assertArrayHasKey('password', $errors);
    }

    public function testLoginIsThrottled(): void
    {
        for ($attempt = 0; $attempt < 10; $attempt++) {
            $this->api(null, 'POST', 'auth/login', ['email' => 'alice@test.local', 'password' => 'wrong-password'])->assertStatus(401);
        }

        $this->api(null, 'POST', 'auth/login', ['email' => 'alice@test.local', 'password' => self::PASSWORD])->assertStatus(429);
    }

    public function testLoginIsThrottledPerIpAcrossDifferentEmails(): void
    {
        for ($attempt = 0; $attempt < 60; $attempt++) {
            $this->api(null, 'POST', 'auth/login', ['email' => "user{$attempt}@test.local"])->assertStatus(422);
        }

        $this->api(null, 'POST', 'auth/login', ['email' => 'alice@test.local', 'password' => self::PASSWORD])->assertStatus(429);
    }

    public function testMeReturnsCurrentUser(): void
    {
        $response = $this->api($this->alice, 'GET', 'auth/me');

        $response->assertStatus(200);
        $this->assertSame($this->alice['id'], $this->json($response)['data']['id']);
    }

    public function testProtectedRoutesRequireAToken(): void
    {
        $this->api(null, 'GET', 'auth/me')->assertStatus(401);
        $this->api(null, 'GET', 'leads')->assertStatus(401);
        $this->api(null, 'GET', 'dashboard')->assertStatus(401);
    }

    public function testGarbageTokenIsRejected(): void
    {
        $this->withHeaders(['Authorization' => 'Bearer not.a.jwt'])->call('GET', '/api/v1/auth/me')->assertStatus(401);
    }

    public function testTokenSignedWithAnotherSecretIsRejected(): void
    {
        $forged = FirebaseJwt::encode(['sub' => (string) $this->admin['id'], 'exp' => time() + 600], str_repeat('x', 40), 'HS256');

        $this->withHeaders(['Authorization' => 'Bearer ' . $forged])->call('GET', '/api/v1/auth/me')->assertStatus(401);
    }

    public function testExpiredTokenIsRejected(): void
    {
        $secret  = config(Jwt::class)->secret;
        $expired = FirebaseJwt::encode(['sub' => (string) $this->alice['id'], 'iat' => time() - 100, 'exp' => time() - 10], $secret, 'HS256');

        $this->withHeaders(['Authorization' => 'Bearer ' . $expired])->call('GET', '/api/v1/auth/me')->assertStatus(401);
    }

    public function testTokenOfDeactivatedUserIsRejected(): void
    {
        model(UserModel::class)->update($this->alice['id'], ['is_active' => 0]);

        $this->api($this->alice, 'GET', 'auth/me')->assertStatus(401);
    }
}
