<?php

namespace Database\Seeders;

use App\Models\Book;
use App\Models\IssuedBook;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $admin = User::updateOrCreate(
            ['email' => 'admin@lms.test'],
            [
                'name' => 'Admin Librarian',
                'password' => Hash::make('password'),
                'role' => 'admin',
                'status' => 'active',
            ]
        );

        $student = User::updateOrCreate(
            ['roll_no' => '2023-CS-01'],
            [
                'name' => 'Test Student',
                'email' => 'student@lms.test',
                'phone' => '+923001234567',
                'department' => 'CS',
                'password' => Hash::make('password'),
                'role' => 'student',
                'status' => 'active',
            ]
        );

        User::updateOrCreate(
            ['roll_no' => '2023-MATH-02'],
            [
                'name' => 'Ayesha Khan',
                'email' => 'ayesha@lms.test',
                'phone' => '+923009876543',
                'department' => 'Math',
                'password' => Hash::make('password'),
                'role' => 'student',
                'status' => 'active',
            ]
        );

        $books = collect([
            [
                'title' => 'Clean Code',
                'author' => 'Robert C. Martin',
                'isbn' => '9780132350884',
                'category' => 'Technology',
                'total_copies' => 4,
                'shelf_location' => 'T1-04',
            ],
            [
                'title' => 'A Brief History of Time',
                'author' => 'Stephen Hawking',
                'isbn' => '9780553380163',
                'category' => 'Science',
                'total_copies' => 3,
                'shelf_location' => 'S2-11',
            ],
            [
                'title' => 'Tareekh-e-Pakistan',
                'author' => 'K. K. Aziz',
                'isbn' => '9789693512345',
                'category' => 'History',
                'total_copies' => 2,
                'shelf_location' => 'H3-07',
            ],
        ])->map(function (array $book) {
            return Book::updateOrCreate(
                ['isbn' => $book['isbn']],
                [
                    ...$book,
                    'available_copies' => $book['total_copies'],
                ]
            );
        });

        IssuedBook::updateOrCreate(
            [
                'student_id' => $student->id,
                'book_id' => $books->first()->id,
                'status' => 'issued',
            ],
            [
                'issue_date' => Carbon::today()->subDays(20)->toDateString(),
                'due_date' => Carbon::today()->subDays(6)->toDateString(),
                'return_date' => null,
                'fine_amount' => 0,
            ]
        );

        Book::all()->each(function (Book $book) {
            $issuedCount = $book->issuedBooks()->where('status', 'issued')->count();
            $book->update([
                'available_copies' => max(0, $book->total_copies - $issuedCount),
            ]);
        });
    }
}
