<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreWorkshopRequest;
use App\Models\Workshop;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class WorkshopController extends Controller
{
    public function index(): Response
    {
        $this->authorize('viewAny', Workshop::class);

        $workshops = auth()->user()->workshops()
            ->withCount('sessions')
            ->latest()
            ->get();

        return Inertia::render('workshops/index', [
            'workshops' => $workshops,
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', Workshop::class);

        return Inertia::render('workshops/create');
    }

    public function store(StoreWorkshopRequest $request): RedirectResponse
    {
        $this->authorize('create', Workshop::class);

        $baseSlug = Str::slug($request->validated('name'));
        $slug = $baseSlug;
        $attempts = 0;
        while (Workshop::query()->where('slug', $slug)->exists()) {
            $slug = $baseSlug.'-'.Str::lower(Str::random(4));
            if (++$attempts > 10) {
                $slug = $baseSlug.'-'.time();
                break;
            }
        }

        $workshop = auth()->user()->workshops()->create([
            'name' => $request->validated('name'),
            'slug' => $slug,
        ]);

        return redirect()->route('workshops.show', $workshop)
            ->with('success', 'Workshop created.');
    }

    public function show(Workshop $workshop): Response|RedirectResponse
    {
        $this->authorize('view', $workshop);

        $workshop->load('sessions');

        return Inertia::render('workshops/show', [
            'workshop' => $workshop,
        ]);
    }
}
