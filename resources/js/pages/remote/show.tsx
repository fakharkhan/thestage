import { Head } from '@inertiajs/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    pace as paceRoute,
    reactions as reactionsRoute,
    questions as questionsRoute,
    feedback as feedbackRoute,
    data as dataRoute,
} from '@/routes/remote';
import { cn } from '@/lib/utils';

const REACTIONS = ['🤗', '🔥', '❤️', '🎉', '🌟', '😄', '🙏', '🤔', '🧐', '🥱', '👏', '👍', '👎', '😊', '😂', '😍', '🤯', '⭐', '🚀', '🤩', '💡'];

const ATTENDEE_TOKEN_KEY = 'vibestage_attendee_token';

function getAttendeeToken(): string {
    if (typeof window === 'undefined') return '';
    let token = localStorage.getItem(ATTENDEE_TOKEN_KEY);
    if (!token) {
        token =
            typeof crypto?.randomUUID === 'function'
                ? crypto.randomUUID().replace(/-/g, '').slice(0, 32)
                : Array.from({ length: 32 }, () =>
                      'abcdefghijklmnopqrstuvwxyz0123456789'.charAt(
                          Math.floor(Math.random() * 36),
                      ),
                  ).join('');
        localStorage.setItem(ATTENDEE_TOKEN_KEY, token);
    }
    return token;
}

function getCsrfToken(): string {
    return (
        document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') ??
        getCookie('XSRF-TOKEN') ??
        ''
    );
}

async function apiPost(
    url: string,
    data: Record<string, unknown>,
): Promise<{ ok: boolean; status?: number }> {
    const csrfToken = getCsrfToken();
    const body = { ...data, _token: csrfToken };

    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            'X-XSRF-TOKEN': csrfToken,
            'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify(body),
        credentials: 'same-origin',
    });

    return { ok: res.ok, status: res.status };
}

function getCookie(name: string): string | undefined {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(';').shift();
    return undefined;
}

type Props = {
    session: { id: number; code: string };
    paceCounts: { slow: number; right: number; fast: number };
    presenterName: string;
};

