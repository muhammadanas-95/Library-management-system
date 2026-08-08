<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\AuthorizesRoles;
use App\Http\Controllers\Controller;
use App\Models\Book;
use App\Models\Fine;
use App\Models\IssuedBook;
use App\Models\User;
use App\Support\FineSynchronizer;
use App\Support\LmsFormatter;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StatsController extends Controller
{
    use AuthorizesRoles;

    public function admin(Request $request): JsonResponse
    {
        $this->ensureAdmin($request);
        FineSynchronizer::sync();

        $recentIssued = IssuedBook::query()
            ->with(['student', 'book'])
            ->latest()
            ->limit(5)
            ->get()
            ->map(fn (IssuedBook $issuedBook) => LmsFormatter::issued($issuedBook))
            ->values();

        $overdueBooks = IssuedBook::query()
            ->with(['student', 'book'])
            ->where('status', 'issued')
            ->whereDate('due_date', '<', Carbon::today())
            ->oldest('due_date')
            ->get()
            ->map(fn (IssuedBook $issuedBook) => LmsFormatter::issued($issuedBook))
            ->values();

        return response()->json([
            'totalBooks' => Book::count(),
            'totalStudents' => User::where('role', 'student')->count(),
            'issuedBooks' => IssuedBook::where('status', 'issued')->count(),
            'totalFines' => (float) Fine::where('status', 'unpaid')->sum('amount'),
            'recentIssued' => $recentIssued,
            'overdueBooks' => $overdueBooks,
        ]);
    }

    public function student(Request $request): JsonResponse
    {
        $this->ensureStudent($request);
        FineSynchronizer::sync();

        $studentId = $request->user()->id;

        $currentBooks = IssuedBook::query()
            ->with(['student', 'book'])
            ->where('student_id', $studentId)
            ->where('status', 'issued');

        $recentItems = IssuedBook::query()
            ->with(['student', 'book'])
            ->where('student_id', $studentId)
            ->latest()
            ->limit(5)
            ->get()
            ->map(fn (IssuedBook $issuedBook) => LmsFormatter::issued($issuedBook))
            ->values();

        $overdueItems = (clone $currentBooks)
            ->whereDate('due_date', '<', Carbon::today())
            ->get()
            ->map(fn (IssuedBook $issuedBook) => LmsFormatter::issued($issuedBook))
            ->values();

        $dueThisWeek = (clone $currentBooks)
            ->whereBetween('due_date', [
                Carbon::today()->toDateString(),
                Carbon::today()->addDays(7)->toDateString(),
            ])
            ->count();

        return response()->json([
            'myBooksCount' => (clone $currentBooks)->count(),
            'totalFineDue' => (float) Fine::where('user_id', $studentId)->where('status', 'unpaid')->sum('amount'),
            'dueThisWeek' => $dueThisWeek,
            'overdueItems' => $overdueItems,
            'recentItems' => $recentItems,
        ]);
    }
}
