<?php

namespace Tests\Feature;

use App\Models\LeadModel;
use OpenSpout\Common\Entity\Row;
use OpenSpout\Reader\XLSX\Reader;
use OpenSpout\Writer\XLSX\Writer;
use Tests\Support\ApiTestCase;

/**
 * @internal
 */
final class XlsxImportExportTest extends ApiTestCase
{
    private const XLSX_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

    private const HEADER = ['name', 'country_code', 'phone', 'status'];

    public function testImportSavesValidRowsAndReportsTheRest(): void
    {
        $this->createLead($this->bob, ['country_code' => '+91', 'phone' => '9000000555']);

        $summary = $this->json($this->uploadXlsx($this->admin, [
            self::HEADER,
            ['Asha Rao', '+91', '9811100001', 'New'],
            ['Dev Patel', '91', '98111 00002', 'contacted'],
            ['', '+91', '9811100003', 'New'],
            ['Bad Phone', '+91', '12ab', 'New'],
            ['Bad Status', '+91', '9811100005', 'Imaginary'],
            ['Existing', '+91', '9000000555', 'New'],
            ['In File Dup', '+91', '9811100001', 'New'],
            [],
            ['Last Good', '+44', '7700900001', 'Interested'],
        ]))['data'];

        $this->assertSame(8, $summary['total']);
        $this->assertSame(3, $summary['success']);
        $this->assertSame(5, $summary['failed']);
        $this->assertFalse($summary['errors_truncated']);

        $errors = [];
        foreach ($summary['errors'] as $error) {
            $errors[$error['row']][$error['field']] = $error['message'];
        }

        $this->assertSame([4, 5, 6, 7, 8], array_keys($errors));
        $this->assertArrayHasKey('name', $errors[4]);
        $this->assertArrayHasKey('phone', $errors[5]);
        $this->assertArrayHasKey('status', $errors[6]);
        $this->assertArrayHasKey('phone', $errors[7]);
        $this->assertArrayHasKey('phone', $errors[8]);

        $saved = model(LeadModel::class)->where('created_by', $this->admin['id'])->orderBy('id')->findAll();
        $this->assertSame(['Asha Rao', 'Dev Patel', 'Last Good'], array_column($saved, 'name'));
        $this->assertSame('9811100002', $saved[1]['phone']);
        $this->assertSame($this->statusId('Contacted'), $saved[1]['status_id']);
    }

    public function testNumericCellsAreReadAsDigits(): void
    {
        $summary = $this->json($this->uploadXlsx($this->admin, [
            self::HEADER,
            ['Whole Number', 91, 9811100001, 'New'],
            ['Fifteen Digits', '+1', 123456789012345, 'New'],
            ['Float Cell', '+44', 7700900001.0, 'New'],
        ]))['data'];

        $this->assertSame(3, $summary['success']);

        $saved = model(LeadModel::class)->orderBy('id')->findAll();
        $this->assertSame(['+91', '+1', '+44'], array_column($saved, 'country_code'));
        $this->assertSame(['9811100001', '123456789012345', '7700900001'], array_column($saved, 'phone'));
    }

    public function testOnlyTheFirstSheetIsRead(): void
    {
        $path   = tempnam(sys_get_temp_dir(), 'lms');
        $writer = new Writer();
        $writer->openToFile($path);
        $writer->addRow(Row::fromValues(self::HEADER));
        $writer->addRow(Row::fromValues(['First Sheet', '+91', '9811100001', 'New']));
        $writer->addNewSheetAndMakeItCurrent();
        $writer->addRow(Row::fromValues(['Second Sheet', '+91', '9811100002', 'New']));
        $writer->close();
        $contents = file_get_contents($path);
        unlink($path);

        $summary = $this->json($this->uploadFile($this->admin, $contents, 'leads.xlsx', self::XLSX_TYPE))['data'];

        $this->assertSame(1, $summary['total']);
        $this->assertSame(['First Sheet'], array_column(model(LeadModel::class)->findAll(), 'name'));
    }

    public function testHeaderOnlyWorkbookImportsNothing(): void
    {
        $summary = $this->json($this->uploadXlsx($this->admin, [self::HEADER]))['data'];

        $this->assertSame(['total' => 0, 'success' => 0, 'failed' => 0, 'errors' => [], 'errors_truncated' => false], $summary);
    }

    public function testMissingHeaderColumnIsRejected(): void
    {
        $response = $this->uploadXlsx($this->admin, [['name', 'phone'], ['Asha', '9811100001']]);

        $response->assertStatus(422);
        $this->assertStringContainsString('country_code', $this->json($response)['errors']['file']);
    }

    /**
     * @dataProvider unreadableWorkbooks
     */
    public function testFilesThatAreNotWorkbooksAreRejectedCleanly(string $contents): void
    {
        $response = $this->uploadFile($this->admin, $contents, 'leads.xlsx', self::XLSX_TYPE);

        $response->assertStatus(422);
        $this->assertArrayHasKey('file', $this->json($response)['errors']);
        $this->assertSame(0, model(LeadModel::class)->countAllResults());
    }

