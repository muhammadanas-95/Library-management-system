<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\AuthorizesRoles;
use App\Http\Controllers\Controller;
use App\Models\Book;
use App\Models\Fine;
use App\Models\IssuedBook;
use App\Models\User;
use App\Support\LmsFormatter;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class IssuedBookController extends Controller
{
    use AuthorizesRoles;

    public function index(Request $request): JsonResponse
    {
        $this->ensureAdmin($request);

        $status = $request->query('status', 'all');

        $issuedBooks = IssuedBook::query()
            ->with(['student', 'book'])
            ->when($status === 'issued', fn ($query) => $query->where('status', 'issued'))
            ->when($status === 'returned', fn ($query) => $query->where('status', 'returned'))
            ->when($status === 'overdue', function ($query) {
                $query->where('status', 'issued')
                    ->whereDate('due_date', '<', Carbon::today());
            })
            ->latest()
            ->get()
            ->map(fn (IssuedBook $issuedBook) => LmsFormatter::issued($issuedBook))
            ->values();

        return response()->json($issuedBooks);
    }

    public function store(Request $request): JsonResponse
    {
        $this->ensureAdmin($request);

        $validated = $request->validate([
            'student_id' => ['required', 'integer', 'exists:users,id'],
            'book_id' => ['required', 'integer', 'exists:books,id'],
            'due_date' => ['required', 'date', 'after_or_equal:today', 'before_or_equal:' . Carbon::today()->addDays(14)->toDateString()],
        ]);

        $issuedBook = DB::transaction(function () use ($validated) {
            $student = User::where('role', 'student')->findOrFail($validated['student_id']);

            if (($student->status ?? 'active') !== 'active') {
                throw ValidationException::withMessages([
                    'student_id' => ['Student account is suspended.'],
                ]);
            }

            $book = Book::lockForUpdate()->findOrFail($validated['book_id']);

            if ($book->available_copies < 1) {
                throw ValidationException::withMessages([
                    'book_id' => ['This book has no available copies.'],
                ]);
            }

            $issuedBook = IssuedBook::create([
                'student_id' => $student->id,
                'book_id' => $book->id,
                'issue_date' => Carbon::today()->toDateString(),
                'due_date' => Carbon::parse($validated['due_date'])->toDateString(),
                'status' => 'issued',
                'fine_amount' => 0,
            ]);

            $book->decrement('available_copies');

            return $issuedBook->load(['student', 'book']);
        });

        return response()->json(LmsFormatter::issued($issuedBook), 201);
    }

    public function returnBook(Request $request, IssuedBook $issuedBook): JsonResponse
    {
        $this->ensureAdmin($request);

        $issuedBook = DB::transaction(function () use ($issuedBook) {
            $issuedBook = IssuedBook::query()
                ->whereKey($issuedBook->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($issuedBook->status === 'returned') {
                throw new HttpResponseException(response()->json([
                    'message' => 'This book has already been returned.',
                ], 422));
            }

            $issuedBook->load(['student', 'book']);
            $fineAmount = LmsFormatter::currentFineAmount($issuedBook);
            $daysOverdue = LmsFormatter::daysOverdue($issuedBook);

            $issuedBook->update([
                'status' => 'returned',
                'return_date' => Carbon::today()->toDateString(),
                'fine_amount' => $fineAmount,
            ]);

            $issuedBook->book()->increment('available_copies');

            if ($fineAmount > 0) {
                Fine::updateOrCreate(
                    ['issued_book_id' => $issuedBook->id],
                    [
                        'user_id' => $issuedBook->student_id,
                        'book_id' => $issuedBook->book_id,
                        'days_overdue' => $daysOverdue,
                        'amount' => $fineAmount,
                        'status' => 'unpaid',
                    ]
                );
            }

            return $issuedBook->fresh(['student', 'book']);
        });

        return response()->json(LmsFormatter::issued($issuedBook));
    }

    public function myBooks(Request $request): JsonResponse
    {
        $this->ensureStudent($request);

        $books = IssuedBook::query()
            ->with(['student', 'book'])
            ->where('student_id', $request->user()->id)
            ->where('status', 'issued')
            ->latest()
            ->get()
            ->map(fn (IssuedBook $issuedBook) => LmsFormatter::issued($issuedBook))
            ->values();

        return response()->json($books);
    }
}
