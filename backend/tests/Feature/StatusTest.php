<?php

namespace Tests\Feature;

use App\Models\LeadStatusModel;
use CodeIgniter\Config\Factories;
use Tests\Support\ApiTestCase;

/**
 * @internal
 */
final class StatusTest extends ApiTestCase
{
    public function testAnyUserGetsOnlyActiveStatusesInOrder(): void
    {
        model(LeadStatusModel::class)->update($this->statusId('Contacted'), ['is_active' => 0]);

        $names = array_column($this->json($this->api($this->alice, 'GET', 'statuses'))['data'], 'name');

        $this->assertSame(['New', 'Interested', 'Follow-up', 'Converted', 'Not Interested'], $names);
    }

    public function testAdminListsAllStatuses(): void
    {
        model(LeadStatusModel::class)->update($this->statusId('Contacted'), ['is_active' => 0]);

        $data = $this->json($this->api($this->admin, 'GET', 'admin/statuses'))['data'];

        $this->assertCount(6, $data);
        $this->assertFalse($data[1]['is_active']);
    }

    public function testCreateStatusDefaultsToActiveAndLastPosition(): void
    {
        $response = $this->api($this->admin, 'POST', 'admin/statuses', ['name' => 'Negotiation']);

        $response->assertStatus(201);
        $status = $this->json($response)['data'];
        $this->assertSame('Negotiation', $status['name']);
        $this->assertTrue($status['is_active']);
        $this->assertSame(7, $status['sort_order']);
    }

    public function testCreateRejectsBlankAndDuplicateNames(): void
    {
        $this->api($this->admin, 'POST', 'admin/statuses', ['name' => ''])->assertStatus(422);

        $response = $this->api($this->admin, 'POST', 'admin/statuses', ['name' => 'new']);

        $response->assertStatus(422);
        $this->assertArrayHasKey('name', $this->json($response)['errors']);
    }

    public function testUpdateChangesFieldsAndAllowsKeepingOwnName(): void
    {
        $id = $this->statusId('Contacted');

        $response = $this->api($this->admin, 'PUT', 'admin/statuses/' . $id, ['name' => 'Contacted', 'sort_order' => 9, 'is_active' => false]);

        $response->assertStatus(200);
        $status = $this->json($response)['data'];
        $this->assertSame(9, $status['sort_order']);
        $this->assertFalse($status['is_active']);
    }

    public function testUpdateCannotTakeAnotherStatusName(): void
    {
        $this->api($this->admin, 'PUT', 'admin/statuses/' . $this->statusId('Contacted'), ['name' => 'New'])->assertStatus(422);
    }

    public function testDeactivatingAStatusInUseIsAllowed(): void
    {
        $this->createLead($this->alice, ['status_id' => $this->statusId('New')]);

        $this->api($this->admin, 'PUT', 'admin/statuses/' . $this->statusId('New'), ['name' => 'New', 'is_active' => false])->assertStatus(200);
    }

    public function testDeletingAStatusUsedByALeadReturns409(): void
    {
        $this->createLead($this->alice, ['status_id' => $this->statusId('New')]);

        $response = $this->api($this->admin, 'DELETE', 'admin/statuses/' . $this->statusId('New'));

        $response->assertStatus(409);
        $this->assertSame('Status is in use; deactivate it instead', $this->json($response)['message']);
    }

    public function testDeletingAStatusUsedOnlyByHistoryReturns409(): void
    {
        $lead = $this->createLead($this->alice);
        $this->api($this->alice, 'POST', 'leads/' . $lead['id'] . '/updates', ['status_id' => $this->statusId('Contacted'), 'message' => 'x'])->assertStatus(201);
        $this->api($this->alice, 'POST', 'leads/' . $lead['id'] . '/updates', ['status_id' => $this->statusId('Interested'), 'message' => 'y'])->assertStatus(201);

        $this->api($this->admin, 'DELETE', 'admin/statuses/' . $this->statusId('Contacted'))->assertStatus(409);
    }

    public function testUnusedStatusCanBeDeleted(): void
    {
        $id = $this->statusId('Not Interested');

        $this->api($this->admin, 'DELETE', 'admin/statuses/' . $id)->assertStatus(200);
        $this->assertNull(model(LeadStatusModel::class)->find($id));
    }

    public function testUnknownStatusIs404(): void
    {
        $this->api($this->admin, 'PUT', 'admin/statuses/99999', ['name' => 'Ghost'])->assertStatus(404);
        $this->api($this->admin, 'DELETE', 'admin/statuses/99999')->assertStatus(404);
    }

    public function testConcurrentDuplicateNameIsReportedAsAFieldError(): void
    {
        $racer = static fn (string $name): array => ['name' => $name, 'sort_order' => 50, 'is_active' => 1];

        Factories::injectMock('models', LeadStatusModel::class, new class ($racer('Racer 1'), $racer('Racer 2')) extends LeadStatusModel {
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

        $create = $this->api($this->admin, 'POST', 'admin/statuses', ['name' => 'Racer 1']);
        $create->assertStatus(422);
        $this->assertArrayHasKey('name', $this->json($create)['errors']);

        $edit = $this->api($this->admin, 'PUT', 'admin/statuses/' . $this->statusId('New'), ['name' => 'Racer 2']);
        $edit->assertStatus(422);
        $this->assertArrayHasKey('name', $this->json($edit)['errors']);
    }
}