    /**
     * @return iterable<string, array{string}>
     */
    public static function unreadableWorkbooks(): iterable
    {
        yield 'empty file'            => [''];
        yield 'csv renamed to xlsx'   => ["name,country_code,phone,status\nAsha,+91,9811100001,New\n"];
        yield 'zip signature only'    => ["PK\x03\x04"];
        yield 'zip signature + noise' => ["PK\x03\x04" . str_repeat("\x07garbage", 400)];
    }

    public function testWorkbookRenamedToCsvIsRejected(): void
    {
        $response = $this->uploadFile($this->admin, $this->xlsxContents([self::HEADER, ['Asha', '+91', '9811100001', 'New']]), 'leads.csv', 'text/csv');

        $response->assertStatus(422);
        $this->assertArrayHasKey('file', $this->json($response)['errors']);
    }

    public function testTruncatedWorkbookIsRejectedWithoutServerError(): void
    {
        $contents = $this->xlsxContents(array_merge([self::HEADER], array_fill(0, 50, ['Asha', '+91', '9811100001', 'New'])));

        $response = $this->uploadFile($this->admin, substr($contents, 0, (int) (strlen($contents) / 2)), 'leads.xlsx', self::XLSX_TYPE);

        $response->assertStatus(422);
        $this->assertSame(0, model(LeadModel::class)->countAllResults());
    }

    public function testOtherExtensionsAreStillRejected(): void
    {
        $this->uploadFile($this->admin, $this->xlsxContents([self::HEADER]), 'leads.xls', 'application/vnd.ms-excel')->assertStatus(422);
        $this->uploadFile($this->admin, $this->xlsxContents([self::HEADER]), 'leads.zip', 'application/zip')->assertStatus(422);
    }

    public function testNonAdminCannotImportWorkbooks(): void
    {
        $this->uploadXlsx($this->alice, [self::HEADER])->assertStatus(403);
    }

    public function testExportAsXlsxHasTheRightHeadersAndStringCells(): void
    {
        $this->createLead($this->alice, ['name' => 'Asha Rao', 'country_code' => '+91', 'phone' => '0123456789']);

        $response = $this->api($this->admin, 'GET', 'leads/export', ['format' => 'xlsx']);

        $rows = $this->readXlsx($this->downloadBody($response));

        $response->assertStatus(200);
        $this->assertSame(self::XLSX_TYPE, $response->response()->getHeaderLine('Content-Type'));
        $this->assertMatchesRegularExpression('/^attachment; filename="leads-\d{8}-\d{6}\.xlsx"/', $response->response()->getHeaderLine('Content-Disposition'));

        $this->assertSame(['id', 'name', 'country_code', 'phone', 'status', 'created_by', 'created_at', 'updated_at'], $rows[0]);
        $this->assertCount(2, $rows);
        $this->assertSame(['Asha Rao', '+91', '0123456789', 'New', 'Alice'], array_slice($rows[1], 1, 5));

        foreach ($rows[1] as $cell) {
            $this->assertIsString($cell);
        }
    }

    public function testExportKeepsFormulaLookingTextAsPlainText(): void
    {
        $this->createLead($this->alice, ['name' => '=HYPERLINK("http://evil.example")']);
        $this->createLead($this->alice, ['name' => '@SUM(A1)']);

        $rows = $this->readXlsx($this->downloadBody($this->api($this->admin, 'GET', 'leads/export', ['format' => 'xlsx'])));

        $this->assertSame(['=HYPERLINK("http://evil.example")', '@SUM(A1)'], array_column(array_slice($rows, 1), 1));
    }

    public function testExportHonoursSearchAndStatusFiltersAndScope(): void
    {
        $this->createLead($this->alice, ['name' => 'Keep Me', 'status_id' => $this->statusId('Contacted')]);
        $this->createLead($this->alice, ['name' => 'Keep Me Too', 'status_id' => $this->statusId('New')]);
        $this->createLead($this->bob, ['name' => 'Different', 'status_id' => $this->statusId('Contacted')]);

        $names = fn (array $query): array => array_column(array_slice($this->readXlsx($this->downloadBody($this->api($this->admin, 'GET', 'leads/export', $query + ['format' => 'xlsx']))), 1), 1);

        $this->assertCount(3, $names([]));
        $this->assertEqualsCanonicalizing(['Keep Me', 'Keep Me Too'], $names(['search' => 'keep']));
        $this->assertSame(['Keep Me'], $names(['search' => 'keep', 'status_id' => $this->statusId('Contacted')]));
    }

