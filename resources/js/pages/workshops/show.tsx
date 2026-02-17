import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { dashboard } from '@/routes';
import { index as workshopsIndex } from '@/routes/workshops';
import { store as sessionsStore } from '@/routes/workshops/sessions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

type Session = {
    id: number;
    code: string;
    started_at: string | null;
    ended_at: string | null;
};

type Workshop = {
    id: number;
    name: string;
    slug: string;
    sessions: Session[];
};

type Props = {
    workshop: Workshop;
};

const breadcrumbs = (workshop: Workshop): BreadcrumbItem[] => [
    { title: 'Dashboard', href: dashboard().url },
    { title: 'Workshops', href: workshopsIndex().url },
    { title: workshop.name, href: '#' },
];

export default function WorkshopsShow({ workshop }: Props) {
    const activeSession = workshop.sessions.find((s) => s.started_at && !s.ended_at);

    const startSession = () => {
        router.post(sessionsStore.url({ workshop: workshop.id }), {});
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs(workshop)}>
            <Head title={workshop.name} />
            <div className="flex flex-col gap-4 p-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-semibold">{workshop.name}</h1>
                </div>

                {activeSession ? (
                    <Card>
                        <CardHeader>
                            <CardTitle>Session Active</CardTitle>
                            <CardDescription>
                                Share the link below with your audience. They can vote, send reactions, ask
                                questions, and leave feedback.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex flex-wrap items-center gap-2">
                                <input
                                    readOnly
                                    value={`${window.location.origin}/r/${activeSession.code}`}
                                    className="flex-1 min-w-0 rounded-md border border-input bg-muted px-3 py-2 text-sm"
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => {
                                        navigator.clipboard.writeText(
                                            `${window.location.origin}/r/${activeSession.code}`,
                                        );
                                    }}
                                >
                                    Copy
                                </Button>
                                <Button variant="outline" asChild>
                                    <Link href={`/r/${activeSession.code}/qr`} target="_blank" rel="noopener noreferrer">
                                        Show QR
                                    </Link>
                                </Button>
                            </div>
                            <Button asChild>
                                <Link
                                    href={`/workshops/${workshop.id}/sessions/${activeSession.id}`}
                                >
                                    Open Presenter View
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <Card>
                        <CardHeader>
                            <CardTitle>Start a Session</CardTitle>
                            <CardDescription>
                                Start a new session to collect live feedback from your audience.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button onClick={startSession}>Start Session</Button>
                        </CardContent>
                    </Card>
                )}

                {workshop.sessions.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Past Sessions</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ul className="space-y-2">
                                {workshop.sessions
                                    .filter((s) => s.ended_at)
                                    .slice(0, 10)
                                    .map((session) => (
                                        <li
                                            key={session.id}
                                            className="flex items-center justify-between text-sm"
                                        >
                                            <span>
                                                {session.code} —{' '}
                                                {session.ended_at
                                                    ? 'Ended'
                                                    : new Date(session.started_at!).toLocaleString()}
                                            </span>
                                            <Link
                                                href={`/workshops/${workshop.id}/sessions/${session.id}`}
                                                className="text-primary hover:underline"
                                            >
                                                View
                                            </Link>
                                        </li>
                                    ))}
                            </ul>
                        </CardContent>
                    </Card>
                )}
            </div>
        </AppLayout>
    );
}
