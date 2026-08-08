<?php

namespace App\Support;

use App\Models\Book;
use App\Models\Fine;
use App\Models\IssuedBook;
use App\Models\User;
use Carbon\Carbon;

class LmsFormatter
{
    public const FINE_PER_DAY = 20;

    public static function user(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role ?? 'student',
            'roll_no' => $user->roll_no,
            'phone' => $user->phone,
            'department' => $user->department,
            'status' => $user->status ?? 'active',
        ];
    }

    public static function book(Book $book): array
    {
        $imageUrl = null;
        if ($book->image_url) {
            if (filter_var($book->image_url, FILTER_VALIDATE_URL)) {
                $imageUrl = $book->image_url;
            } else {
                $imageUrl = asset('storage/' . $book->image_url);
            }
        }

        return [
            'id' => $book->id,
            'title' => $book->title,
            'author' => $book->author,
            'isbn' => $book->isbn,
            'category' => $book->category,
            'total_copies' => (int) $book->total_copies,
            'available_copies' => (int) $book->available_copies,
            'shelf_location' => $book->shelf_location,
            'image_url' => $imageUrl,
            'created_at' => optional($book->created_at)->toISOString(),
            'updated_at' => optional($book->updated_at)->toISOString(),
        ];
    }

    public static function issued(IssuedBook $issued): array
    {
        $bookImageUrl = null;
        if ($issued->book?->image_url) {
            if (filter_var($issued->book->image_url, FILTER_VALIDATE_URL)) {
                $bookImageUrl = $issued->book->image_url;
            } else {
                $bookImageUrl = asset('storage/' . $issued->book->image_url);
            }
        }

        return [
            'id' => $issued->id,
            'student_id' => $issued->student_id,
            'student_name' => $issued->student?->name,
            'book_id' => $issued->book_id,
            'book_title' => $issued->book?->title,
            'book_image_url' => $bookImageUrl,
            'issue_date' => self::date($issued->issue_date),
            'due_date' => self::date($issued->due_date),
            'return_date' => self::date($issued->return_date),
            'status' => $issued->status,
            'days_overdue' => self::daysOverdue($issued),
            'fine_amount' => self::currentFineAmount($issued),
        ];
    }

    public static function fine(Fine $fine): array
    {
        return [
            'id' => $fine->id,
            'student_id' => $fine->user_id,
            'student_name' => $fine->user?->name,
            'book_id' => $fine->book_id,
            'book_title' => $fine->book?->title,
            'days_overdue' => (int) $fine->days_overdue,
            'amount' => (float) $fine->amount,
            'status' => $fine->status,
            'created_at' => optional($fine->created_at)->toISOString(),
            'paid_at' => optional($fine->paid_at)->toISOString(),
        ];
    }

    public static function daysOverdue(IssuedBook $issued): int
    {
        if (! $issued->due_date) {
            return 0;
        }

        $dueDate = Carbon::parse($issued->due_date)->startOfDay();
        $endDate = $issued->return_date
            ? Carbon::parse($issued->return_date)->startOfDay()
            : Carbon::today();

        if ($dueDate->greaterThanOrEqualTo($endDate)) {
            return 0;
        }

        return (int) $dueDate->diffInDays($endDate);
    }

    public static function currentFineAmount(IssuedBook $issued): float
    {
        if ($issued->status === 'returned') {
            return (float) $issued->fine_amount;
        }

        return (float) (self::daysOverdue($issued) * self::FINE_PER_DAY);
    }

    private static function date($date): ?string
    {
        return $date ? Carbon::parse($date)->toDateString() : null;
    }
}
