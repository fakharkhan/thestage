<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\WorkshopSession>
 */
class WorkshopSessionFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'workshop_id' => \App\Models\Workshop::factory(),
            'code' => \App\Models\WorkshopSession::generateCode(),
            'started_at' => now(),
        ];
    }
}
