<?php

namespace Tests\Feature;

use App\Models\LeadModel;
use App\Models\LeadStatusModel;
use CodeIgniter\Config\Factories;
use Config\Services;
use Tests\Support\ApiTestCase;

/**
 * @internal
 */
final class ImportExportTest extends ApiTestCase
{
    private const HEADER = "name,country_code,phone,status\n";

    public function testImportSavesValidRowsAndReportsTheRest(): void
    {
        $this->createLead($this->bob, ['country_code' => '+91', 'phone' => '9000000555']);

        $csv = self::HEADER
            . "Asha Rao,+91,9811100001,New\n"
            . "Dev Patel,91,98111 00002,contacted\n"
            . ",+91,9811100003,New\n"
            . "No Phone,+91,,New\n"
            . "Bad Phone,+91,12ab,New\n"
            . "Bad Code,+12345,9811100004,New\n"
            . "Bad Status,+91,9811100005,Imaginary\n"
            . "Existing,+91,9000000555,New\n"
            . "In File Dup,+91,9811100001,New\n"
            . "\n"
            . "Last Good,+44,7700900001,Interested\n";

        $response = $this->uploadCsv($this->admin, $csv);

        $response->assertStatus(200);
        $summary = $this->json($response)['data'];
        $this->assertSame(10, $summary['total']);
        $this->assertSame(3, $summary['success']);
        $this->assertSame(7, $summary['failed']);

        $errors = [];
        foreach ($summary['errors'] as $error) {
            $errors[$error['row']][$error['field']] = $error['message'];
        }

        $this->assertArrayHasKey('name', $errors[4]);
        $this->assertArrayHasKey('phone', $errors[5]);
        $this->assertArrayHasKey('phone', $errors[6]);
        $this->assertArrayHasKey('country_code', $errors[7]);
        $this->assertArrayHasKey('status', $errors[8]);
        $this->assertArrayHasKey('phone', $errors[9]);
        $this->assertArrayHasKey('phone', $errors[10]);
        $this->assertArrayNotHasKey(12, $errors);

        $saved = model(LeadModel::class)->where('created_by', $this->admin['id'])->orderBy('id')->findAll();
        $this->assertSame(['Asha Rao', 'Dev Patel', 'Last Good'], array_column($saved, 'name'));
        $this->assertSame(['+91', '+91', '+44'], array_column($saved, 'country_code'));
        $this->assertSame('9811100002', $saved[1]['phone']);
        $this->assertSame($this->statusId('Contacted'), $saved[1]['status_id']);
    }

    public function testInactiveStatusNameIsRejectedOnImport(): void
    {
        model(LeadStatusModel::class)->update($this->statusId('Converted'), ['is_active' => 0]);

        $summary = $this->json($this->uploadCsv($this->admin, self::HEADER . "Someone,+91,9811100010,Converted\n"))['data'];

        $this->assertSame(0, $summary['success']);
        $this->assertSame('status', $summary['errors'][0]['field']);
    }

    public function testHeaderIsValidatedCaseInsensitivelyAndExtraColumnsAreIgnored(): void
    {
        $csv = "\xEF\xBB\xBFName, Phone ,COUNTRY_CODE,Status,notes\nAsha,9811100020,+91,New,hello\n";

        $this->assertSame(1, $this->json($this->uploadCsv($this->admin, $csv))['data']['success']);
    }

    public function testMissingHeaderColumnIsRejected(): void
    {
        $response = $this->uploadCsv($this->admin, "name,phone\nAsha,9811100020\n");

        $response->assertStatus(422);
        $this->assertStringContainsString('country_code', $this->json($response)['errors']['file']);
    }

    public function testEmptyFileIsRejected(): void
    {
        $this->uploadCsv($this->admin, '')->assertStatus(422);
    }

    public function testOnlyCsvFilesAreAccepted(): void
    {
        $this->uploadCsv($this->admin, self::HEADER, 'leads.txt')->assertStatus(422);
    }

    public function testFilesOverTwoMegabytesAreRejected(): void
    {
        $response = $this->uploadCsv($this->admin, self::HEADER . str_repeat("Name,+91,9811100099,New\n", 100000));

        $response->assertStatus(422);
        $this->assertArrayHasKey('file', $this->json($response)['errors']);
    }

    public function testImportWithoutFileIsRejected(): void
    {
        $this->api($this->admin, 'POST', 'leads/import', [], '')->assertStatus(422);
        $this->api($this->admin, 'POST', 'leads/import', ['file' => 'x'])->assertStatus(422);
    }

