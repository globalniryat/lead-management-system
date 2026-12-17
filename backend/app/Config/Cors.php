<?php

namespace Config;

use CodeIgniter\Config\BaseConfig;

class Cors extends BaseConfig
{
    /**
     * Comma separated list of allowed origins, set with `cors.allowedOrigins`.
     */
    public string $allowedOrigins = '';

    /**
     * @var array<string, mixed>
     */
    public array $default = [
        'allowedOrigins'         => [],
        'allowedOriginsPatterns' => [],
        'supportsCredentials'    => false,
        'allowedHeaders'         => ['Authorization', 'Content-Type', 'Accept'],
        'exposedHeaders'         => ['Content-Disposition'],
        'allowedMethods'         => ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        'maxAge'                 => 7200,
    ];

    public function __construct()
    {
        parent::__construct();

        $origins = array_map('trim', explode(',', $this->allowedOrigins));

        $this->default['allowedOrigins'] = array_values(array_filter($origins));
    }
}
