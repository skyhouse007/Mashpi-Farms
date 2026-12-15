import { HOME_PHOTOS } from '../data/homePhotos';
import { SiteImage } from './SiteMedia';

export function HomePhotosSection() {
  return (
    <section className="home-photos" aria-label="Mashpi Farms in pictures">
      <div className="home-photos__grid">
        {HOME_PHOTOS.map((photo) => (
          <figure key={photo.src} className="home-photos__item">
            <SiteImage
              src={photo.src}
              alt={photo.alt}
              className="home-photos__image"
              loading="lazy"
              decoding="async"
            />
          </figure>
        ))}
      </div>
    </section>
  );
}