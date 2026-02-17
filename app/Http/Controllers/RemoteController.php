<?php

namespace App\Http\Controllers;

use App\Enums\PaceVoteType;
use App\Http\Requests\StoreFeedbackRequest;
use App\Http\Requests\StorePaceVoteRequest;
use App\Http\Requests\StoreQuestionRequest;
use App\Http\Requests\StoreReactionRequest;
use App\Models\WorkshopSession;
use Illuminate\Http\JsonResponse;
use Inertia\Inertia;
use Inertia\Response;

class RemoteController extends Controller
{
    public function show(string $code): Response
    {
        $session = WorkshopSession::query()
            ->where('code', $code)
            ->whereNotNull('started_at')
            ->whereNull('ended_at')
            ->with('workshop')
            ->firstOrFail();

        $paceCounts = [
            'slow' => $session->paceVotes()->where('vote', 'slow')->count(),
            'right' => $session->paceVotes()->where('vote', 'right')->count(),
            'fast' => $session->paceVotes()->where('vote', 'fast')->count(),
        ];

        return Inertia::render('remote/show', [
            'session' => [
                'id' => $session->id,
                'code' => $session->code,
            ],
            'paceCounts' => $paceCounts,
            'presenterName' => $session->workshop->user->name ?? 'the presenter',
        ]);
    }

    public function qr(string $code): Response
    {
        $session = WorkshopSession::query()
            ->where('code', $code)
            ->whereNotNull('started_at')
            ->whereNull('ended_at')
            ->firstOrFail();

        $remoteUrl = route('remote.show', ['code' => $code]);

        return Inertia::render('remote/qr', [
            'remoteUrl' => $remoteUrl,
            'code' => $code,
        ]);
    }

    public function data(string $code): JsonResponse
    {
        $session = WorkshopSession::query()
            ->where('code', $code)
            ->whereNotNull('started_at')
            ->whereNull('ended_at')
            ->firstOrFail();

        $paceCounts = [
            'slow' => $session->paceVotes()->where('vote', 'slow')->count(),
            'right' => $session->paceVotes()->where('vote', 'right')->count(),
            'fast' => $session->paceVotes()->where('vote', 'fast')->count(),
        ];

        return response()->json([
            'paceCounts' => $paceCounts,
        ]);
    }

    public function pace(StorePaceVoteRequest $request, string $code): JsonResponse
    {
        $session = $this->findActiveSession($code);

        $token = $request->validated('attendee_token');

        if ($token) {
            $session->paceVotes()->updateOrCreate(
                ['attendee_token' => $token],
                ['vote' => PaceVoteType::from($request->validated('vote'))]
            );
        } else {
            $session->paceVotes()->create([
                'vote' => PaceVoteType::from($request->validated('vote')),
            ]);
        }

        return response()->json(['success' => true]);
    }

    public function reaction(StoreReactionRequest $request, string $code): JsonResponse
    {
        $session = $this->findActiveSession($code);

        $session->reactions()->create([
            'emoji' => $request->validated('emoji'),
            'attendee_token' => $request->validated('attendee_token'),
        ]);

        return response()->json(['success' => true]);
    }

    public function question(StoreQuestionRequest $request, string $code): JsonResponse
    {
        $session = $this->findActiveSession($code);

        $session->questions()->create([
            'question' => $request->validated('question'),
            'attendee_token' => $request->validated('attendee_token'),
        ]);

        return response()->json(['success' => true]);
    }

    public function feedback(StoreFeedbackRequest $request, string $code): JsonResponse
    {
        $session = $this->findActiveSession($code);

        $session->feedback()->create([
            'rating' => $request->validated('rating'),
            'feedback' => $request->validated('feedback'),
            'attendee_token' => $request->validated('attendee_token'),
        ]);

        return response()->json(['success' => true]);
    }

    private function findActiveSession(string $code): WorkshopSession
    {
        return WorkshopSession::query()
            ->where('code', $code)
            ->whereNotNull('started_at')
            ->whereNull('ended_at')
            ->firstOrFail();
    }
}
