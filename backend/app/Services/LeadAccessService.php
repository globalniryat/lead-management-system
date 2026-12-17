<?php

namespace App\Services;

use App\Models\LeadModel;

class LeadAccessService
{
    public function __construct(
        private readonly LeadModel $leads,
        private readonly CurrentUser $currentUser,
    ) {
    }

    /**
     * Single place that resolves a lead for the current user. Null means "not found or not yours".
     *
     * @return array<string, mixed>|null
     */
    public function find(int $leadId): ?array
    {
        return $this->leads->findFor($this->currentUser->get(), $leadId);
    }
}
