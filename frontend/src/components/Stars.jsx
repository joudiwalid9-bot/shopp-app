import { useState } from 'react';
import { IconStar } from './Icons';

// Read-only average display.
export function Stars({ value = 0, size = 16 }) {
  const rounded = Math.round(value);
  return (
    <span className="stars" aria-label={`Rated ${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <IconStar key={n} size={size} filled={n <= rounded} />
      ))}
    </span>
  );
}

// Interactive rating control.
export function RatingInput({ value = 0, onRate, disabled = false }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <span className="stars interactive" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={disabled}
          className={n <= shown ? 'on' : ''}
          onMouseEnter={() => setHover(n)}
          onClick={() => onRate(n)}
          aria-label={`Rate ${n} star${n > 1 ? 's' : ''}`}
        >
          <IconStar size={24} filled={n <= shown} />
        </button>
      ))}
    </span>
  );
}
