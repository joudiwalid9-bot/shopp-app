import { createContext, useCallback, useContext, useRef, useState } from 'react';

import { Modal } from '../components/Modal';

const ConfirmContext = createContext(null);

// Promise-based confirmation modal that replaces window.confirm():
//   const confirm = useConfirm();
//   if (!(await confirm({ title, message, confirmLabel }))) return;
export function ConfirmProvider({ children }) {
  const [opts, setOpts] = useState(null);
  const resolver = useRef(null);

  const confirm = useCallback(
    (options = {}) =>
      new Promise((resolve) => {
        resolver.current = resolve;
        setOpts({
          title: options.title || 'Are you sure?',
          message: options.message || '',
          confirmLabel: options.confirmLabel || 'Confirm',
          cancelLabel: options.cancelLabel || 'Cancel',
          danger: options.danger ?? true,
        });
      }),
    []
  );

  const settle = useCallback((result) => {
    if (resolver.current) {
      resolver.current(result);
      resolver.current = null;
    }
    setOpts(null);
  }, []);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {opts && (
        <ConfirmModal {...opts} onCancel={() => settle(false)} onConfirm={() => settle(true)} />
      )}
    </ConfirmContext.Provider>
  );
}

function ConfirmModal({ title, message, confirmLabel, cancelLabel, danger, onCancel, onConfirm }) {
  const confirmRef = useRef(null);

  return (
    <Modal
      onClose={onCancel}
      role="alertdialog"
      width="min(420px, 100%)"
      labelledBy="confirm-title"
      initialFocusRef={confirmRef}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onConfirm();
      }}
    >
      <h3 id="confirm-title" style={{ fontSize: '1.3rem' }}>
        {title}
      </h3>
      {message && (
        <p className="muted" style={{ marginTop: 8 }}>
          {message}
        </p>
      )}
      <div className="row" style={{ justifyContent: 'flex-end', gap: 10, marginTop: 22 }}>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          {cancelLabel}
        </button>
        <button
          type="button"
          ref={confirmRef}
          className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`}
          onClick={onConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export const useConfirm = () => useContext(ConfirmContext);
