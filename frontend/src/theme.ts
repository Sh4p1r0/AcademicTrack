import { createContext, useContext } from 'react';

export type ThemeMode = 'light' | 'dark';
export type ThemePresetId = 'editorial' | 'bosque' | 'cobalto' | 'terracota';

export interface ThemePalette {
  bgCanvas: string;
  bgSurface: string;
  textPrimary: string;
  textSecondary: string;
  primary: string;
  primaryHover: string;
  success: string;
  warning: string;
  danger: string;
  borderSubtle: string;
  subtle: string;
  muted: string;
  input: string;
  selection: string;
  onPrimary: string;
  onDanger: string;
  errorBg: string;
  weightPending: string;
  weightAvailable: string;
  authStory: string;
}

export interface ThemePreset {
  id: ThemePresetId;
  name: string;
  light: ThemePalette;
  dark: ThemePalette;
}

export interface ThemeConfig {
  preset: ThemePresetId;
  mode: ThemeMode;
  customPrimary: string | null;
}

export const THEME_STORAGE_KEY = 'academictrack_theme_v3';
const LEGACY_STORAGE_KEY = 'academictrack.theme';
export const DEFAULT_PRESET: ThemePresetId = 'editorial';

const PALETTE_VARS: Record<keyof ThemePalette, string> = {
  bgCanvas: '--bg-canvas',
  bgSurface: '--bg-surface',
  textPrimary: '--text-primary',
  textSecondary: '--text-secondary',
  primary: '--primary',
  primaryHover: '--primary-hover',
  success: '--success',
  warning: '--warning',
  danger: '--danger',
  borderSubtle: '--border-subtle',
  subtle: '--subtle',
  muted: '--muted',
  input: '--input',
  selection: '--selection',
  onPrimary: '--on-primary',
  onDanger: '--on-danger',
  errorBg: '--error-bg',
  weightPending: '--weight-pending',
  weightAvailable: '--weight-available',
  authStory: '--auth-story',
};

