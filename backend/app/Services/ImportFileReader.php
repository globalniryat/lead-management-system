<?php

namespace App\Services;

use DateTimeInterface;
use Generator;
use InvalidArgumentException;
use OpenSpout\Reader\XLSX\Options;
use OpenSpout\Reader\XLSX\Reader;
use Throwable;

/**
 * Reads an uploaded CSV or XLSX file as rows of strings, so the importer does not care which one it got.
 */
class ImportFileReader
{
    private const LEGACY_ENCODING = 'Windows-1252';

    private const ZIP_SIGNATURE = "PK\x03\x04";

    /**
     * Every row of the file (the first sheet of a workbook), blank rows included so that
     * row numbers match what the user sees. Files that are not valid UTF-8 are read as Windows-1252.
     *
     * @return Generator<int, list<string>>
     *
     * @throws InvalidArgumentException when the content is not a file of the given format
     */
    public function rows(string $path, SpreadsheetFormat $format): Generator
    {
        return match ($format) {
            SpreadsheetFormat::Csv  => $this->csvRows($path),
            SpreadsheetFormat::Xlsx => $this->xlsxRows($path),
        };
    }

    /**
     * @return Generator<int, list<string>>
     */
    private function csvRows(string $path): Generator
    {
        $contents = file_get_contents($path);

        if ($contents === false) {
            throw new InvalidArgumentException('The uploaded file could not be read.');
        }

        if (str_contains($contents, "\0") || str_starts_with($contents, self::ZIP_SIGNATURE)) {
            throw new InvalidArgumentException('The file is not a plain-text CSV file. Save it as CSV (UTF-8) and try again.');
        }

        if (! mb_check_encoding($contents, 'UTF-8')) {
            $contents = mb_convert_encoding($contents, 'UTF-8', self::LEGACY_ENCODING);
        }

        $handle = fopen('php://temp', 'w+b');
        fwrite($handle, $contents);
        rewind($handle);
        unset($contents);

        try {
            while (($cells = fgetcsv($handle, null, ',', '"', '')) !== false) {
                yield array_map(static fn ($cell): string => (string) $cell, $cells);
            }
        } finally {
            fclose($handle);
        }
    }

    /**
     * @return Generator<int, list<string>>
     */
    private function xlsxRows(string $path): Generator
    {
        $handle    = @fopen($path, 'rb');
        $signature = $handle === false ? '' : (string) fread($handle, strlen(self::ZIP_SIGNATURE));

        if ($handle !== false) {
            fclose($handle);
        }

        if ($signature !== self::ZIP_SIGNATURE) {
            throw new InvalidArgumentException('The file is not a valid .xlsx workbook.');
        }

        $reader = new Reader(new Options(SHOULD_PRESERVE_EMPTY_ROWS: true));

        try {
            $reader->open($path);

            foreach ($reader->getSheetIterator() as $sheet) {
                foreach ($sheet->getRowIterator() as $row) {
                    yield array_map($this->cellText(...), $row->toArray());
                }

                return;
            }
        } catch (Throwable $e) {
            throw new InvalidArgumentException('The file is not a valid .xlsx workbook.', 0, $e);
        } finally {
            $reader->close();
        }
    }

    /**
     * Spreadsheet apps store phone numbers as numbers: whole numbers are written out in full, without an exponent.
     */
    private function cellText(mixed $value): string
    {
        return match (true) {
            is_string($value)                   => $value,
            is_int($value)                      => (string) $value,
            is_float($value)                    => floor($value) === $value && abs($value) < 1e15 ? sprintf('%.0f', $value) : (string) $value,
            is_bool($value)                     => $value ? '1' : '0',
            $value instanceof DateTimeInterface => $value->format('Y-m-d H:i:s'),
            default                             => '',
        };
    }
}
