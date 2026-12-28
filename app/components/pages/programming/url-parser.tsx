import { useId, useRef, useState } from 'react';
import { z } from 'zod/v4';
import ButtonClipboard from '~/components/button-clipboard';
import { Button } from '~/components/ui/button';
import { Field, FieldError, FieldGroup, FieldLabel, FieldSet } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupTextarea } from '~/components/ui/input-group';

const UrlSchema = z.url('Enter a valid URL including the protocol.').transform((input) => {
    const url = new URL(input);
    // URL drops default ports and adds a root path even when the user omitted it.
    const authority = input.match(/^[^:]+:\/\/[^/?#]*/)?.[0];

    return {
        fields: {
            Protocol: url.protocol,
            Username: url.username,
            Password: url.password,
            Hostname: url.hostname,
            Port: url.port || authority?.match(/:(\d+)$/)?.[1],
            Path: authority && input[authority.length] !== '/' ? '' : url.pathname,
            Hash: url.hash,
        },
        search: url.search,
        params: Array.from(url.searchParams),
    };
});

function ResultField({ label, value }: Readonly<{ label: string; value: string }>) {
    const id = useId();
    const Control = /[\r\n]/.test(value) ? InputGroupTextarea : InputGroupInput;

    return (
        <Field className="min-w-0 gap-1 sm:last:odd:col-span-full">
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            <InputGroup>
                <Control id={id} value={value} placeholder="Empty" readOnly className="max-h-32 font-mono" />
                <InputGroupAddon align="inline-end">
                    <ButtonClipboard
                        aria-label={`Copy ${label}`}
                        size="icon-xs"
                        variant="ghost"
                        content={value}
                        isInGroup
                    />
                </InputGroupAddon>
            </InputGroup>
        </Field>
    );
}

export default function UrlParser() {
    const id = useId();
    const input = useRef<HTMLInputElement>(null);
    const [result, setResult] = useState<ReturnType<typeof UrlSchema.safeParse>>();
    const error = result?.error?.issues[0]?.message;

    return (
        <div className="mx-auto w-full max-w-xl space-y-6 max-sm:pr-5">
            <form
                noValidate
                className="space-y-4"
                onSubmit={(event) => {
                    event.preventDefault();
                    setResult(UrlSchema.safeParse(input.current?.value));
                }}
                onReset={() => setResult(undefined)}
            >
                <Field data-invalid={!!error}>
                    <FieldLabel htmlFor={id}>URL</FieldLabel>
                    <Input
                        ref={input}
                        id={id}
                        type="url"
                        required
                        autoComplete="off"
                        spellCheck={false}
                        placeholder="https://example.com/search?q=hello"
                        aria-invalid={!!error}
                        aria-describedby={error ? `${id}-error` : undefined}
                        onChange={() => setResult(undefined)}
                    />
                    {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
                </Field>
                <div className="grid grid-cols-2 gap-2">
                    <Button type="submit">Parse</Button>
                    <Button type="reset" variant="outline">
                        Reset
                    </Button>
                </div>
            </form>

            {result?.success && (
                <FieldGroup className="gap-4 border-t pt-6">
                    <div className="grid gap-4 sm:grid-cols-2">
                        {Object.entries(result.data.fields).map(([label, value]) =>
                            value ? <ResultField key={label} label={label} value={value} /> : null,
                        )}
                    </div>
                    {result.data.search && <ResultField label="Params" value={result.data.search} />}
                    {result.data.params.map(([key, value], index) => (
                        <FieldSet
                            key={index}
                            aria-label={`Parameter ${index + 1}`}
                            className="grid min-w-0 grid-cols-2 gap-4"
                        >
                            <ResultField label={`Key ${index + 1}`} value={key} />
                            <ResultField label={`Value ${index + 1}`} value={value} />
                        </FieldSet>
                    ))}
                </FieldGroup>
            )}
        </div>
    );
}
