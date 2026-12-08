import { Link } from 'react-router-dom';
import { FARM_EXPERIENCES } from '../data/farmExperiences';

export function FarmExperiencesSection() {
  return (
    <section
      id="farm-experiences"
      className="section-pad bg-sand-50 border-t border-sand-200 home-scroll-target"
      aria-labelledby="farm-experiences-heading"
    >
      <div className="max-w-7xl mx-auto">
        <p className="text-xs uppercase tracking-[0.35em] text-gold-500 mb-3">On the estate</p>
        <h2 id="farm-experiences-heading" className="section-heading mb-4">
          Farm experiences &amp; celebrations
        </h2>
        <p className="text-forest-600 max-w-2xl mb-10 sm:mb-14 text-base sm:text-lg font-light">
          Beyond cottages—bonfires, learning walks, intimate weddings, and lawns meant for the moments you want
          to remember.
        </p>

        <ul className="grid gap-6 sm:gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {FARM_EXPERIENCES.map((exp) => (
            <li key={exp.slug}>
              <Link
                to={`/experiences/${exp.slug}`}
                className="group flex flex-col h-full bg-white border border-sand-200 overflow-hidden transition-shadow hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
              >
                <div className="aspect-[4/3] overflow-hidden bg-sand-200">
                  <img
                    src={exp.heroImage}
                    alt={exp.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="flex flex-col flex-1 p-5 sm:p-6">
                  <h3 className="font-display text-xl sm:text-2xl text-forest-950 mb-2 group-hover:text-forest-800">
                    {exp.title}
                  </h3>
                  <p className="text-sm text-forest-600 leading-relaxed flex-1">{exp.cardTeaser}</p>
                  <span className="mt-5 text-xs uppercase tracking-[0.22em] text-forest-800 border-b border-gold-400/80 self-start pb-0.5">
                    View details
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}