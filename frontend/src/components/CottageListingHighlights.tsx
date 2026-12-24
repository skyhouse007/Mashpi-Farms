import { Home, MapPin, Trophy, UserRound } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cottageListingHighlights } from '../data/cottagesFallback';
import type { Cottage } from '../types';
import { CottageHostedByRow } from './CottageHostedByRow';
import { MashpiIcon } from './ui/MashpiIcon';

const HIGHLIGHT_ICONS: Record<string, LucideIcon> = {
  top: Trophy,
  hills: MapPin,
  cottage: Home,
  host: UserRound,
};

type Props = {
  cottage: Pick<Cottage, 'name' | 'tagline' | 'bedrooms'>;
};

export function CottageListingHighlights({ cottage }: Props) {
  const items = cottageListingHighlights(cottage);

  return (
    <section className="cottage-listing-highlights" aria-labelledby="cottage-listing-highlights-heading">
      <h2 id="cottage-listing-highlights-heading" className="sr-only">
        Listing highlights
      </h2>
      <ul className="cottage-listing-highlights__list">
        {items.map((item) => {
          const Icon = HIGHLIGHT_ICONS[item.id] ?? Home;
          return (
            <li key={item.id} className="cottage-listing-highlights__item">
              <span className="cottage-listing-highlights__icon">
                <MashpiIcon icon={Icon} size="md" />
              </span>
              <div className="cottage-listing-highlights__body">
                <p className="cottage-listing-highlights__title">{item.title}</p>
                <p className="cottage-listing-highlights__detail">{item.detail}</p>
              </div>
            </li>
          );
        })}
      </ul>
      <CottageHostedByRow />
    </section>
  );
}