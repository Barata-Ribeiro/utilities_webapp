import { describe, expect, test } from 'vite-plus/test';
import { render } from 'vitest-browser-react';
import Temperature from '~/components/pages/converters/temperature';

const scales = [
    { name: 'Fahrenheit', symbol: 'ºF', placeholder: '-459.67', absoluteZero: '-459.67' },
    { name: 'Celsius', symbol: 'ºC', placeholder: '-273.15', absoluteZero: '-273.15' },
    { name: 'Kelvin', symbol: 'K', placeholder: '0', absoluteZero: '0' },
    { name: 'Rankine', symbol: 'ºR', placeholder: '0', absoluteZero: '0.00' },
    { name: 'Delisle', symbol: 'ºDe', placeholder: '559.72', absoluteZero: '559.72' },
    { name: 'Newton', symbol: 'ºN', placeholder: '-90.14', absoluteZero: '-90.14' },
    { name: 'Réaumur', symbol: 'ºRé', placeholder: '-218.52', absoluteZero: '-218.52' },
    { name: 'Rømer', symbol: 'ºRø', placeholder: '-135.91', absoluteZero: '-135.90' },
];

describe('Temperature', () => {
    describe('rendering', () => {
        test('shows labeled inputs with unit addons and absolute-zero placeholders', async () => {
            const screen = await render(<Temperature />);
            for (const { name, symbol, placeholder } of scales) {
                const input = screen.getByRole('textbox', { name, exact: true });
                await expect.element(input).toHaveValue('');
                await expect.element(input).toHaveAttribute('placeholder', placeholder);
                await expect.element(input).toHaveAccessibleDescription(symbol);
                await expect.element(screen.getByText(symbol, { exact: true })).toBeVisible();
            }
        });
    });

    describe('from Fahrenheit', () => {
        test.each([
            ['32', '0.00', '273.15'],
            ['212', '100.00', '373.15'],
            ['0', '-17.78', '255.37'],
            ['-14.971', '-26.10', '247.05'],
        ])('%s°F → %s°C, %sK', async (f, expectedC, expectedK) => {
            const screen = await render(<Temperature />);
            await screen.getByRole('textbox', { name: 'Fahrenheit' }).fill(f);
            await expect.element(screen.getByRole('textbox', { name: 'Celsius' })).toHaveValue(expectedC);
            await expect.element(screen.getByRole('textbox', { name: 'Kelvin' })).toHaveValue(expectedK);
        });
    });

    describe('from Celsius', () => {
        test.each([
            ['0', '32.00', '273.15'],
            ['100', '212.00', '373.15'],
            ['-40', '-40.00', '233.15'],
            ['-14.975', '5.05', '258.17'],
        ])('%s°C → %s°F, %sK', async (c, expectedF, expectedK) => {
            const screen = await render(<Temperature />);
            await screen.getByRole('textbox', { name: 'Celsius' }).fill(c);
            await expect.element(screen.getByRole('textbox', { name: 'Fahrenheit' })).toHaveValue(expectedF);
            await expect.element(screen.getByRole('textbox', { name: 'Kelvin' })).toHaveValue(expectedK);
        });
    });

    describe('from Kelvin', () => {
        test.each([
            ['273.15', '32.00', '0.00'],
            ['373.15', '212.00', '100.00'],
        ])('%sK → %s°F, %s°C', async (k, expectedF, expectedC) => {
            const screen = await render(<Temperature />);
            await screen.getByRole('textbox', { name: 'Kelvin' }).fill(k);
            await expect.element(screen.getByRole('textbox', { name: 'Fahrenheit' })).toHaveValue(expectedF);
            await expect.element(screen.getByRole('textbox', { name: 'Celsius' })).toHaveValue(expectedC);
        });

        test('converts absolute zero to all scales', async () => {
            const screen = await render(<Temperature />);
            await screen.getByRole('textbox', { name: 'Kelvin' }).fill('0');
            for (const { name, absoluteZero } of scales) {
                await expect.element(screen.getByRole('textbox', { name })).toHaveValue(absoluteZero);
            }
        });
    });

    test.each([
        ['Rankine', '671.67'],
        ['Delisle', '0'],
        ['Newton', '33'],
        ['Réaumur', '80'],
        ['Rømer', '60'],
    ])('converts %s from %s to the boiling point of water', async (name, value) => {
        const screen = await render(<Temperature />);
        await screen.getByRole('textbox', { name }).fill(value);
        await expect.element(screen.getByRole('textbox', { name: 'Kelvin' })).toHaveValue('373.15');
        await expect.element(screen.getByRole('textbox', { name: 'Celsius' })).toHaveValue('100.00');
    });

    test('preserves the decimal comma across scales', async () => {
        const screen = await render(<Temperature />);
        const romer = screen.getByRole('textbox', { name: 'Rømer' });
        await romer.fill('8,55');
        await expect.element(romer).toHaveValue('8,55');
        await expect.element(screen.getByRole('textbox', { name: 'Celsius' })).toHaveValue('2,00');
        await expect.element(screen.getByRole('textbox', { name: 'Kelvin' })).toHaveValue('275,15');
    });

    describe('invalid input', () => {
        test('ignores letters', async () => {
            const screen = await render(<Temperature />);
            const input = screen.getByRole('textbox', { name: 'Fahrenheit' });
            await input.fill('abc');
            await expect.element(input).toHaveValue('');
        });
    });

    describe('clearing', () => {
        test.each(['', '-'])('clears the other fields when the edited value is "%s"', async (partialValue) => {
            const screen = await render(<Temperature />);
            const fahrenheit = screen.getByRole('textbox', { name: 'Fahrenheit' });
            await fahrenheit.fill('212');
            await fahrenheit.fill(partialValue);
            for (const { name } of scales) {
                await expect
                    .element(screen.getByRole('textbox', { name }))
                    .toHaveValue(name === 'Fahrenheit' ? partialValue : '');
            }
        });
    });
});
