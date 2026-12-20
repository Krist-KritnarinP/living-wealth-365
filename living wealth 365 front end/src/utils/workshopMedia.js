/**
 * Build deduplicated gallery list from workshop.imageUrl + workshop.slides
 */
export function getWorkshopImages(workshop) {
  if (!workshop) return [];
  const raw = [];
  if (workshop.imageUrl && typeof workshop.imageUrl === 'string' && workshop.imageUrl.trim()) {
    raw.push(workshop.imageUrl.trim());
  }
  if (Array.isArray(workshop.slides)) {
    for (const item of workshop.slides) {
      const url = typeof item === 'string' ? item.trim() : item?.url?.trim();
      if (url && !raw.includes(url)) {
        raw.push(url);
      }
    }
  }
  return raw;
}