export default function RemoteShow({ session, paceCounts: initialPaceCounts, presenterName }: Props) {
    const [paceCounts, setPaceCounts] = useState(initialPaceCounts);
    const [paceVoted, setPaceVoted] = useState<string | null>(null);
    const [question, setQuestion] = useState('');
    const [feedbackText, setFeedbackText] = useState('');
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [loading, setLoading] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const code = session.code;
    const token = useMemo(() => getAttendeeToken(), []);

    const submitPace = useCallback(
        async (vote: 'slow' | 'right' | 'fast') => {
            setLoading('pace');
            setError(null);
            const { ok, status } = await apiPost(paceRoute.url({ code }), {
                vote,
                attendee_token: token,
            });
            setLoading(null);
            if (ok) {
                setPaceVoted(vote);
                setPaceCounts((c) => ({ ...c, [vote]: c[vote] + 1 }));
            } else {
                setError(status === 419 ? 'Session expired. Please refresh the page.' : 'Failed to submit vote');
            }
        },
        [code, token],
    );

    const submitReaction = useCallback(
        async (emoji: string) => {
            setLoading('reaction');
            setError(null);
            const { ok, status } = await apiPost(reactionsRoute.url({ code }), {
                emoji,
                attendee_token: token,
            });
            setLoading(null);
            if (ok) {
                setSuccess('Reaction sent!');
                setTimeout(() => setSuccess(null), 1500);
            } else {
                setError(status === 419 ? 'Session expired. Please refresh the page.' : 'Failed to send reaction');
            }
        },
        [code, token],
    );

    const submitQuestion = useCallback(
        async (e: React.FormEvent) => {
            e.preventDefault();
            if (!question.trim()) return;
            setLoading('question');
            setError(null);
            const { ok } = await apiPost(questionsRoute.url({ code }), {
                question: question.trim(),
                attendee_token: token,
            });
            setLoading(null);
            if (ok) {
                setQuestion('');
                setSuccess('Question submitted!');
                setTimeout(() => setSuccess(null), 3000);
            } else {
                setError('Failed to submit question');
            }
        },
        [code, token, question],
    );

    const submitFeedback = useCallback(
        async (e: React.FormEvent) => {
            e.preventDefault();
            if (rating < 1) return;
            setLoading('feedback');
            setError(null);
            const { ok } = await apiPost(feedbackRoute.url({ code }), {
                rating,
                feedback: feedbackText.trim() || undefined,
                attendee_token: token,
            });
            setLoading(null);
            if (ok) {
                setSuccess('Feedback submitted!');
                setRating(0);
                setFeedbackText('');
                setTimeout(() => setSuccess(null), 3000);
            } else {
                setError('Failed to submit feedback');
            }
        },
        [code, token, rating, feedbackText],
    );

    useEffect(() => {
        const interval = setInterval(async () => {
            try {
                const res = await fetch(dataRoute.url({ code }), {
                    credentials: 'same-origin',
                });
                const data = await res.json();
                setPaceCounts(data.paceCounts ?? paceCounts);
            } catch {
                // ignore
            }
        }, 5000);
        return () => clearInterval(interval);
    }, [code]);

    return (
        <>
            <Head title="VibeStage Remote - Workshop Control & Audience Engagement" />
            <div className="min-h-screen bg-[#FDFDFC] p-4 dark:bg-[#0a0a0a] md:p-8">
                <div className="mx-auto max-w-2xl space-y-8">
                    <header className="text-center">
                        <h1 className="text-2xl font-semibold text-[#1b1b18] dark:text-[#EDEDEC]">
                            VibeStage Remote
                        </h1>
                        <p className="mt-1 text-sm text-[#706f6c] dark:text-[#A1A09A]">
                            Workshop Control & Audience Engagement
                        </p>
                    </header>

                    {error && (
                        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
                            {error}
                        </div>
                    )}
                    {success && (
                        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800 dark:border-green-900 dark:bg-green-950 dark:text-green-200">
                            {success}
                        </div>
                    )}

                    {/* Workshop Pace */}
                    <section className="rounded-xl border border-[#e3e3e0] bg-white p-6 shadow-sm dark:border-[#3E3E3A] dark:bg-[#161615]">
                        <h3 className="mb-3 text-sm font-semibold text-[#1b1b18] dark:text-[#EDEDEC]">
                            📊 Workshop Pace
                        </h3>
                        <p className="mb-4 text-sm text-[#706f6c] dark:text-[#A1A09A]">
                            How do you feel about the current workshop speed?
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-3">
                            <Button
                                variant={paceVoted === 'slow' ? 'default' : 'outline'}
                                size="lg"
                                onClick={() => submitPace('slow')}
                                disabled={loading === 'pace'}
                            >
                                🐌 Too Slow
                            </Button>
                            <Button
                                variant={paceVoted === 'right' ? 'default' : 'outline'}
                                size="lg"
                                onClick={() => submitPace('right')}
                                disabled={loading === 'pace'}
                            >
                                ✅ Just Right
                            </Button>
                            <Button
                                variant={paceVoted === 'fast' ? 'default' : 'outline'}
                                size="lg"
                                onClick={() => submitPace('fast')}
                                disabled={loading === 'pace'}
                            >
                                🚀 Too Fast
                            </Button>
                        </div>
                        <div className="mt-4 flex justify-center gap-6 text-sm text-[#706f6c] dark:text-[#A1A09A]">
                            <span>{paceCounts.slow} Slow</span>
                            <span>{paceCounts.right} Right</span>
                            <span>{paceCounts.fast} Fast</span>
                        </div>
                    </section>

                    {/* Reactions */}
                    <section className="rounded-xl border border-[#e3e3e0] bg-white p-6 shadow-sm dark:border-[#3E3E3A] dark:bg-[#161615]">
                        <h3 className="mb-3 text-sm font-semibold text-[#1b1b18] dark:text-[#EDEDEC]">
                            😄 Send Reactions
                        </h3>
                        <p className="mb-4 text-sm text-[#706f6c] dark:text-[#A1A09A]">
                            Express your emotions and reactions!
                        </p>
                        <div className="flex flex-wrap justify-center gap-2">
                            {REACTIONS.map((emoji) => (
                                <button
                                    key={emoji}
                                    type="button"
                                    onClick={() => submitReaction(emoji)}
                                    disabled={loading === 'reaction'}
                                    className={cn(
                                        'rounded-lg border p-2 text-xl transition hover:scale-110 hover:bg-[#f5f5f3] dark:hover:bg-[#2a2a28]',
                                        'border-[#e3e3e0] dark:border-[#3E3E3A]',
                                    )}
                                >
                                    {emoji}
                                </button>
                            ))}
                        </div>
                    </section>

                    {/* Ask Question */}
                    <section className="rounded-xl border border-[#e3e3e0] bg-white p-6 shadow-sm dark:border-[#3E3E3A] dark:bg-[#161615]">
                        <h3 className="mb-3 text-sm font-semibold text-[#1b1b18] dark:text-[#EDEDEC]">
                            ❓ Ask a Question
                        </h3>
                        <p className="mb-4 text-sm text-[#706f6c] dark:text-[#A1A09A]">
                            Have a question? Ask {presenterName} directly!
                        </p>
                        <form onSubmit={submitQuestion}>
                            <textarea
                                value={question}
                                onChange={(e) => setQuestion(e.target.value)}
                                placeholder="Your Question"
                                rows={3}
                                maxLength={500}
                                className="mb-3 w-full resize-none rounded-md border border-[#e3e3e0] bg-white px-3 py-2 text-sm outline-none placeholder:text-[#A1A09A] focus:border-[#1b1b18] dark:border-[#3E3E3A] dark:bg-[#161615] dark:focus:border-[#EDEDEC]"
                            />
                            <Button type="submit" disabled={loading === 'question' || !question.trim()}>
                                Submit Question
                            </Button>
                        </form>
                    </section>

                    {/* Feedback */}
                    <section className="rounded-xl border border-[#e3e3e0] bg-white p-6 shadow-sm dark:border-[#3E3E3A] dark:bg-[#161615]">
                        <h3 className="mb-3 text-sm font-semibold text-[#1b1b18] dark:text-[#EDEDEC]">
                            ⭐ Provide Feedback
                        </h3>
                        <p className="mb-4 text-sm text-[#706f6c] dark:text-[#A1A09A]">
                            Help us improve! Your feedback is valuable.
                        </p>
                        <p className="mb-2 text-xs text-[#706f6c] dark:text-[#A1A09A]">Rate your experience</p>
                        <div className="mb-4 flex gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRating(star)}
                                    onMouseEnter={() => setHoverRating(star)}
                                    onMouseLeave={() => setHoverRating(0)}
                                    className="text-2xl transition hover:scale-110"
                                >
                                    <span
                                        className={
                                            star <= (hoverRating || rating)
                                                ? 'text-amber-500'
                                                : 'text-[#e3e3e0] dark:text-[#3E3E3A]'
                                        }
                                    >
                                        ★
                                    </span>
                                </button>
                            ))}
                        </div>
                        <p className="mb-2 text-xs text-[#706f6c] dark:text-[#A1A09A]">Click to rate</p>
                        <form onSubmit={submitFeedback}>
                            <textarea
                                value={feedbackText}
                                onChange={(e) => setFeedbackText(e.target.value)}
                                placeholder="Your Feedback"
                                rows={3}
                                maxLength={1000}
                                className="mb-3 w-full resize-none rounded-md border border-[#e3e3e0] bg-white px-3 py-2 text-sm outline-none placeholder:text-[#A1A09A] focus:border-[#1b1b18] dark:border-[#3E3E3A] dark:bg-[#161615] dark:focus:border-[#EDEDEC]"
                            />
                            <Button type="submit" disabled={loading === 'feedback' || rating < 1}>
                                Submit Feedback
                            </Button>
                        </form>
                    </section>
                </div>
            </div>
        </>
    );
}