export const THEME_PRESETS: readonly ThemePreset[] = [
  {
    id: 'editorial',
    name: 'Editorial Tinta',
    light: {
      bgCanvas: '#f5f6f9',
      bgSurface: '#ffffff',
      textPrimary: '#151e35',
      textSecondary: '#47536b',
      primary: '#274bcc',
      primaryHover: '#1739b3',
      success: '#16704c',
      warning: '#975403',
      danger: '#b12833',
      borderSubtle: '#dfe3eb',
      subtle: '#f1f3f8',
      muted: '#626e83',
      input: '#8892a5',
      selection: '#edf1ff',
      onPrimary: '#ffffff',
      onDanger: '#ffffff',
      errorBg: '#fff1f1',
      weightPending: '#a7baf5',
      weightAvailable: '#e6e9f1',
      authStory: '#edf1fc',
    },
    dark: {
      bgCanvas: '#10131b',
      bgSurface: '#191d28',
      textPrimary: '#f2f4fa',
      textSecondary: '#c7cede',
      primary: '#9db6ff',
      primaryHover: '#bed0ff',
      success: '#7fd8ae',
      warning: '#f1b961',
      danger: '#ff989e',
      borderSubtle: '#333a4a',
      subtle: '#222837',
      muted: '#a1acc3',
      input: '#717d95',
      selection: '#222f53',
      onPrimary: '#0d2058',
      onDanger: '#431219',
      errorBg: '#391f29',
      weightPending: '#5976c2',
      weightAvailable: '#373f51',
      authStory: '#121a31',
    },
  },
  {
    id: 'bosque',
    name: 'Bosque Académico',
    light: {
      bgCanvas: '#f3f6f2',
      bgSurface: '#ffffff',
      textPrimary: '#14231b',
      textSecondary: '#405448',
      primary: '#1f6b4a',
      primaryHover: '#155239',
      success: '#16704c',
      warning: '#8a5603',
      danger: '#a82c36',
      borderSubtle: '#d9e3db',
      subtle: '#edf3ee',
      muted: '#5a6d61',
      input: '#7f9487',
      selection: '#e3f1e8',
      onPrimary: '#ffffff',
      onDanger: '#ffffff',
      errorBg: '#fdeeee',
      weightPending: '#a3cfb5',
      weightAvailable: '#e2eae4',
      authStory: '#e8f1ea',
    },
    dark: {
      bgCanvas: '#0f1512',
      bgSurface: '#18211c',
      textPrimary: '#eff5f1',
      textSecondary: '#c2d0c7',
      primary: '#7fc9a4',
      primaryHover: '#a3dabb',
      success: '#7fd8ae',
      warning: '#e9bd6e',
      danger: '#ff9a9f',
      borderSubtle: '#2f3e35',
      subtle: '#1f2b24',
      muted: '#9fb3a7',
      input: '#6f8678',
      selection: '#1f3a2e',
      onPrimary: '#0b2418',
      onDanger: '#431216',
      errorBg: '#352021',
      weightPending: '#4f8a6b',
      weightAvailable: '#2c3a32',
      authStory: '#12211a',
    },
  },
  {
    id: 'cobalto',
    name: 'Cobalto Nocturno',
    light: {
      bgCanvas: '#f2f4fb',
      bgSurface: '#ffffff',
      textPrimary: '#111a33',
      textSecondary: '#44506b',
      primary: '#2144b8',
      primaryHover: '#16338f',
      success: '#16704c',
      warning: '#8f5403',
      danger: '#b12833',
      borderSubtle: '#dbe0ee',
      subtle: '#eef1f8',
      muted: '#5f6b85',
      input: '#8590aa',
      selection: '#e8edfc',
      onPrimary: '#ffffff',
      onDanger: '#ffffff',
      errorBg: '#fff1f1',
      weightPending: '#a9b8ef',
      weightAvailable: '#e4e8f2',
      authStory: '#e9eefb',
    },
    dark: {
      bgCanvas: '#0b1020',
      bgSurface: '#141b2f',
      textPrimary: '#eef2ff',
      textSecondary: '#bfc9e4',
      primary: '#7ea2ff',
      primaryHover: '#a6beff',
      success: '#7fd8ae',
      warning: '#f1b961',
      danger: '#ff989e',
      borderSubtle: '#2a3554',
      subtle: '#1c2540',
      muted: '#9aa8c8',
      input: '#6c7a9c',
      selection: '#1e2d55',
      onPrimary: '#08143a',
      onDanger: '#431219',
      errorBg: '#391f29',
      weightPending: '#5068b8',
      weightAvailable: '#2d3650',
      authStory: '#111a36',
    },
  },
  {
    id: 'terracota',
    name: 'Terracota Cálido',
    light: {
      bgCanvas: '#f7f3ee',
      bgSurface: '#fffdfa',
      textPrimary: '#2a1c15',
      textSecondary: '#5e4a3f',
      primary: '#a94922',
      primaryHover: '#893918',
      success: '#2c6e47',
      warning: '#8a5603',
      danger: '#a92f34',
      borderSubtle: '#e6dcd1',
      subtle: '#f3ece5',
      muted: '#756155',
      input: '#9c887b',
      selection: '#f8e9df',
      onPrimary: '#ffffff',
      onDanger: '#ffffff',
      errorBg: '#fdeeee',
      weightPending: '#dfb39b',
      weightAvailable: '#ebe4dc',
      authStory: '#f4ebe2',
    },
    dark: {
      bgCanvas: '#16110e',
      bgSurface: '#211a16',
      textPrimary: '#f6efe9',
      textSecondary: '#d3c2b6',
      primary: '#e59a72',
      primaryHover: '#f0b695',
      success: '#86d6a8',
      warning: '#efbc6b',
      danger: '#ff9a96',
      borderSubtle: '#3b2e26',
      subtle: '#2a211c',
      muted: '#b9a698',
      input: '#8c786b',
      selection: '#3a2820',
      onPrimary: '#2e1409',
      onDanger: '#431216',
      errorBg: '#352021',
      weightPending: '#9a6a52',
      weightAvailable: '#382d27',
      authStory: '#241813',
    },
  },
];

