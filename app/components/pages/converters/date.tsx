import { useState } from 'react';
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
import { getTimezoneOffset } from '~/lib/utils';

type Timezone = { value: string; label: string; offset: string };
type TimezoneGroup = { value: string; label: string; items: Timezone[] };

export default function DateConverter() {
    const [timezones] = useState<TimezoneGroup[]>(generateTimezoneOptions());

    return (
        <div className="mx-auto max-w-lg">
            <Combobox items={timezones} itemToStringLabel={(item: Timezone) => item.label}>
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
        </div>
    );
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