    public function testReportedErrorsAreCappedButCountsStayAccurate(): void
    {
        $csv = self::HEADER . str_repeat("Bad Phone,+91,12ab,New\n", 250) . "Good One,+91,9811100001,New\n";

        $summary = $this->json($this->uploadCsv($this->admin, $csv))['data'];

        $this->assertSame(251, $summary['total']);
        $this->assertSame(1, $summary['success']);
        $this->assertSame(250, $summary['failed']);
        $this->assertCount(200, $summary['errors']);
        $this->assertTrue($summary['errors_truncated']);
        $this->assertSame(2, $summary['errors'][0]['row']);
        $this->assertSame(201, $summary['errors'][199]['row']);
    }

    public function testExactlyTheCapIsNotReportedAsTruncated(): void
    {
        $summary = $this->json($this->uploadCsv($this->admin, self::HEADER . str_repeat("Bad Phone,+91,12ab,New\n", 200)))['data'];

        $this->assertCount(200, $summary['errors']);
        $this->assertFalse($summary['errors_truncated']);
    }

    public function testBinaryFileRenamedToCsvIsRejected(): void
    {
        $this->uploadCsv($this->admin, "name,country_code,phone,status\n\0\0\0binary", 'leads.csv')->assertStatus(422);
    }

    public function testExportIsCsvWithExpectedColumns(): void
    {
        $this->createLead($this->alice, ['name' => 'Asha Rao', 'country_code' => '+91', 'phone' => '9811100001']);

        $response = $this->api($this->admin, 'GET', 'leads/export');

        $rows = $this->parseCsv($this->downloadBody($response));

        $response->assertStatus(200);
        $this->assertSame('text/csv; charset=utf-8', $response->response()->getHeaderLine('Content-Type'));
        $this->assertMatchesRegularExpression('/^attachment; filename="leads-\d{8}-\d{6}\.csv"/', $response->response()->getHeaderLine('Content-Disposition'));
        $this->assertSame(['id', 'name', 'country_code', 'phone', 'status', 'created_by', 'created_at', 'updated_at'], $rows[0]);
        $this->assertSame('Asha Rao', $rows[1][1]);
        $this->assertSame('9811100001', $rows[1][3]);
        $this->assertSame('New', $rows[1][4]);
        $this->assertSame('Alice', $rows[1][5]);
    }

    public function testExportHonoursSearchAndStatusFilters(): void
    {
        $this->createLead($this->alice, ['name' => 'Keep Me', 'status_id' => $this->statusId('Contacted')]);
        $this->createLead($this->alice, ['name' => 'Keep Me Too', 'status_id' => $this->statusId('New')]);
        $this->createLead($this->bob, ['name' => 'Different', 'status_id' => $this->statusId('Contacted')]);

        $names = fn (array $query): array => array_column(array_slice($this->parseCsv($this->downloadBody($this->api($this->admin, 'GET', 'leads/export', $query))), 1), 1);

        $this->assertCount(3, $names([]));
        $this->assertEqualsCanonicalizing(['Keep Me', 'Keep Me Too'], $names(['search' => 'keep']));
        $this->assertSame(['Keep Me'], $names(['search' => 'keep', 'status_id' => $this->statusId('Contacted')]));
    }

    public function testExportNeutralisesFormulasInFreeTextColumnsOnly(): void
    {
        $this->createLead($this->alice, ['name' => '=HYPERLINK("http://evil.example")']);
        $this->createLead($this->alice, ['name' => '@SUM(A1)']);
        $this->createLead($this->alice, ['name' => '-2+3']);
        $this->createLead($this->alice, ['name' => 'Normal, "quoted" name']);
        $this->createLead($this->alice, ['name' => '=cmd', 'country_code' => '+91']);

        $rows = array_slice($this->parseCsv($this->downloadBody($this->api($this->admin, 'GET', 'leads/export'))), 1);

        $this->assertSame(["'=HYPERLINK(\"http://evil.example\")", "'@SUM(A1)", "'-2+3", 'Normal, "quoted" name', "'=cmd"], array_column($rows, 1));
        $this->assertSame(['+91'], array_values(array_unique(array_column($rows, 2))));
        $this->assertMatchesRegularExpression('/^\d+$/', $rows[0][0]);
        $this->assertMatchesRegularExpression('/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/', $rows[0][6]);
    }

    public function testExportNeutralisesStatusAndCreatorNames(): void
    {
        $creator = $this->createUser('=Mallory', 'mallory@test.local');
        $status  = model(LeadStatusModel::class)->insert(['name' => '+Hot', 'sort_order' => 9, 'is_active' => 1]);
        $this->createLead($creator, ['status_id' => $status]);

        $row = $this->parseCsv($this->downloadBody($this->api($this->admin, 'GET', 'leads/export')))[1];

        $this->assertSame("'+Hot", $row[4]);
        $this->assertSame("'=Mallory", $row[5]);
    }

