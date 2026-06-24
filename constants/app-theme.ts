export const lightColors = {
  background: '#F7F7FB', surface: '#FFFFFF', elevated: '#FFFFFF', text: '#191827',
  muted: '#77748B', subtle: '#EFEEF5', border: '#E9E7F0', primary: '#6757D9',
  primarySoft: '#EEEAFE', success: '#39B97D', danger: '#E45B66', warning: '#F2A950',
  shadow: '#30275B', tab: '#FFFFFF',
};

export const darkColors = {
  background: '#12111A', surface: '#1B1926', elevated: '#242131', text: '#F5F3FC',
  muted: '#AAA5BD', subtle: '#2A2737', border: '#312D40', primary: '#8B7CF1',
  primarySoft: '#302A54', success: '#52D092', danger: '#FF7680', warning: '#F5BA62',
  shadow: '#000000', tab: '#1B1926',
};

export type AppColors = typeof lightColors;

export const categoryColors = {
  Posao: { bg: '#E9E5FF', fg: '#6556D7', icon: 'briefcase-outline' },
  'Škola': { bg: '#FFF0D9', fg: '#D88727', icon: 'school-outline' },
  Privatno: { bg: '#E0F4EC', fg: '#2C9A6A', icon: 'home-outline' },
  Trening: { bg: '#FFE4E8', fg: '#D55766', icon: 'barbell-outline' },
} as const;
