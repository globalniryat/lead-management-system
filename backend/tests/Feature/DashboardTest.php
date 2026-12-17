<?php

namespace Tests\Feature;

use App\Models\LeadStatusModel;
use Tests\Support\ApiTestCase;

/**
 * @internal
 */
final class DashboardTest extends ApiTestCase
{
    public function testUserSeesOnlyOwnNumbers(): void
    {
        $this->createLead($this->alice, ['status_id' => $this->statusId('New')]);
        $this->createLead($this->alice, ['status_id' => $this->statusId('Contacted')]);
        $this->createLead($this->bob, ['status_id' => $this->statusId('New')]);

        $data = $this->json($this->api($this->alice, 'GET', 'dashboard'))['data'];

        $this->assertSame(2, $data['total_leads']);
        $this->assertCount(2, $data['recent_leads']);
    }

    public function testAdminSeesEverything(): void
    {
        $this->createLead($this->alice);
        $this->createLead($this->bob);

        $this->assertSame(2, $this->json($this->api($this->admin, 'GET', 'dashboard'))['data']['total_leads']);
    }

    public function testStatusCountsListEveryActiveStatusIncludingZero(): void
    {
        model(LeadStatusModel::class)->update($this->statusId('Not Interested'), ['is_active' => 0]);
        $this->createLead($this->alice, ['status_id' => $this->statusId('Contacted')]);

        $counts = $this->json($this->api($this->alice, 'GET', 'dashboard'))['data']['status_counts'];

        $byName = array_column($counts, 'count', 'status_name');
        $this->assertSame(['New', 'Contacted', 'Interested', 'Follow-up', 'Converted'], array_keys($byName));
        $this->assertSame(1, $byName['Contacted']);
        $this->assertSame(0, $byName['Converted']);
        $this->assertArrayHasKey('status_id', $counts[0]);
    }

    public function testStatusCountsAlwaysAddUpToTheTotalEvenWhenAStatusIsDeactivated(): void
    {
        $this->createLead($this->alice, ['status_id' => $this->statusId('Converted')]);
        $this->createLead($this->alice, ['status_id' => $this->statusId('Converted')]);
        $this->createLead($this->alice, ['status_id' => $this->statusId('New')]);
        $this->createLead($this->bob, ['status_id' => $this->statusId('Follow-up')]);
        model(LeadStatusModel::class)->update($this->statusId('Converted'), ['is_active' => 0]);
        model(LeadStatusModel::class)->update($this->statusId('Follow-up'), ['is_active' => 0]);
        model(LeadStatusModel::class)->update($this->statusId('Not Interested'), ['is_active' => 0]);

        $forAlice = $this->json($this->api($this->alice, 'GET', 'dashboard'))['data'];
        $forAdmin = $this->json($this->api($this->admin, 'GET', 'dashboard'))['data'];

        $this->assertSame(3, $forAlice['total_leads']);
        $this->assertSame(3, array_sum(array_column($forAlice['status_counts'], 'count')));
        $this->assertSame(2, array_column($forAlice['status_counts'], 'count', 'status_name')['Converted']);
        $this->assertNotContains('Follow-up', array_column($forAlice['status_counts'], 'status_name'));

        $this->assertSame(4, $forAdmin['total_leads']);
        $this->assertSame(4, array_sum(array_column($forAdmin['status_counts'], 'count')));
        $this->assertSame(['New', 'Contacted', 'Interested', 'Follow-up', 'Converted'], array_column($forAdmin['status_counts'], 'status_name'));
    }

    public function testUpcomingFollowupsAreFutureOrderedLimitedAndUseTheLatestUpdate(): void
    {
        $later      = $this->createLead($this->alice, ['name' => 'Later']);
        $sooner     = $this->createLead($this->alice, ['name' => 'Sooner']);
        $superseded = $this->createLead($this->alice, ['name' => 'Superseded']);
        $bobs       = $this->createLead($this->bob, ['name' => 'Not Mine']);
        $stale      = $this->createLead($this->alice, ['name' => 'Stale']);

        $update = static fn (array $lead, array $user, ?string $date) => [
            'lead_id' => $lead['id'], 'status_id' => $lead['status_id'], 'message' => 'm', 'next_interaction_date' => $date, 'created_by' => $user['id'],
        ];
        $updates = model(\App\Models\LeadUpdateModel::class);
        $updates->insert($update($later, $this->alice, date('Y-m-d', strtotime('+9 days'))));
        $updates->insert($update($sooner, $this->alice, gmdate('Y-m-d', time() - DAY)));
        $updates->insert($update($superseded, $this->alice, date('Y-m-d', strtotime('+2 days'))));
        $updates->insert($update($superseded, $this->alice, null));
        $updates->insert($update($stale, $this->alice, gmdate('Y-m-d', time() - 2 * DAY)));
        $updates->insert($update($bobs, $this->bob, date('Y-m-d', strtotime('+1 days'))));

        $items = $this->json($this->api($this->alice, 'GET', 'dashboard'))['data']['upcoming_followups'];

        $this->assertSame(['Sooner', 'Later'], array_column($items, 'lead_name'));
        $this->assertSame('New', $items[0]['status_name']);
        $this->assertSame($sooner['id'], $items[0]['lead_id']);
        $this->assertSame(gmdate('Y-m-d', time() - DAY), $items[0]['next_interaction_date']);
    }

    public function testUpcomingFollowupsAreCappedAtTen(): void
    {
        $updates = model(\App\Models\LeadUpdateModel::class);

        for ($i = 1; $i <= 12; $i++) {
            $lead = $this->createLead($this->alice);
            $updates->insert([
                'lead_id' => $lead['id'], 'status_id' => $lead['status_id'], 'message' => 'm',
                'next_interaction_date' => date('Y-m-d', strtotime("+{$i} days")), 'created_by' => $this->alice['id'],
            ]);
        }

        $this->assertCount(10, $this->json($this->api($this->alice, 'GET', 'dashboard'))['data']['upcoming_followups']);
    }

    public function testRecentLeadsAreLastFiveByUpdatedAt(): void
    {
        $ids = [];

        for ($i = 1; $i <= 6; $i++) {
            $lead  = $this->createLead($this->alice);
            $ids[] = $lead['id'];
            $this->db->table('leads')->where('id', $lead['id'])->update(['updated_at' => date('Y-m-d H:i:s', strtotime("-{$i} hours"))]);
        }

        $recent = $this->json($this->api($this->alice, 'GET', 'dashboard'))['data']['recent_leads'];

        $this->assertSame(array_slice($ids, 0, 5), array_column($recent, 'id'));
        $this->assertArrayHasKey('status_name', $recent[0]);
    }
}
