export const HOME_SHOWCASE_SECTION_TITLE = 'Curated Experiences & Offerings';

export const HOME_SHOWCASE_SECTION_LEAD =
  'From intimate vows and milestone birthdays to editorial shoots and lawn gatherings—Mashpi pairs working farmland, cottage stays, and quiet hospitality with scenic open country, an hour from Bengaluru.';

export type HomeShowcaseSlideConfig = {
  video: string;
  experienceSlug: string;
  formTitle: string;
  defaultMessage: string;
  topicLabel: string;
  videoAriaLabel: string;
};

export const HOME_SHOWCASE_SLIDES: HomeShowcaseSlideConfig[] = [
  {
    video: '/videos/mashpi-showcase-web.mp4',
    experienceSlug: 'intimate-weddings',
    formTitle: 'Intimate weddings at Mashpi',
    defaultMessage: "I'd like to know more about hosting an intimate wedding at Mashpi Farms.",
    topicLabel: 'Intimate wedding enquiry',
    videoAriaLabel: 'Intimate wedding atmosphere at Mashpi Farms',
  },
  {
    video: '/videos/photoshoot-showcase-web.mp4',
    experienceSlug: 'photoshoot-location',
    formTitle: 'Photoshoot at Mashpi',
    defaultMessage: "I'd like to enquire about hiring Mashpi Farms as a photoshoot location.",
    topicLabel: 'Photoshoot location enquiry',
    videoAriaLabel: 'Photoshoot locations at Mashpi Farms',
  },
  {
    video: '/videos/birthday-showcase-web.mp4',
    experienceSlug: 'birthday-on-the-farm',
    formTitle: 'Birthday on the farm',
    defaultMessage: "I'd like to plan a birthday celebration at Mashpi Farms.",
    topicLabel: 'Birthday celebration enquiry',
    videoAriaLabel: 'Birthday celebrations at Mashpi Farms',
  },
];