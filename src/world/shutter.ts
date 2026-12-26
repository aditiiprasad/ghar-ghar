/** The phone camera asks for a frame here; the renderer answers right after drawing it. */
export const shutter: { pending: ((dataUrl: string) => void) | null } = { pending: null };
export const takePhoto = () => new Promise<string>((resolve) => { shutter.pending = resolve; });
