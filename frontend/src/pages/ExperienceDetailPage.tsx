import { Link, useParams } from 'react-router-dom';
import { getExperienceBySlug } from '../data/farmExperiences';
import { whatsappHref } from '../data/contact';

export function ExperienceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const experience = slug ? getExperienceBySlug(slug) : undefined;

  if (!experience) {
    return (
      <div className="section-pad max-w-3xl mx-auto">
        <p className="text-forest-700">We could not find that experience.</p>
        <Link to="/" className="btn-primary mt-6 inline-block">
          Back to home
        </Link>
      </div>
    );
  }

  const enquiryHref = whatsappHref(
    `Hello, I'd like to enquire about ${experience.whatsappTopic}.`
  );

  return (
    <>
      <section className="relative h-[min(50vh,480px)] min-h-[260px] sm:min-h-[380px]">
        <img
          src={experience.heroImage}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950/85 via-forest-950/35 to-forest-950/20" />
        <div className="relative h-full flex flex-col justify-end section-pad max-w-7xl mx-auto">
          <Link to="/#farm-experiences" className="text-sand-200/80 text-sm mb-4 hover:text-gold-400">
            ← Farm experiences
          </Link>
          <h1 className="heading-display text-sand-50">{experience.title}</h1>
          <p className="text-base sm:text-xl text-sand-100/90 mt-3 font-display italic max-w-2xl">
            {experience.tagline}
          </p>
        </div>
      </section>

      <section className="section-pad max-w-7xl mx-auto grid lg:grid-cols-3 gap-10 lg:gap-16">
        <div className="lg:col-span-2 space-y-8">
          <p className="text-forest-700 leading-relaxed text-lg font-light">{experience.intro}</p>
          {experience.body.map((paragraph) => (
            <p key={paragraph.slice(0, 40)} className="text-forest-700 leading-relaxed">
              {paragraph}
            </p>
          ))}

          <div>
            <h2 className="font-display text-2xl sm:text-3xl text-forest-950 mb-4">What to expect</h2>
            <ul className="space-y-3">
              {experience.highlights.map((item) => (
                <li key={item} className="flex gap-3 text-forest-700">
                  <span className="text-gold-500 shrink-0">◆</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <aside className="lg:sticky lg:top-40 h-fit bg-forest-900 text-sand-100 p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-xs uppercase tracking-widest text-gold-400 mb-3">Ideal for</h2>
            <ul className="space-y-2 text-sm text-sand-100/90">
              {experience.idealFor.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <p className="text-sm text-sand-200/80 leading-relaxed">
            Dates, pricing, and capacity change with season. Tell us your group size and preferred month—we
            will reply with availability.
          </p>
          <a href={enquiryHref} target="_blank" rel="noopener noreferrer" className="btn-primary w-full text-center">
            Enquire on WhatsApp
          </a>
          <Link to="/cottages" className="block text-center text-xs uppercase tracking-widest text-gold-400 hover:text-gold-300">
            Book a cottage stay
          </Link>
        </aside>
      </section>
    </>
  );
}