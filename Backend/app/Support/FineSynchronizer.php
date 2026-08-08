<?php

namespace App\Support;

use App\Models\Fine;
use App\Models\IssuedBook;
use Carbon\Carbon;

class FineSynchronizer
{
    public static function sync(): void
    {
        IssuedBook::query()
            ->where('status', 'issued')
            ->whereDate('due_date', '<', Carbon::today())
            ->chunkById(100, function ($issuedBooks) {
                foreach ($issuedBooks as $issuedBook) {
                    $daysOverdue = LmsFormatter::daysOverdue($issuedBook);

                    if ($daysOverdue <= 0) {
                        continue;
                    }

                    $fine = Fine::firstOrNew([
                        'issued_book_id' => $issuedBook->id,
                    ]);

                    if (
                        $fine->exists
                        && $fine->status === 'paid'
                        && $daysOverdue <= (int) $fine->days_overdue
                    ) {
                        continue;
                    }

                    $fine->fill([
                        'user_id' => $issuedBook->student_id,
                        'book_id' => $issuedBook->book_id,
                        'days_overdue' => $daysOverdue,
                        'amount' => $daysOverdue * LmsFormatter::FINE_PER_DAY,
                        'status' => 'unpaid',
                        'paid_at' => null,
                    ]);

                    $fine->save();
                }
            });
    }
}