    public function testExportedWorkbookImportsCleanly(): void
    {
        $this->createLead($this->alice, ['name' => 'Asha Rao', 'phone' => '9811100001']);
        $this->createLead($this->bob, ['name' => 'Dev, "D" Patel', 'country_code' => '+44', 'phone' => '7700900001', 'status_id' => $this->statusId('Contacted')]);
        $exported = $this->downloadBody($this->api($this->admin, 'GET', 'leads/export', ['format' => 'xlsx']));
        $this->db->table('leads')->emptyTable();

        $summary = $this->json($this->uploadFile($this->admin, $exported, 'leads.xlsx', self::XLSX_TYPE))['data'];

        $this->assertSame(['total' => 2, 'success' => 2, 'failed' => 0, 'errors' => [], 'errors_truncated' => false], $summary);
        $this->assertSame(['Asha Rao', 'Dev, "D" Patel'], array_column(model(LeadModel::class)->orderBy('id')->findAll(), 'name'));
    }

    public function testExportReadsEveryLeadAcrossChunks(): void
    {
        $now  = date('Y-m-d H:i:s');
        $rows = [];

        for ($i = 1; $i <= 2050; $i++) {
            $rows[] = ['name' => "Lead {$i}", 'country_code' => '+91', 'phone' => (string) (7000000000 + $i), 'status_id' => $this->statusId('New'), 'created_by' => $this->alice['id'], 'created_at' => $now, 'updated_at' => $now];
        }

        $this->db->table('leads')->insertBatch($rows);

        $xlsx = $this->readXlsx($this->downloadBody($this->api($this->admin, 'GET', 'leads/export', ['format' => 'xlsx'])));
        $csv  = $this->downloadBody($this->api($this->admin, 'GET', 'leads/export', ['format' => 'csv']));

        $this->assertCount(2051, $xlsx);
        $this->assertSame(2051, substr_count($csv, "\r\n"));
        $this->assertSame('Lead 2050', $xlsx[2050][1]);
        $this->assertSame('Lead 1001', $xlsx[1001][1]);
    }

    public function testFormatDefaultsToCsvAndIsCaseInsensitive(): void
    {
        $this->createLead($this->alice);

        $this->assertStringContainsString('text/csv', $this->api($this->admin, 'GET', 'leads/export')->response()->getHeaderLine('Content-Type'));
        $this->assertStringContainsString('text/csv', $this->api($this->admin, 'GET', 'leads/export', ['format' => 'csv'])->response()->getHeaderLine('Content-Type'));
        $this->assertSame(self::XLSX_TYPE, $this->api($this->admin, 'GET', 'leads/export', ['format' => 'XLSX'])->response()->getHeaderLine('Content-Type'));
    }

    /**
     * @dataProvider invalidFormats
     *
     * @param array<string, mixed> $query
     */
    public function testUnknownFormatIsRejected(array $query): void
    {
        $response = $this->api($this->admin, 'GET', 'leads/export', $query);

        $response->assertStatus(422);
        $this->assertArrayHasKey('format', $this->json($response)['errors']);
    }

    /**
     * @return iterable<string, array{array<string, mixed>}>
     */
    public static function invalidFormats(): iterable
    {
        yield 'pdf'    => [['format' => 'pdf']];
        yield 'empty'  => [['format' => '']];
        yield 'xls'    => [['format' => 'xls']];
        yield 'array'  => [['format' => ['xlsx']]];
    }

    public function testNonAdminCannotExport(): void
    {
        $this->api($this->alice, 'GET', 'leads/export', ['format' => 'xlsx'])->assertStatus(403);
        $this->api(null, 'GET', 'leads/export', ['format' => 'xlsx'])->assertStatus(401);
    }

    /**
     * @param list<list<string|int|float>> $rows
     */
    private function uploadXlsx(?array $user, array $rows): \CodeIgniter\Test\TestResponse
    {
        return $this->uploadFile($user, $this->xlsxContents($rows), 'leads.xlsx', self::XLSX_TYPE);
    }

    /**
     * @param list<list<string|int|float>> $rows
     */
    private function xlsxContents(array $rows): string
    {
        $path   = tempnam(sys_get_temp_dir(), 'lms');
        $writer = new Writer();
        $writer->openToFile($path);

        foreach ($rows as $row) {
            $writer->addRow(Row::fromValues($row, detectFormulas: false));
        }

        $writer->close();
        $contents = file_get_contents($path);
        unlink($path);

        return $contents;
    }

    /**
     * @return list<list<mixed>>
     */
    private function readXlsx(string $contents): array
    {
        $path = tempnam(sys_get_temp_dir(), 'lms');
        file_put_contents($path, $contents);

        $reader = new Reader();
        $reader->open($path);
        $rows = [];

        foreach ($reader->getSheetIterator() as $sheet) {
            foreach ($sheet->getRowIterator() as $row) {
                $rows[] = $row->toArray();
            }

            break;
        }

        $reader->close();
        unlink($path);

        return $rows;
    }
}
