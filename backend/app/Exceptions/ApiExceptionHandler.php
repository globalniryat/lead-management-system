<?php

namespace App\Exceptions;

use CodeIgniter\Debug\ExceptionHandler;
use CodeIgniter\Debug\ExceptionHandlerInterface;
use CodeIgniter\HTTP\Cors;
use CodeIgniter\HTTP\IncomingRequest;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;
use Config\Exceptions as ExceptionsConfig;
use Throwable;

/**
 * Renders every web error as JSON and never exposes internals outside development.
 */
class ApiExceptionHandler implements ExceptionHandlerInterface
{
    public function __construct(private readonly ExceptionsConfig $config)
    {
    }

    public function handle(
        Throwable $exception,
        RequestInterface $request,
        ResponseInterface $response,
        int $statusCode,
        int $exitCode,
    ): void {
        if (! $request instanceof IncomingRequest) {
            (new ExceptionHandler($this->config))->handle($exception, $request, $response, $statusCode, $exitCode);

            return;
        }

        $response->setStatusCode($statusCode)->setJSON(['message' => $this->messageFor($exception, $statusCode)]);
        Cors::factory()->addResponseHeaders($request, $response);
        $response->send();
    }

    private function messageFor(Throwable $exception, int $statusCode): string
    {
        if ($statusCode === 404) {
            return 'Not found';
        }

        if ($statusCode < 500) {
            return $exception->getMessage();
        }

        return CI_DEBUG ? $exception->getMessage() : 'Server error';
    }
}
