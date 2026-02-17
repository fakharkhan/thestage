<?php

namespace App\Http\Controllers;

use App\Models\Workshop;
use App\Models\WorkshopSession;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class WorkshopSessionController extends Controller
{
    public function store(Workshop $workshop): RedirectResponse
    {
        $this->authorize('update', $workshop);

        $session = $workshop->sessions()->create([
            'code' => WorkshopSession::generateCode(),
            'started_at' => now(),
        ]);

        return redirect()->route('workshops.sessions.show', [$workshop, $session])
            ->with('success', 'Session started. Share the link with your audience.');
    }

    public function show(Workshop $workshop, WorkshopSession $session): Response|RedirectResponse
    {
        $this->authorize('view', $workshop);

        if ($session->workshop_id !== $workshop->id) {
            abort(404);
        }

        $paceCounts = [
            'slow' => $session->paceVotes()->where('vote', 'slow')->count(),
            'right' => $session->paceVotes()->where('vote', 'right')->count(),
            'fast' => $session->paceVotes()->where('vote', 'fast')->count(),
        ];

        $session->load(['questions' => fn ($q) => $q->latest()->limit(50), 'feedback' => fn ($q) => $q->latest()->limit(50)]);

        return Inertia::render('workshops/sessions/show', [
            'workshop' => $workshop,
            'session' => $session,
            'paceCounts' => $paceCounts,
        ]);
    }

    public function data(Workshop $workshop, WorkshopSession $session): \Illuminate\Http\JsonResponse
    {
        $this->authorize('view', $workshop);

        if ($session->workshop_id !== $workshop->id) {
            abort(404);
        }

        $paceCounts = [
            'slow' => $session->paceVotes()->where('vote', 'slow')->count(),
            'right' => $session->paceVotes()->where('vote', 'right')->count(),
            'fast' => $session->paceVotes()->where('vote', 'fast')->count(),
        ];

        $questions = $session->questions()->latest()->limit(50)->get(['id', 'question', 'created_at']);
        $feedback = $session->feedback()->latest()->limit(50)->get(['id', 'rating', 'feedback', 'created_at']);

        return response()->json([
            'paceCounts' => $paceCounts,
            'questions' => $questions,
            'feedback' => $feedback,
        ]);
    }

    public function end(Workshop $workshop, WorkshopSession $session): RedirectResponse
    {
        $this->authorize('update', $workshop);

        if ($session->workshop_id !== $workshop->id) {
            abort(404);
        }

        $session->update(['ended_at' => now()]);

        return redirect()->route('workshops.show', $workshop)
            ->with('success', 'Session ended.');
    }
}
