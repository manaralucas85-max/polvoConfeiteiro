import { Square } from 'lucide-react';
import { formatarTempo } from '../data/episodes';
import type { EngineSnapshot } from '../types/studio';

interface TopHudProps {
  snap: EngineSnapshot;
  episodioTitulo: string;
  hideChrome: boolean;
}

export function TopHud({ snap, episodioTitulo, hideChrome }: TopHudProps) {
  if (hideChrome) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-10 flex items-start justify-between gap-4 p-4">
      <div
        className="max-w-sm rounded-xl border border-[#4d2f4f]/15 px-4 py-2.5 shadow-sm"
        style={{ backgroundColor: 'rgba(255, 248, 238, 0.94)' }}
      >
        <h1 className="font-display text-lg font-semibold leading-tight text-[#342136]">
          Polvo Confeiteiro
        </h1>
        <p className="mt-0.5 text-xs font-medium text-[#6c526e]">
          {episodioTitulo}
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span>{snap.estadoLabel}</span>
          {snap.contagemTotal > 0 && (
            <>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span className="font-bold text-[#d42a6c] tabular-nums">
                {snap.contagemAtual}/{snap.contagemTotal}
              </span>
            </>
          )}
        </p>
      </div>

      <div className="flex flex-col items-end gap-2">
        {snap.recording && (
          <div
            className="flex items-center gap-2 rounded-lg border border-[#c92a42]/25 px-3 py-1.5 text-xs font-bold text-[#b81d38] shadow-sm tabular-nums"
            style={{ backgroundColor: 'rgba(255, 245, 246, 0.96)' }}
          >
            <Square className="h-3 w-3 fill-[#b81d38]" />
            <span>Gravando 1920×1080 · {formatarTempo(snap.recordSeconds)}</span>
          </div>
        )}
      </div>
    </div>
  );
}
