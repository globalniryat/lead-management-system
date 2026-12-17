<?php

namespace Tests\Feature;

use App\Models\LeadModel;
use App\Models\LeadStatusModel;
use App\Models\LeadUpdateModel;
use CodeIgniter\Config\Factories;
use CodeIgniter\Exceptions\PageNotFoundException;
use Tests\Support\ApiTestCase;

/**
 * @internal
 */
final class LeadTest extends ApiTestCase
{
    /**
     * @return array<string, mixed>
     */
    private function validPayload(array $overrides = []): array
    {
        return $overrides + [
            'name'         => 'Priya Nair',
            'country_code' => '+91',
            'phone'        => '9876543210',
            'status_id'    => $this->statusId('New'),
        ];
    }

    public function testCreateLeadStoresOwnerFromTokenAndReturnsFullObject(): void
    {
        $response = $this->api($this->alice, 'POST', 'leads', $this->validPayload(['created_by' => $this->bob['id']]));

        $response->assertStatus(201);
        $lead = $this->json($response)['data'];
        $this->assertSame($this->alice['id'], $lead['created_by']);
        $this->assertSame('Alice', $lead['created_by_name']);
        $this->assertSame('New', $lead['status_name']);
        $this->assertSame('+91', $lead['country_code']);
        $this->assertSame('9876543210', $lead['phone']);
    }

    public function testCountryCodeAndPhoneAreNormalised(): void
    {
        $response = $this->api($this->alice, 'POST', 'leads', $this->validPayload(['country_code' => '91', 'phone' => '98765 43-210']));

        $response->assertStatus(201);
        $lead = $this->json($response)['data'];
        $this->assertSame('+91', $lead['country_code']);
        $this->assertSame('9876543210', $lead['phone']);
    }

    /**
     * @dataProvider invalidPayloads
     */
    public function testCreateValidation(array $overrides, string $field): void
    {
        $response = $this->api($this->alice, 'POST', 'leads', $this->validPayload($overrides));

        $response->assertStatus(422);
        $body = $this->json($response);
        $this->assertSame('Validation failed', $body['message']);
        $this->assertArrayHasKey($field, $body['errors']);
    }

    /**
     * @return iterable<string, array{array<string, mixed>, string}>
     */
    public static function invalidPayloads(): iterable
    {
        yield 'missing name'         => [['name' => ''], 'name'];
        yield 'name too long'        => [['name' => str_repeat('a', 151)], 'name'];
        yield 'bad country code'     => [['country_code' => '+12345'], 'country_code'];
        yield 'letters in country'   => [['country_code' => 'IN'], 'country_code'];
        yield 'phone too short'      => [['phone' => '12345'], 'phone'];
        yield 'phone too long'       => [['phone' => '1234567890123456'], 'phone'];
        yield 'phone has letters'    => [['phone' => '98765abc10'], 'phone'];
        yield 'unknown status'       => [['status_id' => 9999], 'status_id'];
        yield 'missing status'       => [['status_id' => ''], 'status_id'];
    }

    public function testMalformedJsonBodyIsReportedAsValidationErrors(): void
    {
        $response = $this->withHeaders(['Authorization' => 'Bearer ' . service('jwt')->issue($this->alice['id'])])
            ->withBodyFormat('json')
            ->withBody('{not json')
            ->call('POST', '/api/v1/leads');

        $response->assertStatus(422);
        $this->assertArrayHasKey('name', $this->json($response)['errors']);
    }

    public function testInactiveStatusIsRejected(): void
    {
        $inactive = $this->statusId('Converted');
        model(LeadStatusModel::class)->update($inactive, ['is_active' => 0]);

        $response = $this->api($this->alice, 'POST', 'leads', $this->validPayload(['status_id' => $inactive]));

        $response->assertStatus(422);
        $this->assertArrayHasKey('status_id', $this->json($response)['errors']);
    }

    public function testDuplicatePhoneIsRejectedEvenAcrossUsers(): void
    {
        $this->createLead($this->bob, ['country_code' => '+91', 'phone' => '9876543210']);

        $response = $this->api($this->alice, 'POST', 'leads', $this->validPayload());

        $response->assertStatus(422);
        $this->assertArrayHasKey('phone', $this->json($response)['errors']);
    }

    public function testSamePhoneWithDifferentCountryCodeIsAllowed(): void
    {
        $this->createLead($this->bob, ['country_code' => '+91', 'phone' => '9876543210']);

        $this->api($this->alice, 'POST', 'leads', $this->validPayload(['country_code' => '+1']))->assertStatus(201);
    }

    public function testUpdateKeepsOwnPhoneButRejectsDuplicates(): void
    {
        $mine  = $this->createLead($this->alice, ['phone' => '9000000001']);
        $other = $this->createLead($this->alice, ['phone' => '9000000002']);

        $this->api($this->alice, 'PUT', 'leads/' . $mine['id'], $this->validPayload(['phone' => '9000000001', 'name' => 'Renamed']))
            ->assertStatus(200);
        $this->assertSame('Renamed', model(LeadModel::class)->find($mine['id'])['name']);

        $response = $this->api($this->alice, 'PUT', 'leads/' . $mine['id'], $this->validPayload(['phone' => $other['phone']]));
        $response->assertStatus(422);
        $this->assertArrayHasKey('phone', $this->json($response)['errors']);
    }

