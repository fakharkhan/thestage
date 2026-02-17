<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Reaction extends Model
{
    /** @use HasFactory<\Database\Factories\ReactionFactory> */
    use HasFactory;

    protected $fillable = [
        'workshop_session_id',
        'emoji',
        'attendee_token',
    ];

    public function workshopSession(): BelongsTo
    {
        return $this->belongsTo(WorkshopSession::class);
    }
}
