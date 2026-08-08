<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\AuthorizesRoles;
use App\Http\Controllers\Controller;
use App\Models\Book;
use App\Support\LmsFormatter;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class BookController extends Controller
{
    use AuthorizesRoles;

    private const IMAGE_MIME_TYPES = [
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/webp',
        'image/bmp',
        'image/x-ms-bmp',
        'image/svg+xml',
        'image/avif',
        'image/heic',
        'image/heif',
        'image/tiff',
        'image/vnd.microsoft.icon',
        'image/x-icon',
    ];

    public function index(Request $request): JsonResponse
    {
        $books = Book::query()
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = $request->string('search')->toString();
                $query->where(function ($inner) use ($search) {
                    $inner->where('title', 'like', "%{$search}%")
                        ->orWhere('author', 'like', "%{$search}%")
                        ->orWhere('isbn', 'like', "%{$search}%");
                });
            })
            ->when($request->filled('category'), fn ($query) => $query->where('category', $request->category))
            ->when($request->boolean('available'), fn ($query) => $query->where('available_copies', '>', 0))
            ->orderBy('title')
            ->get()
            ->map(fn (Book $book) => LmsFormatter::book($book))
            ->values();

        return response()->json($books);
    }

    public function show(Book $book): JsonResponse
    {
        return response()->json(LmsFormatter::book($book));
    }

    public function store(Request $request): JsonResponse
    {
        $this->ensureAdmin($request);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'author' => ['required', 'string', 'max:255'],
            'isbn' => ['required', 'string', 'max:100', 'unique:books,isbn'],
            'category' => ['required', 'string', 'max:100'],
            'total_copies' => ['required', 'integer', 'min:1'],
            'shelf_location' => ['required', 'string', 'max:100'],
            'image_url' => ['nullable', 'string', 'max:2048'],
            'image' => $this->imageRules(),
        ]);

        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('books', 'public');
            $validated['image_url'] = $path;
        }

        $validated['available_copies'] = (int) $validated['total_copies'];

        $book = Book::create($validated);

        return response()->json(LmsFormatter::book($book), 201);
    }

    public function update(Request $request, Book $book): JsonResponse
    {
        $this->ensureAdmin($request);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'author' => ['required', 'string', 'max:255'],
            'isbn' => ['required', 'string', 'max:100', Rule::unique('books', 'isbn')->ignore($book->id)],
            'category' => ['required', 'string', 'max:100'],
            'total_copies' => ['required', 'integer', 'min:1'],
            'shelf_location' => ['required', 'string', 'max:100'],
            'image_url' => ['nullable', 'string', 'max:2048'],
            'image' => $this->imageRules(),
        ]);

        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('books', 'public');
            $validated['image_url'] = $path;
        }

        $issuedCount = $book->issuedBooks()->where('status', 'issued')->count();
        $totalCopies = (int) $validated['total_copies'];

        if ($totalCopies < $issuedCount) {
            return response()->json([
                'message' => "Total copies cannot be lower than {$issuedCount} currently issued copies.",
            ], 422);
        }

        $validated['available_copies'] = $totalCopies - $issuedCount;
        $book->update($validated);

        return response()->json(LmsFormatter::book($book->fresh()));
    }

    public function destroy(Request $request, Book $book): JsonResponse
    {
        $this->ensureAdmin($request);

        if ($book->issuedBooks()->where('status', 'issued')->exists()) {
            return response()->json([
                'message' => 'Cannot delete a book while copies are currently issued.',
            ], 422);
        }

        $book->delete();

        return response()->json([
            'message' => 'Book deleted successfully.',
        ]);
    }

    private function imageRules(): array
    {
        return [
            'nullable',
            'file',
            'mimetypes:' . implode(',', self::IMAGE_MIME_TYPES),
            'max:10240',
        ];
    }
}
