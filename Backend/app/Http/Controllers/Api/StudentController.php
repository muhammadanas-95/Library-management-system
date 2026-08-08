<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\AuthorizesRoles;
use App\Http\Controllers\Controller;
use App\Models\Fine;
use App\Models\IssuedBook;
use App\Models\User;
use App\Support\FineSynchronizer;
use App\Support\LmsFormatter;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StudentController extends Controller
{
    use AuthorizesRoles;

    public function index(Request $request): JsonResponse
    {
        $this->ensureAdmin($request);

        $students = User::query()
            ->where('role', 'student')
            ->orderBy('name')
            ->get()
            ->map(fn (User $student) => LmsFormatter::user($student))
            ->values();

        return response()->json($students);
    }

    public function show(Request $request, User $student): JsonResponse
    {
        $this->ensureAdmin($request);
        abort_if($student->role !== 'student', 404);

        FineSynchronizer::sync();

        $issuedBooks = IssuedBook::query()
            ->with('book')
            ->where('student_id', $student->id)
            ->latest()
            ->get()
            ->map(fn (IssuedBook $issuedBook) => LmsFormatter::issued($issuedBook))
            ->values();

        $fines = Fine::query()
            ->with('book')
            ->where('user_id', $student->id)
            ->latest()
            ->get()
            ->map(fn (Fine $fine) => LmsFormatter::fine($fine))
            ->values();

        return response()->json([
            ...LmsFormatter::user($student),
            'issued_books' => $issuedBooks,
            'fines' => $fines,
        ]);
    }

    public function suspend(Request $request, User $student): JsonResponse
    {
        $this->ensureAdmin($request);
        abort_if($student->role !== 'student', 404);

        $student->update(['status' => 'suspended']);

        return response()->json(LmsFormatter::user($student->fresh()));
    }

    public function activate(Request $request, User $student): JsonResponse
    {
        $this->ensureAdmin($request);
        abort_if($student->role !== 'student', 404);

        $student->update(['status' => 'active']);

        return response()->json(LmsFormatter::user($student->fresh()));
    }
}
