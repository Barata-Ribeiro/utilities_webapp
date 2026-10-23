import { test as baseTest, describe, expect } from 'vite-plus/test';
import { render } from 'vitest-browser-react';
import GeneralCalculator from '~/components/pages/calculators/general-calculator';

const test = baseTest.extend<{ db: Storage }>({
    db: [
        async ({ task: _task }, use) => {
            localStorage.clear();
            await use(localStorage);
            localStorage.clear();
        },
        { auto: true },
    ],
});

describe('GeneralCalculator', () => {
    describe('handleCalculation validation', () => {
        test.each([['abc'], ['(1 + 2'], ['2 ++ 2']])(
            'returns placeholder output for invalid expression "%s"',
            async (expression) => {
                const screen = await render(<GeneralCalculator />);

                await screen.getByPlaceholder('Calculate here...').click();
                await screen.getByPlaceholder('Calculate here...').fill(expression);

                const output = screen.getByRole('status');
                await expect.element(output).toHaveTextContent('---0');
            },
        );
    });

    describe('handleCalculation success', () => {
        test.each([
            ['1 + 1', ['2'], '2'],
            ['1 + 1\n2 * 3', ['2', '6'], '8'],
            ['1 / 3', ['0.333'], '0.333'],
            ['2^3\n(10 - 4)', ['8', '6'], '14'],
        ])('evaluates expression lines "%s"', async (expression, expectedLines, expectedTotal) => {
            const screen = await render(<GeneralCalculator />);

            await screen.getByPlaceholder('Calculate here...').click();
            await screen.getByPlaceholder('Calculate here...').fill(expression);

            const output = screen.getByRole('status');
            await expect.element(output).toHaveTextContent([...expectedLines, expectedTotal].join(''));
        });
    });

    describe('error handling', () => {
        test('keeps valid line results while invalid lines fail gracefully', async () => {
            const screen = await render(<GeneralCalculator />);

            await screen.getByPlaceholder('Calculate here...').click();
            await screen.getByPlaceholder('Calculate here...').fill('10 + 5\nfoo\n9 / 3');

            const output = screen.getByRole('status');
            await expect.element(output).toHaveTextContent('15---318');
        });

        test('persists the current expression to storage fixture', async ({ db }) => {
            const screen = await render(<GeneralCalculator />);

            await screen.getByPlaceholder('Calculate here...').click();
            await screen.getByPlaceholder('Calculate here...').fill('8 + 2');
            await expect.poll(() => db.getItem('calculator')).toBe('8 + 2');
        });
    });
});
