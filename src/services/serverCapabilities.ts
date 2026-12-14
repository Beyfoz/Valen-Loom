type Capabilities = { online: boolean; devArt: boolean };
const disabled: Capabilities = { online: false, devArt: false };
let cached: Promise<Capabilities> | undefined;

export function getServerCapabilities(): Promise<Capabilities> {
  if (typeof navigator === 'undefined' || !navigator.onLine) return Promise.resolve(disabled);
  return cached ??= fetch('/api/capabilities', {
    cache: 'no-store', signal: AbortSignal.timeout(2000),
  }).then(async response => {
    if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) return disabled;
    const data = await response.json();
    return { online: data?.online === true, devArt: data?.devArt === true };
  }).catch(() => disabled);
}
