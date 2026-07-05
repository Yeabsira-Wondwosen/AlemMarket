<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Create Vendor
        $vendor = User::create([
            'name' => 'Alem Premium Furniture',
            'email' => 'alem@example.com',
            'password' => Hash::make('password123'),
        ]);

        // Create Customer
        User::create([
            'name' => 'Abebe Kebede',
            'email' => 'abebe@example.com',
            'password' => Hash::make('password123'),
        ]);

        // Generate exactly 100 randomized products linked to our vendor
        Product::factory()->count(100)->create([
            'user_id' => $vendor->id
        ]);
    }
}