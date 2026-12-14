import React, { useEffect, useState } from 'react';
import { Backpack, Compass, Scroll, X } from 'lucide-react';
import { useGameStore } from '../store/gameStore';

// Notifications occupy the unclaimed portion of the illustration, never a click
// target. Suspend their lifetime under a modal, including chapter cards.
export const Toasts: React.FC = () => {
  const {
    outcomeCard, dismissOutcomeCard, notifications, dismissNotification,
    openCodexWithEntry, isAnyModalOpen,
  } = useGameStore();
  const blocked = isAnyModalOpen();
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const notice = notifications[0];
  const id = outcomeCard?.id || notice?.id;

  useEffect(() => {
    setHover(false);
    setFocus(false);
  }, [id, blocked]);

  useEffect(() => {
    if (!id || blocked) return;
    const dismiss = () => outcomeCard ? dismissOutcomeCard() : notice && dismissNotification(notice.id);
    const timer = hover || focus ? undefined : window.setTimeout(dismiss, outcomeCard ? 6000 : 4000);
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) dismiss();
    };
    window.addEventListener('keydown', escape);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', escape);
    };
  }, [blocked, hover, focus, id, outcomeCard, notice, dismissNotification, dismissOutcomeCard]);

  if (blocked || !id) return null;
  return (
    <aside className="loom-toast" aria-label="События" key={id}
      onPointerEnter={e => { if (e.pointerType === 'mouse') setHover(true); }}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setFocus(true)}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false); }}
    >
      <button type="button" className="loom-toast-close"
        aria-label={outcomeCard ? 'Закрыть итог' : 'Закрыть уведомление'} title="Закрыть (Esc)"
        onClick={() => outcomeCard ? dismissOutcomeCard() : notice && dismissNotification(notice.id)}>
        <X />
      </button>
      <div role="status" aria-atomic="true">
        {outcomeCard ? (
          <>
            {outcomeCard.otherNotes.map((note, i) => <p key={i}>{note}</p>)}
            {outcomeCard.items.map(({ id, item }) => <p key={id}><Backpack />{item.name}</p>)}
            {outcomeCard.quests.map((q, i) => <p key={i}><Compass />{q}</p>)}
            {outcomeCard.codexEntries.map(entry => (
              <button type="button" key={entry.id} onClick={() => {
                dismissOutcomeCard();
                openCodexWithEntry(entry.id);
              }}>
                <Scroll />Кодекс: {entry.title}
              </button>
            ))}
          </>
        ) : <p>{notice.text}</p>}
      </div>
    </aside>
  );
};
