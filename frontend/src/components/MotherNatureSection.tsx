import { mediaUrl } from '../lib/mediaUrl';

export const MOTHER_NATURE_HEADING = 'Space to lose yourself in Mother Nature';

export const MOTHER_NATURE_PARAGRAPHS = [
  'Step outside and keep walking. There is open land all around, with no walls closing in and no horns calling you back. Wander among the trees and the organic fields, feel the earth under your feet, and follow a birdsong just to see where it comes from. Sit on the grass and watch the sky change its colours.',
  'Here, you can happily get lost in Mother Nature, and somewhere along the way, find yourself again.',
];

export function MotherNatureSection() {
  return (
    <section
      className="section-pad bg-white border-t border-sand-200"
      aria-labelledby="mother-nature-heading"
    >
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-16 items-center">
        <div>
          <h2 id="mother-nature-heading" className="section-heading mb-6">
            {MOTHER_NATURE_HEADING}
          </h2>
          <div className="space-y-4 story-body">
            {MOTHER_NATURE_PARAGRAPHS.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </div>
        <img
          src={mediaUrl('/images/nature-walk.jpg')}
          alt="Tree-lined path through the gardens at Mashpi Farms"
          className="w-full aspect-[4/3] object-cover shadow-lg"
        />
      </div>
    </section>
  );
}