    public function testShowReturnsOwnLead(): void
    {
        $lead = $this->createLead($this->alice);

        $response = $this->api($this->alice, 'GET', 'leads/' . $lead['id']);

        $response->assertStatus(200);
        $this->assertSame($lead['id'], $this->json($response)['data']['id']);
    }

    public function testMissingLeadIs404(): void
    {
        $this->api($this->admin, 'GET', 'leads/999999')->assertStatus(404);
    }

    public function testDeleteRemovesLeadAndItsUpdates(): void
    {
        $lead = $this->createLead($this->alice);
        $this->api($this->alice, 'POST', 'leads/' . $lead['id'] . '/updates', ['status_id' => $this->statusId('Contacted'), 'message' => 'Called'])
            ->assertStatus(201);

        $response = $this->api($this->alice, 'DELETE', 'leads/' . $lead['id']);

        $response->assertStatus(200);
        $this->assertSame(['id' => $lead['id']], $this->json($response)['data']);
        $this->assertNull(model(LeadModel::class)->find($lead['id']));
        $this->assertSame(0, model(LeadUpdateModel::class)->where('lead_id', $lead['id'])->countAllResults());
    }

    public function testPaginationMeta(): void
    {
        for ($i = 0; $i < 25; $i++) {
            $this->createLead($this->alice);
        }

        $body = $this->json($this->api($this->alice, 'GET', 'leads', ['page' => 3, 'per_page' => 10]));

        $this->assertCount(5, $body['data']);
        $this->assertSame(['current_page' => 3, 'per_page' => 10, 'total' => 25, 'total_pages' => 3], $body['meta']);
    }

    public function testPerPageIsCappedAndDefaultsToTen(): void
    {
        $this->createLead($this->alice);

        $this->assertSame(100, $this->json($this->api($this->alice, 'GET', 'leads', ['per_page' => 5000]))['meta']['per_page']);
        $this->assertSame(10, $this->json($this->api($this->alice, 'GET', 'leads'))['meta']['per_page']);
    }

    public function testListIsNewestFirst(): void
    {
        $first  = $this->createLead($this->alice);
        $second = $this->createLead($this->alice);

        $ids = array_column($this->json($this->api($this->alice, 'GET', 'leads'))['data'], 'id');

        $this->assertSame([$second['id'], $first['id']], $ids);
    }

    public function testSearchMatchesNameAndPhoneAndStatusFilterCombines(): void
    {
        $match   = $this->createLead($this->alice, ['name' => 'Rajesh Kumar', 'phone' => '9811111111', 'status_id' => $this->statusId('Contacted')]);
        $other   = $this->createLead($this->alice, ['name' => 'Rajesh Khanna', 'phone' => '9822222222', 'status_id' => $this->statusId('New')]);
        $this->createLead($this->alice, ['name' => 'Someone Else', 'phone' => '9833333333']);

        $ids = fn (array $query): array => array_column($this->json($this->api($this->alice, 'GET', 'leads', $query))['data'], 'id');

        $this->assertEqualsCanonicalizing([$match['id'], $other['id']], $ids(['search' => 'rajesh']));
        $this->assertSame([$match['id']], $ids(['search' => 'rajesh', 'status_id' => $this->statusId('Contacted')]));
        $this->assertSame([$match['id']], $ids(['search' => '9811111111']));
        $this->assertSame([$match['id']], $ids(['search' => '+91 98111']));
        $this->assertSame([$match['id']], $ids(['search' => '919811111111']));
        $this->assertSame([], $ids(['search' => 'rajesh', 'status_id' => $this->statusId('Converted')]));
    }

    public function testSearchTreatsWildcardsLiterally(): void
    {
        $this->createLead($this->alice, ['name' => 'Realx Name']);
        $literal = $this->createLead($this->alice, ['name' => '100% Real_Name']);

        $ids = fn (string $term): array => array_column($this->json($this->api($this->alice, 'GET', 'leads', ['search' => $term]))['data'], 'id');

        $this->assertSame([$literal['id']], $ids('%'));
        $this->assertSame([$literal['id']], $ids('Real_'));
    }

    public function testSearchIsScopedToOwnLeads(): void
    {
        $this->createLead($this->bob, ['name' => 'Shared Surname']);

        $this->assertSame(0, $this->json($this->api($this->alice, 'GET', 'leads', ['search' => 'Shared']))['meta']['total']);
    }

