<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    // 1. Fetch all products to show on the marketplace homepage
    public function index()
    {
        // Keep this! Your frontend needs it to render the marketplace array.
        $products = Product::with('user')->latest()->get();
        return response()->json($products, 200);
    }

    // 2. Allow an authenticated vendor to list a new product securely
    public function store(Request $request)
    {
        $fields = $request->validate([
            'title' => 'required|string|max:255',
            'price' => 'required|numeric|min:0',
            'category' => 'required|string',
            'subcategory' => 'nullable|string',
            'description' => 'required|string',
            'image_url' => 'required|string' // Changed from 'url' to 'string' to handle standard Unsplash paths smoothly
        ]);

        // Securely bind the item straight to the authenticated user's ID via Sanctum
        $product = Product::create([
            'user_id' => auth()->id(), 
            'title' => $fields['title'],
            'price' => $fields['price'],
            'category' => $fields['category'],
            'subcategory' => $fields['subcategory'] ?? null,
            'description' => $fields['description'],
            'image_url' => $fields['image_url'],
        ]);

        // Returns just the product with a clear 201 Created header so React sets state perfectly
        return response()->json($product, 201);
    }
}