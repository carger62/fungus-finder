import { Loader2 } from 'lucide-react';

// Sibling of MapContainer, so it swallows all pointer/wheel input while loading.
// z-[1001] sits above Leaflet's controls (z-index 1000)
export const FetchingIndicator = () => (
  <div
    role='status'
    aria-live='polite'
    className='absolute inset-0 z-[1001] flex items-center justify-center bg-background/70 backdrop-blur-[2px]'
  >
    <Loader2
      aria-hidden
      strokeWidth={1.5}
      className='size-16 animate-spin text-primary'
    />
    <span className='sr-only'>Lade Fundorte…</span>
  </div>
);
