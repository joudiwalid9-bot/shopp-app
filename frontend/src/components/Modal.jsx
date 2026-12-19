import { useEffect, useRef } from 'react';

// Shared modal shell: dimmed backdrop, click-outside and Esc to close, focus
// management, and the centered panel. Callers supply the body (heading,
// message, fields, buttons).
//
//   <Modal onClose={close} ariaLabel="…">…</Modal>
//
// Props:
//   onClose         — called on backdrop click or Escape (required).
//   as              — panel element, 'div' (default) or 'form' (pass onSubmit).
//   width           — inline width override; omit to use the .modal CSS default.
//   role            — 'dialog' (default) or 'alertdialog'.
//   labelledBy      — id of the heading element (aria-labelledby).
//   ariaLabel       — accessible name when there is no visible heading id.
//   initialFocusRef — element to focus on open; defaults to the panel.
//   onKeyDown       — extra key handler (e.g. Enter to confirm).
export function Modal({
  onClose,
  as = 'div',
  width,
  role = 'dialog',
  labelledBy,
  ariaLabel,
  initialFocusRef,
  onKeyDown,
  children,
  ...rest
}) {
  const panelRef = useRef(null);

  useEffect(() => {
    (initialFocusRef?.current || panelRef.current)?.focus?.();
    function handleKey(e) {
      if (e.key === 'Escape') onClose();
      onKeyDown?.(e);
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose, onKeyDown, initialFocusRef]);

  const Panel = as;

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <Panel
        ref={panelRef}
        className="modal"
        style={{ width }}
        role={role}
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-label={ariaLabel}
        tabIndex={-1}
        {...rest}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {children}
      </Panel>
    </div>
  );
}
