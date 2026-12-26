type Props = {
  title: string;
  /** Set on the visible hero for the page (desktop mosaic); omit on mobile carousel to avoid duplicate ids. */
  headingId?: string;
};

export function CottageDetailHeroVideoOverlay({ title, headingId }: Props) {
  return (
    <div className="cottage-detail-hero-grid__video-scrim">
      <h1 id={headingId} className="cottage-detail-hero-grid__video-scrim-title m-0">
        <span className="cottage-detail-hero-grid__title-name">{title}</span>
      </h1>
    </div>
  );
}