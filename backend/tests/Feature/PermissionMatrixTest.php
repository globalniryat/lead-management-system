<?php

namespace Tests\Feature;

use App\Models\LeadModel;
use Tests\Support\ApiTestCase;

/**
 * @internal
 */
final class PermissionMatrixTest extends ApiTestCase
{
    /** @var array<string, mixed> */
    private array $bobsLead;

    protected function setUp(): void
    {
        parent::setUp();

        $this->bobsLead = $this->createLead($this->bob, ['name' => 'Bob Private Lead']);
    }

    public function testUserCannotReadAnotherUsersLead(): void
    {
        $this->api($this->alice, 'GET', 'leads/' . $this->bobsLead['id'])->assertStatus(404);
    }

    public function testUserCannotUpdateAnotherUsersLead(): void
    {
        $this->api($this->alice, 'PUT', 'leads/' . $this->bobsLead['id'], [
            'name' => 'Hijacked', 'country_code' => '+91', 'phone' => '9111111111', 'status_id' => $this->statusId('New'),
        ])->assertStatus(404);

        $this->assertSame('Bob Private Lead', model(LeadModel::class)->find($this->bobsLead['id'])['name']);
    }

    public function testUserCannotDeleteAnotherUsersLead(): void
    {
        $this->api($this->alice, 'DELETE', 'leads/' . $this->bobsLead['id'])->assertStatus(404);

        $this->assertNotNull(model(LeadModel::class)->find($this->bobsLead['id']));
    }

    public function testUserCannotSeeOrAddUpdatesOnAnotherUsersLead(): void
    {
        $path = 'leads/' . $this->bobsLead['id'] . '/updates';

        $this->api($this->alice, 'GET', $path)->assertStatus(404);
        $this->api($this->alice, 'POST', $path, ['status_id' => $this->statusId('Contacted'), 'message' => 'Hello'])->assertStatus(404);
    }

    public function testListContainsOnlyOwnLeads(): void
    {
        $own = $this->createLead($this->alice, ['name' => 'Alice Lead']);

        $body = $this->json($this->api($this->alice, 'GET', 'leads'));

        $this->assertSame([$own['id']], array_column($body['data'], 'id'));
        $this->assertSame(1, $body['meta']['total']);
    }

    public function testAdminSeesAndManagesEveryLead(): void
    {
        $this->createLead($this->alice);

        $this->assertSame(2, $this->json($this->api($this->admin, 'GET', 'leads'))['meta']['total']);
        $this->api($this->admin, 'GET', 'leads/' . $this->bobsLead['id'])->assertStatus(200);
        $this->api($this->admin, 'DELETE', 'leads/' . $this->bobsLead['id'])->assertStatus(200);
    }

    /**
     * @dataProvider adminOnlyEndpoints
     */
    public function testRegularUserIsBlockedFromAdminEndpoints(string $method, string $path): void
    {
        $this->api($this->alice, $method, $path)->assertStatus(403);
    }

    /**
     * @dataProvider adminOnlyEndpoints
     */
    public function testAnonymousIsBlockedFromAdminEndpoints(string $method, string $path): void
    {
        $this->api(null, $method, $path)->assertStatus(401);
    }

    /**
     * @return iterable<string, array{string, string}>
     */
    public static function adminOnlyEndpoints(): iterable
    {
        yield 'export'          => ['GET', 'leads/export'];
        yield 'import'          => ['POST', 'leads/import'];
        yield 'list users'      => ['GET', 'admin/users'];
        yield 'create user'     => ['POST', 'admin/users'];
        yield 'update user'     => ['PUT', 'admin/users/1'];
        yield 'user status'     => ['PATCH', 'admin/users/1/status'];
        yield 'list statuses'   => ['GET', 'admin/statuses'];
        yield 'create status'   => ['POST', 'admin/statuses'];
        yield 'update status'   => ['PUT', 'admin/statuses/1'];
        yield 'delete status'   => ['DELETE', 'admin/statuses/1'];
    }
}
