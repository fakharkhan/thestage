<?php

namespace App\Models;

use App\Enums\PaceVoteType;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PaceVote extends Model
{
    /** @use HasFactory<\Database\Factories\PaceVoteFactory> */
    use HasFactory;

    protected $fillable = [
        'workshop_session_id',
        'vote',
        'attendee_token',
    ];

    protected function casts(): array
    {
        return [
            'vote' => PaceVoteType::class,
        ];
    }

    public function workshopSession(): BelongsTo
    {
        return $this->belongsTo(WorkshopSession::class);
    }
}
