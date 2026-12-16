import { useCallback, useLayoutEffect, useMemo, useState, type ReactNode } from 'react';
import {
  applyTheme,
  DEFAULT_PRESET,
  getSystemMode,
  loadInitialConfig,
  normalizeHex,
  resolveThemePalette,
  THEME_PRESETS,
  THEME_STORAGE_KEY,
  ThemeContext,
  type ThemeConfig,
  type ThemeContextValue,
  type ThemePresetId,
} from './theme';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<ThemeConfig>(loadInitialConfig);

  useLayoutEffect(() => {
    applyTheme(config);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(config));
    } catch {
      // El almacenamiento puede no estar disponible (modo privado/cuota).
    }
  }, [config]);

  const setPreset = useCallback((preset: ThemePresetId) => {
    setConfig((current) => ({ ...current, preset, customPrimary: null }));
  }, []);

  const toggleMode = useCallback(() => {
    setConfig((current) => ({ ...current, mode: current.mode === 'dark' ? 'light' : 'dark' }));
  }, []);

  const setCustomPrimary = useCallback((color: string) => {
    const normalized = normalizeHex(color);
    if (!normalized) return;
    setConfig((current) => ({ ...current, customPrimary: normalized }));
  }, []);

  const resetTheme = useCallback(() => {
    setConfig({ preset: DEFAULT_PRESET, mode: getSystemMode(), customPrimary: null });
  }, []);

  const value = useMemo<ThemeContextValue>(() => {
    const preset = THEME_PRESETS.find((item) => item.id === config.preset) ?? THEME_PRESETS[0];
    return {
      config,
      preset,
      palette: resolveThemePalette(config),
      isCustom: config.customPrimary !== null,
      setPreset,
      toggleMode,
      setCustomPrimary,
      resetTheme,
    };
  }, [config, setPreset, toggleMode, setCustomPrimary, resetTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
