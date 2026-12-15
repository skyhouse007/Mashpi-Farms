import { mediaUrl } from '../lib/mediaUrl';

export const TOGETHER_HEADING = 'Together, or all to yourself';

export const TOGETHER_BODY =
  'Swim in the pool. Gather around a board game. Find a peaceful corner under the trees. Come for a private stay, or bring your people for a meetup, a party or a celebration. Joy and stillness both have room here.';

export function TogetherAtMashpiSection() {
  return (
    <section className="section-pad bg-sand-50 border-t border-sand-200" aria-labelledby="together-at-mashpi-heading">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-16 items-center">
        <div>
          <h2 id="together-at-mashpi-heading" className="section-heading mb-6">
            {TOGETHER_HEADING}
          </h2>
          <p className="story-body">{TOGETHER_BODY}</p>
        </div>
        <img
          src={mediaUrl('/images/pool.jpg')}
          alt="Swimming pool and lawn at Mashpi Farms"
          className="w-full aspect-[4/3] object-cover shadow-lg"
        />
      </div>
    </section>
  );
}