    public function testExportedFileImportsCleanly(): void
    {
        $this->createLead($this->alice, ['name' => 'Asha Rao', 'phone' => '9811100001']);
        $this->createLead($this->bob, ['name' => 'Dev, "D" Patel', 'country_code' => '+44', 'phone' => '7700900001', 'status_id' => $this->statusId('Contacted')]);
        $exported = $this->downloadBody($this->api($this->admin, 'GET', 'leads/export'));
        $this->db->table('leads')->emptyTable();

        $summary = $this->json($this->uploadCsv($this->admin, $exported))['data'];

        $this->assertSame(['total' => 2, 'success' => 2, 'failed' => 0, 'errors' => [], 'errors_truncated' => false], $summary);
        $saved = model(LeadModel::class)->orderBy('id')->findAll();
        $this->assertSame(['Asha Rao', 'Dev, "D" Patel'], array_column($saved, 'name'));
        $this->assertSame(['+91', '+44'], array_column($saved, 'country_code'));
        $this->assertSame([$this->statusId('New'), $this->statusId('Contacted')], array_column($saved, 'status_id'));
    }

    public function testWindowsEncodedFileIsConvertedInsteadOfFailing(): void
    {
        $csv = mb_convert_encoding(self::HEADER . "José Müller,+91,9811100030,New\nZoë,+91,9811100031,New\n", 'Windows-1252', 'UTF-8');
        $this->assertFalse(mb_check_encoding($csv, 'UTF-8'));

        $summary = $this->json($this->uploadCsv($this->admin, $csv))['data'];

        $this->assertSame(2, $summary['success']);
        $this->assertSame(['José Müller', 'Zoë'], array_column(model(LeadModel::class)->orderBy('id')->findAll(), 'name'));
    }

    public function testPhoneTakenByAnotherRequestDuringImportBecomesARowError(): void
    {
        $competing = ['name' => 'Racer', 'country_code' => '+91', 'phone' => '9811100002', 'status_id' => $this->statusId('New'), 'created_by' => $this->bob['id']];

        Factories::injectMock('models', LeadModel::class, new class ($competing) extends LeadModel {
            /** @param array<string, mixed> $competing */
            public function __construct(private readonly array $competing)
            {
                parent::__construct();
            }

            public function insert($row = null, bool $returnID = true)
            {
                if (($row['phone'] ?? '') === $this->competing['phone']) {
                    parent::insert($this->competing);
                }

                return parent::insert($row, $returnID);
            }
        });
        Services::resetSingle('leadImport');
        Services::resetSingle('leadValidator');

        $summary = $this->json($this->uploadCsv($this->admin, self::HEADER . "First,+91,9811100001,New\nSecond,+91,9811100002,New\nThird,+91,9811100003,New\n"))['data'];

        $this->assertSame(3, $summary['total']);
        $this->assertSame(2, $summary['success']);
        $this->assertSame(1, $summary['failed']);
        $this->assertSame([['row' => 3, 'field' => 'phone', 'message' => 'A lead with this phone number already exists.']], $summary['errors']);
        $this->assertFalse($summary['errors_truncated']);
        $this->assertSame(['First', 'Racer', 'Third'], array_column(model(LeadModel::class)->orderBy('id')->findAll(), 'name'));
    }

    public function testFailureMidImportRollsBackEveryRow(): void
    {
        Factories::injectMock('models', LeadModel::class, new class () extends LeadModel {
            public function insert($row = null, bool $returnID = true)
            {
                if (($row['name'] ?? '') === 'Boom') {
                    throw new \RuntimeException('simulated failure');
                }

                return parent::insert($row, $returnID);
            }
        });
        Services::resetSingle('leadImport');
        Services::resetSingle('leadValidator');

        try {
            $this->uploadCsv($this->admin, self::HEADER . "First,+91,9811100001,New\nBoom,+91,9811100002,New\n");
            $this->fail('The import should have failed.');
        } catch (\RuntimeException $e) {
            $this->assertSame('simulated failure', $e->getMessage());
        }

        $this->assertSame(0, model(LeadModel::class)->countAllResults());
    }

    /**
     * @return list<list<string>>
     */
    private function parseCsv(string $body): array
    {
        $body = preg_replace('/^\xEF\xBB\xBF/', '', $body);
        $rows = [];
        $stream = fopen('php://temp', 'w+b');
        fwrite($stream, $body);
        rewind($stream);

        while (($row = fgetcsv($stream, null, ',', '"', '')) !== false) {
            $rows[] = $row;
        }

        fclose($stream);

        return $rows;
    }
}
