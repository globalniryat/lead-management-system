<?php

use CodeIgniter\Router\RouteCollection;

/** @var RouteCollection $routes */
$auth  = ['filter' => 'jwt'];
$admin = ['filter' => ['jwt', 'admin']];

$routes->addPlaceholder('id', '[0-9]{1,18}');

$routes->group('api/v1', ['namespace' => 'App\Controllers\Api'], static function (RouteCollection $routes) use ($auth, $admin): void {
    $routes->options('(:any)', static fn () => service('response')->setStatusCode(204));

    $routes->get('health', static fn () => service('response')->setJSON(['data' => ['status' => 'ok']]));

    $routes->post('auth/login', 'AuthController::login');
    $routes->get('auth/me', 'AuthController::me', $auth);

    $routes->get('dashboard', 'DashboardController::index', $auth);

    $routes->get('leads/export', 'LeadController::export', $admin);
    $routes->post('leads/import', 'LeadController::import', $admin);
    $routes->get('leads', 'LeadController::index', $auth);
    $routes->post('leads', 'LeadController::create', $auth);
    $routes->get('leads/(:id)', 'LeadController::show/$1', $auth);
    $routes->put('leads/(:id)', 'LeadController::update/$1', $auth);
    $routes->delete('leads/(:id)', 'LeadController::delete/$1', $auth);

    $routes->get('leads/(:id)/updates', 'LeadUpdateController::index/$1', $auth);
    $routes->post('leads/(:id)/updates', 'LeadUpdateController::create/$1', $auth);

    $routes->get('statuses', 'StatusController::active', $auth);
    $routes->get('admin/statuses', 'StatusController::index', $admin);
    $routes->post('admin/statuses', 'StatusController::create', $admin);
    $routes->put('admin/statuses/(:id)', 'StatusController::update/$1', $admin);
    $routes->delete('admin/statuses/(:id)', 'StatusController::delete/$1', $admin);

    $routes->get('admin/users', 'UserController::index', $admin);
    $routes->post('admin/users', 'UserController::create', $admin);
    $routes->put('admin/users/(:id)', 'UserController::update/$1', $admin);
    $routes->patch('admin/users/(:id)/status', 'UserController::updateStatus/$1', $admin);
});
