export const COLORS = {
  primary: '#115e54',
  primaryHover: '#157367',
  primaryDark: '#0a3d36',
  primarySubtle: '#edf7f4',
  primaryLight: '#e2f2ec',

  textMain: '#0f172a',
  textMuted: '#64748b',
  textDim: '#94a3b8',

  bgPage: '#f6f9f8',
  bgCard: '#ffffff',
  bgHero: '#edf4f1',

  borderLight: '#e5edea',
  borderInput: '#cbd5e1',

  success: '#15803d',
  successBg: '#dcfce7',
  danger: '#dc2626',
  dangerBg: '#fef2f2',
  warning: '#d97706',
  warningBg: '#fef3c7',
  star: '#0d9488',
};

export const CATEGORIES = [
  'All',
  'Smartphones',
  'Ordinateurs',
  'Audio',
  'Montres connectées',
  'Gaming',
  'Accessoires',
];

export const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80';

export const formatPriceDA = (value) => {
  const num = Number(value) || 0;
  return `${num.toLocaleString('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} DA`;
};
