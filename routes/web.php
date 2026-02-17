<?php

use App\Http\Controllers\RemoteController;
use App\Http\Controllers\WorkshopController;
use App\Http\Controllers\WorkshopSessionController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

Route::get('dashboard', function () {
    return Inertia::render('dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware(['auth', 'verified'])->group(function (): void {
    Route::resource('workshops', WorkshopController::class)->except(['edit', 'update', 'destroy']);
    Route::post('workshops/{workshop}/sessions', [WorkshopSessionController::class, 'store'])->name('workshops.sessions.store');
    Route::get('workshops/{workshop}/sessions/{session}', [WorkshopSessionController::class, 'show'])->name('workshops.sessions.show');
    Route::get('workshops/{workshop}/sessions/{session}/data', [WorkshopSessionController::class, 'data'])->name('workshops.sessions.data');
    Route::post('workshops/{workshop}/sessions/{session}/end', [WorkshopSessionController::class, 'end'])->name('workshops.sessions.end');
});

Route::get('r/{code}/qr', [RemoteController::class, 'qr'])->name('remote.qr');
Route::get('r/{code}/data', [RemoteController::class, 'data'])->name('remote.data');
Route::get('r/{code}', [RemoteController::class, 'show'])->name('remote.show');
Route::post('r/{code}/pace', [RemoteController::class, 'pace'])->name('remote.pace');
Route::post('r/{code}/reactions', [RemoteController::class, 'reaction'])->name('remote.reactions');
Route::post('r/{code}/questions', [RemoteController::class, 'question'])->name('remote.questions');
Route::post('r/{code}/feedback', [RemoteController::class, 'feedback'])->name('remote.feedback');

require __DIR__.'/settings.php';
