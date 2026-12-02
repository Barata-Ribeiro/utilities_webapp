import { describe, expect, test } from 'vite-plus/test';
import { formatDate, parseDateString } from '~/lib/date-formats';

const timezone = 'America/Sao_Paulo';
const instant = new Date('2026-12-01T17:11:17Z');

describe('date formats', () => {
    const examples = {
        'JS locale date string': 'Tue Dec 01 2026 14:11:17 GMT-0300 (Brasilia Standard Time)',
        'ISO 8601': '2026-12-01T14:11:17-03:00',
        'ISO 9075': '2026-12-01 14:11:17',
        'RFC 3339': '2026-12-01T14:11:17-03:00',
        'RFC 7231': 'Tue, 01 Dec 2026 17:11:17 GMT',
        'Unix timestamp': '1796145077',
        Timestamp: '1796145077000',
        'UTC format': 'Tue, 01 Dec 2026 17:11:17 GMT',
        'Mongo ObjectID': '6b0effb50000000000000000',
        'Excel date/time': '46357.71616898148',
    };

    test('renders every example in the selected timezone', () => {
        expect(formatDate(instant, timezone)).toEqual(examples);
    });

    test.each([
        [examples['JS locale date string'], 'JS locale date string'],
        [examples['ISO 8601'], 'ISO 8601 / RFC 3339'],
        [examples['ISO 9075'], 'ISO 9075'],
        [examples['UTC format'], 'RFC 7231 / UTC'],
        [examples['Unix timestamp'], 'Unix timestamp'],
        [examples.Timestamp, 'Timestamp'],
        [examples['Mongo ObjectID'], 'Mongo ObjectID'],
        [examples['Excel date/time'], 'Excel date/time'],
    ])('parses %s as %s', (value, format) => {
        expect(parseDateString(value, timezone)).toEqual({ date: instant, format });
    });

    test.each([
        '2026-02-30T14:11:17-03:00',
        '2026-12-01T14:11:17-27:00',
        'Mon, 01 Dec 2026 17:11:17 GMT',
        '2026-03-08 02:30:00',
        '2026-11-01 01:30:00',
        '60.25',
    ])('rejects invalid or ambiguous input %s', (value) => {
        expect(parseDateString(value, 'America/New_York')).toBeNull();
    });

    test('preserves milliseconds independently of the output timezone', () => {
        const date = new Date('2026-12-01T17:11:17.123Z');
        const formatted = formatDate(date, 'Asia/Kathmandu');

        expect(formatted?.['ISO 8601']).toBe('2026-12-01T22:56:17.123+05:45');
        expect(parseDateString(formatted?.['ISO 8601'] ?? '', timezone)?.date).toEqual(date);
        expect(parseDateString(formatted?.['Excel date/time'] ?? '', timezone)?.date).toEqual(date);
    });

    test('handles Mongo ObjectIDs made up entirely of digits', () => {
        expect(parseDateString('000000010000000000000000', timezone)).toEqual({
            date: new Date(1000),
            format: 'Mongo ObjectID',
        });
    });

    test('uses the Excel 1900 date system and omits unsupported Mongo ObjectIDs', () => {
        const date = new Date('1900-02-28T00:00:00Z');
        const formatted = formatDate(date, 'UTC');

        expect(formatted?.['Excel date/time']).toBe('59.0');
        expect(formatted?.['Mongo ObjectID']).toBe('');
        expect(parseDateString('59.0', timezone)?.date).toEqual(date);
        expect(parseDateString('61.0', timezone)?.date).toEqual(new Date('1900-03-01T00:00:00Z'));
    });
});
