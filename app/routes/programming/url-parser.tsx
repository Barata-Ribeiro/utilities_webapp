import { Meta } from '~/components/application/meta';
import UrlParser from '~/components/pages/programming/url-parser';
import { Metadata } from '~/types/metadata';

export const METADATA: Metadata = {
    title: 'URL Parser',
    description: 'Paste a full URL and click Parse to see only the parts it contains.',
    keywords: ['URL parser', 'query parameters', 'hostname', 'URL fragment', 'programming'],
};

export default function Page() {
    return (
        <>
            <Meta {...METADATA} />
            <article className="rounded-md bg-card p-6 shadow">
                <h1 className="font-serif text-xl">{METADATA.title}</h1>
                <p className="mt-2 text-sm text-muted-foreground">
                    {METADATA.description} The Params field shows the full query string. Each key appears next to its
                    decoded value below, including repeated keys. Use the copy button beside any field or click Reset to
                    clear the form and results.
                </p>

                <div className="my-8 border-y py-8">
                    <UrlParser />
                </div>

                <footer className="text-xs text-muted-foreground">
                    Parsing runs locally in your browser. Passwords and tokens in the URL are visible on screen.
                </footer>
            </article>
        </>
    );
}
