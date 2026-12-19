import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

import { Modal } from '../components/Modal';

const PromptContext = createContext(null);

// Promise-based text-input modal that replaces window.prompt():
//   const prompt = usePrompt();
//   const name = await prompt({ title, label, defaultValue });
//   if (!name) return; // cancelled
export function PromptProvider({ children }) {
  const [opts, setOpts] = useState(null);
  const resolver = useRef(null);

  const prompt = useCallback(
    (options = {}) =>
      new Promise((resolve) => {
        resolver.current = resolve;
        setOpts({
          title: options.title || 'Edit',
          label: options.label || '',
          defaultValue: options.defaultValue || '',
          placeholder: options.placeholder || '',
          confirmLabel: options.confirmLabel || 'Save',
          cancelLabel: options.cancelLabel || 'Cancel',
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
    <PromptContext.Provider value={prompt}>
      {children}
      {opts && (
        <PromptModal {...opts} onCancel={() => settle(null)} onConfirm={(v) => settle(v)} />
      )}
    </PromptContext.Provider>
  );
}

function PromptModal({ title, label, defaultValue, placeholder, confirmLabel, cancelLabel, onCancel, onConfirm }) {
  const [value, setValue] = useState(defaultValue);
  const inputRef = useRef(null);

  // Modal focuses the input (initialFocusRef); also select its text for a quick replace.
  useEffect(() => {
    inputRef.current?.select();
  }, []);

  function submit(e) {
    e.preventDefault();
    const trimmed = value.trim();
    if (trimmed) onConfirm(trimmed);
  }

  return (
    <Modal
      as="form"
      onClose={onCancel}
      width="min(420px, 100%)"
      labelledBy="prompt-title"
      initialFocusRef={inputRef}
      onSubmit={submit}
    >
      <h3 id="prompt-title" style={{ fontSize: '1.3rem' }}>
        {title}
      </h3>
      <div className="field" style={{ marginTop: 14 }}>
        {label && <label htmlFor="prompt-input">{label}</label>}
        <input
          id="prompt-input"
          ref={inputRef}
          className="input"
          value={value}
          placeholder={placeholder}
          onChange={(e) => setValue(e.target.value)}
        />
      </div>
      <div className="row" style={{ justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          {cancelLabel}
        </button>
        <button type="submit" className="btn btn-primary" disabled={!value.trim()}>
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export const usePrompt = () => useContext(PromptContext);
