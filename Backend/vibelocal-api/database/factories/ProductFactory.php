<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class ProductFactory extends Factory
{
    public function definition(): array
    {
        // Define an array mapping categories to specific subcategories
        $catalog = [
            'Clothes' => ['Men - Casual', 'Women - Dresses', 'Children', 'Men - Underwear', 'Women - Underwear'],
            'Furniture' => ['Living Room', 'Bedroom', 'Office Furniture', 'Kitchen & Dining'],
            'Electronics' => ['Smartphones', 'Laptops', 'Audio & Speakers', 'Accessories'],
            'Cosmetics' => ['Women Makeup', 'Men Skincare', 'Fragrances']
        ];

        $category = $this->faker->randomElement(array_keys($catalog));
        $subcategory = $this->faker->randomElement($catalog[$category]);

        // Multi-purpose generic mock images based on category
        $images = [
            'Clothes' => 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?q=80&w=600&auto=format&fit=crop',
            'Furniture' => 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=600&auto=format&fit=crop',
            'Electronics' => 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=600&auto=format&fit=crop',
            'Cosmetics' => 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?q=80&w=600&auto=format&fit=crop'
        ];

        return [
            'user_id' => 1,
            'title' => ucfirst($this->faker->word()) . ' ' . $this->faker->randomElement(['Collection', 'Item', 'Pack', 'Edition', 'Set']), 
            'description' => "High-quality item belonging to our premium collection. Ideal choice for everyday convenience and style.",
            'price' => $this->faker->numberBetween(450, 25000),
            'image_url' => $images[$category],
            'category' => $category,
            'subcategory' => $subcategory,
        ];
    }
}