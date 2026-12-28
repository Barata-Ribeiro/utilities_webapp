import { describe, expect, test, vi } from 'vite-plus/test';
import { render } from 'vitest-browser-react';
import UrlParser from '~/components/pages/programming/url-parser';

describe('URL Parser', () => {
    test('shows the supplied URL parts only after parsing and copies each field independently', async () => {
        const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
        const screen = await render(<UrlParser />);
        await screen
            .getByLabelText('URL')
            .fill('https://me:pwd@it-tools.tech:3000/url-parser?key1=value&key2=value2#the-hash');
        await expect.element(screen.getByLabelText('Protocol')).not.toBeInTheDocument();
        await screen.getByRole('button', { name: 'Parse' }).click();

        const expected = {
            Protocol: 'https:',
            Username: 'me',
            Password: 'pwd',
            Hostname: 'it-tools.tech',
            Port: '3000',
            Path: '/url-parser',
            Hash: '#the-hash',
            Params: '?key1=value&key2=value2',
            'Key 1': 'key1',
            'Value 1': 'value',
            'Key 2': 'key2',
            'Value 2': 'value2',
        };
        for (const [label, value] of Object.entries(expected)) {
            await expect.element(screen.getByLabelText(label, { exact: true })).toHaveValue(value);
            await screen.getByRole('button', { name: `Copy ${label}`, exact: true }).click();
            expect(writeText).toHaveBeenLastCalledWith(value);
        }
    });

    test('omits absent fields but retains an explicit default port and root path', async () => {
        const screen = await render(<UrlParser />);
        const input = screen.getByLabelText('URL');
        const parse = screen.getByRole('button', { name: 'Parse' });
        await input.fill('https://example.com:443/');
        await parse.click();
        await expect.element(screen.getByLabelText('Port', { exact: true })).toHaveValue('443');
        await expect.element(screen.getByLabelText('Path', { exact: true })).toHaveValue('/');

        await input.fill('https://example.com');
        await expect.element(screen.getByLabelText('Hostname', { exact: true })).not.toBeInTheDocument();
        await parse.click();
        await expect.element(screen.getByLabelText('Hostname', { exact: true })).toHaveValue('example.com');
        await expect.element(screen.getByLabelText('Protocol', { exact: true })).toHaveValue('https:');
        expect(screen.getByRole('textbox').all()).toHaveLength(3);
    });

    test('keeps repeated keys in order and groups them with decoded and empty values', async () => {
        const screen = await render(<UrlParser />);
        const query = '?tag=a%26b&tag=two+words%0Ahere&empty=';
        await screen.getByLabelText('URL').fill(`https://example.com/${query}`);
        await screen.getByRole('button', { name: 'Parse' }).click();
        await expect.element(screen.getByLabelText('Params', { exact: true })).toHaveValue(query);
        const pairs = [
            ['tag', 'a&b'],
            ['tag', 'two words\nhere'],
            ['empty', ''],
        ] as const;
        for (const [index, [key, value]] of pairs.entries()) {
            const group = screen.getByRole('group', { name: `Parameter ${index + 1}` });
            await expect.element(group.getByRole('textbox', { name: /Key/ })).toHaveValue(key);
            await expect.element(group.getByRole('textbox', { name: /Value/ })).toHaveValue(value);
        }
    });

    test('reports invalid input and resets both errors and results', async () => {
        const screen = await render(<UrlParser />);
        const input = screen.getByLabelText('URL');
        const parse = screen.getByRole('button', { name: 'Parse' });
        const reset = screen.getByRole('button', { name: 'Reset' });
        await input.fill('example.com');
        await parse.click();
        await expect.element(input).toHaveAccessibleDescription('Enter a valid URL including the protocol.');
        await expect.element(input).toHaveAttribute('aria-invalid', 'true');
        await reset.click();
        await expect.element(screen.getByRole('alert')).not.toBeInTheDocument();
        await expect.element(input).toHaveValue('');

        await input.fill('https://example.com?hello=world');
        await parse.click();
        await expect.element(screen.getByLabelText('Value 1', { exact: true })).toHaveValue('world');
        await reset.click();
        await expect.element(input).toHaveValue('');
        expect(screen.getByRole('textbox').all()).toHaveLength(1);
    });
});
