<?php

namespace App\Services;

use App\Models\LeadModel;
use App\Models\LeadStatusModel;
use Config\Services;

class LeadValidator
{
    public const PHONE_TAKEN_MESSAGE = 'A lead with this phone number already exists.';

    private const NAME_MAX = 150;

    public function __construct(private readonly LeadModel $leads)
    {
    }

    /**
     * @param array<string, mixed> $input
     *
     * @return array{name: string, country_code: string, phone: string, status_id: mixed}
     */
    public function normalise(array $input): array
    {
        $code  = preg_replace('/\s+/', '', (string) ($input['country_code'] ?? ''));
        $phone = preg_replace('/[\s\-().]/', '', (string) ($input['phone'] ?? ''));

        if (preg_match('/^\+?\d+$/', $code) === 1) {
            $code = '+' . ltrim($code, '+');
        }

        return [
            'name'         => trim((string) ($input['name'] ?? '')),
            'country_code' => $code,
            'phone'        => $phone,
            'status_id'    => $input['status_id'] ?? null,
        ];
    }

    /**
     * Full validation used by create and update. When updating, pass the existing lead:
     * its own phone number and its current status stay valid even if that status is now inactive.
     *
     * @param array<string, mixed>      $input
     * @param array<string, mixed>|null $current
     *
     * @return array{0: array<string, mixed>, 1: array<string, string>} normalised data and errors
     */
    public function validate(array $input, ?array $current = null): array
    {
        $clean  = $this->normalise($input);
        $errors = $this->run($clean, ['name', 'country_code', 'phone', 'status_id'], $current['status_id'] ?? null);

        if (! isset($errors['country_code'], $errors['phone'])
            && $this->leads->phoneTaken($clean['country_code'], $clean['phone'], $current['id'] ?? null)) {
            $errors['phone'] = self::PHONE_TAKEN_MESSAGE;
        }

        if ($errors === []) {
            $clean['status_id'] = (int) $clean['status_id'];
        }

        return [$clean, $errors];
    }

    /**
     * Field level checks that need no database access; used for every CSV row.
     *
     * @param array<string, mixed> $clean
     *
     * @return array<string, string>
     */
    public function fieldErrors(array $clean): array
    {
        return $this->run($clean, ['name', 'country_code', 'phone']);
    }

    /**
     * @param array<string, mixed> $data
     * @param list<string>         $fields
     *
     * @return array<string, string>
     */
    private function run(array $data, array $fields, ?int $currentStatusId = null): array
    {
        $validation = Services::validation(null, false);
        $validation->setRules(array_intersect_key($this->rules($currentStatusId), array_flip($fields)));
        $validation->run($data);

        return $validation->getErrors();
    }

    /**
     * @return array<string, array<string, mixed>>
     */
    private function rules(?int $currentStatusId): array
    {
        return [
            'name' => [
                'label'  => 'Name',
                'rules'  => 'required|max_length[' . self::NAME_MAX . ']',
                'errors' => [
                    'required'   => 'Name is required.',
                    'max_length' => 'Name must be at most ' . self::NAME_MAX . ' characters.',
                ],
            ],
            'country_code' => [
                'label'  => 'Country code',
                'rules'  => 'required|regex_match[/^\+\d{1,4}$/]',
                'errors' => [
                    'required'    => 'Country code is required.',
                    'regex_match' => 'Country code must be + followed by 1 to 4 digits.',
                ],
            ],
            'phone' => [
                'label'  => 'Phone',
                'rules'  => 'required|regex_match[/^\d{6,15}$/]',
                'errors' => [
                    'required'    => 'Phone is required.',
                    'regex_match' => 'Phone must contain 6 to 15 digits.',
                ],
            ],
            'status_id' => self::statusRule($currentStatusId),
        ];
    }

    /**
     * A status must be active, except that a lead may keep the status it already has.
     *
     * @return array<string, mixed>
     */
    public static function statusRule(?int $currentStatusId = null): array
    {
        return [
            'label'  => 'Status',
            'rules'  => [
                'required',
                'is_natural_no_zero',
                static function ($value, $data, &$error) use ($currentStatusId): bool {
                    $error = 'Status is invalid or inactive.';

                    return model(LeadStatusModel::class)->isAssignable((int) $value, $currentStatusId);
                },
            ],
            'errors' => [
                'required'           => 'Status is required.',
                'is_natural_no_zero' => 'Status is invalid.',
            ],
        ];
    }
}
