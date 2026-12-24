import { mediaUrl } from '../lib/mediaUrl';

const MASHPI_LOGO_SRC = mediaUrl('/mashpi-logo.png?v=3');

export function CottageHostedByRow() {
  return (
    <div className="cottage-hosted-by-row">
      <div className="cottage-hosted-by-row__avatar">
        <img
          src={MASHPI_LOGO_SRC}
          alt=""
          className="cottage-hosted-by-row__logo"
          width={40}
          height={40}
          decoding="async"
        />
      </div>
      <p className="cottage-hosted-by-row__text">
        Hosted by <span className="cottage-hosted-by-row__name">Mashpi Farms</span>
      </p>
    </div>
  );
}