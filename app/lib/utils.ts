export { cn } from 'cn';

export function loadImageFromFile(file: File): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        if (!file) return reject(new Error('No file provided'));
        if (file.type.split('/')[0] !== 'image') return reject(new Error('Provided file is not an image'));

        const reader = new FileReader();
        reader.onload = () => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = reader.result as string;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

export function calculateStageSize(image: HTMLImageElement) {
    const maxWidth = 800;
    const maxHeight = 600;
    const aspectRatio = image.width / image.height;

    let width = maxWidth;
    let height = maxWidth / aspectRatio;

    if (height > maxHeight) {
        height = maxHeight;
        width = maxHeight * aspectRatio;
    }

    return { width, height };
}

export function secureRandomInt(maxExclusive: number) {
    if (maxExclusive <= 0) {
        throw new Error('maxExclusive must be greater than 0');
    }

    const cryptoObj = globalThis.crypto;

    if (!cryptoObj) {
        throw new Error('Crypto API is not available');
    }

    const limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
    const buffer = new Uint32Array(1);

    while (true) {
        cryptoObj.getRandomValues(buffer);
        const value = buffer[0];

        if (value !== undefined && value < limit) {
            return value % maxExclusive;
        }
    }
}

export function getTimezoneOffset(timeZone: string, date = new Date()): string {
    return new Intl.DateTimeFormat('en-US', {
        timeZone,
        timeZoneName: 'longOffset',
    })
        .formatToParts(date)
        .find((part) => part.type === 'timeZoneName')!
        .value.replace('GMT', 'UTC');
}
