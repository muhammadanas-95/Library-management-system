<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\AuthorizesRoles;
use App\Http\Controllers\Controller;
use App\Models\Fine;
use App\Support\FineSynchronizer;
use App\Support\LmsFormatter;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FineController extends Controller
{
    use AuthorizesRoles;

    public function index(Request $request): JsonResponse
    {
        $this->ensureAdmin($request);
        FineSynchronizer::sync();

        $fines = Fine::query()
            ->with(['user', 'book'])
            ->latest()
            ->get()
            ->map(fn (Fine $fine) => LmsFormatter::fine($fine))
            ->values();

        return response()->json($fines);
    }

    public function pay(Request $request, Fine $fine): JsonResponse
    {
        $this->ensureAdmin($request);

        $fine->update([
            'status' => 'paid',
            'paid_at' => Carbon::now(),
        ]);

        return response()->json(LmsFormatter::fine($fine->fresh(['user', 'book'])));
    }

    public function myFines(Request $request): JsonResponse
    {
        $this->ensureStudent($request);
        FineSynchronizer::sync();

        $fines = Fine::query()
            ->with(['user', 'book'])
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get()
            ->map(fn (Fine $fine) => LmsFormatter::fine($fine))
            ->values();

        return response()->json($fines);
    }
}
