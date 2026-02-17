import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { dashboard } from '@/routes';
import { index as workshopsIndex, create as workshopsCreate } from '@/routes/workshops';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

type Workshop = {
    id: number;
    name: string;
    slug: string;
    sessions_count: number;
};

type Props = {
    workshops: Workshop[];
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: dashboard().url },
    { title: 'Workshops', href: workshopsIndex().url },
];

export default function WorkshopsIndex({ workshops }: Props) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Workshops" />
            <div className="flex flex-col gap-4 p-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-semibold">Workshops</h1>
                    <Button asChild>
                        <Link href={workshopsCreate().url}>Create Workshop</Link>
                    </Button>
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {workshops.length === 0 ? (
                        <Card className="col-span-full">
                            <CardContent className="flex flex-col items-center justify-center py-12">
                                <p className="mb-4 text-muted-foreground">No workshops yet.</p>
                                <Button asChild>
                                    <Link href={workshopsCreate().url}>Create your first workshop</Link>
                                </Button>
                            </CardContent>
                        </Card>
                    ) : (
                        workshops.map((workshop) => (
                            <Link key={workshop.id} href={`/workshops/${workshop.id}`}>
                                <Card className="transition hover:border-primary/50">
                                    <CardHeader>
                                        <CardTitle>{workshop.name}</CardTitle>
                                        <CardDescription>
                                            {workshop.sessions_count} session
                                            {workshop.sessions_count !== 1 ? 's' : ''}
                                        </CardDescription>
                                    </CardHeader>
                                </Card>
                            </Link>
                        ))
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
