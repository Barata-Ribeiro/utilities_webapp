import { ClipboardCheckIcon, ClipboardIcon } from 'lucide-react';
import { ComponentProps } from 'react';
import { Button } from '~/components/ui/button';
import { useCopyToClipboard } from '~/hooks/use-coby-to-clipboard';
import { cn } from '~/lib/utils';
import { InputGroupButton } from './ui/input-group';

type ButtonClipboardProps = {
    content: string | null;
    isInGroup?: boolean;
} & (ComponentProps<typeof Button> | ComponentProps<typeof InputGroupButton>);

export default function ButtonClipboard({
    content,
    variant = 'outline',
    size = 'default',
    isInGroup = false,
    'aria-label': label = 'Copy output to clipboard',
}: Readonly<ButtonClipboardProps>) {
    const [copy, isCopied] = useCopyToClipboard();
    const extraStyles = cn`relative overflow-hidden`;

    const Comp = (isInGroup ? InputGroupButton : Button) as typeof Button;

    return (
        <Comp
            type="button"
            className={cn(isCopied && 'pointer-events-none', extraStyles)}
            size={size}
            variant={variant}
            disabled={!content}
            onClick={() => content && copy(content)}
            aria-label={isCopied ? 'Copied to clipboard' : label}
        >
            <span
                aria-hidden={isCopied}
                className={cn(
                    'inline-flex translate-y-0 items-center-safe gap-x-2 opacity-100 transition',
                    isCopied && 'translate-y-[-150%] opacity-0',
                )}
            >
                <ClipboardIcon aria-hidden size={16} />{' '}
                {size?.startsWith('icon') ? <span className="sr-only">Copy</span> : 'Copy'}
            </span>

            <span
                aria-hidden={!isCopied}
                className={cn(
                    'absolute inline-flex translate-y-[150%] items-center-safe gap-x-2 opacity-0 transition',
                    isCopied && 'translate-y-0 opacity-100',
                )}
            >
                <ClipboardCheckIcon aria-hidden size={16} />{' '}
                {size?.startsWith('icon') ? <span className="sr-only">Copied</span> : 'Copied'}
            </span>

            <output className="sr-only" aria-live="polite" aria-atomic="true">
                {isCopied ? 'Copied' : 'Copy'}
            </output>
        </Comp>
    );
}
