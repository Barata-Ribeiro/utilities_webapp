import { Meta } from '~/components/application/meta';
import Temperature from '~/components/pages/converters/temperature';
import { Metadata } from '~/types/metadata';

export const METADATA: Metadata = {
    title: 'Temperature Converter',
    description: 'Convert between Celsius, Fahrenheit, Kelvin, Rankine, Delisle, Newton, Réaumur, and Rømer.',
    keywords: [
        'temperature converter',
        'celsius',
        'fahrenheit',
        'kelvin',
        'rankine',
        'delisle',
        'newton',
        'réaumur',
        'rømer',
        'convert temperature',
        'units',
        'utilities',
    ],
};

export default function Page() {
    return (
        <>
            <Meta {...METADATA} />
            <article className="rounded-md bg-card p-6 shadow">
                <h1 className="font-serif text-xl">Temperature Converter</h1>
                <p className="mt-2 text-sm text-muted-foreground">
                    Convert temperatures between Celsius, Fahrenheit, Kelvin, Rankine, Delisle, Newton, Réaumur, and
                    Rømer.
                </p>

                <section className="mt-4">
                    <h2 className="sr-only">How it works</h2>
                    <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                        <li>
                            <strong>Celsius (°C)</strong>: The metric unit of temperature, commonly used worldwide.
                        </li>
                        <li>
                            <strong>Fahrenheit (°F)</strong>: The imperial unit of temperature, primarily used in the
                            United States.
                        </li>
                        <li>
                            <strong>Kelvin (K)</strong>: The SI unit of temperature, used in scientific contexts.
                        </li>
                        <li>
                            <strong>Rankine (°R)</strong>: A temperature scale used in engineering, primarily in the
                            United States.
                        </li>
                        <li>
                            <strong>Delisle (°De)</strong>: A temperature scale used historically, primarily in Russia.
                        </li>
                        <li>
                            <strong>Newton (°N)</strong>: A temperature scale devised by Isaac Newton.
                        </li>
                        <li>
                            <strong>Réaumur (°Re)</strong>: A temperature scale used historically in Europe.
                        </li>
                        <li>
                            <strong>Rømer (°Rø)</strong>: A temperature scale devised by Ole Rømer.
                        </li>
                    </ul>
                </section>

                <div className="my-8 border-y py-8">
                    <Temperature />
                </div>

                <footer className="text-xs text-muted-foreground">
                    Tip: Use this tool to quickly convert temperatures for recipes, weather reports, or scientific data.
                    This utility runs locally in your browser and does not transmit any data to a server.
                </footer>
            </article>
        </>
    );
}
