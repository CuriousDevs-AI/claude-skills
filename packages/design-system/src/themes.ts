export interface ThemeTokens {
  bg: string;
  surface: string;
  surfaceSecondary: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  info: string;
  warning: string;
  error: string;
  success: string;
  terminalBg: string;
  headerBg: string;
  sidebarBg: string;
}

export const themes: Record<string, ThemeTokens> = {
  'orbit-dark': {
    bg: '#0B0E10',
    surface: '#111619',
    surfaceSecondary: '#171E22',
    border: '#29343A',
    textPrimary: '#EDF3F2',
    textSecondary: '#AAB8B7',
    textMuted: '#82918F',
    accent: '#27D7A0',
    info: '#55C8E8',
    warning: '#E8B45C',
    error: '#F07178',
    success: '#48D597',
    terminalBg: '#0A0D0F',
    headerBg: '#0E1214',
    sidebarBg: '#0D1012',
  },
  'light': {
    bg: '#F8FAFB',
    surface: '#FFFFFF',
    surfaceSecondary: '#F0F4F5',
    border: '#D8E0E3',
    textPrimary: '#1A2024',
    textSecondary: '#546168',
    textMuted: '#8A969C',
    accent: '#0FA87A',
    info: '#2B9CC0',
    warning: '#C4902E',
    error: '#D44950',
    success: '#2BAB6E',
    terminalBg: '#FAFCFD',
    headerBg: '#FFFFFF',
    sidebarBg: '#F4F7F8',
  },
  'high-contrast': {
    bg: '#000000',
    surface: '#0A0A0A',
    surfaceSecondary: '#141414',
    border: '#444444',
    textPrimary: '#FFFFFF',
    textSecondary: '#CCCCCC',
    textMuted: '#999999',
    accent: '#00FF88',
    info: '#00CCFF',
    warning: '#FFCC00',
    error: '#FF4444',
    success: '#00FF66',
    terminalBg: '#000000',
    headerBg: '#050505',
    sidebarBg: '#050505',
  },
  'hacker': {
    bg: '#080C08',
    surface: '#0E140E',
    surfaceSecondary: '#141C14',
    border: '#1E2E1E',
    textPrimary: '#C8E6C8',
    textSecondary: '#8AB88A',
    textMuted: '#5A825A',
    accent: '#39FF14',
    info: '#00E5FF',
    warning: '#FFD600',
    error: '#FF1744',
    success: '#00E676',
    terminalBg: '#060A06',
    headerBg: '#0A100A',
    sidebarBg: '#080E08',
  },
};
