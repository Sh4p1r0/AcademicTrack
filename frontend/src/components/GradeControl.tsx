import type { CSSProperties } from 'react';
import './GradeControl.css';

export type GradeControlState = 'neutral' | 'pass' | 'fail';

interface GradeControlProps {
  id: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  min: number;
  max: number;
  step?: number;
  mark?: number;
  markLabel?: string;
  state?: GradeControlState;
  ariaLabel: string;
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
  autoFocus?: boolean;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function formatSliderValue(raw: string) {
  const number = Number(raw);
  return Number.isFinite(number) ? String(Number(number.toFixed(2))) : raw;
}

export function GradeControl({
  id,
  name,
  value,
  onChange,
  min,
  max,
  step = 0.01,
  mark,
  markLabel,
  state = 'neutral',
  ariaLabel,
  invalid,
  disabled,
  required,
  autoFocus,
}: GradeControlProps) {
  const numericValue = value.trim() === '' ? Number.NaN : Number(value);
  const sliderValue = Number.isFinite(numericValue)
    ? clamp(numericValue, min, max)
    : clamp(mark ?? min, min, max);
  const span = max - min || 1;
  const fillPercent = clamp(((sliderValue - min) / span) * 100, 0, 100);
  const hasMark = mark != null && Number.isFinite(mark) && mark >= min && mark <= max;
  const markPercent = hasMark ? clamp(((mark - min) / span) * 100, 0, 100) : 0;
  const outOfRange = invalid ?? (
    value.trim() !== '' && (!Number.isFinite(numericValue) || numericValue < min || numericValue > max)
  );
  const markId = markLabel ? `${id}-mark` : undefined;
  const trackStyle = {
    '--mark': `${markPercent}%`,
  } as CSSProperties;

  return (
    <div className="grade-control" data-state={state}>
      <div className="grade-control-track" style={trackStyle}>
        <span className="grade-control-rail" aria-hidden="true">
          <span className="grade-control-fill" style={{ transform: `scaleX(${fillPercent / 100})` }} />
        </span>
        <input
          type="range"
          className="grade-control-range"
          min={min}
          max={max}
          step={step}
          value={sliderValue}
          onChange={(event) => onChange(formatSliderValue(event.target.value))}
          aria-label={ariaLabel}
          aria-valuetext={value.trim() === '' ? 'Sin nota' : value}
          aria-describedby={markId}
          disabled={disabled}
        />
        {hasMark && (
          <span className="grade-control-mark" title={markLabel} aria-hidden="true" />
        )}
      </div>
      <input
        id={id}
        name={name}
        type="number"
        className="grade-control-number"
        inputMode="decimal"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        required={required}
        autoFocus={autoFocus}
        aria-invalid={outOfRange || undefined}
        aria-describedby={markId}
      />
      {markLabel && <span id={markId} className="sr-only">{markLabel}</span>}
    </div>
  );
}
