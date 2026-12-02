import { Meta } from '~/components/application/meta';
import DateConverter from '~/components/pages/converters/date';
import { Metadata } from '~/types/metadata';

export const METADATA: Metadata = {
    title: 'Date Converter',
    description: 'Convert dates between different formats and time zones.',
    keywords: ['date converter', 'date', 'converter', 'time zone', 'format', 'utilities'],
};

export default function Page() {
    return (
        <>
            <Meta {...METADATA} />
            <article className="rounded-md bg-card p-6 shadow">
                <h1 className="font-serif text-xl">Date Converter</h1>
                <p className="mt-2 text-sm text-muted-foreground">
                    Convert dates between different formats and time zones. From JS locale date string, to ISO format,
                    or custom formats.
                </p>

                <section className="mt-4">
                    <h2 className="sr-only">How it works</h2>
                    <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                        <li>Enter a date in your preferred format.</li>
                        <li>Select the desired time zone if applicable.</li>
                        <li>View the converted date in all available formats. Copy it to the clipboard if needed.</li>
                    </ul>
                </section>

                <div className="my-8 border-y py-8">
                    <DateConverter />
                </div>

                <footer className="text-xs text-muted-foreground">
                    Tip: Make sure to select the correct time zone to get accurate conversions. This utility runs
                    locally in your browser and does not transmit any data to a server.
                </footer>
            </article>
        </>
    );
}
