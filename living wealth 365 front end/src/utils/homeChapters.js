/**
 * Pure chapter configuration & scroll progress helpers for the Home Page vertical rail.
 */

export function buildHomeChapters({
  isAdmin = false,
  workshopsEnabled = true,
  journalEnabled = true,
  toolsEnabled = true,
  wealthEnabled = true,
  nonLifeEnabled = true,
  earthEnergyEnabled = true,
} = {}) {
  const chapters = [{ id: 'home-hero', iconKey: 'hero', label: 'หน้าแรก' }];

  if (workshopsEnabled || isAdmin) {
    chapters.push({ id: 'home-workshops', iconKey: 'workshops', label: 'เวิร์กชอป' });
  }
  if (journalEnabled || isAdmin) {
    chapters.push({ id: 'home-journal', iconKey: 'journal', label: 'วารสาร & บทความ' });
  }
  if (
    toolsEnabled ||
    wealthEnabled ||
    nonLifeEnabled ||
    earthEnergyEnabled ||
    isAdmin
  ) {
    chapters.push({ id: 'home-offerings', iconKey: 'offerings', label: 'เครื่องมือ & บริการ' });
  }

  chapters.push({ id: 'talk-form', iconKey: 'connect', label: 'พูดคุยกับทีมงาน' });

  return chapters.map((item, idx) => ({
    ...item,
    num: String(idx + 1).padStart(2, '0'),
  }));
}

/**
 * Given viewport-relative top offsets of each chapter, compute:
 * - activeIndex: chapter currently in focus
 * - progress: continuous 0..1 reading progress across the page
 * - nextChapter: upcoming chapter (or null when on the last chapter)
 */
export function resolveScrollRailState(chapters, { scrollY = 0, maxScroll = 1, activeIndex = 0 } = {}) {
  const safeCount = chapters.length;
  if (safeCount === 0) {
    return { activeIndex: 0, progress: 0, currentChapter: null, nextChapter: null };
  }
  const clampedIdx = Math.max(0, Math.min(safeCount - 1, activeIndex));
  const clampedProgress =
    maxScroll > 0 ? Math.max(0, Math.min(1, scrollY / maxScroll)) : 0;

  return {
    activeIndex: clampedIdx,
    progress: clampedProgress,
    currentChapter: chapters[clampedIdx],
    nextChapter: clampedIdx < safeCount - 1 ? chapters[clampedIdx + 1] : null,
  };
}
