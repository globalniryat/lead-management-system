<?php

namespace App\Controllers\Api;

use App\Models\UserModel;
use CodeIgniter\HTTP\ResponseInterface;

class AuthController extends ApiController
{
    private const LOGIN_ATTEMPTS = 10;

    private const IP_LOGIN_ATTEMPTS = 60;

    private const IP_LOGIN_WINDOW = 5 * MINUTE;

    /**
     * Never matches a real password; lets unknown emails cost the same as wrong passwords.
     */
    private const DUMMY_HASH = '$2y$10$usesomesillystringfore7hnbRJHxXVLeakoG8K30oukPsA.ztMG';

    public function login(): ResponseInterface
    {
        $input = $this->payload();

        if (! $this->withinAttemptLimit((string) ($input['email'] ?? ''))) {
            return $this->error('Too many login attempts. Try again later.', 429);
        }

        $errors = $this->errorsFor($input, ['email' => 'required|valid_email', 'password' => 'required']);

        if ($errors !== []) {
            return $this->invalid($errors);
        }

        $users = model(UserModel::class);
        $user  = $users->findByEmail(strtolower($input['email']));

        $passwordMatches = password_verify($input['password'], $user['password_hash'] ?? self::DUMMY_HASH);

        if ($user === null || ! $passwordMatches) {
            return $this->error('Invalid email or password', 401);
        }

        if (! $user['is_active']) {
            return $this->error('Account is deactivated', 403);
        }

        return $this->ok([
            'token' => service('jwt')->issue($user['id']),
            'user'  => $users->findPublic($user['id']),
        ]);
    }

    public function me(): ResponseInterface
    {
        return $this->ok($this->user());
    }

    /**
     * A tight limit per IP and email, so a shared address cannot lock everyone out of one account,
     * plus a coarser limit per IP that stops one client from trying many emails.
     */
    private function withinAttemptLimit(string $email): bool
    {
        $ip        = $this->request->getIPAddress();
        $throttler = service('throttler');

        return $throttler->check('login_ip_' . md5($ip), self::IP_LOGIN_ATTEMPTS, self::IP_LOGIN_WINDOW)
            && $throttler->check('login_' . md5($ip . '|' . strtolower(trim($email))), self::LOGIN_ATTEMPTS, MINUTE);
    }
}
