import { useEffect, useRef, useState } from 'react';
import { PolvoEngine } from './three/PolvoEngine';
import { EPISODIOS } from './data/episodes';
import { TopHud } from './components/TopHud';
import { ControlDock } from './components/ControlDock';
import type { EngineSnapshot } from './types/studio';

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<PolvoEngine | null>(null);
  const [snap, setSnap] = useState<EngineSnapshot | null>(null);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const engine = new PolvoEngine(mount, (nextSnap) => {
      setSnap(nextSnap);
    });
    engineRef.current = engine;

    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.target instanceof HTMLInputElement || ev.target instanceof HTMLSelectElement || ev.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (ev.key === 'h' || ev.key === 'H') {
        setCollapsed((prev) => !prev);
      } else if (ev.key === ' ') {
        ev.preventDefault();
        engine.togglePlay();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const ep = EPISODIOS.find((e) => e.id === snap?.episodioId) ?? EPISODIOS[0];

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#2f1c27]">
      {/* Container isolado para o WebGL — nunca desmonta com updates do React */}
      <div
        ref={mountRef}
        className="fixed inset-0 h-full w-full"
        aria-label="Cena 3D interativa do Polvo Confeiteiro de feltro na cozinha"
      />

      {snap && (
        <>
          <TopHud snap={snap} episodioTitulo={ep.tituloCurto} hideChrome={collapsed && !snap.recording} />
          <ControlDock
            snap={snap}
            collapsed={collapsed}
            onToggleCollapsed={() => setCollapsed((v) => !v)}
            onSelectEpisode={(id) => engineRef.current?.loadEpisode(id, false)}
            onTogglePlay={() => engineRef.current?.togglePlay()}
            onRestart={() => engineRef.current?.restartEpisode()}
            onJumpScene={(idx) => engineRef.current?.jumpToScene(idx)}
            onTriggerState={(st) => engineRef.current?.applyState(st, undefined, true)}
            onCameraPlan={(plan, hard) => engineRef.current?.setCameraPlan(plan, hard)}
            onLighting={(luz) => engineRef.current?.applyLighting(luz)}
            onToggleAudio={() => engineRef.current?.setAudioEnabled(!snap.audioEnabled)}
            onToggleDucking={() => engineRef.current?.setDucking(!snap.musicDucking)}
            onExpression={(olhos, boca) => engineRef.current?.setExpressionOverride(olhos, boca)}
            onApronColor={(hex) => engineRef.current?.setApronColor(hex)}
            onStartRecord={() => {
              if (engineRef.current) {
                engineRef.current.setAudioEnabled(true);
                const ok = engineRef.current.startRecording();
                if (ok) {
                  engineRef.current.restartEpisode();
                }
              }
            }}
            onStopRecord={() => engineRef.current?.stopRecording()}
            onLoadAriaFile={(file) => {
              const engine = engineRef.current;
              if (!engine) return;
              engine.setAudioEnabled(true);
              void engine.sound.loadAriaAudio(file).then(() => {
                engine.setDucking(true);
              });
            }}
            onClearAriaFile={() => {
              const engine = engineRef.current;
              if (!engine) return;
              engine.sound.clearAriaAudio();
              engine.setDucking(false);
            }}
            onShowIntro={() => engineRef.current?.triggerIntroPlaque()}
          />
        </>
      )}
    </div>
  );
}
