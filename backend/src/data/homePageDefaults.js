/** Default home page CMS document (matches frontend static fallbacks). */
export function getHomePageDefaults() {
  return {
    heroVideo: '/hero/hero-fresh.mov',
    heroVideoAriaLabel: 'Mashpi Farms cottage amid greenery',
    galleryTitle: 'Gallery',
    galleryPhotos: [
      {
        src: '/images/brand-slideshow/brand-01-lounge.jpg',
        alt: 'Farm store and lounge shelves at Mashpi Farms',
      },
      {
        src: '/images/brand-slideshow/brand-02-bedroom.jpg',
        alt: 'Dining hall with wooden beams and lanterns at Mashpi Farms',
      },
      {
        src: '/images/philosophy-cottage.jpg',
        alt: 'Cottage exterior nestled in greenery at Mashpi Farms',
      },
      {
        src: '/images/brand-slideshow/brand-06-cottage.jpg',
        alt: 'Aerial view of cottages among the trees at Mashpi Farms',
      },
      {
        src: '/images/nature-walk.jpg',
        alt: 'Guests walking a hillside trail near Mashpi Farms',
      },
      {
        src: '/images/brand-slideshow/brand-06-pool-mural.jpg',
        alt: 'Poolside bar at dusk at Mashpi Farms',
      },
      {
        src: '/images/brand-slideshow/brand-04-pool.jpg',
        alt: 'Main dining pavilion interior at Mashpi Farms',
      },
      {
        src: '/images/home-photos/glass-bedroom.jpg',
        alt: 'Sunlit glass-walled cottage bedroom at Mashpi Farms',
      },
      {
        src: '/images/location-lawn.jpg',
        alt: 'Misty hills view from the farm',
      },
      {
        src: '/images/home-photos/pool-lounge.jpg',
        alt: 'Pool lounge and recreation space at Mashpi Farms',
      },
      {
        src: '/images/home-photos/buddha.jpg',
        alt: 'Buddha statue in the garden at Mashpi Farms',
      },
    ],
    experiencesSectionTitle: 'Experiences',
    experiencesSlides: [
      {
        id: 'meet-farm-animals',
        title: 'Meet the farm animals',
        description:
          'Ducks on the path, cows in the pasture, and quiet company with the creatures that share our seven-acre homestead.',
        video: '/videos/animal-farm.mov',
        poster: '/posters/meet-farm-animals.jpg',
        posterFallback: '/images/philosophy-cottage.jpg',
        link: '/farm',
      },
      {
        id: 'bonfire-night',
        title: 'Bonfire night',
        description:
          'Embers, cricket song, and slow conversation as the farm settles into the Karnataka night.',
        video: '/videos/bonfire-night.mov',
        poster: '/posters/bonfire-night.jpg',
        posterFallback: '/images/brand-slideshow/brand-01-lounge.jpg',
        link: '/farm',
      },
      {
        id: 'permaculture',
        title: 'Permaculture',
        description:
          'Walk the rows where soil, water, and canopy work together—and see how your meal begins.',
        video: '/videos/permaculture.mov',
        poster: '/posters/permaculture.jpg',
        posterFallback: '/images/nature-walk.jpg',
        link: '/farm',
      },
      {
        id: 'organic-farm-walk',
        title: 'Organic Farm Walk',
        description:
          'Follow laterite paths through papaya rows, kitchen gardens, and shaded woodland with a grower who explains how meals begin in the soil.',
        video: '/videos/walkway-nature.mov',
        poster: '/posters/organic-farm-walk.jpg',
        posterFallback: '/images/nature-walk.jpg',
        link: '/farm',
      },
    ],
    showcaseSectionTitle: 'Curated Experiences & Offerings',
    showcaseSectionLead:
      'From intimate vows and milestone birthdays to editorial shoots and lawn gatherings—Mashpi pairs working farmland, cottage stays, and quiet hospitality with scenic open country, an hour from Bengaluru.',
    showcaseSlides: [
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
    ],
  };
}