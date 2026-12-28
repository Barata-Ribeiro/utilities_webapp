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

                <section className="mt-4">
                    <h2 className="sr-only">How it works</h2>
                    <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                        <li>Paste a full URL into the input field.</li>
                        <li>Click the "Parse" button to extract its components.</li>
                        <li>View the hostname, path, query parameters, and fragments separately.</li>
                        <li>Use the copy button to copy any field or click "Reset" to clear the form.</li>
                    </ul>
                </section>

                <div className="my-8 border-y py-8">
                    <UrlParser />
                </div>

                <footer className="text-xs text-muted-foreground">
                    Tip: Ensure the URL you paste is complete, including the protocol (e.g., https://), for accurate
                    parsing. Parsing runs locally in your browser. Passwords and tokens in the URL are visible on
                    screen.
                </footer>
            </article>
        </>
    );
}
