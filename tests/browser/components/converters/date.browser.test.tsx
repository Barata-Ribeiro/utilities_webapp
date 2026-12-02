import { StrictMode } from 'react';
import { flushSync } from 'react-dom';
import { afterEach, describe, expect, test, vi } from 'vite-plus/test';
import { userEvent } from 'vite-plus/test/browser';
import { render } from 'vitest-browser-react';
import DateConverter from '~/components/pages/converters/date';

describe('DateConverter', () => {
    afterEach(() => vi.useRealTimers());

    test('uses the machine timezone and starts a fresh one-second interval after clearing', async () => {
        vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
        const now = new Date('2026-12-01T17:11:17Z');
        vi.setSystemTime(now);
        const screen = await render(
            <StrictMode>
                <DateConverter />
            </StrictMode>,
        );
        const input = screen.getByLabelText('Date String').element() as HTMLInputElement;
        const output = screen.getByLabelText('Timestamp', { exact: true });
        const addon = input.parentElement?.querySelector('[data-slot="input-group-addon"]');
        const user = userEvent.setup();

        expect(input).toHaveValue('');
        expect(addon?.textContent).toBe('');
        expect(screen.getByLabelText('JS locale date string').element()).toHaveValue(now.toString());
        expect(output.element()).toHaveValue('1796145077000');
        flushSync(() => vi.advanceTimersByTime(1000));
        expect(output.element()).toHaveValue('1796145078000');

        // Locator actions like fill() advance fake timers while waiting for the browser.
        input.focus();
        await user.keyboard('2024-01-01T00:00:00Z');
        expect(addon?.textContent).toBe('ISO 8601 / RFC 3339');
        expect(vi.getTimerCount()).toBe(0);
        vi.advanceTimersByTime(2500);
        expect(output.element()).toHaveValue('1704067200000');

        input.select();
        await user.keyboard('{Backspace}');
        expect(output.element()).toHaveValue('1796145080000');
        expect(addon?.textContent).toBe('');
        flushSync(() => vi.advanceTimersByTime(999));
        expect(output.element()).toHaveValue('1796145080000');
        flushSync(() => vi.advanceTimersByTime(1));
        expect(output.element()).toHaveValue('1796145081000');
    });

    test('changes the selected timezone and keeps an offsetless input on the same instant', async () => {
        const screen = await render(<DateConverter />);
        const timezone = screen.getByRole('combobox', { name: 'Timezone' });
        await timezone.fill('Sao Paulo');
        await screen.getByRole('option', { name: /Sao Paulo/ }).click();

        await screen.getByLabelText('Date String').fill('2026-12-01 14:11:17');
        await expect.element(screen.getByText('ISO 9075', { exact: true }).first()).toBeVisible();
        await expect
            .element(screen.getByLabelText('ISO 8601', { exact: true }))
            .toHaveValue('2026-12-01T14:11:17-03:00');

        await timezone.fill('UTC');
        await screen.getByRole('option', { name: '(UTC+00:00) UTC', exact: true }).click();
        await expect
            .element(screen.getByLabelText('ISO 8601', { exact: true }))
            .toHaveValue('2026-12-01T17:11:17+00:00');
        await expect.element(screen.getByLabelText('Timestamp', { exact: true })).toHaveValue('1796145077000');
    });

    test('marks an invalid date accessibly and recovers as soon as the input is valid', async () => {
        const screen = await render(<DateConverter />);
        const input = screen.getByLabelText('Date String');
        const field = input.element().closest('[data-slot="field"]');
        const error = screen.getByRole('alert');

        await expect.element(error).not.toBeInTheDocument();
        await input.fill('2026-02-30T00:00:00Z');
        await expect.element(error).toHaveTextContent('Please enter a valid date string.');
        await expect.element(input).toHaveAttribute('aria-invalid', 'true');
        await expect.element(input).toHaveAccessibleDescription('Please enter a valid date string.');
        expect(field).toHaveAttribute('data-invalid', 'true');

        await input.fill('1796145077');
        await expect.element(error).not.toBeInTheDocument();
        await expect.element(input).toHaveAttribute('aria-invalid', 'false');
        expect(field).not.toHaveAttribute('data-invalid');
        await expect.element(screen.getByLabelText('Timestamp', { exact: true })).toHaveValue('1796145077000');
    });
});
