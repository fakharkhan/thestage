<?php

use App\Models\Workshop;
use App\Models\WorkshopSession;

beforeEach(function () {
    $this->workshop = Workshop::factory()->create();
    $this->session = WorkshopSession::factory()->create([
        'workshop_id' => $this->workshop->id,
        'started_at' => now(),
        'ended_at' => null,
    ]);
});

test('remote page returns 404 for invalid code', function () {
    $response = $this->get(route('remote.show', ['code' => 'invalid']));
    $response->assertNotFound();
});

test('remote page returns 404 for ended session', function () {
    $this->session->update(['ended_at' => now()]);

    $response = $this->get(route('remote.show', ['code' => $this->session->code]));
    $response->assertNotFound();
});

test('guest can submit pace vote', function () {
    $response = $this->postJson(route('remote.pace', ['code' => $this->session->code]), [
        'vote' => 'right',
    ]);

    $response->assertOk();
    expect($this->session->paceVotes()->where('vote', 'right')->count())->toBe(1);
});

test('guest can submit reaction', function () {
    $response = $this->postJson(route('remote.reactions', ['code' => $this->session->code]), [
        'emoji' => '👍',
    ]);

    $response->assertOk();
    expect($this->session->reactions()->where('emoji', '👍')->count())->toBe(1);
});

test('guest can submit question', function () {
    $response = $this->postJson(route('remote.questions', ['code' => $this->session->code]), [
        'question' => 'What is the agenda?',
    ]);

    $response->assertOk();
    expect($this->session->questions()->where('question', 'What is the agenda?')->count())->toBe(1);
});

test('guest can submit feedback', function () {
    $response = $this->postJson(route('remote.feedback', ['code' => $this->session->code]), [
        'rating' => 5,
        'feedback' => 'Great workshop!',
    ]);

    $response->assertOk();
    expect($this->session->feedback()->where('rating', 5)->count())->toBe(1);
});
