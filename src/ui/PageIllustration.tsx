import { useRef, useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import type { PageArt } from '../data/pageArt';
import type { PageKey } from '../engine/pages';
import './pageIllustration.css';

/** A short-lived cut-in above the normal scene. Leave the decoded backdrop
 * mounted for instant recovery on failure, exploration or the next line. */
export function PageIllustration({ art, pageKey, onViewingChange }: {
  art: PageArt;
  pageKey: PageKey;
  onViewingChange: (open: boolean) => void;
}) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const viewer = useRef<HTMLDialogElement>(null);

  if (failed) return null;
  return (
    <div className="loom-page-art" data-ready={ready} data-beat={pageKey}>
      <button
        type="button"
        aria-label={`Развернуть иллюстрацию: ${art.alt}`}
        aria-haspopup="dialog"
        disabled={!ready}
        onClick={() => {
          viewer.current?.showModal();
          onViewingChange(true);
        }}
      >
        <img
          src={art.src}
          alt={art.alt}
          draggable={false}
          onLoad={event => event.currentTarget.naturalWidth ? setReady(true) : setFailed(true)}
          onError={() => setFailed(true)}
        />
        <Maximize2 aria-hidden />
      </button>
      {ready && (
        <dialog
          className="loom-art-viewer"
          ref={viewer}
          aria-label="Иллюстрация крупным планом"
          onKeyDown={event => event.stopPropagation()}
          onClick={() => viewer.current?.close()}
          onClose={() => onViewingChange(false)}
        >
          <img src={art.src} alt={art.alt} draggable={false} />
          <button type="button" aria-label="Вернуться к чтению"><X aria-hidden /></button>
        </dialog>
      )}
    </div>
  );
}
