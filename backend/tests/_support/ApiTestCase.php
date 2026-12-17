<?php

namespace Tests\Support;

use App\Database\Seeds\StatusSeeder;
use App\Models\LeadModel;
use App\Models\LeadStatusModel;
use App\Models\UserModel;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;
use CodeIgniter\Test\TestResponse;
use Config\Services;

abstract class ApiTestCase extends CIUnitTestCase
{
    use DatabaseTestTrait;
    use FeatureTestTrait;

    protected const PASSWORD = 'Secret@123';

    protected $namespace   = 'App';
    protected $migrateOnce = true;
    protected $refresh     = true;

    /** @var array<string, mixed> */
    protected array $admin;

    /** @var array<string, mixed> */
    protected array $alice;

    /** @var array<string, mixed> */
    protected array $bob;

    private static ?string $passwordHash = null;

    private static int $phoneCounter = 0;

    protected function setUp(): void
    {
        parent::setUp();

        $this->emptyTables();
        $this->seed(StatusSeeder::class);
        Services::resetSingle('throttler');
        service('cache')->clean();

        $this->admin = $this->createUser('Admin', 'admin@test.local', UserModel::ROLE_ADMIN);
        $this->alice = $this->createUser('Alice', 'alice@test.local', UserModel::ROLE_USER);
        $this->bob   = $this->createUser('Bob', 'bob@test.local', UserModel::ROLE_USER);
    }

    /**
     * @param array<string, mixed>|null $user    null sends no token
     * @param array<string, mixed>      $params  JSON body, or query string for GET
     * @param string                    $format  body format; '' sends no body
     */
    protected function api(?array $user, string $method, string $path, array $params = [], string $format = 'json'): TestResponse
    {
        $headers = $user === null ? [] : ['Authorization' => 'Bearer ' . service('jwt')->issue($user['id'])];

        $this->withHeaders($headers)->withBodyFormat($method === 'GET' ? '' : $format);

        return $this->call($method, '/api/v1/' . $path, $params === [] ? null : $params);
    }

    /**
     * Posts $contents as the multipart `file` field of leads/import.
     */
    protected function uploadCsv(?array $user, string $contents, string $filename = 'leads.csv'): TestResponse
    {
        return $this->uploadFile($user, $contents, $filename, 'text/csv');
    }

    protected function uploadFile(?array $user, string $contents, string $filename, string $mimeType): TestResponse
    {
        $path = tempnam(sys_get_temp_dir(), 'lms');
        file_put_contents($path, $contents);

        service('superglobals')->setFilesArray([
            'file' => ['name' => $filename, 'type' => $mimeType, 'tmp_name' => $path, 'error' => UPLOAD_ERR_OK, 'size' => filesize($path)],
        ]);

        try {
            return $this->api($user, 'POST', 'leads/import', [], '');
        } finally {
            service('superglobals')->setFilesArray([]);
            gc_collect_cycles(); // a rejected workbook's reader holds the file open on Windows until it is collected
            unlink($path);
        }
    }

    /**
     * The bytes a file download would send to the client; also fills in the headers a real send would add.
     */
    protected function downloadBody(TestResponse $response): string
    {
        $response->response()->buildHeaders();

        ob_start();
        $response->response()->sendBody();

        return (string) ob_get_clean();
    }

    /**
     * @return array<string, mixed>
     */
    protected function json(TestResponse $response): array
    {
        return json_decode($response->getJSON(), true, flags: JSON_THROW_ON_ERROR);
    }

    /**
     * @return array<string, mixed>
     */
    protected function createUser(string $name, string $email, string $role = UserModel::ROLE_USER, bool $active = true): array
    {
        self::$passwordHash ??= password_hash(self::PASSWORD, PASSWORD_BCRYPT, ['cost' => 4]);

        $users = model(UserModel::class);
        $id    = $users->insert([
            'name'          => $name,
            'email'         => $email,
            'password_hash' => self::$passwordHash,
            'role'          => $role,
            'is_active'     => (int) $active,
        ]);

        return $users->findPublic($id);
    }

    /**
     * @param array<string, mixed> $overrides
     *
     * @return array<string, mixed>
     */
    protected function createLead(array $owner, array $overrides = []): array
    {
        self::$phoneCounter++;

        $leads = model(LeadModel::class);
        $id    = $leads->insert($overrides + [
            'name'         => 'Lead ' . self::$phoneCounter,
            'country_code' => '+91',
            'phone'        => (string) (9000000000 + self::$phoneCounter),
            'status_id'    => $this->statusId('New'),
            'created_by'   => $owner['id'],
        ]);

        return $leads->findFor($this->admin, $id);
    }

    protected function statusId(string $name): int
    {
        return model(LeadStatusModel::class)->where('name', $name)->first()['id'];
    }

    private function emptyTables(): void
    {
        foreach (['lead_updates', 'leads', 'lead_statuses', 'users'] as $table) {
            $this->db->table($table)->emptyTable();
        }
    }
}
