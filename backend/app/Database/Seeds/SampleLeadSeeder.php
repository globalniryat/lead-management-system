<?php

namespace App\Database\Seeds;

use App\Models\LeadModel;
use App\Models\LeadStatusModel;
use App\Models\LeadUpdateModel;
use App\Models\UserModel;
use CodeIgniter\Database\Seeder;

/**
 * Demo leads with a short history each. Skipped when leads already exist.
 */
class SampleLeadSeeder extends Seeder
{
    /**
     * [name, country code, phone, owner email, status, [[status, message, days until next interaction|null], ...]]
     */
    private const LEADS = [
        ['Aarav Mehta',      '+91', '9820011001', 'user@example.com',  'New',            []],
        ['Ananya Iyer',      '+91', '9820011002', 'user@example.com',  'Contacted',      [['Contacted', 'Introduced our services over a call.', 3]]],
        ['Vikram Singh',     '+91', '9820011003', 'user@example.com',  'Interested',     [['Contacted', 'Sent the company brochure.', 2], ['Interested', 'Wants a demo next week.', 6]]],
        ['Neha Kapoor',      '+91', '9820011004', 'user@example.com',  'Follow-up',      [['Contacted', 'Left a voicemail.', 1], ['Follow-up', 'Asked to call back after the budget review.', 9]]],
        ['Rohan Desai',      '+91', '9820011005', 'user@example.com',  'Converted',      [['Interested', 'Shared pricing.', 4], ['Converted', 'Signed the annual plan.', null]]],
        ['Sneha Patil',      '+91', '9820011006', 'user@example.com',  'Not Interested', [['Not Interested', 'Already using a competitor.', null]]],
        ['Karan Malhotra',   '+91', '9820011007', 'user@example.com',  'New',            []],
        ['Isha Reddy',       '+91', '9820011008', 'user@example.com',  'Contacted',      [['Contacted', 'Email sent, awaiting reply.', 5]]],
        ['Arjun Nair',       '+91', '9820011009', 'user@example.com',  'Interested',     [['Interested', 'Requested a custom quote.', 7]]],
        ['Meera Joshi',      '+91', '9820011010', 'user@example.com',  'Follow-up',      [['Follow-up', 'Decision maker is travelling until Friday.', 2]]],
        ['Sanjay Gupta',     '+91', '9820011011', 'user@example.com',  'New',            []],
        ['Pooja Bhatt',      '+91', '9820011012', 'user@example.com',  'Contacted',      [['Contacted', 'Short intro call completed.', 8]]],
        ['Aditya Rao',       '+91', '9820011013', 'user2@example.com', 'New',            []],
        ['Kavya Menon',      '+91', '9820011014', 'user2@example.com', 'Contacted',      [['Contacted', 'Connected on LinkedIn and exchanged numbers.', 3]]],
        ['Harsh Vora',       '+91', '9820011015', 'user2@example.com', 'Interested',     [['Contacted', 'First call done.', 1], ['Interested', 'Liked the product walkthrough.', 5]]],
        ['Divya Chawla',     '+91', '9820011016', 'user2@example.com', 'Follow-up',      [['Follow-up', 'Needs approval from finance.', 10]]],
        ['Manish Tiwari',    '+91', '9820011017', 'user2@example.com', 'Converted',      [['Interested', 'Trial started.', 2], ['Converted', 'Paid the first invoice.', null]]],
        ['Ritu Saxena',      '+91', '9820011018', 'user2@example.com', 'Not Interested', [['Not Interested', 'No budget this year.', null]]],
        ['Gaurav Bansal',    '+91', '9820011019', 'user2@example.com', 'New',            []],
        ['Tanvi Kulkarni',   '+91', '9820011020', 'user2@example.com', 'Contacted',      [['Contacted', 'WhatsApp message delivered.', 4]]],
        ['Emily Carter',     '+1',  '4155550142', 'user2@example.com', 'Interested',     [['Interested', 'Asked about onboarding timelines.', 6]]],
        ['James Walker',     '+44', '7700900123', 'user2@example.com', 'Follow-up',      [['Follow-up', 'Call booked for next week.', 7]]],
        ['Fatima Al Zaabi',  '+971', '501234567', 'user@example.com',  'Contacted',      [['Contacted', 'Spoke to her assistant.', 2]]],
        ['Liam O\'Connor',   '+353', '851234567', 'user2@example.com', 'New',            []],
        ['Chen Wei',         '+65', '81234567',   'user@example.com',  'Interested',     [['Interested', 'Comparing two vendors.', 12]]],
    ];

    public function run(): void
    {
        $leads = model(LeadModel::class);

        if ($leads->countAllResults() > 0) {
            return;
        }

        $users    = $this->idsByName(model(UserModel::class)->findAll(), 'email');
        $statuses = $this->idsByName(model(LeadStatusModel::class)->findAll(), 'name');
        $updates  = model(LeadUpdateModel::class);

        foreach (self::LEADS as $index => [$name, $code, $phone, $owner, $status, $history]) {
            $leadId = $leads->insert([
                'name'         => $name,
                'country_code' => $code,
                'phone'        => $phone,
                'status_id'    => $statuses[$status],
                'created_by'   => $users[$owner],
            ]);

            $lastTouched = $this->backdate('leads', $leadId, count(self::LEADS) - $index);

            foreach ($history as $step => [$stepStatus, $message, $daysAhead]) {
                $updateId = $updates->insert([
                    'lead_id'               => $leadId,
                    'status_id'             => $statuses[$stepStatus],
                    'message'               => $message,
                    'next_interaction_date' => $daysAhead === null ? null : date('Y-m-d', strtotime("+{$daysAhead} days")),
                    'created_by'            => $users[$owner],
                ]);

                $lastTouched = max($lastTouched, $this->backdate('lead_updates', $updateId, max(0, count(self::LEADS) - $index - $step - 1)));
            }

            $this->db->table('leads')->where('id', $leadId)->update(['updated_at' => $lastTouched]);
        }
    }

    /**
     * @param list<array<string, mixed>> $rows
     *
     * @return array<string, int>
     */
    private function idsByName(array $rows, string $key): array
    {
        return array_column($rows, 'id', $key);
    }

    private function backdate(string $table, int $id, int $daysAgo): string
    {
        $when = date('Y-m-d H:i:s', strtotime("-{$daysAgo} days"));
        $set  = $table === 'leads' ? ['created_at' => $when, 'updated_at' => $when] : ['created_at' => $when];

        $this->db->table($table)->where('id', $id)->update($set);

        return $when;
    }
}
