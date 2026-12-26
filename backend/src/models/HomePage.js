import mongoose from 'mongoose';

const galleryPhotoSchema = new mongoose.Schema(
  {
    src: { type: String, required: true },
    alt: { type: String, default: '' },
  },
  { _id: false }
);

const experienceSlideSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    video: { type: String, required: true },
    poster: String,
    posterFallback: String,
    link: { type: String, default: '/farm' },
  },
  { _id: false }
);

const showcaseSlideSchema = new mongoose.Schema(
  {
    video: { type: String, required: true },
    experienceSlug: { type: String, required: true },
    formTitle: { type: String, required: true },
    defaultMessage: { type: String, default: '' },
    topicLabel: { type: String, default: '' },
    videoAriaLabel: { type: String, default: '' },
  },
  { _id: false }
);

const homePageSchema = new mongoose.Schema(
  {
    heroVideo: { type: String, default: '/hero/hero-fresh.mov' },
    heroVideoAriaLabel: { type: String, default: 'Mashpi Farms hero video' },
    galleryTitle: { type: String, default: 'Gallery' },
    galleryPhotos: [galleryPhotoSchema],
    experiencesSectionTitle: { type: String, default: 'Experiences' },
    experiencesSlides: [experienceSlideSchema],
    showcaseSectionTitle: { type: String, default: 'Curated Experiences & Offerings' },
    showcaseSectionLead: { type: String, default: '' },
    showcaseSlides: [showcaseSlideSchema],
  },
  { timestamps: true }
);

export default mongoose.model('HomePage', homePageSchema);