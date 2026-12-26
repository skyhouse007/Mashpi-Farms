import { HOW_TO_REACH_TITLE_NAME } from '../data/howToReach';
import { MASHPI_LOGO_SRC } from './MapFarmMarker';

/** Route artboard from Main.dc.html design reference (viewBox 0 0 800 860). */
export function HowToReachRouteMap() {
  return (
    <svg
      className="how-to-reach-section__route-svg"
      viewBox="0 0 800 860"
      role="img"
      aria-label="Route map from Bengaluru to MashPi Farms via Doddaballapur and Gauribidanur"
    >
      <g fill="none" className="how-to-reach-section__route-paths" strokeLinejoin="round">
        <path d="M421 716 L424 586 L383 480 L363 388 L314 237 L333 60 L230 67" />
        <path d="M363 388 L576 241" />
        <path d="M424 586 L551 485 L557 435 L525 309 L576 241" />
      </g>

      <circle cx={314} cy={237} r={11} className="how-to-reach-section__route-node-halo" />
      <circle cx={314} cy={237} r={5} className="how-to-reach-section__route-node-core" />
      <circle cx={383} cy={480} r={11} className="how-to-reach-section__route-node-halo" />
      <circle cx={383} cy={480} r={5} className="how-to-reach-section__route-node-core" />
      <circle cx={424} cy={586} r={11} className="how-to-reach-section__route-node-halo" />
      <circle cx={424} cy={586} r={5} className="how-to-reach-section__route-node-core" />
      <circle cx={557} cy={435} r={11} className="how-to-reach-section__route-node-halo" />
      <circle cx={557} cy={435} r={5} className="how-to-reach-section__route-node-core" />
      <circle cx={525} cy={309} r={11} className="how-to-reach-section__route-node-halo" />
      <circle cx={525} cy={309} r={5} className="how-to-reach-section__route-node-core" />
      <circle cx={333} cy={60} r={14} className="how-to-reach-section__route-node-halo how-to-reach-section__route-node-halo--lg" />
      <circle cx={333} cy={60} r={8} className="how-to-reach-section__route-node-core how-to-reach-section__route-node-core--lg" />
      <circle cx={363} cy={388} r={14} className="how-to-reach-section__route-node-halo how-to-reach-section__route-node-halo--lg" />
      <circle cx={363} cy={388} r={8} className="how-to-reach-section__route-node-core how-to-reach-section__route-node-core--lg" />
      <circle cx={576} cy={241} r={14} className="how-to-reach-section__route-node-halo how-to-reach-section__route-node-halo--lg" />
      <circle cx={576} cy={241} r={8} className="how-to-reach-section__route-node-core how-to-reach-section__route-node-core--lg" />
      <circle cx={421} cy={716} r={14} className="how-to-reach-section__route-node-halo how-to-reach-section__route-node-halo--lg" />
      <circle cx={421} cy={716} r={8} className="how-to-reach-section__route-node-core how-to-reach-section__route-node-core--lg" />
      <circle cx={551} cy={485} r={14} className="how-to-reach-section__route-node-halo how-to-reach-section__route-node-halo--lg" />
      <circle cx={551} cy={485} r={8} className="how-to-reach-section__route-node-core how-to-reach-section__route-node-core--lg" />

      <defs>
        <clipPath id="how-to-reach-mashpi-logo-clip">
          <circle cx={230} cy={67} r={29} />
        </clipPath>
      </defs>
      <circle cx={230} cy={67} r={46} className="how-to-reach-section__route-dest-outer" />
      <circle cx={230} cy={67} r={31} className="how-to-reach-section__route-dest-inner" />
      <image
        href={MASHPI_LOGO_SRC}
        x={188}
        y={25}
        width={84}
        height={84}
        preserveAspectRatio="xMidYMid meet"
        clipPath="url(#how-to-reach-mashpi-logo-clip)"
        className="how-to-reach-section__route-logo"
      />

      <text x={230} y={132} textAnchor="middle" className="how-to-reach-section__route-destination-name">
        {HOW_TO_REACH_TITLE_NAME}
      </text>
      <text x={333} y={34} textAnchor="middle" className="how-to-reach-section__route-label how-to-reach-section__route-label--major">
        Gauribidanur
      </text>
      <text x={384} y={393} textAnchor="start" className="how-to-reach-section__route-label how-to-reach-section__route-label--major">
        Doddaballapura
      </text>
      <text x={576} y={216} textAnchor="middle" className="how-to-reach-section__route-label how-to-reach-section__route-label--major">
        Chikkaballapura
      </text>
      <text x={399} y={722} textAnchor="end" className="how-to-reach-section__route-label how-to-reach-section__route-label--major">
        Bengaluru
      </text>
      <text x={573} y={490} textAnchor="start" className="how-to-reach-section__route-label how-to-reach-section__route-label--major">
        Kempegowda Airport
      </text>
      <text x={296} y={242} textAnchor="end" className="how-to-reach-section__route-label how-to-reach-section__route-label--minor">
        Makalidurga
      </text>
      <text x={400} y={485} textAnchor="start" className="how-to-reach-section__route-label how-to-reach-section__route-label--minor">
        Rajanukunte
      </text>
      <text x={442} y={591} textAnchor="start" className="how-to-reach-section__route-label how-to-reach-section__route-label--minor">
        Yelahanka
      </text>
      <text x={574} y={440} textAnchor="start" className="how-to-reach-section__route-label how-to-reach-section__route-label--minor">
        Devanahalli
      </text>
      <text x={508} y={314} textAnchor="end" className="how-to-reach-section__route-label how-to-reach-section__route-label--minor">
        Nandi Hills
      </text>
    </svg>
  );
}