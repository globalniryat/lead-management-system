<?php

namespace Config;

use CodeIgniter\Config\BaseConfig;

class Jwt extends BaseConfig
{
    public string $secret = '';

    public int $ttl = 28800;

    public string $algorithm = 'HS256';
}
