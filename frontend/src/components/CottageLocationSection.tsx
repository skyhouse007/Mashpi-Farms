import { FARM_LOCATION } from '../data/farmLocation';
import { CottageLocationMap } from './CottageLocationMap';

export function CottageLocationSection() {
  return (
    <section id="location" className="cottage-location scroll-mt-28" aria-labelledby="cottage-location-heading">
      <h2 id="cottage-location-heading" className="cottage-location__title">
        Where you&apos;ll be
      </h2>
      <p className="cottage-location__region">Kotaladinne, Karnataka, India</p>
      <CottageLocationMap />
      <div className="cottage-location__directions-wrap">
        <a
          href={FARM_LOCATION.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="cottage-location__directions"
        >
          Get directions
        </a>
      </div>
    </section>
  );
}