import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Check, Moon, Palette, RotateCcw, Sun } from 'lucide-react';
import { THEME_PRESETS, useTheme } from '../theme';
import { useRevealOnOpen } from '../useRevealOnOpen';
import './ThemePicker.css';

export function ThemePicker() {
  const { config, preset, palette, isCustom, setPreset, toggleMode, setCustomPrimary, resetTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  useRevealOnOpen(popoverRef, open);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const dark = config.mode === 'dark';
  const modeLabel = dark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro';
  const customColor = config.customPrimary ?? palette.primary;

  return (
    <div className="theme-picker" ref={containerRef}>
      <button
        ref={triggerRef}
        type="button"
        className="icon-btn theme-trigger"
        aria-label="Personalizar paleta y tema"
        title="Personalizar paleta y tema"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <Palette aria-hidden="true" />
      </button>

      {open && (
        <div ref={popoverRef} className="theme-popover" role="dialog" aria-label="Paleta y tema">
          <div className="theme-head">
            <p className="theme-title">Apariencia</p>
            <button type="button" className="theme-mode" onClick={toggleMode} aria-label={modeLabel} title={modeLabel}>
              {dark ? <Sun key="sun" aria-hidden="true" /> : <Moon key="moon" aria-hidden="true" />}
              <span>{dark ? 'Claro' : 'Oscuro'}</span>
            </button>
          </div>

          <fieldset className="theme-presets">
            <legend>Paleta editorial</legend>
            <div className="theme-swatches">
              {THEME_PRESETS.map((item) => {
                const colors = item[config.mode];
                const selected = config.preset === item.id && !isCustom;
                const style = {
                  '--swatch': colors.primary,
                  '--swatch-ink': colors.onPrimary,
                } as CSSProperties;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="theme-swatch"
                    style={style}
                    aria-label={item.name}
                    title={item.name}
                    aria-pressed={selected}
                    onClick={() => setPreset(item.id)}
                  >
                    {selected && <Check aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
            <p className="theme-hint">
              {isCustom ? `Color personalizado · ${preset.name}` : preset.name}
            </p>
          </fieldset>

          <div className="theme-custom">
            <label htmlFor="theme-custom-color">Color de acento</label>
            <div className="theme-custom-control">
              <input
                id="theme-custom-color"
                type="color"
                value={customColor}
                onChange={(event) => setCustomPrimary(event.target.value)}
              />
              <code>{customColor.toUpperCase()}</code>
            </div>
          </div>

          <button type="button" className="theme-reset" onClick={resetTheme}>
            <RotateCcw aria-hidden="true" />
            Restaurar
          </button>
        </div>
      )}
    </div>
  );
}
