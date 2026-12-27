import { useCallback, useState } from 'react';
import { ImageLightbox } from '../components/ImageLightbox';
import { MashpiResortViewerBlock } from '../components/MashpiResortViewerBlock';
import { MashpiThemeSlider } from '../components/MashpiThemeSlider';
import { MASHPI_BONFIRE_PRIMARY } from '../data/mashpiBonfireImages';
import { MASHPI_FARM_PRIMARY } from '../data/mashpiFarmImages';
import { MASHPI_POULTRY_PRIMARY } from '../data/mashpiPoultryImages';
import { MASHPI_GARDEN_PRIMARY } from '../data/mashpiGardenImages';
import { MASHPI_GROVE_PRIMARY } from '../data/mashpiGroveImages';
import { MASHPI_POND_PRIMARY } from '../data/mashpiPondImages';
import { MASHPI_POOL_PRIMARY } from '../data/mashpiPoolImages';
import {
  MASHPI_RESORT_VIEWER_PHOTOS,
  MASHPI_THEME_LIGHTBOX_PHOTOS,
} from '../data/mashpiResortViewerPhotos';
import { mashpiGradedSrc } from '../data/mashpiGradedSrc';

export function MashpiResortPage() {
  const viewerPhotos = MASHPI_RESORT_VIEWER_PHOTOS;
  const themeLightboxPhotos = MASHPI_THEME_LIGHTBOX_PHOTOS;
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const lightboxOpen = lightboxIndex != null;
  const lightboxPhoto = lightboxOpen ? themeLightboxPhotos[lightboxIndex] : null;

  const stepLightbox = useCallback(
    (delta: number) => {
      setLightboxIndex((i) => {
        if (i == null) return i;
        return (i + delta + themeLightboxPhotos.length) % themeLightboxPhotos.length;
      });
    },
    [themeLightboxPhotos.length],
  );

  const openThemedLightbox = useCallback(
    (src: string) => {
      const idx = themeLightboxPhotos.findIndex((p) => p.src === mashpiGradedSrc(src));
      if (idx >= 0) setLightboxIndex(idx);
    },
    [themeLightboxPhotos],
  );

  return (
    <>
      <MashpiResortViewerBlock photos={viewerPhotos} variant="page-hero" />

      <section className="section-pad bg-sand-50 border-t border-sand-200" aria-labelledby="pool-villa-heading">
        <div className="mx-auto max-w-7xl">
          <p className="mb-2 text-xs uppercase tracking-[0.35em] text-gold-500">Pool &amp; villa</p>
          <h2 id="pool-villa-heading" className="section-heading mb-8 sm:mb-10">
            Afternoons at the water
          </h2>
          <MashpiThemeSlider
            slides={MASHPI_POOL_PRIMARY.map(({ src, alt, title, caption }) => ({ src, alt, title, caption }))}
            idPrefix="pool"
            carouselLabel="Pool and villa photo slider"
            gradedSrc={mashpiGradedSrc}
            onOpenLightbox={openThemedLightbox}
          />
        </div>
      </section>

      <section className="section-pad border-t border-sand-200 bg-sand-50" aria-labelledby="duck-pond-heading">
        <div className="mx-auto max-w-7xl">
          <p className="mb-2 text-xs uppercase tracking-[0.35em] text-gold-500">Duck pond</p>
          <h2 id="duck-pond-heading" className="section-heading mb-8 sm:mb-10">
            Water, wings, and bamboo shade
          </h2>
          <MashpiThemeSlider
            slides={MASHPI_POND_PRIMARY.map(({ src, alt, title, caption }) => ({ src, alt, title, caption }))}
            idPrefix="pond"
            carouselLabel="Duck pond photo slider"
            gradedSrc={mashpiGradedSrc}
            onOpenLightbox={openThemedLightbox}
          />
        </div>
      </section>

      <section className="section-pad border-t border-sand-200 bg-white" aria-labelledby="bonfire-heading">
        <div className="mx-auto max-w-7xl">
          <p className="mb-2 text-xs uppercase tracking-[0.35em] text-gold-500">Bonfire</p>
          <h2 id="bonfire-heading" className="section-heading mb-8 sm:mb-10">
            Flame, palm shadows, and slow evenings
          </h2>
          <MashpiThemeSlider
            slides={MASHPI_BONFIRE_PRIMARY.map(({ src, alt, title, caption }) => ({ src, alt, title, caption }))}
            idPrefix="bonfire"
            carouselLabel="Bonfire photo slider"
            gradedSrc={mashpiGradedSrc}
            onOpenLightbox={openThemedLightbox}
          />
        </div>
      </section>

      <section className="section-pad border-t border-sand-200 bg-white" aria-labelledby="farm-poultry-heading">
        <div className="mx-auto max-w-7xl">
          <p className="mb-2 text-xs uppercase tracking-[0.35em] text-gold-500">Farm &amp; poultry</p>
          <h2 id="farm-poultry-heading" className="section-heading mb-8 sm:mb-10">
            Coops, clay, and feathered residents
          </h2>
          <MashpiThemeSlider
            slides={MASHPI_POULTRY_PRIMARY.map(({ src, alt, title, caption }) => ({ src, alt, title, caption }))}
            idPrefix="poultry"
            carouselLabel="Farm and poultry photo slider"
            gradedSrc={mashpiGradedSrc}
            onOpenLightbox={openThemedLightbox}
          />
        </div>
      </section>

      <section className="section-pad border-t border-sand-200 bg-white" aria-labelledby="garden-sanctuary-heading">
        <div className="mx-auto max-w-7xl">
          <p className="mb-2 text-xs uppercase tracking-[0.35em] text-gold-500">Gardens &amp; sanctuary</p>
          <h2 id="garden-sanctuary-heading" className="section-heading mb-8 sm:mb-10">
            Shade, stone, and stillness
          </h2>
          <MashpiThemeSlider
            slides={MASHPI_GARDEN_PRIMARY.map(({ src, alt, title, caption }) => ({ src, alt, title, caption }))}
            idPrefix="garden"
            carouselLabel="Gardens and sanctuary photo slider"
            gradedSrc={mashpiGradedSrc}
            onOpenLightbox={openThemedLightbox}
          />
        </div>
      </section>

      <section className="section-pad border-t border-sand-200 bg-sand-50" aria-labelledby="tropical-grove-heading">
        <div className="mx-auto max-w-7xl">
          <p className="mb-2 text-xs uppercase tracking-[0.35em] text-gold-500">Tropical grove &amp; nature</p>
          <h2 id="tropical-grove-heading" className="section-heading mb-8 sm:mb-10">
            Palms, light, and green depth
          </h2>
          <MashpiThemeSlider
            slides={MASHPI_GROVE_PRIMARY.map(({ src, alt, title, caption }) => ({ src, alt, title, caption }))}
            idPrefix="grove"
            carouselLabel="Tropical grove photo slider"
            gradedSrc={mashpiGradedSrc}
            onOpenLightbox={openThemedLightbox}
          />
        </div>
      </section>

      <section className="section-pad border-t border-sand-200 bg-sand-50" aria-labelledby="farm-experiences-heading">
        <div className="mx-auto max-w-7xl">
          <p className="mb-2 text-xs uppercase tracking-[0.35em] text-gold-500">Farm &amp; sanctuary experiences</p>
          <h2 id="farm-experiences-heading" className="section-heading mb-8 sm:mb-10">
            Meet the animals
          </h2>
          <MashpiThemeSlider
            slides={MASHPI_FARM_PRIMARY.map(({ src, alt, title, caption }) => ({ src, alt, title, caption }))}
            idPrefix="farm"
            carouselLabel="Farm animals photo slider"
            gradedSrc={mashpiGradedSrc}
            onOpenLightbox={openThemedLightbox}
          />
        </div>
      </section>

      {lightboxPhoto ? (
        <ImageLightbox
          open={lightboxOpen}
          src={lightboxPhoto.src}
          alt={lightboxPhoto.alt}
          onClose={() => setLightboxIndex(null)}
          onPrev={() => stepLightbox(-1)}
          onNext={() => stepLightbox(1)}
        />
      ) : null}
    </>
  );
}