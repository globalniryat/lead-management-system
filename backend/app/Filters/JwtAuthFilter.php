<?php

namespace App\Filters;

use App\Models\UserModel;
use CodeIgniter\Filters\FilterInterface;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;

class JwtAuthFilter implements FilterInterface
{
    public function before(RequestInterface $request, $arguments = null)
    {
        service('currentUser')->set(null);

        $userId = $this->userIdFromToken($request->getHeaderLine('Authorization'));
        $user   = $userId === null ? null : model(UserModel::class)->findPublic($userId);

        if ($user === null || ! $user['is_active']) {
            return $this->unauthorised();
        }

        service('currentUser')->set($user);

        return null;
    }

    public function after(RequestInterface $request, ResponseInterface $response, $arguments = null)
    {
        return null;
    }

    private function userIdFromToken(string $header): ?int
    {
        if (preg_match('/^Bearer\s+(\S+)$/i', trim($header), $matches) !== 1) {
            return null;
        }

        return service('jwt')->verify($matches[1]);
    }

    private function unauthorised(): ResponseInterface
    {
        return service('response')->setStatusCode(401)->setJSON(['message' => 'Unauthorised']);
    }
}
