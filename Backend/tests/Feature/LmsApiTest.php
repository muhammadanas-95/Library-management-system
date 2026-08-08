<?php

namespace Tests\Feature;

use App\Models\Book;
use App\Models\IssuedBook;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class LmsApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_student_can_register_login_and_view_dashboard(): void
    {
        $registerResponse = $this->postJson('/api/register', [
            'name' => 'Student One',
            'roll_no' => '2026-CS-01',
            'email' => 'student.one@example.com',
            'phone' => '+923001111111',
            'department' => 'CS',
            'password' => 'password',
            'confirmPassword' => 'password',
        ]);

        $registerResponse
            ->assertCreated()
            ->assertJsonPath('user.role', 'student')
            ->assertJsonStructure(['token']);

        $loginResponse = $this->postJson('/api/login', [
            'id' => '2026-CS-01',
            'password' => 'password',
        ]);

        $token = $loginResponse
            ->assertOk()
            ->json('token');

        $this->withToken($token)
            ->getJson('/api/student/stats')
            ->assertOk()
            ->assertJsonStructure(['myBooksCount', 'totalFineDue', 'dueThisWeek']);
    }

    public function test_admin_can_create_issue_and_return_book(): void
    {
        $admin = User::factory()->create([
            'role' => 'admin',
            'status' => 'active',
        ]);

        $student = User::factory()->create([
            'role' => 'student',
            'roll_no' => '2026-CS-02',
            'phone' => '+923002222222',
            'department' => 'CS',
            'status' => 'active',
        ]);

        Sanctum::actingAs($admin);

        $bookId = $this->postJson('/api/books', [
            'title' => 'Domain-Driven Design',
            'author' => 'Eric Evans',
            'isbn' => '9780321125217',
            'category' => 'Technology',
            'total_copies' => 2,
            'shelf_location' => 'T2-08',
        ])
            ->assertCreated()
            ->assertJsonPath('available_copies', 2)
            ->json('id');

        $issuedId = $this->postJson('/api/issued', [
            'student_id' => $student->id,
            'book_id' => $bookId,
            'due_date' => Carbon::today()->addDays(7)->toDateString(),
        ])
            ->assertCreated()
            ->assertJsonPath('status', 'issued')
            ->json('id');

        $this->assertSame(1, Book::find($bookId)->available_copies);

        $this->putJson("/api/issued/{$issuedId}/return")
            ->assertOk()
            ->assertJsonPath('status', 'returned');

        $this->assertSame(2, Book::find($bookId)->available_copies);
        $this->assertSame('returned', IssuedBook::find($issuedId)->status);
    }

    public function test_student_cannot_access_admin_routes(): void
    {
        $student = User::factory()->create([
            'role' => 'student',
            'status' => 'active',
        ]);

        Sanctum::actingAs($student);

        $this->getJson('/api/students')->assertForbidden();
    }

    public function test_admin_can_upload_modern_book_cover_formats(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create([
            'role' => 'admin',
            'status' => 'active',
        ]);

        Sanctum::actingAs($admin);

        $bookId = $this->post('/api/books', [
            'title' => 'Modern Image Book',
            'author' => 'Image Author',
            'isbn' => '9780000000001',
            'category' => 'Technology',
            'total_copies' => 1,
            'shelf_location' => 'IMG-01',
            'image' => UploadedFile::fake()->create('cover.avif', 8, 'image/avif'),
        ])->assertCreated()->json('id');

        $book = Book::findOrFail($bookId);

        $this->assertNotNull($book->image_url);
        Storage::disk('public')->assertExists($book->image_url);
    }
}
