# Experience slider posters

The home **Experiences** slider (`HomeExperiencesSliderSection`) expects a JPG poster for each slide, matched to the `poster` field in `src/data/homeExperiencesSlider.ts`.

## Add a poster

1. Export a still frame from your video (16:10 or 5:3 works well), or use a photograph from the same scene.
2. Save it here with the filename from `homeExperiencesSlider.ts`, for example:
   - `meet-farm-animals.jpg`
   - `bonfire-night.jpg`
   - `permaculture.jpg`
   - `organic-farm-walk.jpg`
3. Optional: set `posterFallback` to a site image under `/images/…` that is already on ImageKit, used if the poster URL 404s before upload.
4. Add or update a slide in `src/data/homeExperiencesSlider.ts`:

```ts
{
  id: 'my-experience',
  title: 'My Experience',
  description: 'Short paragraph for the left column.',
  video: '/videos/my-experience.mov',
  poster: '/posters/my-experience.jpg',
  link: '/farm',
}
```

## Video files

Put source videos in `public/videos/`. The site prefers pre-encoded `*-web.mp4` siblings (same basename) for production and ImageKit; see existing clips such as `animal-farm-web.mp4`.

## Optional CDN

On Vercel with `VITE_IMAGEKIT_URL_ENDPOINT` set, upload posters and videos to ImageKit under `mashpi/site/` so paths mirror `public/` (e.g. `posters/organic-farm-walk.jpg`).