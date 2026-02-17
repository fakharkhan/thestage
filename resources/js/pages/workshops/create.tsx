import { Form, Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { dashboard } from '@/routes';
import { index as workshopsIndex, store } from '@/routes/workshops';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import InputError from '@/components/input-error';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: dashboard().url },
    { title: 'Workshops', href: workshopsIndex().url },
    { title: 'Create', href: '#' },
];

export default function WorkshopsCreate() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create Workshop" />
            <div className="p-4">
                <Card className="mx-auto max-w-md">
                    <CardHeader>
                        <CardTitle>Create Workshop</CardTitle>
                        <CardDescription>Set up a new workshop for audience engagement.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Form {...store.form()} className="space-y-4">
                            {({ errors }) => (
                                <>
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Workshop Name</Label>
                                        <Input
                                            id="name"
                                            name="name"
                                            required
                                            placeholder="My Awesome Workshop"
                                            autoFocus
                                        />
                                        <InputError message={errors.name} />
                                    </div>
                                    <Button type="submit">Create</Button>
                                </>
                            )}
                        </Form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
