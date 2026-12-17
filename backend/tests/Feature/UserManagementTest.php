<?php

namespace Tests\Feature;

use App\Models\UserModel;
use CodeIgniter\Config\Factories;
use Tests\Support\ApiTestCase;

/**
 * @internal
 */
final class UserManagementTest extends ApiTestCase
{
    public function testListIsPaginatedWithLeadCountsAndNoPasswords(): void
    {
        $this->createLead($this->alice);
        $this->createLead($this->alice);

        $body = $this->json($this->api($this->admin, 'GET', 'admin/users', ['per_page' => 2, 'page' => 1]));

        $this->assertCount(2, $body['data']);
        $this->assertSame(['current_page' => 1, 'per_page' => 2, 'total' => 3, 'total_pages' => 2], $body['meta']);

        $all    = $this->json($this->api($this->admin, 'GET', 'admin/users'))['data'];
        $counts = array_column($all, 'lead_count', 'email');
        $this->assertSame(2, $counts['alice@test.local']);
        $this->assertSame(0, $counts['bob@test.local']);
        $this->assertArrayNotHasKey('password_hash', $all[0]);
        $this->assertArrayNotHasKey('password', $all[0]);
    }

    public function testCreateUserHashesPasswordAndAllowsLogin(): void
    {
        $response = $this->api($this->admin, 'POST', 'admin/users', [
            'name' => 'Carol', 'email' => 'Carol@Test.Local', 'password' => 'Longer@1234', 'role' => 'user',
        ]);

        $response->assertStatus(201);
        $user = $this->json($response)['data'];
        $this->assertSame('carol@test.local', $user['email']);
        $this->assertTrue($user['is_active']);
        $this->assertArrayNotHasKey('password_hash', $user);

        $stored = model(UserModel::class)->find($user['id']);
        $this->assertNotSame('Longer@1234', $stored['password_hash']);
        $this->api(null, 'POST', 'auth/login', ['email' => 'carol@test.local', 'password' => 'Longer@1234'])->assertStatus(200);
    }

    /**
     * @dataProvider invalidUsers
     */
    public function testCreateValidation(array $overrides, string $field): void
    {
        $response = $this->api($this->admin, 'POST', 'admin/users', $overrides + [
            'name' => 'Dave', 'email' => 'dave@test.local', 'password' => 'Longer@1234', 'role' => 'user',
        ]);

        $response->assertStatus(422);
        $this->assertArrayHasKey($field, $this->json($response)['errors']);
    }

    /**
     * @return iterable<string, array{array<string, mixed>, string}>
     */
    public static function invalidUsers(): iterable
    {
        yield 'missing name'    => [['name' => ''], 'name'];
        yield 'bad email'       => [['email' => 'nope'], 'email'];
        yield 'duplicate email' => [['email' => 'alice@test.local'], 'email'];
        yield 'short password'  => [['password' => 'short'], 'password'];
        yield 'unknown role'    => [['role' => 'superuser'], 'role'];
    }

    public function testUpdateChangesProfileAndOnlyChangesPasswordWhenGiven(): void
    {
        $path = 'admin/users/' . $this->alice['id'];

        $this->api($this->admin, 'PUT', $path, ['name' => 'Alice B', 'email' => 'alice@test.local', 'role' => 'user'])->assertStatus(200);
        $this->api(null, 'POST', 'auth/login', ['email' => 'alice@test.local', 'password' => self::PASSWORD])->assertStatus(200);

        $this->api($this->admin, 'PUT', $path, ['name' => 'Alice B', 'email' => 'alice2@test.local', 'role' => 'user', 'password' => 'Brand@New1'])
            ->assertStatus(200);
        $this->api(null, 'POST', 'auth/login', ['email' => 'alice2@test.local', 'password' => 'Brand@New1'])->assertStatus(200);
    }

    public function testUpdateRejectsEmailOfAnotherUser(): void
    {
        $response = $this->api($this->admin, 'PUT', 'admin/users/' . $this->alice['id'], ['name' => 'Alice', 'email' => 'bob@test.local', 'role' => 'user']);

        $response->assertStatus(422);
        $this->assertArrayHasKey('email', $this->json($response)['errors']);
    }

    public function testAdminCannotDemoteThemself(): void
    {
        $response = $this->api($this->admin, 'PUT', 'admin/users/' . $this->admin['id'], ['name' => 'Admin', 'email' => 'admin@test.local', 'role' => 'user']);

        $response->assertStatus(422);
        $this->assertArrayHasKey('role', $this->json($response)['errors']);
        $this->assertSame('admin', model(UserModel::class)->find($this->admin['id'])['role']);
    }

    public function testAdminCannotDeactivateThemself(): void
    {
        $response = $this->api($this->admin, 'PATCH', 'admin/users/' . $this->admin['id'] . '/status', ['is_active' => false]);

        $response->assertStatus(422);
        $this->assertArrayHasKey('is_active', $this->json($response)['errors']);
    }

    public function testDeactivatedUserLosesAccessImmediately(): void
    {
        $this->api($this->admin, 'PATCH', 'admin/users/' . $this->alice['id'] . '/status', ['is_active' => false])->assertStatus(200);

        $this->api($this->alice, 'GET', 'leads')->assertStatus(401);
        $this->api(null, 'POST', 'auth/login', ['email' => 'alice@test.local', 'password' => self::PASSWORD])->assertStatus(403);

        $this->api($this->admin, 'PATCH', 'admin/users/' . $this->alice['id'] . '/status', ['is_active' => true])->assertStatus(200);
        $this->api($this->alice, 'GET', 'leads')->assertStatus(200);
    }

    public function testStatusPatchRequiresAFlag(): void
    {
        $this->api($this->admin, 'PATCH', 'admin/users/' . $this->alice['id'] . '/status', [])->assertStatus(422);
    }

    public function testUnknownUserIs404(): void
    {
        $this->api($this->admin, 'PUT', 'admin/users/99999', ['name' => 'x', 'email' => 'x@test.local', 'role' => 'user'])->assertStatus(404);
        $this->api($this->admin, 'PATCH', 'admin/users/99999/status', ['is_active' => true])->assertStatus(404);
    }

    public function testConcurrentDuplicateEmailIsReportedAsAFieldError(): void
    {
        $racer = static fn (string $email): array => ['name' => 'Racer', 'email' => $email, 'password_hash' => 'x', 'role' => 'user', 'is_active' => 1];

        Factories::injectMock('models', UserModel::class, new class ($racer('carol@test.local'), $racer('dave@test.local')) extends UserModel {
            /**
             * @param array<string, mixed> $onInsert
             * @param array<string, mixed> $onUpdate
             */
            public function __construct(private readonly array $onInsert, private readonly array $onUpdate)
            {
                parent::__construct();
            }

            public function insert($row = null, bool $returnID = true)
            {
                parent::insert($this->onInsert);

                return parent::insert($row, $returnID);
            }

            public function update($id = null, $row = null): bool
            {
                parent::insert($this->onUpdate);

                return parent::update($id, $row);
            }
        });

        $create = $this->api($this->admin, 'POST', 'admin/users', ['name' => 'Carol', 'email' => 'carol@test.local', 'password' => 'Longer@1234', 'role' => 'user']);
        $create->assertStatus(422);
        $this->assertArrayHasKey('email', $this->json($create)['errors']);

        $edit = $this->api($this->admin, 'PUT', 'admin/users/' . $this->bob['id'], ['name' => 'Bob', 'email' => 'dave@test.local', 'role' => 'user']);
        $edit->assertStatus(422);
        $this->assertArrayHasKey('email', $this->json($edit)['errors']);
    }
}
