<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Book extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'author',
        'isbn',
        'category',
        'total_copies',
        'available_copies',
        'shelf_location',
        'image_url',
    ];

    protected $casts = [
        'total_copies' => 'integer',
        'available_copies' => 'integer',
    ];

    public function issuedBooks()
    {
        return $this->hasMany(IssuedBook::class);
    }

    public function fines()
    {
        return $this->hasMany(Fine::class);
    }
}
