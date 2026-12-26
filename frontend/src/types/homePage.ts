export type HomeGalleryPhoto = {
  src: string;
  alt: string;
};

export type HomeExperienceSlide = {
  id: string;
  title: string;
  description: string;
  video: string;
  poster?: string;
  posterFallback?: string;
  link: string;
};

export type HomeShowcaseSlide = {
  video: string;
  experienceSlug: string;
  formTitle: string;
  defaultMessage: string;
  topicLabel: string;
  videoAriaLabel: string;
};

export type HomePageContent = {
  _id?: string;
  heroVideo: string;
  heroVideoAriaLabel: string;
  galleryTitle: string;
  galleryPhotos: HomeGalleryPhoto[];
  experiencesSectionTitle: string;
  experiencesSlides: HomeExperienceSlide[];
  showcaseSectionTitle: string;
  showcaseSectionLead: string;
  showcaseSlides: HomeShowcaseSlide[];
};