import { useEffect, useRef, useState } from 'react';

import { IconCheck } from './Icons';

// A themed, accessible dropdown that replaces the native <select> (whose open
// menu is OS-rendered, can't match the dark theme, and may open upward).
// Pass flat `options: [{ value, label }]` or grouped
// `groups: [{ label, options: [{ value, label }] }]`. The menu always opens
// downward, below the control.
export function Select({
  value,
  onChange,
  options,
  groups,
  placeholder = 'Select…',
  id,
  ariaLabel,
  disabled = false,
}) {
  const [open, setOpen] = useState(false);
  const [activeValue, setActiveValue] = useState(null);
  const wrapRef = useRef(null);
  const optRefs = useRef({});

  const flat = groups ? groups.flatMap((g) => g.options) : options || [];
  const selected = flat.find((o) => o.value === value);

  // Close on outside click.
  useEffect(() => {
    function onDoc(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  // When opening, highlight the current value (or the first option).
  useEffect(() => {
    if (!open) return;
    setActiveValue(value || flat[0]?.value || null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Keep the highlighted option scrolled into view.
  useEffect(() => {
    if (open && activeValue != null) optRefs.current[activeValue]?.scrollIntoView({ block: 'nearest' });
  }, [open, activeValue]);

  function choose(val) {
    onChange(val);
    setOpen(false);
  }

  function move(dir) {
    const idx = flat.findIndex((o) => o.value === activeValue);
    const next = Math.max(0, Math.min(flat.length - 1, idx + dir));
    setActiveValue(flat[next]?.value ?? null);
  }

  function onKeyDown(e) {
    if (disabled) return;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (open) move(1);
        else setOpen(true);
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (open) move(-1);
        else setOpen(true);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (open && activeValue != null) choose(activeValue);
        else setOpen(true);
        break;
      case 'Escape':
        setOpen(false);
        break;
      default:
        break;
    }
  }

  const renderOpt = (o) => (
    <li
      key={o.value}
      ref={(el) => {
        optRefs.current[o.value] = el;
      }}
      role="option"
      aria-selected={o.value === value}
      className={`select-opt${o.value === activeValue ? ' is-active' : ''}${
        o.value === value ? ' is-selected' : ''
      }`}
      onMouseEnter={() => setActiveValue(o.value)}
      onMouseDown={(e) => {
        e.preventDefault();
        choose(o.value);
      }}
    >
      <span>{o.label}</span>
      {o.value === value && <IconCheck size={15} />}
    </li>
  );

  return (
    <div className="select-wrap" ref={wrapRef}>
      <button
        type="button"
        id={id}
        className={`select-btn${selected ? '' : ' is-placeholder'}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={() => !disabled && setOpen((o) => !o)}
        onKeyDown={onKeyDown}
      >
        <span className="select-value">{selected ? selected.label : placeholder}</span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <ul className="select-menu" role="listbox" aria-label={ariaLabel || placeholder}>
          {groups
            ? groups.map((g) => (
                <li key={g.label} className="select-group" role="group" aria-label={g.label}>
                  <div className="select-group-label">{g.label}</div>
                  <ul>{g.options.map(renderOpt)}</ul>
                </li>
              ))
            : flat.map(renderOpt)}
        </ul>
      )}
    </div>
  );
}
