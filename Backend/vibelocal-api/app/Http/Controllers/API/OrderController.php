<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    // List all orders
    public function index()
    {
        $orders = Order::with(['user', 'product'])->latest()->get();
        return response()->json($orders, 200);
    }

    // Place a new order
    public function store(Request $request)
    {
        $validated = $request->validate([
            'user_id'    => 'required|exists:users,id',
            'product_id' => 'required|exists:products,id',
        ]);

        $order = Order::create($validated);

        return response()->json([
            'message' => 'Order placed successfully!',
            'order'   => $order
        ], 201);
    }
}
