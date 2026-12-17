<?php

namespace Tests\Feature;

use App\Models\LeadModel;
use App\Models\LeadStatusModel;
use CodeIgniter\Exceptions\PageNotFoundException;
use Tests\Support\ApiTestCase;

/**
 * @internal
 */
final class LeadUpdateTest extends ApiTestCase
{
    /** @var array<string, mixed> */
    private array $lead;

    protected function setUp(): void
    {
        parent::setUp();

        $this->lead = $this->createLead($this->alice);
    }

    private function path(): string
    {
        return 'leads/' . $this->lead['id'] . '/updates';
    }

    public function testAddingAnUpdateAppendsHistoryAndSyncsLeadStatus(): void
    {
        $response = $this->api($this->alice, 'POST', $this->path(), [
            'status_id'             => $this->statusId('Follow-up'),
            'message'               => 'Asked to call next week',
            'next_interaction_date' => date('Y-m-d', strtotime('+7 days')),
        ]);

        $response->assertStatus(201);
        $update = $this->json($response)['data'];
        $this->assertSame($this->lead['id'], $update['lead_id']);
        $this->assertSame('Follow-up', $update['status_name']);
        $this->assertSame('Alice', $update['created_by_name']);
        $this->assertSame(date('Y-m-d', strtotime('+7 days')), $update['next_interaction_date']);

        $lead = $this->json($this->api($this->alice, 'GET', 'leads/' . $this->lead['id']))['data'];
        $this->assertSame('Follow-up', $lead['status_name']);
    }

    public function testHistoryIsNewestFirstAndKeepsEveryEntry(): void
    {
        foreach (['Contacted', 'Interested', 'Converted'] as $status) {
            $this->api($this->alice, 'POST', $this->path(), ['status_id' => $this->statusId($status), 'message' => "Moved to {$status}"])
                ->assertStatus(201);
        }

        $history = $this->json($this->api($this->alice, 'GET', $this->path()))['data'];

        $this->assertSame(['Converted', 'Interested', 'Contacted'], array_column($history, 'status_name'));
    }

    public function testNextInteractionDateIsOptional(): void
    {
        $response = $this->api($this->alice, 'POST', $this->path(), ['status_id' => $this->statusId('Contacted'), 'message' => 'Quick note']);

        $response->assertStatus(201);
        $this->assertNull($this->json($response)['data']['next_interaction_date']);
    }

    /**
     * @dataProvider invalidUpdates
     */
    public function testValidation(array $payload, string $field): void
    {
        $payload += ['status_id' => $this->statusId('Contacted'), 'message' => 'Valid message'];

        $response = $this->api($this->alice, 'POST', $this->path(), $payload);

        $response->assertStatus(422);
        $this->assertArrayHasKey($field, $this->json($response)['errors']);
    }

    /**
     * @return iterable<string, array{array<string, mixed>, string}>
     */
    public static function invalidUpdates(): iterable
    {
        yield 'message missing'  => [['message' => ''], 'message'];
        yield 'message too long' => [['message' => str_repeat('x', 2001)], 'message'];
        yield 'bad status'       => [['status_id' => 9999], 'status_id'];
        yield 'past date'        => [['next_interaction_date' => '2000-01-01'], 'next_interaction_date'];
        yield 'not a date'       => [['next_interaction_date' => 'tomorrow'], 'next_interaction_date'];
        yield 'impossible date'  => [['next_interaction_date' => '2099-02-30'], 'next_interaction_date'];
    }

    public function testFailedUpdateDoesNotChangeLeadStatus(): void
    {
        $this->api($this->alice, 'POST', $this->path(), ['status_id' => $this->statusId('Converted'), 'message' => ''])->assertStatus(422);

        $this->assertSame($this->statusId('New'), model(LeadModel::class)->find($this->lead['id'])['status_id']);
    }

    public function testTodayIsAcceptedAsNextInteractionDate(): void
    {
        $this->api($this->alice, 'POST', $this->path(), [
            'status_id' => $this->statusId('Contacted'), 'message' => 'Today', 'next_interaction_date' => gmdate('Y-m-d'),
        ])->assertStatus(201);
    }

    public function testYesterdayUtcIsAcceptedButOlderDatesAreNot(): void
    {
        $payload = ['status_id' => $this->statusId('Contacted'), 'message' => 'Local today west of UTC'];

        $this->api($this->alice, 'POST', $this->path(), $payload + ['next_interaction_date' => gmdate('Y-m-d', time() - DAY)])->assertStatus(201);
        $this->api($this->alice, 'POST', $this->path(), $payload + ['next_interaction_date' => gmdate('Y-m-d', time() - 2 * DAY)])->assertStatus(422);
    }

    public function testFollowUpWithUnchangedStatusWorksAfterThatStatusIsDeactivated(): void
    {
        $current = $this->lead['status_id'];
        model(LeadStatusModel::class)->update($current, ['is_active' => 0]);
        model(LeadStatusModel::class)->update($this->statusId('Contacted'), ['is_active' => 0]);

        $this->api($this->alice, 'POST', $this->path(), ['status_id' => $current, 'message' => 'Still the same status'])->assertStatus(201);

        $switched = $this->api($this->alice, 'POST', $this->path(), ['status_id' => $this->statusId('Contacted'), 'message' => 'Switch']);
        $switched->assertStatus(422);
        $this->assertArrayHasKey('status_id', $this->json($switched)['errors']);
    }

    public function testUpdatesCannotBeEditedOrDeleted(): void
    {
        foreach (['PUT', 'PATCH', 'DELETE'] as $method) {
            try {
                $this->api($this->alice, $method, $this->path() . '/1', ['message' => 'x'])->assertStatus(404);
            } catch (PageNotFoundException) {
                $this->addToAssertionCount(1);
            }
        }
    }
}