    public function testSearchByDigitsOnlyLooksAtPhoneWhenTheTermLooksLikeAPhoneNumber(): void
    {
        $named = $this->createLead($this->alice, ['name' => 'Zzz1 Traders', 'phone' => '9100000000']);
        $this->createLead($this->alice, ['name' => 'Other', 'phone' => '9100000001']);
        $imp   = $this->createLead($this->alice, ['name' => 'Imp 2 Corp', 'phone' => '9100000003']);
        $this->createLead($this->alice, ['name' => 'Another', 'phone' => '9100000002']);

        $ids = fn (string $term): array => array_column($this->json($this->api($this->alice, 'GET', 'leads', ['search' => $term]))['data'], 'id');

        $this->assertSame([$named['id']], $ids('zzz1'));
        $this->assertSame([$imp['id']], $ids('Imp 2'));
        $this->assertCount(4, $ids('91000000'));
        $this->assertCount(1, $ids('(+91) 910-0000003'));
    }

    public function testInactiveCurrentStatusIsKeptWhenEditingALead(): void
    {
        $lead = $this->createLead($this->alice, ['status_id' => $this->statusId('Converted')]);
        model(LeadStatusModel::class)->update($this->statusId('Converted'), ['is_active' => 0]);
        model(LeadStatusModel::class)->update($this->statusId('Contacted'), ['is_active' => 0]);

        $unchanged = $this->validPayload(['phone' => $lead['phone'], 'name' => 'Renamed', 'status_id' => $lead['status_id']]);
        $this->api($this->alice, 'PUT', 'leads/' . $lead['id'], $unchanged)->assertStatus(200);
        $this->assertSame('Renamed', model(LeadModel::class)->find($lead['id'])['name']);

        $switched = $this->api($this->alice, 'PUT', 'leads/' . $lead['id'], ['status_id' => $this->statusId('Contacted')] + $unchanged);
        $switched->assertStatus(422);
        $this->assertArrayHasKey('status_id', $this->json($switched)['errors']);

        $this->api($this->alice, 'POST', 'leads', $this->validPayload(['status_id' => $lead['status_id']]))->assertStatus(422);
    }

    public function testOversizedIdsAreNotFoundRatherThanServerErrors(): void
    {
        $this->api($this->admin, 'GET', 'leads/999999999999999999')->assertStatus(404);
        $this->api($this->admin, 'PUT', 'leads/999999999999999999', $this->validPayload())->assertStatus(404);
        $this->api($this->admin, 'DELETE', 'leads/999999999999999999')->assertStatus(404);

        $this->expectException(PageNotFoundException::class);
        $this->api($this->admin, 'GET', 'leads/99999999999999999999');
    }

    public function testMalformedQueryParametersFallBackToDefaults(): void
    {
        $this->createLead($this->alice, ['name' => 'Findable']);

        $body = $this->json($this->api($this->alice, 'GET', 'leads', ['search' => ['a'], 'status_id' => ['1'], 'page' => ['2'], 'per_page' => ['x']]));
        $this->assertSame(1, $body['meta']['total']);
        $this->assertSame(['current_page' => 1, 'per_page' => 10], array_intersect_key($body['meta'], array_flip(['current_page', 'per_page'])));

        foreach ([['page' => 'abc'], ['page' => '99999999999999999999'], ['page' => '-4'], ['per_page' => 'abc'], ['per_page' => '0'], ['per_page' => '99999999999999999999']] as $query) {
            $meta = $this->json($this->api($this->alice, 'GET', 'leads', $query))['meta'];
            $this->assertSame(10, $meta['per_page']);
            $this->assertSame(1, $meta['current_page']);
        }

        $this->assertSame(100000, $this->json($this->api($this->alice, 'GET', 'leads', ['page' => '5000000']))['meta']['current_page']);
    }

    public function testConcurrentDuplicatePhoneOnCreateIsReportedAsAFieldError(): void
    {
        $competing = $this->validPayload(['created_by' => $this->bob['id']]);

        Factories::injectMock('models', LeadModel::class, new class ($competing) extends LeadModel {
            /** @param array<string, mixed> $competing */
            public function __construct(private readonly array $competing)
            {
                parent::__construct();
            }

            public function insert($row = null, bool $returnID = true)
            {
                parent::insert($this->competing);

                return parent::insert($row, $returnID);
            }
        });

        $response = $this->api($this->alice, 'POST', 'leads', $this->validPayload());

        $response->assertStatus(422);
        $this->assertArrayHasKey('phone', $this->json($response)['errors']);
    }

    public function testConcurrentDuplicatePhoneOnUpdateIsReportedAsAFieldError(): void
    {
        $lead      = $this->createLead($this->alice);
        $competing = $this->validPayload(['created_by' => $this->bob['id']]);

        Factories::injectMock('models', LeadModel::class, new class ($competing) extends LeadModel {
            /** @param array<string, mixed> $competing */
            public function __construct(private readonly array $competing)
            {
                parent::__construct();
            }

            public function update($id = null, $row = null): bool
            {
                parent::insert($this->competing);

                return parent::update($id, $row);
            }
        });

        $response = $this->api($this->alice, 'PUT', 'leads/' . $lead['id'], $this->validPayload());

        $response->assertStatus(422);
        $this->assertArrayHasKey('phone', $this->json($response)['errors']);
    }
}
