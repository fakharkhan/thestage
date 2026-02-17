<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Feedback extends Model
{
    /** @use HasFactory<\Database\Factories\FeedbackFactory> */
    use HasFactory;

    protected $table = 'workshop_feedback';

    protected $fillable = [
        'workshop_session_id',
        'rating',
        'feedback',
        'attendee_token',
    ];

    public function workshopSession(): BelongsTo
    {
        return $this->belongsTo(WorkshopSession::class);
    }
}
