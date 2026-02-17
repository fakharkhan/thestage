<?php

use App\Models\User;
use App\Models\Workshop;
use App\Models\WorkshopSession;

test('guests cannot access workshops index', function () {
    $response = $this->get(route('workshops.index'));
    $response->assertRedirect(route('login'));
});

test('authenticated users can view workshops index', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->get(route('workshops.index'));
    $response->assertOk();
});

test('authenticated users can create a workshop', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->post(route('workshops.store'), ['name' => 'My Workshop']);
    $response->assertRedirect();

    expect(Workshop::query()->where('user_id', $user->id)->count())->toBe(1);
    expect(Workshop::query()->where('name', 'My Workshop')->exists())->toBeTrue();
});

test('authenticated users can start a session', function () {
    $user = User::factory()->create();
    $workshop = Workshop::factory()->create(['user_id' => $user->id]);
    $this->actingAs($user);

    $response = $this->post(route('workshops.sessions.store', $workshop));
    $response->assertRedirect();

    $session = WorkshopSession::query()->where('workshop_id', $workshop->id)->first();
    expect($session)->not->toBeNull();
    expect($session->started_at)->not->toBeNull();
    expect($session->ended_at)->toBeNull();
});

test('guests can access remote page with valid session code', function () {
    $workshop = Workshop::factory()->create();
    $session = WorkshopSession::factory()->create([
        'workshop_id' => $workshop->id,
        'started_at' => now(),
        'ended_at' => null,
    ]);

    $response = $this->get(route('remote.show', ['code' => $session->code]));
    $response->assertOk();
});
