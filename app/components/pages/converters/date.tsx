import { useState } from 'react';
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
import { Field, FieldGroup, FieldLabel } from '~/components/ui/field';
import { InputGroup, InputGroupAddon, InputGroupInput } from '~/components/ui/input-group';
import { getTimezoneOffset } from '~/lib/utils';

type LocaleIsoDateFormats = {
    jsLocaleDateString: string;
    ISO8601: string;
    ISO9075: string;
    RFC3339: string;
    RFC7231: string;
    unixTimestamp: string;
    timestamp: string;
    utcFormat: string;
    mongoObjectID: string;
    excelDateAndTime: string;
};
type Timezone = { value: string; label: string; offset: string };
type TimezoneGroup = { value: string; label: string; items: Timezone[] };

const initialState = {
    jsLocaleDateString: '',
    ISO8601: '',
    ISO9075: '',
    RFC3339: '',
    RFC7231: '',
    unixTimestamp: '',
    timestamp: '',
    utcFormat: '',
    mongoObjectID: '',
    excelDateAndTime: '',
};

export default function DateConverter() {
    const [result, setResult] = useState<LocaleIsoDateFormats>(initialState);
    const [timezones] = useState<TimezoneGroup[]>(generateTimezoneOptions());
    const [selectedTimezone, setSelectedTimezone] = useState<Timezone | null>(getDefaultTimezone(timezones));

    return (
        <div className="mx-auto w-full max-w-lg">
            <Card>
                <CardHeader>
                    <CardTitle>Date Converter</CardTitle>
                    <CardDescription>Convert dates to different formats using the selected timezone.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Field>
                        <FieldLabel htmlFor="timezone">Timezone</FieldLabel>
                        <Combobox
                            id="timezone"
                            items={timezones}
                            defaultValue={selectedTimezone}
                            itemToStringLabel={(item: Timezone) => item.label}
                            onInputValueChange={(value) => {
                                const selected = timezones
                                    .flatMap((group) => group.items)
                                    .find((item) => item.label.toLowerCase() === value.toLowerCase());
                                setSelectedTimezone(selected || null);
                            }}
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
                    <Field>
                        <FieldLabel htmlFor="date">Date String</FieldLabel>
                        <InputGroup>
                            <InputGroupInput id="date" placeholder="Type your date string here..." />
                            <InputGroupAddon align="inline-end">[string type here]</InputGroupAddon>
                        </InputGroup>
                    </Field>
                </CardContent>

                <CardFooter className="grid border-t pt-4"></CardFooter>
            </Card>
        </div>
    );
}
function getDefaultTimezone(timezones: TimezoneGroup[]): Timezone | null {
    const defaultTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    for (const group of timezones) {
        const found = group.items.find((item) => item.value === defaultTimezone);
        if (found) return found;
    }

    return null;
}

function generateTimezoneOptions(): TimezoneGroup[] {
    const now = new Date();
    const supportedTimeZones = Intl.supportedValuesOf('timeZone');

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

            return { value: timeZone, label: `(${offset}) ${city}`, offset };
        }),
    }));
}
