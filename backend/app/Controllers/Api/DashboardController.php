<?php

namespace App\Controllers\Api;

use App\Models\LeadModel;
use App\Models\LeadStatusModel;
use CodeIgniter\HTTP\ResponseInterface;

class DashboardController extends ApiController
{
    private const UPCOMING_LIMIT = 10;

    private const RECENT_LIMIT = 5;

    public function index(): ResponseInterface
    {
        $user   = $this->user();
        $leads  = model(LeadModel::class);
        $counts = $leads->countsByStatusFor($user);

        $statusCounts = array_map(static fn (array $status): array => [
            'status_id'   => $status['id'],
            'status_name' => $status['name'],
            'count'       => $counts[$status['id']] ?? 0,
        ], model(LeadStatusModel::class)->activeOrUsed(array_keys($counts)));

        return $this->ok([
            'total_leads'        => array_sum($counts),
            'status_counts'      => $statusCounts,
            'upcoming_followups' => $leads->upcomingFollowupsFor($user, gmdate('Y-m-d', time() - DAY), self::UPCOMING_LIMIT),
            'recent_leads'       => $leads->recentFor($user, self::RECENT_LIMIT),
        ]);
    }
}
