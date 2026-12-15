import { Link } from 'react-router-dom';
import { mediaUrl } from '../lib/mediaUrl';

export const THREE_WAYS_HEADING = 'Three ways to stay';

export const THREE_WAYS_COTTAGES = [
  {
    name: 'Mauna (ಮೌನ)',
    description:
      'a 1 BHK at the top of the farm, with full glass walls. Wake up with the landscape all around you.',
  },
  {
    name: 'Aranya (ಅರಣ್ಯ)',
    description:
      'a 1 BHK that opens onto a lush lawn, for slow tea and long conversations.',
  },
  {
    name: 'Tejasvi (ತೇಜಸ್ವಿ)',
    description: 'a 2 BHK for those who like their quiet shared.',
  },
];

export function ThreeWaysToStaySection() {
  return (
    <section className="section-pad bg-white border-t border-sand-200" aria-labelledby="three-ways-heading">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-16 items-center">
        <div>
          <h2 id="three-ways-heading" className="section-heading mb-6">
            {THREE_WAYS_HEADING}
          </h2>
          <ul className="space-y-5 story-body">
            {THREE_WAYS_COTTAGES.map((cottage) => (
              <li key={cottage.name}>
                <span className="font-normal font-display text-forest-900">{cottage.name}:</span>{' '}
                {cottage.description}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col items-stretch">
          <img
            src={mediaUrl('/images/philosophy-cottage.jpg')}
            alt="Mashpi Farms cottage surrounded by gardens"
            className="w-full aspect-[4/3] object-cover shadow-lg"
          />
          <Link to="/cottages" className="site-header-book mt-6 w-full justify-center">
            See cottages
          </Link>
        </div>
      </div>
    </section>
  );
}