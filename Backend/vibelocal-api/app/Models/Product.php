<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    use HasFactory;

    // Tells Laravel it is safe to insert these fields into MySQL
    protected $fillable = [
        'user_id',
        'title',
        'description',
        'price',
        'image_url',
        'category'
    ];

    // Connects the product back to its vendor/user
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}