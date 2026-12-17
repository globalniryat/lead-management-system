<?php

namespace Tests\Feature;

use App\Database\Seeds\AdminBootstrapSeeder;
use App\Models\LeadStatusModel;
use App\Models\UserModel;
use CodeIgniter\Test\StreamFilterTrait;
use RuntimeException;
use Tests\Support\ApiTestCase;

/**
 * @internal
 */
final class AdminBootstrapSeederTest extends ApiTestCase
{
    use StreamFilterTrait;

    private const ENV_KEYS = ['ADMIN_EMAIL', 'ADMIN_PASSWORD', 'ADMIN_NAME'];

    protected function setUp(): void
    {
        parent::setUp();

        $this->db->table('lead_statuses')->emptyTable();
        $this->db->table('users')->emptyTable();
        $this->setAdminEnv('Owner@Example.com', 'Str0ng!Passw0rd', 'Site Owner');
    }

    protected function tearDown(): void
    {
        foreach (self::ENV_KEYS as $key) {
            unset($_SERVER[$key], $_ENV[$key]);
        }

        parent::tearDown();
    }

    public function testCreatesTheFirstAdminAndTheDefaultStatuses(): void
    {
        $this->seed(AdminBootstrapSeeder::class);

        $admins = model(UserModel::class)->where('role', UserModel::ROLE_ADMIN)->findAll();

        $this->assertCount(1, $admins);
        $this->assertSame('owner@example.com', $admins[0]['email']);
        $this->assertSame('Site Owner', $admins[0]['name']);
        $this->assertTrue($admins[0]['is_active']);
        $this->assertTrue(password_verify('Str0ng!Passw0rd', $admins[0]['password_hash']));
        $this->assertSame(['New', 'Contacted', 'Interested', 'Follow-up', 'Converted', 'Not Interested'], array_column(model(LeadStatusModel::class)->active(), 'name'));
    }

    public function testNameIsOptional(): void
    {
        unset($_SERVER['ADMIN_NAME']);

        $this->seed(AdminBootstrapSeeder::class);

        $this->assertSame('Administrator', model(UserModel::class)->findByEmail('owner@example.com')['name']);
    }

    public function testRunningTwiceCreatesOnlyOneAdmin(): void
    {
        $this->seed(AdminBootstrapSeeder::class);
        $this->setAdminEnv('someone.else@example.com', 'An0ther!Passw0rd');
        $this->seed(AdminBootstrapSeeder::class);

        $this->assertSame(1, model(UserModel::class)->countAllResults());
        $this->assertNull(model(UserModel::class)->findByEmail('someone.else@example.com'));
    }

    public function testExistingStatusesAreNotRecreated(): void
    {
        $this->seed(AdminBootstrapSeeder::class);
        model(LeadStatusModel::class)->where('name', 'Follow-up')->delete();
        $this->seed(AdminBootstrapSeeder::class);

        $this->assertNotContains('Follow-up', array_column(model(LeadStatusModel::class)->findAll(), 'name'));
    }

    public function testDoesNothingWhenAnAdminAlreadyExistsEvenWithBadSettings(): void
    {
        $this->createUser('Existing', 'existing@example.com', UserModel::ROLE_ADMIN);
        $this->setAdminEnv('', '');

        $this->seed(AdminBootstrapSeeder::class);

        $this->assertSame(1, model(UserModel::class)->countAllResults());
    }

    /**
     * @dataProvider unusableSettings
     */
    public function testRefusesAnUnusableEmailOrPasswordAndCreatesNothing(string $email, string $password): void
    {
        $this->setAdminEnv($email, $password);

        try {
            $this->seed(AdminBootstrapSeeder::class);
            $this->fail('The seeder should have refused these settings.');
        } catch (RuntimeException $e) {
            $this->assertStringContainsString('Cannot create the first admin', $e->getMessage());
            if ($password !== '') {
                $this->assertStringNotContainsString($password, $e->getMessage());
            }
        }

        $this->assertSame(0, model(UserModel::class)->countAllResults());
    }

    /**
     * @return iterable<string, array{string, string}>
     */
    public static function unusableSettings(): iterable
    {
        yield 'empty password'     => ['owner@example.com', ''];
        yield 'short password'     => ['owner@example.com', 'short1!'];
        yield 'overlong password'  => ['owner@example.com', str_repeat('a', 73)];
        yield 'empty email'        => ['', 'Str0ng!Passw0rd'];
        yield 'malformed email'    => ['not-an-email', 'Str0ng!Passw0rd'];
    }

    public function testRefusesAnEmailAlreadyUsedByARegularUser(): void
    {
        $this->createUser('Regular', 'owner@example.com', UserModel::ROLE_USER);

        $this->expectException(RuntimeException::class);

        $this->seed(AdminBootstrapSeeder::class);
    }

    public function testCommandCreatesTheAdminAndSucceeds(): void
    {
        $this->assertSame(EXIT_SUCCESS, service('commands')->run('admin:bootstrap', []));
        $this->assertSame('owner@example.com', model(UserModel::class)->where('role', UserModel::ROLE_ADMIN)->first()['email']);
    }

    public function testCommandExitsNonZeroWhenTheSettingsAreRefused(): void
    {
        $this->setAdminEnv('owner@example.com', 'short');

        $this->assertSame(EXIT_ERROR, service('commands')->run('admin:bootstrap', []));
        $this->assertStringContainsString('Cannot create the first admin', $this->getStreamFilterBuffer());
        $this->assertSame(0, model(UserModel::class)->countAllResults());
    }

    private function setAdminEnv(string $email, string $password, ?string $name = null): void
    {
        $_SERVER['ADMIN_EMAIL']    = $email;
        $_SERVER['ADMIN_PASSWORD'] = $password;

        if ($name !== null) {
            $_SERVER['ADMIN_NAME'] = $name;
        }
    }
}
