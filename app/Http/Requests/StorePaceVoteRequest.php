<?php

namespace App\Http\Requests;

use App\Enums\PaceVoteType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePaceVoteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'vote' => ['required', Rule::enum(PaceVoteType::class)],
            'attendee_token' => ['nullable', 'string', 'max:64'],
        ];
    }
}
