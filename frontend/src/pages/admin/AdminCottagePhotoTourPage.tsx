import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getToken } from '../../auth';
import { api } from '../../api';
import type { Cottage, CottagePhotoTourCategory } from '../../types';
import {
  cottageDisplayName,
  cottageGalleryPaths,
  getCottageBySlug,
  normalizeCottage,
  resolveCottageHeroVideo,
  cottageHeroVideoPath,
} from '../../data/cottagesFallback';
import { SiteVideo } from '../../components/SiteMedia';
import { imageKitPlaybackVideoUrl } from '../../lib/mediaUrl';
import {
  cottagePhotoTourSections,
  photoTourSectionsToCategories,
  type CottagePhotoTourSection,
} from '../../data/cottagePhotoTour';
import { SiteImage } from '../../components/SiteMedia';

const MAX_IMAGE_BYTES = 2.5 * 1024 * 1024;
const MAX_VIDEO_BYTES = 500 * 1024 * 1024;
const MAX_VIDEO_MB = Math.round(MAX_VIDEO_BYTES / (1024 * 1024));

function uniquePaths(paths: (string | undefined)[]) {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const p of paths) {
    if (!p || seen.has(p)) continue;
    seen.add(p);
    out.push(p);
  }
  return out;
}

function newCategoryId(title: string) {
  const base =
    title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'room';
  return `${base}-${Date.now().toString(36)}`;
}

/** Match cottage detail page media (normalize Mauna / Tejasvi galleries). */
function cottageForPhotoTourAdmin(raw: Cottage): Cottage {
  const normalized = normalizeCottage(raw) as Cottage;
  if (normalized.slug === 'lake-house' || normalized.slug === 'canopy-villa') {
    return { ...normalized, heroVideo: raw.heroVideo };
  }
  const fallback = getCottageBySlug(raw.slug);
  const gallery = normalized.gallery?.length ? normalized.gallery : (fallback?.gallery ?? []);
  const heroImage = normalized.heroImage?.trim() || fallback?.heroImage;
  return { ...normalized, heroImage, gallery, heroVideo: raw.heroVideo };
}

function photoFileName(path: string) {
  return path.split('/').pop()?.split('?')[0] ?? path;
}

