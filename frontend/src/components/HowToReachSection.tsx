import {
  HOW_TO_REACH_TITLE_LINE,
  HOW_TO_REACH_TITLE_NAME,
  HOW_TO_REACH_MAPS_URL,
  HOW_TO_REACH_ROWS,
  type HowToReachRow,
} from '../data/howToReach';
import { HowToReachRouteMap } from './HowToReachRouteMap';

function DriveIcon() {
  return (
    <svg className="how-to-reach-section__row-icon" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 16v3M20 16v3M3 16h18v-4l-2-6H5l-2 6zM3 12h18M7 14h.01M17 14h.01"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PlaneIcon() {
  return (
    <svg className="how-to-reach-section__row-icon" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TrainIcon() {
  return (
    <svg className="how-to-reach-section__row-icon" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M7 3h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM5 10h14M9 14h.01M15 14h.01M8 21l2-4M16 21l-2-4"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    </svg>
  );
}

function RowIcon({ kind }: { kind: HowToReachRow['kind'] }) {
  if (kind === 'drive') return <DriveIcon />;
  if (kind === 'airport') return <PlaneIcon />;
  return <TrainIcon />;
}

function ReachInfoRow({ row, isLast }: { row: HowToReachRow; isLast: boolean }) {
  return (
    <div className={`how-to-reach-section__row${isLast ? ' how-to-reach-section__row--last' : ''}`}>
      <h3 className="how-to-reach-section__row-heading">
        <RowIcon kind={row.kind} />
        {row.label}
      </h3>
      <div className="how-to-reach-section__row-data">
        {row.items.map((item) => (
          <div key={item.name} className="how-to-reach-section__row-line">
            <span className="how-to-reach-section__row-place">
              {item.name}: {item.distance}
            </span>
            <span className="how-to-reach-section__row-duration">{item.duration}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HowToReachSection() {
  return (
    <section
      id="how-to-reach"
      className="how-to-reach-section section-pad home-scroll-target"
      aria-labelledby="how-to-reach-heading"
    >
      <div className="how-to-reach-section__inner max-w-[100rem] mx-auto">
        <div className="how-to-reach-section__map-col">
          <HowToReachRouteMap />
          <a
            href={HOW_TO_REACH_MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="how-to-reach-section__maps-cta"
          >
            OPEN IN GOOGLE MAPS
          </a>
        </div>

        <div className="how-to-reach-section__info-col">
          <h2 id="how-to-reach-heading" className="how-to-reach-section__heading font-display">
            {HOW_TO_REACH_TITLE_LINE}{' '}
            <span className="how-to-reach-section__heading-sub">{HOW_TO_REACH_TITLE_NAME}</span>
          </h2>
          <div className="how-to-reach-section__rows">
            {HOW_TO_REACH_ROWS.map((row, index) => (
              <ReachInfoRow key={row.id} row={row} isLast={index === HOW_TO_REACH_ROWS.length - 1} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}