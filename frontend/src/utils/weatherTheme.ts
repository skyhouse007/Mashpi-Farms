export type WeatherVisualVariant = 'clear' | 'partly' | 'cloudy' | 'rain' | 'storm';

export type WeatherTheme = {
  variant: WeatherVisualVariant;
  shell: string;
  orbA: string;
  orbB: string;
  title: string;
  muted: string;
  temp: string;
  footerBg: string;
  border: string;
};

export function weatherVariantFromCode(code: number): WeatherVisualVariant {
  if (code === 0 || code === 1) return 'clear';
  if (code === 2) return 'partly';
  if (code === 3) return 'cloudy';
  if (code >= 95) return 'storm';
  if ((code >= 51 && code <= 67) || code >= 80) return 'rain';
  return 'partly';
}

export function weatherThemeForCode(code: number): WeatherTheme {
  const variant = weatherVariantFromCode(code);
  switch (variant) {
    case 'clear':
      return {
        variant,
        shell: 'from-amber-100 via-sky-100 to-blue-200',
        orbA: 'bg-amber-300/50',
        orbB: 'bg-sky-300/45',
        title: 'text-forest-900',
        muted: 'text-forest-600',
        temp: 'text-forest-950',
        footerBg: 'bg-white/40 backdrop-blur-sm',
        border: 'border-amber-200/60',
      };
    case 'partly':
      return {
        variant,
        shell: 'from-slate-100 via-sky-100 to-slate-200',
        orbA: 'bg-white/55',
        orbB: 'bg-sky-400/30',
        title: 'text-forest-900',
        muted: 'text-forest-600',
        temp: 'text-forest-950',
        footerBg: 'bg-white/35 backdrop-blur-sm',
        border: 'border-sky-200/70',
      };
    case 'cloudy':
      return {
        variant,
        shell: 'from-slate-200 via-slate-300 to-slate-400',
        orbA: 'bg-slate-100/50',
        orbB: 'bg-slate-500/25',
        title: 'text-forest-950',
        muted: 'text-forest-700',
        temp: 'text-forest-950',
        footerBg: 'bg-white/30 backdrop-blur-sm',
        border: 'border-slate-300/80',
      };
    case 'rain':
      return {
        variant,
        shell: 'from-slate-600 via-blue-800 to-slate-900',
        orbA: 'bg-blue-400/25',
        orbB: 'bg-slate-300/15',
        title: 'text-sand-50',
        muted: 'text-sand-100/85',
        temp: 'text-sand-50',
        footerBg: 'bg-black/20 backdrop-blur-md',
        border: 'border-blue-400/30',
      };
    case 'storm':
      return {
        variant,
        shell: 'from-indigo-950 via-violet-900 to-slate-950',
        orbA: 'bg-violet-400/20',
        orbB: 'bg-indigo-300/15',
        title: 'text-sand-50',
        muted: 'text-sand-100/80',
        temp: 'text-sand-50',
        footerBg: 'bg-black/25 backdrop-blur-md',
        border: 'border-violet-400/35',
      };
  }
}