<?php

namespace Tests\Feature;

use CodeIgniter\Exceptions\PageNotFoundException;
use Tests\Support\ApiTestCase;

/**
 * @internal
 */
final class HttpBehaviourTest extends ApiTestCase
{
    public function testPreflightFromAllowedOriginSucceeds(): void
    {
        $response = $this->withHeaders([
            'Origin'                         => 'http://localhost:5173',
            'Access-Control-Request-Method'  => 'POST',
            'Access-Control-Request-Headers' => 'authorization,content-type',
        ])->call('OPTIONS', '/api/v1/leads');

        $response->assertStatus(204);
        $this->assertSame('http://localhost:5173', $response->response()->getHeaderLine('Access-Control-Allow-Origin'));
        $this->assertStringContainsString('Authorization', $response->response()->getHeaderLine('Access-Control-Allow-Headers'));
        $this->assertStringContainsString('DELETE', $response->response()->getHeaderLine('Access-Control-Allow-Methods'));
    }

    public function testPreflightNeverAllowsAnUnknownOrigin(): void
    {
        $response = $this->withHeaders([
            'Origin'                        => 'http://evil.example',
            'Access-Control-Request-Method' => 'GET',
        ])->call('OPTIONS', '/api/v1/leads');

        $this->assertNotSame('http://evil.example', $response->response()->getHeaderLine('Access-Control-Allow-Origin'));
    }

    public function testActualResponsesCarryCorsHeaders(): void
    {
        $response = $this->withHeaders(['Origin' => 'http://localhost:5173'])->call('POST', '/api/v1/auth/login');

        $this->assertSame('http://localhost:5173', $response->response()->getHeaderLine('Access-Control-Allow-Origin'));
    }

    public function testWelcomePageNoLongerExists(): void
    {
        $this->expectException(PageNotFoundException::class);

        $this->call('GET', '/');
    }

    public function testUnknownApiRouteDoesNotFallBackToAController(): void
    {
        $this->expectException(PageNotFoundException::class);

        $this->api($this->alice, 'GET', 'does-not-exist');
    }

    public function testKnownPathWithAnUnsupportedMethodIsNotFound(): void
    {
        $this->expectException(PageNotFoundException::class);

        $this->api($this->alice, 'DELETE', 'dashboard');
    }

    public function testHealthEndpointIsPublic(): void
    {
        $response = $this->api(null, 'GET', 'health');

        $response->assertStatus(200);
        $this->assertSame(['data' => ['status' => 'ok']], $this->json($response));
    }

    public function testShortCircuitedResponsesStillCarrySecurityHeaders(): void
    {
        $response = $this->api(null, 'GET', 'leads');

        $response->assertStatus(401);
        $this->assertSame('nosniff', $response->response()->getHeaderLine('X-Content-Type-Options'));
    }
}
