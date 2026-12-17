<?php

use CodeIgniter\Test\CIUnitTestCase;
use Config\Database;

/**
 * @internal
 */
final class DatabaseConfigTest extends CIUnitTestCase
{
    protected function tearDown(): void
    {
        unset($_SERVER['database.default.encrypt'], $_SERVER['database.default.sslCa']);
        parent::tearDown();
    }

    public function testTlsIsOffByDefault(): void
    {
        $default = (new Database())->default;

        $this->assertFalse($default['encrypt']);
        $this->assertArrayNotHasKey('sslCa', $default);
    }

    public function testEncryptEnablesVerifiedTlsWithTheConfiguredCaBundle(): void
    {
        $_SERVER['database.default.encrypt'] = 'true';
        $_SERVER['database.default.sslCa']   = '/etc/ssl/certs/ca-certificates.crt';

        $default = (new Database())->default;

        $this->assertSame(['ssl_verify' => true, 'ssl_ca' => '/etc/ssl/certs/ca-certificates.crt'], $default['encrypt']);
    }

    public function testEncryptWithoutACaBundleIsRefusedInsteadOfSkippingVerification(): void
    {
        $_SERVER['database.default.encrypt'] = 'true';

        $this->expectException(RuntimeException::class);

        new Database();
    }

    public function testEncryptFalseKeepsTlsOffEvenWhenACaBundleIsSet(): void
    {
        $_SERVER['database.default.encrypt'] = 'false';
        $_SERVER['database.default.sslCa']   = '/etc/ssl/certs/ca-certificates.crt';

        $this->assertFalse((new Database())->default['encrypt']);
    }
}
