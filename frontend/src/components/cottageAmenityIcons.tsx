import type { ReactNode } from 'react';
import { Flame, Footprints, Map, PawPrint, Waves } from 'lucide-react';
import { COTTAGE_AMENITIES } from '../data/cottagesFallback';
import { MashpiIcon } from './ui/MashpiIcon';

export type AmenityLabel = (typeof COTTAGE_AMENITIES)[number];

export const COTTAGE_AMENITY_ICONS: Record<AmenityLabel, ReactNode> = {
  'Farm animal tour': <MashpiIcon icon={PawPrint} size="sm" />,
  'Swimming pool': <MashpiIcon icon={Waves} size="sm" />,
  '5 acres farm tour': <MashpiIcon icon={Map} size="sm" />,
  'Walking trails': <MashpiIcon icon={Footprints} size="sm" />,
  Bonfire: <MashpiIcon icon={Flame} size="sm" />,
};