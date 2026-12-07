export const HOME_STORY_SECTION_ID = 'mashpi-story-section';
export const HOME_COTTAGES_SECTION_ID = 'cottages-showcase';

export function scrollToHomeSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}