import { parseISO } from 'date-fns';
import { millisecondsInDay, millisecondsInSecond } from 'date-fns/constants';
import { getTimezoneOffset } from '~/lib/utils';

const excelUnixEpoch = 25569;
const excelLeapBugEnd = Date.UTC(1900, 2, 1);
const excelFirstDay = Date.UTC(1900, 0, 1);
const excelLastYear = Date.UTC(10000, 0, 1);
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

type ParsedDate = { date: Date; format: string };

function offsetMilliseconds(offset: string) {
    const [hours = 0, minutes = 0, seconds = 0] = offset.slice(1).split(':').map(Number);
    return (offset.startsWith('-') ? -1 : 1) * (hours * 3600 + minutes * 60 + seconds) * millisecondsInSecond;
}

function timezoneOffset(timezone: string, date: Date) {
    return getTimezoneOffset(timezone, date).slice(3) || '+00:00';
}

function parseWallTime(wallTime: Date, timezone: string) {
    const time = wallTime.getTime();
    const offsets = new Set(
        [-millisecondsInDay, millisecondsInDay].map((delta) =>
            offsetMilliseconds(timezoneOffset(timezone, new Date(time + delta))),
        ),
    );
    const candidates = [...offsets]
        .map((offset) => ({ date: new Date(time - offset), offset }))
        .filter(({ date, offset }) => offsetMilliseconds(timezoneOffset(timezone, date)) === offset);

    // Require an explicit offset for a skipped or repeated local time.
    return candidates.length === 1 ? candidates[0]?.date : undefined;
}

export function parseDateString(input: string, timezone: string): ParsedDate | null {
    const value = input.trim();
    const parsed = (date: Date, format: string) => (Number.isFinite(date.getTime()) ? { date, format } : null);

    if (/^[\da-f]{24}$/i.test(value)) {
        return parsed(new Date(Number.parseInt(value.slice(0, 8), 16) * millisecondsInSecond), 'Mongo ObjectID');
    }

    if (/^[+-]?\d+$/.test(value)) {
        // shortcut: bare integers use digit count, add a format selector if other numeric conventions are needed.
        return /^[+-]?\d{1,10}$/.test(value)
            ? parsed(new Date(Number(value) * millisecondsInSecond), 'Unix timestamp')
            : parsed(new Date(Number(value)), 'Timestamp');
    }

    if (/^\d+\.\d+$/.test(value)) {
        const serial = Number(value);
        if (serial < 1 || (serial >= 60 && serial < 61)) return null;
        const time = Math.round((serial - excelUnixEpoch + (serial < 60 ? 1 : 0)) * millisecondsInDay);
        return time < excelLastYear ? parsed(new Date(time), 'Excel date/time') : null;
    }

    const iso =
        /^(\d{4}-\d{2}-\d{2})(?:([T ])((?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:[.,]\d+)?)?)(Z|[+-](?:[01]\d|2[0-3])(?::?[0-5]\d)?)?)?$/i.exec(
            value,
        );
    if (iso) {
        const [, day, separator, time = '00:00:00', offset] = iso;
        const wallTime = parseISO(`${day}T${time}Z`);
        if (!Number.isFinite(+wallTime)) return null;
        if (!offset) {
            const date = parseWallTime(wallTime, timezone);
            return date ? { date, format: separator === ' ' ? 'ISO 9075' : 'ISO 8601' } : null;
        }
        const rfc3339 = time.length >= 8 && !time.includes(',') && (offset.length === 1 || offset.includes(':'));
        return parsed(parseISO(`${day}T${time}${offset.toUpperCase()}`), rfc3339 ? 'ISO 8601 / RFC 3339' : 'ISO 8601');
    }

    const js =
        /^(?<weekday>\w{3}) (?<month>\w{3}) (?<day>\d{2}) (?<year>\d{4}) (?<time>\d{2}:\d{2}:\d{2}) GMT(?<offset>[+-](?:[01]\d|2[0-3])[0-5]\d)(?: \([^)]*\))?$/.exec(
            value,
        );
    const utc = /^(?<weekday>\w{3}), (?<day>\d{2}) (?<month>\w{3}) (?<year>\d{4}) (?<time>\d{2}:\d{2}:\d{2}) GMT$/.exec(
        value,
    );
    const parts = js?.groups ?? utc?.groups;
    if (!parts) return null;
    const { weekday, month, day, year, time, offset = '+0000' } = parts;
    const monthNumber = months.indexOf(month ?? '') + 1;
    if (!monthNumber || time?.startsWith('24:')) return null;
    const wall = parseISO(`${year}-${String(monthNumber).padStart(2, '0')}-${day}T${time}Z`);
    if (weekdays[wall.getUTCDay()] !== weekday) return null;
    const offsetWithColon = `${offset.slice(0, 3)}:${offset.slice(3)}`;
    return parsed(
        new Date(+wall - offsetMilliseconds(offsetWithColon)),
        js ? 'JS locale date string' : 'RFC 7231 / UTC',
    );
}

export function formatDate(date: Date, timezone: string) {
    const time = date.getTime();
    if (!Number.isFinite(time)) return null;

    const seconds = Math.floor(time / millisecondsInSecond);
    const offset = timezoneOffset(timezone, date);
    const local = new Date(time + offsetMilliseconds(offset));
    if (!Number.isFinite(+local)) return null;

    const localISO = local
        .toISOString()
        .slice(0, -1)
        .replace(/\.000$/, '');
    // Use UTC when the display format cannot express an offset with seconds.
    const minuteOffset = offset.length === 6;
    const zonedISO = minuteOffset ? localISO + offset : date.toISOString().replace(/\.000Z$/, 'Z');
    const utc = date.toUTCString();
    const [weekday, day, month, year, clock] = (minuteOffset ? local.toUTCString() : utc).split(' ');
    const name = new Intl.DateTimeFormat('en-US', { timeZone: minuteOffset ? timezone : 'UTC', timeZoneName: 'long' })
        .formatToParts(date)
        .find((part) => part.type === 'timeZoneName')?.value;
    const excel = time / millisecondsInDay + excelUnixEpoch - (time < excelLeapBugEnd ? 1 : 0);
    const formattedExcelDate = Number.isInteger(excel) ? excel.toFixed(1) : String(excel);

    return {
        'JS locale date string': `${weekday?.slice(0, -1)} ${month} ${day} ${year} ${clock} GMT${minuteOffset ? offset.replace(':', '') : '+0000'} (${name})`,
        'ISO 8601': zonedISO,
        'ISO 9075': localISO.replace('T', ' '),
        'RFC 3339': /^\d{4}-/.test(zonedISO) ? zonedISO : '',
        'RFC 7231': date.getUTCFullYear() >= 0 && date.getUTCFullYear() <= 9999 ? utc : '',
        'Unix timestamp': String(seconds),
        Timestamp: String(time),
        'UTC format': utc,
        'Mongo ObjectID':
            seconds >= 0 && seconds <= 0xffffffff ? seconds.toString(16).padStart(8, '0') + '0'.repeat(16) : '',
        'Excel date/time': time >= excelFirstDay && time < excelLastYear ? formattedExcelDate : '',
    };
}
