import { FARM_GALLERY } from '../data/farmGallery';

export function FarmGallerySection() {
  const [featured, second, third, ...rest] = FARM_GALLERY;

  return (
    <section className="section-pad bg-sand-50 border-t border-sand-200" aria-labelledby="farm-gallery-heading">
      <div className="max-w-7xl mx-auto">
        <h2 id="farm-gallery-heading" className="section-heading mb-10 md:mb-12">
          Gallery
        </h2>

        <div className="grid lg:grid-cols-12 gap-4">
          <figure className="lg:col-span-7 overflow-hidden shadow-md group">
            <img
              src={featured.src}
              alt={featured.alt}
              className="w-full h-full min-h-[280px] lg:min-h-[480px] object-cover transition duration-700 group-hover:scale-[1.03]"
              loading="lazy"
            />
          </figure>
          <div className="lg:col-span-5 grid sm:grid-cols-2 lg:grid-cols-1 gap-4">
            {[second, third].map((img) => (
              <figure key={img.src} className="overflow-hidden shadow-md group min-h-[200px]">
                <img
                  src={img.src}
                  alt={img.alt}
                  className="w-full h-full min-h-[200px] object-cover transition duration-700 group-hover:scale-[1.03]"
                  loading="lazy"
                />
              </figure>
            ))}
          </div>
          {rest.map((img) => (
            <figure key={img.src} className="lg:col-span-4 overflow-hidden shadow-md group">
              <img
                src={img.src}
                alt={img.alt}
                className="w-full aspect-[4/3] object-cover transition duration-700 group-hover:scale-[1.03]"
                loading="lazy"
              />
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}