import type { LucideIcon } from 'lucide-react';

const SIZE_CLASS = {
  sm: 'h-6 w-6',
  md: 'h-8 w-8',
  lg: 'h-10 w-10',
} as const;

type MashpiIconSize = keyof typeof SIZE_CLASS;

type Props = {
  icon: LucideIcon;
  size?: MashpiIconSize;
  className?: string;
  strokeWidth?: number;
};

export function MashpiIcon({ icon: Icon, size = 'sm', className = '', strokeWidth = 2 }: Props) {
  const sizeClass = SIZE_CLASS[size];
  return <Icon aria-hidden className={`${sizeClass}${className ? ` ${className}` : ''}`} strokeWidth={strokeWidth} />;
}