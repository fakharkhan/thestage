import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { dashboard } from '@/routes';
import { index as workshopsIndex, show as workshopShow } from '@/routes/workshops';
import { show as sessionShow, end as sessionEnd } from '@/routes/workshops/sessions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

type Question = { id: number; question: string; created_at: string };
type Feedback = { id: number; rating: number; feedback: string | null; created_at: string };

type Workshop = { id: number; name: string };
type Session = {
    id: number;
    code: string;
    questions: Question[];
    feedback: Feedback[];
};

type Props = {
    workshop: Workshop;
    session: Session;
    paceCounts: { slow: number; right: number; fast: number };
};

const breadcrumbs = (workshop: Workshop): BreadcrumbItem[] => [
    { title: 'Dashboard', href: dashboard().url },
    { title: 'Workshops', href: workshopsIndex().url },
    { title: workshop.name, href: workshopShow.url({ workshop: workshop.id }) },
    { title: 'Session', href: '#' },
];

export default function SessionShow({ workshop, session, paceCounts: initialPaceCounts }: Props) {
    const [paceCounts, setPaceCounts] = useState(initialPaceCounts);
    const [questions, setQuestions] = useState(session.questions);
    const [feedback, setFeedback] = useState(session.feedback);

    const remoteUrl = typeof window !== 'undefined' ? `${window.location.origin}/r/${session.code}` : '';

    useEffect(() => {
        const interval = setInterval(async () => {
            try {
                const res = await fetch(
                    `/workshops/${workshop.id}/sessions/${session.id}/data`,
                    { credentials: 'same-origin' },
                );
                const data = await res.json();
                if (data.paceCounts) setPaceCounts(data.paceCounts);
                if (data.questions) setQuestions(data.questions);
                if (data.feedback) setFeedback(data.feedback);
            } catch {
                // ignore
            }
        }, 3000);
        return () => clearInterval(interval);
    }, [workshop.id, session.id]);

    const endSession = () => {
        if (confirm('End this session? The audience will no longer be able to submit.')) {
            router.post(sessionEnd.url({ workshop: workshop.id, session: session.id }), {});
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs(workshop)}>
            <Head title={`${workshop.name} - Live`} />
            <div className="flex flex-col gap-4 p-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <h1 className="text-xl font-semibold">{workshop.name} — Live</h1>
                    <div className="flex gap-2">
                        <Button variant="outline" asChild>
                            <Link href={workshopShow.url({ workshop: workshop.id })}>Back</Link>
                        </Button>
                        <Button variant="destructive" onClick={endSession}>
                            End Session
                        </Button>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Share with audience</CardTitle>
                        <CardDescription>
                            Share this link so attendees can vote, react, ask questions, and give feedback.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-wrap items-center gap-2">
                        <input
                            readOnly
                            value={remoteUrl}
                            className="flex-1 min-w-0 rounded-md border border-input bg-muted px-3 py-2 text-sm"
                        />
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => navigator.clipboard.writeText(remoteUrl)}
                        >
                            Copy
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href={`/r/${session.code}/qr`} target="_blank" rel="noopener noreferrer">
                                Show QR
                            </Link>
                        </Button>
                    </CardContent>
                </Card>

                <div className="grid gap-4 md:grid-cols-3">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">📊 Workshop Pace</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span>🐌 Too Slow</span>
                                <span className="font-medium">{paceCounts.slow}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>✅ Just Right</span>
                                <span className="font-medium">{paceCounts.right}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>🚀 Too Fast</span>
                                <span className="font-medium">{paceCounts.fast}</span>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="md:col-span-2">
                        <CardHeader>
                            <CardTitle className="text-base">❓ Questions</CardTitle>
                            <CardDescription>
                                Questions from the audience (refresh to see new ones)
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {questions.length === 0 ? (
                                <p className="text-sm text-muted-foreground">No questions yet.</p>
                            ) : (
                                <ul className="space-y-2">
                                    {questions.map((q) => (
                                        <li
                                            key={q.id}
                                            className="rounded-md border bg-muted/50 p-3 text-sm"
                                        >
                                            {q.question}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">⭐ Feedback</CardTitle>
                        <CardDescription>Rating and feedback from attendees</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {feedback.length === 0 ? (
                            <p className="text-sm text-muted-foreground">No feedback yet.</p>
                        ) : (
                            <ul className="space-y-2">
                                {feedback.map((f) => (
                                    <li
                                        key={f.id}
                                        className="rounded-md border bg-muted/50 p-3 text-sm"
                                    >
                                        <span className="text-amber-500">
                                            {'★'.repeat(f.rating)}{'☆'.repeat(5 - f.rating)}
                                        </span>
                                        {f.feedback && (
                                            <p className="mt-1 text-muted-foreground">{f.feedback}</p>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
