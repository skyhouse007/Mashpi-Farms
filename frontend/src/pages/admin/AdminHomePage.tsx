import { useCallback, useEffect, useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import { getToken } from '../../auth';
import { api } from '../../api';
import { mergeHomePageContent } from '../../lib/mergeHomePageContent';
import { HOME_PAGE_FALLBACK } from '../../data/homePageFallback';
import type {
  HomeExperienceSlide,
  HomeGalleryPhoto,
  HomePageContent,
  HomeShowcaseSlide,
} from '../../types/homePage';
import { SiteImage, SiteVideo } from '../../components/SiteMedia';
import type { Cottage } from '../../types';
import { cottageDisplayName } from '../../data/cottagesFallback';

const MAX_IMAGE_BYTES = 2.5 * 1024 * 1024;
const MAX_VIDEO_BYTES = 500 * 1024 * 1024;

type UploadFolder = 'site/videos' | 'gallery' | 'site/posters' | 'site/images';

function fieldClass() {
  return 'mt-1 w-full rounded-lg border border-sand-300 bg-white px-3 py-2 text-sm text-forest-900';
}

function SectionCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-sand-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="font-display text-xl text-forest-950 mb-4">{title}</h2>
      {children}
    </section>
  );
}

export function AdminHomePage() {
  const token = getToken();
  const [content, setContent] = useState<HomePageContent>(HOME_PAGE_FALLBACK);
  const [cottages, setCottages] = useState<Cottage[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [imageKitReady, setImageKitReady] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [home, status, cottageList] = await Promise.all([
        api.adminGetHome(token).catch(() => null),
        api.adminUploadStatus(token).catch(() => ({ imageKit: false, maxFileBytes: 0 })),
        api.adminCottages(token).catch(() => []),
      ]);
      setContent(mergeHomePageContent(home));
      setImageKitReady(status.imageKit);
      setCottages(cottageList);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load home page content');
      setContent(HOME_PAGE_FALLBACK);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void load();
  }, [load]);

  async function uploadFile(
    key: string,
    file: File,
    folder: UploadFolder,
    onUrl: (url: string) => void,
  ) {
    if (!imageKitReady) {
      setError('ImageKit is not configured on the API. Set IMAGEKIT_* in backend/.env');
      return;
    }
    const isVideo = /^video\//.test(file.type);
    const limit = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
    if (file.size > limit) {
      setError(isVideo ? 'Video must be 500 MB or smaller.' : 'Image must be 2.5 MB or smaller.');
      return;
    }
    setUploadingKey(key);
    setError('');
    setMessage(isVideo ? 'Uploading video (converting to web MP4)…' : 'Uploading image…');
    try {
      const uploaded = await api.adminUploadFile(token, file, folder);
      onUrl(uploaded.url);
      setMessage('Upload complete. Click Save home page to publish.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setUploadingKey(null);
    }
  }

  function onPick(
    key: string,
    folder: UploadFolder,
    onUrl: (url: string) => void,
  ) {
    return (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (file) void uploadFile(key, file, folder, onUrl);
    };
  }

  async function save() {
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const saved = await api.adminUpdateHome(token, content);
      setContent(mergeHomePageContent(saved));
      setMessage('Home page content saved.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  function updateGalleryPhoto(index: number, patch: Partial<HomeGalleryPhoto>) {
    setContent((c) => {
      const next = c.galleryPhotos.map((p, i) => (i === index ? { ...p, ...patch } : p));
      return { ...c, galleryPhotos: next };
    });
  }

  function removeGalleryPhoto(index: number) {
    setContent((c) => ({
      ...c,
      galleryPhotos: c.galleryPhotos.filter((_, i) => i !== index),
    }));
  }

  function addGalleryPhoto() {
    setContent((c) => ({
      ...c,
      galleryPhotos: [...c.galleryPhotos, { src: '', alt: '' }],
    }));
  }

  function updateExperienceSlide(index: number, patch: Partial<HomeExperienceSlide>) {
    setContent((c) => {
      const next = c.experiencesSlides.map((s, i) => (i === index ? { ...s, ...patch } : s));
      return { ...c, experiencesSlides: next };
    });
  }

  function updateShowcaseSlide(index: number, patch: Partial<HomeShowcaseSlide>) {
    setContent((c) => {
      const next = c.showcaseSlides.map((s, i) => (i === index ? { ...s, ...patch } : s));
      return { ...c, showcaseSlides: next };
    });
  }

  if (loading) {
    return <p className="p-6 text-forest-600">Loading home page content…</p>;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:py-10 space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl text-forest-950">Home page content</h1>
          <p className="mt-1 text-sm text-forest-600">
            Hero, gallery, experiences carousel, and curated offerings. Videos and images upload to
            ImageKit when configured.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/" className="text-sm underline text-forest-700">
            View site
          </Link>
          <button
            type="button"
            disabled={saving}
            onClick={() => void save()}
            className="rounded-lg bg-forest-900 px-4 py-2 text-sm font-medium text-white hover:bg-forest-950 disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save home page'}
          </button>
        </div>
      </header>

      {!imageKitReady ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          ImageKit uploads are off until <code className="text-xs">IMAGEKIT_PRIVATE_KEY</code> and{' '}
          <code className="text-xs">IMAGEKIT_URL_ENDPOINT</code> are set on the API. You can still
          edit text and paste media URLs.
        </p>
      ) : null}

      {message ? (
        <p className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-900">
          {message}
        </p>
      ) : null}
      {error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
          {error}
        </p>
      ) : null}

      <SectionCard title="Hero video">
        <label className="block text-sm font-medium text-forest-800">
          Video URL or path
          <input
            className={fieldClass()}
            value={content.heroVideo}
            onChange={(e) => setContent({ ...content, heroVideo: e.target.value })}
          />
        </label>
        <label className="mt-3 block text-sm font-medium text-forest-800">
          Accessibility label
          <input
            className={fieldClass()}
            value={content.heroVideoAriaLabel}
            onChange={(e) => setContent({ ...content, heroVideoAriaLabel: e.target.value })}
          />
        </label>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <label className="cursor-pointer rounded-lg border border-sand-300 px-3 py-2 text-sm hover:bg-sand-50">
            {uploadingKey === 'hero' ? 'Uploading…' : 'Upload hero video'}
            <input
              type="file"
              accept="video/*"
              className="sr-only"
              onChange={onPick('hero', 'site/videos', (url) =>
                setContent((c) => ({ ...c, heroVideo: url })),
              )}
            />
          </label>
          {content.heroVideo ? (
            <div className="relative h-24 w-40 overflow-hidden rounded-md bg-forest-950">
              <SiteVideo src={content.heroVideo} className="h-full w-full object-cover" muted loop playsInline />
            </div>
          ) : null}
        </div>
      </SectionCard>

      <SectionCard title="Property gallery">
        <label className="block text-sm font-medium text-forest-800">
          Section title
          <input
            className={fieldClass()}
            value={content.galleryTitle}
            onChange={(e) => setContent({ ...content, galleryTitle: e.target.value })}
          />
        </label>
        <ul className="mt-4 space-y-4">
          {content.galleryPhotos.map((photo, index) => (
            <li
              key={`${photo.src}-${index}`}
              className="rounded-lg border border-sand-200 p-3 grid gap-3 sm:grid-cols-[6rem_1fr]"
            >
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded bg-sand-100">
                {photo.src ? (
                  <SiteImage src={photo.src} alt="" className="h-full w-full object-cover" />
                ) : null}
              </div>
              <div className="min-w-0 space-y-2">
                <input
                  className={fieldClass()}
                  placeholder="Image URL"
                  value={photo.src}
                  onChange={(e) => updateGalleryPhoto(index, { src: e.target.value })}
                />
                <input
                  className={fieldClass()}
                  placeholder="Alt text"
                  value={photo.alt}
                  onChange={(e) => updateGalleryPhoto(index, { alt: e.target.value })}
                />
                <div className="flex flex-wrap gap-2">
                  <label className="cursor-pointer rounded border border-sand-300 px-2 py-1 text-xs">
                    {uploadingKey === `gallery-${index}` ? 'Uploading…' : 'Upload image'}
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={onPick(`gallery-${index}`, 'gallery', (url) =>
                        updateGalleryPhoto(index, { src: url }),
                      )}
                    />
                  </label>
                  <button
                    type="button"
                    className="text-xs text-red-700 underline"
                    onClick={() => removeGalleryPhoto(index)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="mt-3 text-sm text-forest-800 underline"
          onClick={addGalleryPhoto}
        >
          Add gallery photo
        </button>
      </SectionCard>

      <SectionCard title="Experiences carousel">
        <label className="block text-sm font-medium text-forest-800">
          Section title (above carousel)
          <input
            className={fieldClass()}
            value={content.experiencesSectionTitle}
            onChange={(e) =>
              setContent({ ...content, experiencesSectionTitle: e.target.value })
            }
          />
        </label>
        <ul className="mt-4 space-y-6">
          {content.experiencesSlides.map((slide, index) => (
            <li key={slide.id} className="rounded-lg border border-sand-200 p-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-forest-500">
                Slide {index + 1}
              </p>
              <input
                className={fieldClass()}
                value={slide.title}
                onChange={(e) => updateExperienceSlide(index, { title: e.target.value })}
                placeholder="Title"
              />
              <textarea
                className={`${fieldClass()} min-h-[4rem]`}
                value={slide.description}
                onChange={(e) => updateExperienceSlide(index, { description: e.target.value })}
                placeholder="Description"
              />
              <input
                className={fieldClass()}
                value={slide.video}
                onChange={(e) => updateExperienceSlide(index, { video: e.target.value })}
                placeholder="Video URL"
              />
              <div className="flex flex-wrap gap-2">
                <label className="cursor-pointer rounded border border-sand-300 px-2 py-1 text-xs">
                  {uploadingKey === `exp-v-${index}` ? 'Uploading…' : 'Upload video'}
                  <input
                    type="file"
                    accept="video/*"
                    className="sr-only"
                    onChange={onPick(`exp-v-${index}`, 'site/videos', (url) =>
                      updateExperienceSlide(index, { video: url }),
                    )}
                  />
                </label>
                <label className="cursor-pointer rounded border border-sand-300 px-2 py-1 text-xs">
                  {uploadingKey === `exp-p-${index}` ? 'Uploading…' : 'Upload poster'}
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={onPick(`exp-p-${index}`, 'site/posters', (url) =>
                      updateExperienceSlide(index, { poster: url }),
                    )}
                  />
                </label>
              </div>
              <input
                className={fieldClass()}
                value={slide.poster ?? ''}
                onChange={(e) => updateExperienceSlide(index, { poster: e.target.value })}
                placeholder="Poster URL"
              />
            </li>
          ))}
        </ul>
      </SectionCard>

      <SectionCard title="Cottages showcase">
        <p className="text-sm text-forest-700 mb-3">
          Home cottage cards use each listing&apos;s hero video and cover image. Edit them under{' '}
          <Link to="/admin/cottages" className="underline">
            Cottages
          </Link>{' '}
          → Photo tour / hero video.
        </p>
        <ul className="space-y-2 text-sm">
          {cottages.map((c) => (
            <li key={c._id}>
              <Link to={`/admin/cottages/${c._id}/photo-tour`} className="text-forest-900 underline">
                {cottageDisplayName(c)}
              </Link>
              {c.heroVideo ? (
                <span className="text-forest-500"> — video set</span>
              ) : (
                <span className="text-amber-800"> — using default video</span>
              )}
            </li>
          ))}
        </ul>
      </SectionCard>

      <SectionCard title="Curated experiences & offerings">
        <label className="block text-sm font-medium text-forest-800">
          Heading
          <input
            className={fieldClass()}
            value={content.showcaseSectionTitle}
            onChange={(e) => setContent({ ...content, showcaseSectionTitle: e.target.value })}
          />
        </label>
        <label className="mt-3 block text-sm font-medium text-forest-800">
          Lead paragraph
          <textarea
            className={`${fieldClass()} min-h-[5rem]`}
            value={content.showcaseSectionLead}
            onChange={(e) => setContent({ ...content, showcaseSectionLead: e.target.value })}
          />
        </label>
        <ul className="mt-4 space-y-5">
          {content.showcaseSlides.map((slide, index) => (
            <li key={`${slide.experienceSlug}-${index}`} className="rounded-lg border border-sand-200 p-4 space-y-2">
              <p className="text-xs font-semibold uppercase text-forest-500">
                Carousel video {index + 1} ({slide.experienceSlug})
              </p>
              <input
                className={fieldClass()}
                value={slide.video}
                onChange={(e) => updateShowcaseSlide(index, { video: e.target.value })}
                placeholder="Video URL"
              />
              <label className="cursor-pointer inline-block rounded border border-sand-300 px-2 py-1 text-xs">
                {uploadingKey === `show-v-${index}` ? 'Uploading…' : 'Upload video'}
                <input
                  type="file"
                  accept="video/*"
                  className="sr-only"
                  onChange={onPick(`show-v-${index}`, 'site/videos', (url) =>
                    updateShowcaseSlide(index, { video: url }),
                  )}
                />
              </label>
              <input
                className={fieldClass()}
                value={slide.videoAriaLabel}
                onChange={(e) => updateShowcaseSlide(index, { videoAriaLabel: e.target.value })}
                placeholder="Video aria label"
              />
            </li>
          ))}
        </ul>
      </SectionCard>

      <footer>
        <button
          type="button"
          disabled={saving}
          onClick={() => void save()}
          className="rounded-lg bg-forest-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-forest-950 disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Save home page'}
        </button>
      </footer>
    </div>
  );
}