function reorder<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return list;
  const next = list.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function AdminCottagePhotoTourPage() {
  const { cottageId } = useParams<{ cottageId: string }>();
  const navigate = useNavigate();
  const token = getToken();

  const [cottage, setCottage] = useState<Cottage | null>(null);
  const [categories, setCategories] = useState<CottagePhotoTourCategory[]>([]);
  const [gallery, setGallery] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [videoUploading, setVideoUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [pickerCategoryId, setPickerCategoryId] = useState<string | null>(null);
  const [heroVideo, setHeroVideo] = useState('');
  const [canSaveAdmin, setCanSaveAdmin] = useState(true);

  const [savedCategories, setSavedCategories] = useState<CottagePhotoTourCategory[]>([]);

  const savedCategoryCount = savedCategories.length;

  const imagePool = useMemo(
    () => (cottage ? uniquePaths([cottage.heroImage, ...gallery, ...categories.flatMap((c) => c.photos)]) : []),
    [cottage, gallery, categories],
  );

  const liveGuestSections = useMemo((): CottagePhotoTourSection[] => {
    if (!cottage) return [];
    const photos = cottageGalleryPaths({ heroImage: cottage.heroImage, gallery });
    const admin = savedCategories.length ? savedCategories : null;
    return cottagePhotoTourSections(cottage.slug, photos, admin);
  }, [cottage, gallery, savedCategories]);

  const draftGuestSections = useMemo((): CottagePhotoTourSection[] => {
    if (!cottage || !categories.length) return [];
    const photos = cottageGalleryPaths({ heroImage: cottage.heroImage, gallery });
    return cottagePhotoTourSections(cottage.slug, photos, categories);
  }, [cottage, gallery, categories]);

  const load = useCallback(async () => {
    if (!cottageId) return;
    setLoading(true);
    setError('');
    try {
      const list = await api.adminCottages(token);
      const found = list.find((c) => c._id === cottageId) ?? null;
      if (!found) {
        setError('Cottage not found.');
        setCottage(null);
        return;
      }
      const merged = cottageForPhotoTourAdmin(found);
      setCottage(merged);
      setGallery(merged.gallery ?? []);
      setHeroVideo(found.heroVideo?.trim() || cottageHeroVideoPath(merged.slug));

      const sorted = [...(found.photoTourCategories ?? [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      setCanSaveAdmin(true);
      if (sorted.length) {
        setCategories(sorted);
        setSavedCategories(sorted);
      } else {
        const photos = cottageGalleryPaths(merged);
        const live = cottagePhotoTourSections(merged.slug, photos, null);
        const draft = photoTourSectionsToCategories(live);
        setCategories(draft);
        setSavedCategories([]);
      }
    } catch (adminErr) {
      try {
        const publicList = await api.getCottages();
        const found = publicList.find((c) => c._id === cottageId) ?? null;
        if (found) {
          const merged = cottageForPhotoTourAdmin(found);
          setCottage(merged);
          setGallery(merged.gallery ?? []);
          setHeroVideo(found.heroVideo?.trim() || cottageHeroVideoPath(merged.slug));
          const photos = cottageGalleryPaths(merged);
          const live = cottagePhotoTourSections(merged.slug, photos, found.photoTourCategories);
          const draft =
            found.photoTourCategories?.length
              ? [...found.photoTourCategories].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
              : photoTourSectionsToCategories(live);
          setCategories(draft);
          setSavedCategories(found.photoTourCategories ?? []);
          setCanSaveAdmin(false);
          setError(
            'Admin API unavailable — sign in at /admin to save. Showing cottage data from the public API.',
          );
          return;
        }
      } catch {
        /* fall through */
      }
      setError(adminErr instanceof Error ? adminErr.message : 'Could not load cottage');
      setCottage(null);
    } finally {
      setLoading(false);
    }
  }, [cottageId, token]);

  useEffect(() => {
    load();
  }, [load]);

  function addCategory() {
    const order = categories.length;
    setCategories((prev) => [
      ...prev,
      { id: newCategoryId('gallery'), title: 'New category', photos: [], order },
    ]);
  }

  function updateCategory(id: string, patch: Partial<CottagePhotoTourCategory>) {
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }

  function removeCategory(id: string) {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }

  function moveCategory(index: number, direction: -1 | 1) {
    setCategories((prev) => reorder(prev, index, index + direction));
  }

  function removePhoto(categoryId: string, photo: string) {
    setCategories((prev) =>
      prev.map((c) => {
        if (c.id !== categoryId) return c;
        const photos = c.photos.filter((p) => p !== photo);
        const coverImage = c.coverImage === photo ? photos[0] : c.coverImage;
        return { ...c, photos, coverImage };
      }),
    );
  }

  function addPhotoToCategory(categoryId: string, photo: string, keepPickerOpen = false) {
    setCategories((prev) =>
      prev.map((c) => {
        if (c.id !== categoryId || c.photos.includes(photo)) return c;
        const photos = [...c.photos, photo];
        return { ...c, photos, coverImage: c.coverImage ?? photo };
      }),
    );
    if (!keepPickerOpen) setPickerCategoryId(null);
  }

  function addManyPhotosToCategory(categoryId: string, photos: string[]) {
    let added = 0;
    setCategories((prev) =>
      prev.map((c) => {
        if (c.id !== categoryId) return c;
        const next = [...c.photos];
        for (const photo of photos) {
          if (!next.includes(photo)) {
            next.push(photo);
            added += 1;
          }
        }
        return { ...c, photos: next, coverImage: c.coverImage ?? next[0] };
      }),
    );
    if (added > 0) {
      setMessage(`Added ${added} photo${added !== 1 ? 's' : ''} to the category. Save photo tour when ready.`);
      setError('');
    }
    setPickerCategoryId(null);
  }

  function movePhoto(categoryId: string, photoIndex: number, direction: -1 | 1) {
    setCategories((prev) =>
      prev.map((c) => {
        if (c.id !== categoryId) return c;
        const photos = reorder(c.photos, photoIndex, photoIndex + direction);
        return { ...c, photos };
      }),
    );
  }

  function removeListingPhoto(path: string) {
    if (!cottage) return;
    const current = cottageGalleryPaths({ heroImage: cottage.heroImage, gallery });
    if (current.length <= 1) {
      setError('Keep at least one photo on the listing.');
      return;
    }
    const next = current.filter((p) => p !== path);
    setCategories((prev) =>
      prev.map((c) => {
        const photos = c.photos.filter((p) => p !== path);
        const coverImage = c.coverImage === path ? photos[0] : c.coverImage;
        return { ...c, photos, coverImage };
      }),
    );
    setGallery(next);
    setCottage({ ...cottage, heroImage: next[0], gallery: next });
    setMessage('Photo removed from listing (not saved until you click Save photo tour).');
    setError('');
  }

  function clearHeroVideo() {
    setHeroVideo('');
    setMessage('Hero video reset to cottage default. Save photo tour to apply.');
  }

  async function onVideoUpload(file: File) {
    if (file.size > MAX_VIDEO_BYTES) {
      setError(`Video must be ${MAX_VIDEO_MB} MB or smaller.`);
      return;
    }
    if (!canSaveAdmin) {
      setError('Sign in at /admin with the API running to upload.');
      return;
    }
    setVideoUploading(true);
    setError('');
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    setMessage(
      `Uploading ${sizeMb} MB and converting to web MP4 (1280p). Large clips can take several minutes—keep this tab open.`,
    );
    try {
      const uploaded = await api.adminUploadFile(token, file, 'site/videos');
      setHeroVideo(uploaded.url);
      setMessage(
        'Hero video uploaded (saved as MP4 on ImageKit). Click Save photo tour to publish on the listing.',
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Video upload failed');
    } finally {
      setVideoUploading(false);
    }
  }

  async function onUpload(file: File, targetCategoryId: string | null) {
    if (file.size > MAX_IMAGE_BYTES) {
      setError('Image must be 2.5 MB or smaller.');
      return;
    }
    setUploading(true);
    setError('');
    try {
      const uploaded = await api.adminUploadFile(token, file, 'gallery');
      const nextGallery = gallery.includes(uploaded.url) ? gallery : [...gallery, uploaded.url];
      setGallery(nextGallery);
      setCottage((c) => (c ? { ...c, gallery: nextGallery } : c));
      if (targetCategoryId) addPhotoToCategory(targetCategoryId, uploaded.url);
      setMessage('Image uploaded.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  }

  async function save() {
    if (!cottage || !canSaveAdmin) return;
    setSaving(true);
    setMessage('');
    setError('');
    const tourPhotos = categories.flatMap((c) => c.photos);
    const mergedGallery = uniquePaths([...(gallery ?? []), ...tourPhotos]);
    const withOrder = categories.map((c, i) => ({ ...c, order: i }));

    try {
      const updated = await api.updateCottage(token, cottage._id, {
        heroImage: cottage.heroImage,
        gallery: mergedGallery,
        photoTourCategories: withOrder,
        heroVideo: heroVideo.trim() || undefined,
      });
      const merged = cottageForPhotoTourAdmin(updated);
      setCottage(merged);
      setGallery(merged.gallery ?? mergedGallery);
      const saved = [...(updated.photoTourCategories ?? withOrder)].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      setCategories(saved);
      setSavedCategories(saved);
      setMessage('Photo tour saved. Changes appear on the cottage listing.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-forest-600">Loading photo tour…</p>;
  }

  if (!cottage) {
    return (
      <div>
        <p className="text-sm text-red-700 mb-4">{error || 'Cottage not found.'}</p>
        <p className="text-sm text-forest-600 mb-4">
          Ensure the backend is running: <code className="text-xs bg-sand-100 px-1">cd backend && npm run dev</code>{' '}
          (port 5000). Restart the frontend dev server after pulling so the <code className="text-xs">/api</code> proxy
          is active.
        </p>
        <button
          type="button"
          className="text-sm font-semibold text-forest-900 underline mr-4"
          onClick={() => void load()}
        >
          Retry
        </button>
        <Link to="/admin/cottages" className="text-sm font-semibold underline text-forest-900">
          Back to cottages
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      <p className="mb-4">
        <Link to="/admin/cottages" className="text-sm font-medium text-forest-700 hover:text-forest-950 underline">
          ← Cottages
        </Link>
      </p>

      <h1 className="font-display text-3xl text-forest-950 mb-1">Photo tour</h1>
      <p className="text-sm text-forest-600 mb-2">
        {cottageDisplayName(cottage)} · slug <code className="text-xs bg-sand-100 px-1">{cottage.slug}</code>
      </p>
      <p className="text-sm text-forest-600 mb-6">
        {savedCategoryCount > 0 ? (
          <>
            <strong className="text-forest-900">{savedCategoryCount} saved categories</strong> on the listing. Edit
            below and save.
          </>
        ) : (
          <>
            Using the <strong className="text-forest-900">same default tour as the website</strong> ({liveGuestSections.length}{' '}
            categories) in the editor below — click <strong className="font-semibold">Save photo tour</strong> to persist.
          </>
        )}
      </p>

      {message && <p className="text-sm text-forest-700 mb-3">{message}</p>}
      {error && <p className="text-sm text-red-700 mb-3">{error}</p>}

      <CurrentListingPanel
        cottage={cottage}
        gallery={gallery}
        heroVideo={heroVideo}
        onHeroVideoChange={setHeroVideo}
        liveSections={liveGuestSections}
        onImportTour={() => {
          const imported = photoTourSectionsToCategories(liveGuestSections);
          setCategories(imported);
          setMessage('Imported current guest tour into the editor. Review and click Save photo tour.');
        }}
        canImport={liveGuestSections.length > 0 && savedCategoryCount === 0}
        onUpload={(file) => onUpload(file, null)}
        uploading={uploading}
        onVideoUpload={onVideoUpload}
        videoUploading={videoUploading}
        canUpload={canSaveAdmin}
        onRemoveListingPhoto={removeListingPhoto}
        onClearHeroVideo={clearHeroVideo}
        defaultHeroVideo={cottageHeroVideoPath(cottage.slug)}
        photoCategories={categories}
        onAddPhotoToCategory={(categoryId, photo) => addPhotoToCategory(categoryId, photo, true)}
      />

      <PhotoTourCategoriesEditor
        categories={categories}
        listingPhotos={cottageGalleryPaths({ heroImage: cottage.heroImage, gallery })}
        imagePool={imagePool}
        onAddManyPhotos={addManyPhotosToCategory}
        onAddCategory={addCategory}
        onUpdateCategory={updateCategory}
        onRemoveCategory={removeCategory}
        onMoveCategory={moveCategory}
        onRemovePhoto={removePhoto}
        onMovePhoto={movePhoto}
        onSetCover={(id, cover) => updateCategory(id, { coverImage: cover })}
        onOpenPicker={setPickerCategoryId}
        pickerCategoryId={pickerCategoryId}
        onClosePicker={() => setPickerCategoryId(null)}
        onPickPhoto={addPhotoToCategory}
        onUpload={onUpload}
        uploading={uploading}
        draftGuestSections={draftGuestSections}
      />

      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          className="admin-nav-link--active px-5 py-2.5 text-sm font-semibold disabled:opacity-50"
          onClick={save}
          disabled={saving || uploading || !canSaveAdmin}
          title={!canSaveAdmin ? 'Sign in at /admin with the API running to save' : undefined}
        >
          {saving ? 'Saving…' : 'Save photo tour'}
        </button>
        <button
          type="button"
          className="px-5 py-2.5 text-sm font-semibold border border-sand-200 bg-white text-forest-800"
          onClick={() => navigate(`/cottages/${cottage.slug}`)}
        >
          Preview listing
        </button>
      </div>
    </div>
  );
}

function CurrentListingPanel({
  cottage,
  gallery,
  heroVideo,
  onHeroVideoChange,
  liveSections,
  onImportTour,
  canImport,
  onUpload,
  uploading,
  onVideoUpload,
  videoUploading,
  canUpload,
  onRemoveListingPhoto,
  onClearHeroVideo,
  defaultHeroVideo,
  photoCategories,
  onAddPhotoToCategory,
}: {
  cottage: Cottage;
  gallery: string[];
  heroVideo: string;
  onHeroVideoChange: (value: string) => void;
  liveSections: CottagePhotoTourSection[];
  onImportTour: () => void;
  canImport: boolean;
  onUpload: (file: File) => void;
  uploading: boolean;
  onVideoUpload: (file: File) => void;
  videoUploading: boolean;
  canUpload: boolean;
  onRemoveListingPhoto: (path: string) => void;
  onClearHeroVideo: () => void;
  defaultHeroVideo: string;
  photoCategories: CottagePhotoTourCategory[];
  onAddPhotoToCategory: (categoryId: string, photo: string) => void;
}) {
  const videoPreviewSrc =
    imageKitPlaybackVideoUrl(heroVideo || defaultHeroVideo) || heroVideo || defaultHeroVideo;
  const listingPhotos = cottageGalleryPaths({ heroImage: cottage.heroImage, gallery });
  const mosaicThumbs = listingPhotos.slice(0, 4);

  return (
    <section className="mb-10 space-y-6 bg-white border border-sand-200 p-4 sm:p-5">
      <h2 className="text-xs font-semibold uppercase tracking-widest text-forest-600 m-0">
        Listing hero (matches cottage page)
      </h2>

      <p className="text-sm text-forest-600 m-0">
        Desktop hero uses <strong className="text-forest-900">video</strong> plus up to{' '}
        <strong className="text-forest-900">4</strong> mosaic thumbnails. Photo tour categories below match what guests
        see in <em>Show all photos</em>.
      </p>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-forest-600 m-0">Hero video</p>
          <div className="aspect-[4/3] max-h-48 rounded-lg border border-sand-200 overflow-hidden bg-black">
            <SiteVideo
              src={videoPreviewSrc}
              className="w-full h-full object-cover"
              muted
              loop
              playsInline
              autoPlay
              controls
            />
          </div>
          <label className="block text-xs text-forest-700">
            Video path or URL
            <input
              type="text"
              value={heroVideo}
              onChange={(e) => onHeroVideoChange(e.target.value)}
              className="mt-1 w-full border border-sand-200 px-2 py-1.5 text-sm font-mono text-forest-950"
              placeholder={cottageHeroVideoPath(cottage.slug)}
            />
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <label
              className={`text-sm font-semibold border border-sand-200 bg-white px-3 py-2 ${
                canUpload ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'
              }`}
            >
              {videoUploading ? 'Converting…' : 'Upload video'}
              <input
                type="file"
                accept="video/mp4,video/quicktime,video/webm,video/*"
                className="sr-only"
                disabled={videoUploading || !canUpload}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onVideoUpload(file);
                  e.target.value = '';
                }}
              />
            </label>
            <span className="text-[0.65rem] text-forest-500">
              MOV/MP4 · converted to web MP4 on upload · ImageKit · max {MAX_VIDEO_MB} MB
            </span>
            <button
              type="button"
              className="text-sm font-semibold border border-red-200 text-red-800 bg-white px-3 py-2 disabled:opacity-50"
              disabled={!heroVideo.trim()}
              onClick={onClearHeroVideo}
            >
              Remove custom video
            </button>
          </div>
          <p className="text-[0.65rem] text-forest-500 m-0">
            Live on listing: {resolveCottageHeroVideo({ slug: cottage.slug, heroVideo })}
            {!heroVideo.trim() ? ` (default: ${defaultHeroVideo})` : null}
          </p>
        </div>

        <div className="min-w-0 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-forest-600 m-0">Mosaic thumbnails (first 4)</p>
          <ul className="grid grid-cols-2 gap-2">
            {mosaicThumbs.map((src, i) => (
              <li key={src} className="min-w-0">
                <GalleryPhotoTile
                  src={src}
                  label={`Mosaic ${i + 1} · ${photoFileName(src)}`}
                  onRemove={() => onRemoveListingPhoto(src)}
                />
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-sand-200 pt-4 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-forest-600 m-0">Full gallery ({listingPhotos.length} photos)</p>
        <div className="min-w-0">
          <ul className="grid grid-cols-3 sm:grid-cols-5 gap-2">
            {listingPhotos.map((src, i) => (
              <li key={`${src}-${i}`} className="min-w-0">
                <GalleryPhotoTile
                  src={src}
                  label={`${i < 4 ? `Mosaic ${i + 1} · ` : ''}${photoFileName(src)}`}
                  onRemove={() => onRemoveListingPhoto(src)}
                  square
                  categoryOptions={photoCategories.map((c) => ({ id: c.id, title: c.title }))}
                  onAddToCategory={(categoryId) => onAddPhotoToCategory(categoryId, src)}
                />
              </li>
            ))}
          </ul>
          <label className="mt-3 inline-flex text-sm font-semibold border border-sand-200 bg-sand-50 px-3 py-2 cursor-pointer">
            {uploading ? 'Uploading…' : 'Upload to gallery'}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUpload(file);
                e.target.value = '';
              }}
            />
          </label>
        </div>
      </div>

      <div className="border-t border-sand-200 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <h3 className="text-sm font-semibold text-forest-950 m-0">Guest photo tour (live preview)</h3>
          {canImport && (
            <button
              type="button"
              className="text-sm font-semibold text-forest-900 underline underline-offset-2"
              onClick={onImportTour}
            >
              Import into editor
            </button>
          )}
        </div>
        {liveSections.length === 0 ? (
          <p className="text-sm text-forest-600 m-0">No photos available for a photo tour yet. Upload images above.</p>
        ) : (
          <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {liveSections.map((section) => {
              const cover = section.coverImage ?? section.photoPaths[0];
              return (
                <li key={section.id} className="border border-sand-200 rounded-lg overflow-hidden bg-sand-50">
                  {cover ? (
                    <SiteImage src={cover} alt="" className="w-full aspect-[4/3] object-cover" />
                  ) : (
                    <div className="aspect-[4/3] bg-sand-200" />
                  )}
                  <div className="p-2">
                    <p className="text-xs font-semibold text-forest-950 m-0">{section.title}</p>
                    <p className="text-[0.65rem] text-forest-600 m-0 mt-0.5">
                      {section.photoPaths.length} photo{section.photoPaths.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

function GalleryPhotoTile({
  src,
  label,
  onRemove,
  square,
  categoryOptions,
  onAddToCategory,
}: {
  src: string;
  label: string;
  onRemove: () => void;
  square?: boolean;
  categoryOptions?: { id: string; title: string }[];
  onAddToCategory?: (categoryId: string) => void;
}) {
  return (
    <div className="group relative">
      <SiteImage
        src={src}
        alt=""
        className={`w-full object-cover rounded border border-sand-200 ${square ? 'aspect-square' : 'aspect-[4/3]'}`}
      />
      <button
        type="button"
        className="absolute top-1 right-1 rounded bg-black/70 px-1.5 py-0.5 text-[0.65rem] font-semibold text-white opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
        onClick={onRemove}
      >
        Remove
      </button>
      {categoryOptions?.length && onAddToCategory ? (
        <select
          className="mt-1 w-full text-[0.65rem] border border-sand-200 bg-white rounded px-1 py-0.5"
          aria-label={`Add ${label} to photo tour category`}
          defaultValue=""
          onChange={(e) => {
            const id = e.target.value;
            if (id) onAddToCategory(id);
            e.target.value = '';
          }}
        >
          <option value="">Add to category…</option>
          {categoryOptions.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
      ) : null}
      <p className="text-[0.6rem] text-forest-500 m-0 mt-0.5 truncate" title={src}>
        {label}
      </p>
    </div>
  );
}

function PhotoTourCategoriesEditor({
  categories,
  listingPhotos,
  imagePool,
  onAddManyPhotos,
  onAddCategory,
  onUpdateCategory,
  onRemoveCategory,
  onMoveCategory,
  onRemovePhoto,
  onMovePhoto,
  onSetCover,
  onOpenPicker,
  pickerCategoryId,
  onClosePicker,
  onPickPhoto,
  onUpload,
  uploading,
  draftGuestSections,
}: {
  categories: CottagePhotoTourCategory[];
  listingPhotos: string[];
  imagePool: string[];
  onAddManyPhotos: (categoryId: string, photos: string[]) => void;
  onAddCategory: () => void;
  onUpdateCategory: (id: string, patch: Partial<CottagePhotoTourCategory>) => void;
  onRemoveCategory: (id: string) => void;
  onMoveCategory: (index: number, direction: -1 | 1) => void;
  onRemovePhoto: (categoryId: string, photo: string) => void;
  onMovePhoto: (categoryId: string, index: number, direction: -1 | 1) => void;
  onSetCover: (categoryId: string, cover: string) => void;
  onOpenPicker: (id: string) => void;
  pickerCategoryId: string | null;
  onClosePicker: () => void;
  onPickPhoto: (categoryId: string, photo: string) => void;
  onUpload: (file: File, categoryId: string | null) => void;
  uploading: boolean;
  draftGuestSections: CottagePhotoTourSection[];
}) {
  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-forest-600">Edit categories</h2>
        <button
          type="button"
          className="text-sm font-semibold text-forest-900 border border-sand-200 bg-white px-3 py-2 hover:border-forest-700"
          onClick={onAddCategory}
        >
          + Add category
        </button>
      </div>

      {categories.length === 0 && (
        <p className="text-sm text-forest-600 border border-dashed border-sand-300 p-4">
          No categories in the editor yet. Use <strong className="font-semibold">Import into editor</strong> above to
          copy the live guest tour, or add categories manually and assign photos from the gallery.
        </p>
      )}

      {draftGuestSections.length > 0 && (
        <div className="border border-sand-200 bg-sand-50/80 p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-forest-600 m-0 mb-2">
            Unsaved editor preview ({draftGuestSections.length} categories)
          </p>
          <ul className="flex flex-wrap gap-2">
            {draftGuestSections.map((section) => {
              const cover = section.coverImage ?? section.photoPaths[0];
              return (
                <li
                  key={section.id}
                  className="flex items-center gap-2 bg-white border border-sand-200 rounded-md pr-2 text-xs"
                >
                  {cover ? (
                    <SiteImage src={cover} alt="" className="h-10 w-10 object-cover rounded-l-md" />
                  ) : null}
                  <span className="font-medium text-forest-900">{section.title}</span>
                  <span className="text-forest-500">({section.photoPaths.length})</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {categories.map((cat, catIndex) => {
        const cover = cat.coverImage && cat.photos.includes(cat.coverImage) ? cat.coverImage : cat.photos[0];
        return (
          <article key={cat.id} className="bg-white border border-sand-200 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[12rem]">
                <span className="text-xs font-bold text-forest-500 w-6">{catIndex + 1}.</span>
                <input
                  type="text"
                  value={cat.title}
                  onChange={(e) => onUpdateCategory(cat.id, { title: e.target.value })}
                  className="flex-1 min-w-[10rem] border border-sand-200 px-3 py-2 text-sm font-semibold text-forest-950"
                  placeholder="Category title"
                />
              </div>
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  className="px-2 py-1 text-xs border border-sand-200"
                  disabled={catIndex === 0}
                  onClick={() => onMoveCategory(catIndex, -1)}
                  aria-label="Move category up"
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="px-2 py-1 text-xs border border-sand-200"
                  disabled={catIndex === categories.length - 1}
                  onClick={() => onMoveCategory(catIndex, 1)}
                  aria-label="Move category down"
                >
                  ↓
                </button>
                <button
                  type="button"
                  className="px-2 py-1 text-xs text-red-800 border border-red-200"
                  onClick={() => onRemoveCategory(cat.id)}
                >
                  Delete
                </button>
              </div>
            </div>

            {cover ? (
              <div className="flex items-center gap-3">
                <SiteImage src={cover} alt="" className="w-24 h-[4.5rem] object-cover rounded-lg border border-sand-200" />
                <p className="text-xs text-forest-600 m-0">
                  <strong className="text-forest-800">Overview cover</strong> — first photo in category, or pick below.
                </p>
              </div>
            ) : (
              <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 px-2 py-1.5 m-0">
                Add at least one photo for this category to show on the tour overview.
              </p>
            )}

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-forest-600 m-0">Photos in this category</p>
              {cat.photos.length === 0 ? (
                <p className="text-sm text-forest-500 m-0">No photos yet.</p>
              ) : (
                <ul className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {cat.photos.map((src, photoIndex) => (
                    <li key={src} className="relative group border border-sand-200 rounded-lg overflow-hidden">
                      <SiteImage src={src} alt="" className="w-full aspect-[4/3] object-cover" />
                      <div className="flex flex-wrap gap-1 p-2 bg-sand-50 border-t border-sand-200">
                        <button
                          type="button"
                          className={`text-[0.65rem] px-2 py-0.5 border ${
                            cat.coverImage === src || (!cat.coverImage && photoIndex === 0)
                              ? 'border-forest-800 bg-forest-50 font-semibold'
                              : 'border-sand-200 bg-white'
                          }`}
                          onClick={() => onSetCover(cat.id, src)}
                        >
                          Cover
                        </button>
                        <button
                          type="button"
                          className="text-[0.65rem] px-1 border border-sand-200 bg-white"
                          disabled={photoIndex === 0}
                          onClick={() => onMovePhoto(cat.id, photoIndex, -1)}
                        >
                          ←
                        </button>
                        <button
                          type="button"
                          className="text-[0.65rem] px-1 border border-sand-200 bg-white"
                          disabled={photoIndex === cat.photos.length - 1}
                          onClick={() => onMovePhoto(cat.id, photoIndex, 1)}
                        >
                          →
                        </button>
                        <button
                          type="button"
                          className="text-[0.65rem] px-2 py-0.5 border border-red-200 text-red-800 ml-auto"
                          onClick={() => onRemovePhoto(cat.id, src)}
                        >
                          Remove
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="text-sm font-semibold border border-sand-200 bg-white px-3 py-2"
                onClick={() => onOpenPicker(cat.id)}
              >
                Add from gallery
              </button>
              {listingPhotos.length > 0 ? (
                <button
                  type="button"
                  className="text-sm font-semibold border border-forest-200 bg-forest-50 px-3 py-2 text-forest-900"
                  onClick={() => onAddManyPhotos(cat.id, listingPhotos)}
                >
                  Add all {listingPhotos.length} listing photos
                </button>
              ) : null}
              <label className="text-sm font-semibold border border-sand-200 bg-white px-3 py-2 cursor-pointer">
                {uploading ? 'Uploading…' : 'Upload image'}
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  disabled={uploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onUpload(file, cat.id);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
          </article>
        );
      })}

      {pickerCategoryId && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Choose photo"
        >
          <div className="bg-white w-full max-w-lg max-h-[80vh] overflow-y-auto border border-sand-200 p-4 shadow-xl">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h3 className="font-semibold text-forest-950 m-0">Add photo from gallery</h3>
              <button type="button" className="text-sm font-semibold underline" onClick={onClosePicker}>
                Close
              </button>
            </div>
            {listingPhotos.length > 0 && pickerCategoryId ? (
              <button
                type="button"
                className="mb-3 w-full text-sm font-semibold border border-forest-200 bg-forest-50 px-3 py-2 text-forest-900"
                onClick={() => onAddManyPhotos(pickerCategoryId, listingPhotos)}
              >
                Add all {listingPhotos.length} listing photos to this category
              </button>
            ) : null}
            {imagePool.length === 0 ? (
              <p className="text-sm text-forest-600">Upload an image to a category first, or set a hero image on the cottage.</p>
            ) : (
              <PhotoPickerGrid
                imagePool={imagePool}
                pickerCategoryId={pickerCategoryId}
                categories={categories}
                onPickPhoto={onPickPhoto}
              />
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function PhotoPickerGrid({
  imagePool,
  pickerCategoryId,
  categories,
  onPickPhoto,
}: {
  imagePool: string[];
  pickerCategoryId: string;
  categories: CottagePhotoTourCategory[];
  onPickPhoto: (categoryId: string, photo: string) => void;
}) {
  const cat = categories.find((c) => c.id === pickerCategoryId);
  const inCategory = new Set(cat?.photos ?? []);
  return (
    <ul className="grid grid-cols-3 gap-2">
      {imagePool.map((src) => {
        const added = inCategory.has(src);
        return (
          <li key={src}>
            <button
              type="button"
              disabled={added}
              className={`w-full border rounded overflow-hidden disabled:opacity-40 ${
                added ? 'border-forest-800' : 'border-sand-200 hover:border-forest-700'
              }`}
              onClick={() => onPickPhoto(pickerCategoryId, src)}
            >
              <SiteImage src={src} alt="" className="w-full aspect-square object-cover" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}