function parseHex(color: string): [number, number, number] | null {
  const match = /^#?([0-9a-f]{6})$/i.exec(color.trim());
  if (!match) return null;
  const value = parseInt(match[1], 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

export function normalizeHex(color: string): string | null {
  const rgb = parseHex(color);
  if (!rgb) return null;
  return `#${rgb.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
}

function mixHex(base: string, mixWith: string, amount: number): string {
  const a = parseHex(base);
  const b = parseHex(mixWith);
  if (!a || !b) return base;
  const mixed = a.map((channel, index) => Math.round(channel + (b[index] - channel) * amount));
  return `#${mixed.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
}

function linearChannel(channel: number): number {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const rgb = parseHex(hex);
  if (!rgb) return 0;
  return 0.2126 * linearChannel(rgb[0]) + 0.7152 * linearChannel(rgb[1]) + 0.0722 * linearChannel(rgb[2]);
}

export function contrastRatio(a: string, b: string): number {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
}

export const MIN_ACCENT_CONTRAST = 4.5;

export function readableOn(background: string): string {
  const light = '#ffffff';
  const dark = '#000000';
  return contrastRatio(background, light) >= contrastRatio(background, dark) ? light : dark;
}

// Ajusta el acento hacia blanco (modo oscuro) o negro (modo claro) hasta que sea
// legible como texto/icono sobre superficies, fondos suaves y seleccionados.
function deriveAccent(primary: string, palette: ThemePalette, mode: ThemeMode) {
  const isDark = mode === 'dark';
  const direction = isDark ? '#ffffff' : '#000000';
  const selectionMix = isDark ? 0.85 : 0.9;
  let adjusted = primary;

  for (let step = 0; step <= 100; step += 1) {
    const candidate = step === 0 ? primary : mixHex(primary, direction, step / 100);
    const selection = mixHex(candidate, palette.bgSurface, selectionMix);
    const backgrounds = [palette.bgSurface, palette.bgCanvas, palette.subtle, palette.authStory, selection];
    adjusted = candidate;
    if (backgrounds.every((background) => contrastRatio(candidate, background) >= MIN_ACCENT_CONTRAST)) break;
  }

  return {
    primary: adjusted,
    primaryHover: mixHex(adjusted, direction, isDark ? 0.2 : 0.16),
    selection: mixHex(adjusted, palette.bgSurface, selectionMix),
    weightPending: mixHex(adjusted, palette.bgSurface, isDark ? 0.5 : 0.55),
    onPrimary: readableOn(adjusted),
  };
}

function withCustomPrimary(palette: ThemePalette, primary: string, mode: ThemeMode): ThemePalette {
  return {
    ...palette,
    ...deriveAccent(primary, palette, mode),
  };
}

export function resolveThemePalette(config: ThemeConfig): ThemePalette {
  const preset = THEME_PRESETS.find((item) => item.id === config.preset) ?? THEME_PRESETS[0];
  const base = preset[config.mode];
  const custom = config.customPrimary ? normalizeHex(config.customPrimary) : null;
  return custom ? withCustomPrimary(base, custom, config.mode) : base;
}

export function getSystemMode(): ThemeMode {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function readLegacyMode(): ThemeMode | null {
  try {
    const saved = localStorage.getItem(LEGACY_STORAGE_KEY);
    return saved === 'dark' || saved === 'light' ? saved : null;
  } catch {
    return null;
  }
}

function readStoredConfig(): ThemeConfig | null {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ThemeConfig> | null;
    if (!parsed || typeof parsed !== 'object') return null;
    const preset = THEME_PRESETS.some((item) => item.id === parsed.preset)
      ? parsed.preset as ThemePresetId
      : DEFAULT_PRESET;
    const mode = parsed.mode === 'dark' || parsed.mode === 'light' ? parsed.mode : getSystemMode();
    const customPrimary = typeof parsed.customPrimary === 'string' ? normalizeHex(parsed.customPrimary) : null;
    return { preset, mode, customPrimary };
  } catch {
    return null;
  }
}

export function loadInitialConfig(): ThemeConfig {
  return readStoredConfig() ?? {
    preset: DEFAULT_PRESET,
    mode: readLegacyMode() ?? getSystemMode(),
    customPrimary: null,
  };
}

export function applyTheme(config: ThemeConfig) {
  const root = document.documentElement;
  root.dataset.theme = config.mode;
  const palette = resolveThemePalette(config);
  for (const key of Object.keys(PALETTE_VARS) as (keyof ThemePalette)[]) {
    root.style.setProperty(PALETTE_VARS[key], palette[key]);
  }
}

export interface ThemeContextValue {
  config: ThemeConfig;
  preset: ThemePreset;
  palette: ThemePalette;
  isCustom: boolean;
  setPreset: (preset: ThemePresetId) => void;
  toggleMode: () => void;
  setCustomPrimary: (color: string) => void;
  resetTheme: () => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme debe usarse dentro de ThemeProvider');
  return context;
}