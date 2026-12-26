import { Link } from 'react-router-dom';
import { SITE_ANNOUNCEMENT } from '../data/siteAnnouncement';

export function SiteAnnouncementBar() {
  if (!SITE_ANNOUNCEMENT.enabled) return null;

  return (
    <div className="site-announcement-bar" role="region" aria-label="Announcement">
      <p className="site-announcement-bar__inner">
        <span>{SITE_ANNOUNCEMENT.message}</span>
        <Link to={SITE_ANNOUNCEMENT.linkTo} className="site-announcement-bar__link">
          {SITE_ANNOUNCEMENT.linkLabel}
        </Link>
      </p>
    </div>
  );
}