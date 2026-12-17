<?php

namespace App\Services;

enum SpreadsheetFormat: string
{
    case Csv  = 'csv';
    case Xlsx = 'xlsx';

    public function contentType(): string
    {
        return match ($this) {
            self::Csv  => 'text/csv',
            self::Xlsx => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        };
    }

    /**
     * Comma separated extensions, as used by the `ext_in` validation rule.
     */
    public static function extensions(): string
    {
        return implode(',', array_column(self::cases(), 'value'));
    }
}
