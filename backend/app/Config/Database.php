<?php

namespace Config;

use CodeIgniter\Database\Config;
use RuntimeException;

class Database extends Config
{
    public string $filesPath = APPPATH . 'Database' . DIRECTORY_SEPARATOR;

    public string $defaultGroup = 'default';

    /**
     * Values are overridden by `database.default.*` environment variables.
     *
     * Set `database.default.encrypt` to true to connect over TLS and verify the server certificate against
     * the CA bundle in `database.default.sslCa`. (The MySQLi driver only enables TLS when `encrypt` is an array.)
     *
     * @var array<string, mixed>
     */
    public array $default = [
        'DSN'          => '',
        'hostname'     => 'localhost',
        'username'     => '',
        'password'     => '',
        'database'     => '',
        'DBDriver'     => 'MySQLi',
        'DBPrefix'     => '',
        'pConnect'     => false,
        'DBDebug'      => true,
        'charset'      => 'utf8mb4',
        'DBCollat'     => 'utf8mb4_unicode_ci',
        'swapPre'      => '',
        'encrypt'      => false,
        'sslCa'        => '',
        'compress'     => false,
        'strictOn'     => true,
        'failover'     => [],
        'port'         => 3306,
        'numberNative' => true,
        'foundRows'    => false,
        'dateFormat'   => [
            'date'     => 'Y-m-d',
            'datetime' => 'Y-m-d H:i:s',
            'time'     => 'H:i:s',
        ],
    ];

    /**
     * Used by PHPUnit; values are overridden by `database.tests.*` environment variables.
     *
     * @var array<string, mixed>
     */
    public array $tests = [];

    public function __construct()
    {
        $this->tests = $this->default;

        parent::__construct();

        $this->default = $this->withTls($this->default);
        $this->tests   = $this->withTls($this->tests);

        if (ENVIRONMENT === 'testing') {
            $this->defaultGroup = 'tests';
        }
    }

    /**
     * @param array<string, mixed> $group
     *
     * @return array<string, mixed>
     */
    private function withTls(array $group): array
    {
        $caBundle = (string) $group['sslCa'];
        unset($group['sslCa']);

        if (! filter_var($group['encrypt'], FILTER_VALIDATE_BOOLEAN)) {
            return $group;
        }

        if ($caBundle === '') {
            throw new RuntimeException('database.<group>.sslCa must be set to a CA bundle path when database.<group>.encrypt is true.');
        }

        $group['encrypt'] = ['ssl_verify' => true, 'ssl_ca' => $caBundle];

        return $group;
    }
}
