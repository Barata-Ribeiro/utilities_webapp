import { useId, useState } from 'react';
import { Field, FieldGroup, FieldLabel } from '~/components/ui/field';
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from '~/components/ui/input-group';

const scales = [
    {
        name: 'Fahrenheit',
        symbol: 'ºF',
        placeholder: '-459.67',
        fromCelsius: (celsius: number) => celsius * (9 / 5) + 32,
        toCelsius: (fahrenheit: number) => (fahrenheit - 32) * (5 / 9),
    },
    {
        name: 'Celsius',
        symbol: 'ºC',
        placeholder: '-273.15',
        fromCelsius: (celsius: number) => celsius,
        toCelsius: (celsius: number) => celsius,
    },
    {
        name: 'Kelvin',
        symbol: 'K',
        placeholder: '0',
        fromCelsius: (celsius: number) => celsius + 273.15,
        toCelsius: (kelvin: number) => kelvin - 273.15,
    },
    {
        name: 'Rankine',
        symbol: 'ºR',
        placeholder: '0',
        fromCelsius: (celsius: number) => (celsius + 273.15) * (9 / 5),
        toCelsius: (rankine: number) => rankine * (5 / 9) - 273.15,
    },
    {
        name: 'Delisle',
        symbol: 'ºDe',
        placeholder: '559.72',
        fromCelsius: (celsius: number) => (100 - celsius) * (3 / 2),
        toCelsius: (delisle: number) => 100 - delisle * (2 / 3),
    },
    {
        name: 'Newton',
        symbol: 'ºN',
        placeholder: '-90.14',
        fromCelsius: (celsius: number) => celsius * (33 / 100),
        toCelsius: (newton: number) => newton * (100 / 33),
    },
    {
        name: 'Réaumur',
        symbol: 'ºRé',
        placeholder: '-218.52',
        fromCelsius: (celsius: number) => celsius * (4 / 5),
        toCelsius: (reaumur: number) => reaumur * (5 / 4),
    },
    {
        name: 'Rømer',
        symbol: 'ºRø',
        placeholder: '-135.91',
        fromCelsius: (celsius: number) => celsius * (21 / 40) + 7.5,
        toCelsius: (romer: number) => (romer - 7.5) * (40 / 21),
    },
];

type Scale = (typeof scales)[number];

export default function Temperature() {
    const id = useId();
    const [input, setInput] = useState<{ scale: Scale; value: string }>();
    const celsius = input?.scale.toCelsius(Number.parseFloat(input.value.replace(',', '.')));
    const usesComma = input?.value.includes(',');

    function getValue(scale: Scale) {
        if (input?.scale === scale) return input.value;
        if (celsius === undefined || Number.isNaN(celsius)) return '';

        const value = scale.fromCelsius(celsius).toFixed(2);
        return usesComma ? value.replace('.', ',') : value;
    }

    return (
        <FieldGroup className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {scales.map((scale) => {
                const fieldId = `${id}-${scale.name}`;
                const unitId = `${fieldId}-unit`;

                return (
                    <Field key={scale.name}>
                        <FieldLabel htmlFor={fieldId}>{scale.name}</FieldLabel>
                        <InputGroup>
                            <InputGroupInput
                                id={fieldId}
                                aria-describedby={unitId}
                                type="text"
                                inputMode="decimal"
                                autoComplete="off"
                                placeholder={scale.placeholder}
                                value={getValue(scale)}
                                onChange={(event) => {
                                    const value = event.target.value;
                                    if (/^-?(?:\d+(?:[.,]\d*)?|[.,]\d+)?$/.test(value)) {
                                        setInput({ scale, value });
                                    }
                                }}
                            />
                            <InputGroupAddon align="inline-end">
                                <InputGroupText id={unitId}>{scale.symbol}</InputGroupText>
                            </InputGroupAddon>
                        </InputGroup>
                    </Field>
                );
            })}
        </FieldGroup>
    );
}
