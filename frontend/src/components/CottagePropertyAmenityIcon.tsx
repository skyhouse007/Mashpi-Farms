import { CircleDot } from 'lucide-react';
import { cottagePropertyAmenityIdByLabel } from '../data/cottagePropertyAmenities';
import { propertyAmenityLucideIcon } from '../data/cottagePropertyAmenityLucideIcons';
import { COTTAGE_AMENITY_ICONS, type AmenityLabel } from './cottageAmenityIcons';
import { MashpiIcon } from './ui/MashpiIcon';

const PROPERTY_ICON_ALIASES: Record<string, AmenityLabel> = {
  'Bonfire area': 'Bonfire',
};

type Props = {
  label: string;
  amenityId?: string;
};

export function CottagePropertyAmenityIcon({ label, amenityId }: Props) {
  const highlightKey = (PROPERTY_ICON_ALIASES[label] ?? label) as AmenityLabel;
  if (highlightKey in COTTAGE_AMENITY_ICONS) {
    return <>{COTTAGE_AMENITY_ICONS[highlightKey]}</>;
  }

  const id = amenityId ?? cottagePropertyAmenityIdByLabel(label);
  const Icon = id ? propertyAmenityLucideIcon(id) : undefined;
  return <MashpiIcon icon={Icon ?? CircleDot} size="sm" />;
}