<?php

namespace App\Controllers\Api;

use App\Models\LeadModel;
use App\Models\LeadUpdateModel;
use App\Services\LeadValidator;
use CodeIgniter\HTTP\ResponseInterface;

class LeadUpdateController extends ApiController
{
    private const MESSAGE_MAX = 2000;

    public function index(int $leadId): ResponseInterface
    {
        if (service('leadAccess')->find($leadId) === null) {
            return $this->notFound();
        }

        return $this->ok(model(LeadUpdateModel::class)->forLead($leadId));
    }

    public function create(int $leadId): ResponseInterface
    {
        $lead = service('leadAccess')->find($leadId);

        if ($lead === null) {
            return $this->notFound();
        }

        $input  = $this->payload();
        $errors = $this->errorsFor($input, $this->rules($lead['status_id']));

        if ($errors !== []) {
            return $this->invalid($errors);
        }

        $updates = model(LeadUpdateModel::class);
        $db      = db_connect();

        $db->transStart();
        $id = $updates->insert([
            'lead_id'               => $leadId,
            'status_id'             => (int) $input['status_id'],
            'message'               => trim($input['message']),
            'next_interaction_date' => ($input['next_interaction_date'] ?? '') === '' ? null : $input['next_interaction_date'],
            'created_by'            => $this->user()['id'],
        ]);
        model(LeadModel::class)->update($leadId, ['status_id' => (int) $input['status_id']]);
        $db->transComplete();

        return $this->ok($updates->findDetailed((int) $id), 201);
    }

    /**
     * @return array<string, array<string, mixed>>
     */
    private function rules(int $currentStatusId): array
    {
        return [
            'status_id' => LeadValidator::statusRule($currentStatusId),
            'message' => [
                'label'  => 'Message',
                'rules'  => 'required|max_length[' . self::MESSAGE_MAX . ']',
                'errors' => [
                    'required'   => 'Message is required.',
                    'max_length' => 'Message must be at most ' . self::MESSAGE_MAX . ' characters.',
                ],
            ],
            'next_interaction_date' => [
                'label'  => 'Next interaction date',
                'rules'  => [
                    'permit_empty',
                    'valid_date[Y-m-d]',
                    static function ($value, $data, &$error): bool {
                        $error = 'Next interaction date cannot be in the past.';

                        return $value >= gmdate('Y-m-d', time() - DAY);
                    },
                ],
                'errors' => ['valid_date' => 'Next interaction date must be a valid date (YYYY-MM-DD).'],
            ],
        ];
    }
}
