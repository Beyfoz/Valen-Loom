import React, { useEffect, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { SoundManager } from './SoundManager';

interface CGModalProps {
  cg: {
    id: string;
    title: string;
    subtitle: string;
    url: string;
  };
  onClose: () => void;
}

export const CGModal: React.FC<CGModalProps> = ({ cg, onClose }) => {
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => { SoundManager.playItemChime(); }, []);

  return (
    <section role="dialog" aria-modal="true" aria-labelledby="loom-key-title" className="loom-key-plate">
      <header>
        <span>Ключевая сцена разблокирована</span>
        <button type="button" className="loom-close" onClick={onClose} aria-label="Закрыть иллюстрацию">
          <X />
        </button>
      </header>
      {unavailable ? (
        <div className="loom-missing-plate" role="status">
          <p>Не удалось открыть иллюстрацию</p>
          <button type="button" className="loom-quiet" onClick={() => setUnavailable(false)}>
            Попробовать ещё раз
          </button>
        </div>
      ) : (
        <img src={cg.url} alt={cg.title} onError={() => setUnavailable(true)} />
      )}
      <footer>
        <div>
          <h2 id="loom-key-title">{cg.title}</h2>
          <p>{cg.subtitle}</p>
        </div>
        <button type="button" autoFocus onClick={onClose}>Продолжить <ArrowRight size={17} /></button>
      </footer>
    </section>
  );
};
