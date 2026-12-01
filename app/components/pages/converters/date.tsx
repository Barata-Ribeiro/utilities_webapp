import { useEffect, useId, useState } from 'react';
import ButtonClipboard from '~/components/button-clipboard';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '~/components/ui/card';
import {
    Combobox,
    ComboboxCollection,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxGroup,
    ComboboxInput,
    ComboboxItem,
    ComboboxLabel,
    ComboboxList,
} from '~/components/ui/combobox';
import { Field, FieldError, FieldGroup, FieldLabel } from '~/components/ui/field';
import { InputGroup, InputGroupAddon, InputGroupInput } from '~/components/ui/input-group';
import { useInterval } from '~/hooks/use-interval';
import { formatDate, parseDateString } from '~/lib/date-formats';
import { getTimezoneOffset } from '~/lib/utils';

type Timezone = { value: string; label: string };
type TimezoneGroup = { value: string; label: string; items: Timezone[] };

function currentSecond() {
    const date = new Date();
    date.setUTCMilliseconds(0);
    return date;
}

export default function DateConverter() {
    const id = useId();
    const [clock, setClock] = useState<Date | null>(null);
    const [input, setInput] = useState<{ value: string; parsed: ReturnType<typeof parseDateString> }>({
        value: '',
        parsed: null,
    });
    const [timezones, setTimezones] = useState<TimezoneGroup[]>([]);
    const [selectedTimezone, setSelectedTimezone] = useState<Timezone | null>(null);
    const { start, stop } = useInterval(() => setClock(currentSecond()), 1000, { autoInvoke: true });

    useEffect(() => {
        const machineTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const options = generateTimezoneOptions(machineTimezone);
        const selected = options.flatMap((group) => group.items).find((item) => item.value === machineTimezone);
        setTimezones(options);
        setSelectedTimezone(selected ?? null);
        setClock(currentSecond());
    }, []);

    const timezone = selectedTimezone?.value ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
    const date = input.value ? input.parsed?.date : clock;
    const result = date ? formatDate(date, timezone) : null;
    const invalid = Boolean(input.value && !result);

    function handleDateChange(value: string) {
        if (value) {
            stop();
        } else {
            setClock(currentSecond());
            start();
        }
        setInput({ value, parsed: value ? parseDateString(value, timezone) : null });
    }

    return (
        <div className="mx-auto w-full max-w-lg">
            <Card>
                <CardHeader>
                    <CardTitle>Date-time Converter</CardTitle>
                    <CardDescription>
                        Convert date and time into different formats using the selected timezone.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Field>
                        <FieldLabel htmlFor={`${id}-timezone`}>Timezone</FieldLabel>
                        <Combobox
                            id={`${id}-timezone`}
                            items={timezones}
                            value={selectedTimezone}
                            itemToStringLabel={(item: Timezone) => item.label}
                            onValueChange={setSelectedTimezone}
                        >
                            <ComboboxInput aria-label="Timezone" placeholder="Select a timezone" />
                            <ComboboxContent>
                                <ComboboxEmpty>No timezones found.</ComboboxEmpty>
                                <ComboboxList>
                                    {(group: TimezoneGroup) => (
                                        <ComboboxGroup key={group.value} items={group.items}>
                                            <ComboboxLabel>{group.label}</ComboboxLabel>
                                            <ComboboxCollection>
                                                {(item: Timezone) => (
                                                    <ComboboxItem key={item.value} value={item}>
                                                        {item.label}
                                                    </ComboboxItem>
                                                )}
                                            </ComboboxCollection>
                                        </ComboboxGroup>
                                    )}
                                </ComboboxList>
                            </ComboboxContent>
                        </Combobox>
                    </Field>
                    <Field data-invalid={invalid || undefined}>
                        <FieldLabel htmlFor={`${id}-date`}>Date String</FieldLabel>
                        <InputGroup>
                            <InputGroupInput
                                id={`${id}-date`}
                                placeholder="Type your date string here..."
                                value={input.value}
                                onChange={(event) => handleDateChange(event.target.value)}
                                aria-invalid={invalid}
                                aria-describedby={invalid ? `${id}-date-error` : undefined}
                            />
                            <InputGroupAddon align="inline-end">{result && input.parsed?.format}</InputGroupAddon>
                        </InputGroup>
                        {invalid && <FieldError id={`${id}-date-error`}>Please enter a valid date string.</FieldError>}
                    </Field>
                </CardContent>

                <CardFooter className="border-t pt-4">
                    {result ? (
                        <FieldGroup className="gap-3">
                            {Object.entries(result).map(([label, value], index) => (
                                <Field key={label} className="gap-1">
                                    <FieldLabel htmlFor={`${id}-result-${index}`}>{label}</FieldLabel>
                                    <InputGroup>
                                        <InputGroupInput
                                            id={`${id}-result-${index}`}
                                            value={value}
                                            placeholder="Unavailable for this date"
                                            readOnly
                                        />
                                        <InputGroupAddon align="inline-end">
                                            <ButtonClipboard size="icon-xs" variant="ghost" content={value} isInGroup />
                                        </InputGroupAddon>
                                    </InputGroup>
                                </Field>
                            ))}
                        </FieldGroup>
                    ) : (
                        <p className="text-sm text-muted-foreground">No result available.</p>
                    )}
                </CardFooter>
            </Card>
        </div>
    );
}
function generateTimezoneOptions(machineTimezone: string): TimezoneGroup[] {
    const now = new Date();
    const supportedTimeZones = [...new Set(['UTC', ...Intl.supportedValuesOf('timeZone'), machineTimezone])];

    const groups = Object.groupBy(supportedTimeZones, (timeZone) =>
        timeZone.includes('/') ? (timeZone.split('/')[0] ?? 'Other') : 'Other',
    );

    return Object.entries(groups).map(([value, items]) => ({
        value,
        label: value,
        items: (items ?? []).map((timeZone) => {
            const offset = getTimezoneOffset(timeZone, now);
            const city = (timeZone.includes('/') ? timeZone.split('/').slice(1).join(' / ') : timeZone).replaceAll(
                '_',
                ' ',
            );

            return { value: timeZone, label: `(${offset}) ${city}` };
        }),
    }));
}
