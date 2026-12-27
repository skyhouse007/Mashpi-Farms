import { MashpiResortThemeSections } from '../components/MashpiResortThemeSections';
import { MashpiResortViewerBlock } from '../components/MashpiResortViewerBlock';
import { MASHPI_RESORT_VIEWER_PHOTOS } from '../data/mashpiResortViewerPhotos';

export function MashpiResortPage() {
  const viewerPhotos = MASHPI_RESORT_VIEWER_PHOTOS;

  return (
    <>
      <MashpiResortViewerBlock photos={viewerPhotos} variant="page-hero" />
      <MashpiResortThemeSections includePool />
    </>
  );
}