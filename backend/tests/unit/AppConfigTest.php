<?php

use CodeIgniter\Config\Services;
use CodeIgniter\HTTP\IncomingRequest;
use CodeIgniter\Test\CIUnitTestCase;
use Config\App;

/**
 * @internal
 */
final class AppConfigTest extends CIUnitTestCase
{
    protected function tearDown(): void
    {
        unset($_SERVER['app.proxyIPs']);
        parent::tearDown();
    }

    public function testNoProxyIsTrustedByDefault(): void
    {
        $this->assertSame([], (new App())->proxyIPs);
    }

    public function testProxyIpsComeFromTheEnvironmentAsACommaSeparatedList(): void
    {
        $_SERVER['app.proxyIPs'] = '10.0.0.1, 172.16.0.0/12';

        $this->assertSame(
            ['10.0.0.1' => 'X-Forwarded-For', '172.16.0.0/12' => 'X-Forwarded-For'],
            (new App())->proxyIPs,
        );
    }

    public function testARealRequestObjectCanBeBuilt(): void
    {
        // Needs Config\UserAgents; feature tests build their own request and would not notice it missing.
        $this->assertInstanceOf(IncomingRequest::class, Services::incomingrequest(new App(), false));
    }
}
