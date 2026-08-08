<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BookController;
use App\Http\Controllers\Api\FineController;
use App\Http\Controllers\Api\IssuedBookController;
use App\Http\Controllers\Api\StatsController;
use App\Http\Controllers\Api\StudentController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/test-connection', function () {
    return response()->json([
        'status' => 'success',
        'message' => 'Zabardast! React aur Laravel ka connection kamyab ho gaya hai.'
    ]);
});

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [AuthController::class, 'user']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/admin/stats', [StatsController::class, 'admin']);
    Route::get('/student/stats', [StatsController::class, 'student']);

    Route::apiResource('books', BookController::class);

    Route::get('/students', [StudentController::class, 'index']);
    Route::get('/students/{student}', [StudentController::class, 'show']);
    Route::put('/students/{student}/suspend', [StudentController::class, 'suspend']);
    Route::put('/students/{student}/activate', [StudentController::class, 'activate']);

    Route::get('/issued', [IssuedBookController::class, 'index']);
    Route::post('/issued', [IssuedBookController::class, 'store']);
    Route::put('/issued/{issuedBook}/return', [IssuedBookController::class, 'returnBook']);
    Route::get('/my-books', [IssuedBookController::class, 'myBooks']);

    Route::get('/fines', [FineController::class, 'index']);
    Route::put('/fines/{fine}/pay', [FineController::class, 'pay']);
    Route::get('/my-fines', [FineController::class, 'myFines']);
});
    
