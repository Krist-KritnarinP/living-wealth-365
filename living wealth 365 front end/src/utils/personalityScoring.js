import {
  FAST_QUESTIONS,
  DEEP_QUESTIONS,
  TRAIT_META,
  ARCHETYPES,
  TRAIT_INTERPRETATIONS,
  RESEARCH_CITATIONS,
} from '../data/personalityAssessment.js';

const TRAIT_KEYS = ['O', 'C', 'E', 'A', 'N'];

export function getQuestionsForMode(mode = 'FAST') {
  return mode === 'DEEP' ? DEEP_QUESTIONS : FAST_QUESTIONS;
}

export function classifyTraitLevel(score) {
  if (score >= 67) return 'HIGH';
  if (score >= 34) return 'MODERATE';
  return 'LOW';
}

/**
 * จับคู่ Archetype แบบ Deterministic จากคะแนน Big Five (0-100)
 */
export function resolveArchetypeKey(scores) {
  const { O, C, E, A, N } = scores;

  if (C >= 65 && N <= 45) return 'CALM_ARCHITECT';
  if (C >= 65 && N >= 60) return 'STEADY_STEWARD';
  if (A >= 65 && C >= 55) return 'WARM_GUARDIAN';
  if (O >= 65 && E >= 60) return 'VISIONARY_CATALYST';
  if (O >= 65 && E <= 45) return 'THOUGHTFUL_STRATEGIST';
  if (O >= 65 && N <= 50) return 'MINDFUL_EXPLORER';
  if (E >= 65 && A >= 60) return 'HARMONIOUS_BRIDGE';

  // Fallback จากมิติที่เด่นที่สุดหากคะแนนกระจายใกล้เคียงกัน
  const sorted = [
    { key: 'CALM_ARCHITECT', val: C - N * 0.3 },
    { key: 'MINDFUL_EXPLORER', val: O },
    { key: 'WARM_GUARDIAN', val: A },
    { key: 'HARMONIOUS_BRIDGE', val: E },
  ].sort((a, b) => b.val - a.val);

  const spread = Math.max(O, C, E, A, N) - Math.min(O, C, E, A, N);
  if (spread <= 18) return 'BALANCED_NAVIGATOR';
  return sorted[0]?.key || 'BALANCED_NAVIGATOR';
}

/**
 * คำนวณคะแนน Big Five (0-100) จากคำตอบ (1-5 Likert) พร้อม Reverse-Scoring ตามมาตรฐาน TIPI / IPIP-50
 */
export function scorePersonality(mode = 'FAST', answers = {}) {
  const questions = getQuestionsForMode(mode);
  const buckets = { O: [], C: [], E: [], A: [], N: [] };

  for (const q of questions) {
    const raw = Number(answers[q.id]);
    if (!Number.isFinite(raw) || raw < 1 || raw > 5) continue;
    const scored = q.reverse ? 6 - raw : raw;
    buckets[q.trait].push(scored);
  }

  const scores = {};
  for (const trait of TRAIT_KEYS) {
    const list = buckets[trait];
    if (list.length === 0) {
      scores[trait] = 50;
    } else {
      const avg = list.reduce((a, b) => a + b, 0) / list.length; // 1.0 - 5.0
      scores[trait] = Math.round(((avg - 1) / 4) * 100);
    }
  }

  const archetypeKey = resolveArchetypeKey(scores);
  return buildPersonalityReport({ mode, scores, archetypeKey });
}

/**
 * ประกอบ Report ฉบับเต็มจากคะแนน 5 มิติ (ใช้ได้ทั้งตอนเพิ่งทำเสร็จ และตอนโหลดประวัติเก่าจาก DB)
 */
export function buildPersonalityReport({ mode = 'FAST', scores, archetypeKey, createdAt = null, id = null }) {
  const safeKey = ARCHETYPES[archetypeKey] ? archetypeKey : resolveArchetypeKey(scores);
  const archetype = ARCHETYPES[safeKey];

  const citationIdSet = new Set(mode === 'DEEP' ? ['goldberg1990', 'ipip1999'] : ['goldberg1990', 'gosling2003']);

  const traitDetails = TRAIT_KEYS.map((key) => {
    const score = Math.max(0, Math.min(100, Math.round(Number(scores[key]) || 0)));
    const level = classifyTraitLevel(score);
    const meta = TRAIT_META[key];
    const interp = TRAIT_INTERPRETATIONS[key][level];
    (interp.citationKeys || []).forEach((c) => citationIdSet.add(c));

    return {
      key,
      score,
      level,
      levelLabel: interp.levelLabel,
      thaiName: meta.thaiName,
      shortLabel: meta.shortLabel,
      enName: meta.enName,
      color: meta.color,
      summary: interp.summary,
      healthspanTip: interp.healthspanTip,
      financeStyle: interp.financeStyle,
      citations: (interp.citationKeys || []).map((cid) => RESEARCH_CITATIONS[cid]).filter(Boolean),
    };
  });

  const radarData = traitDetails.map((t) => ({
    trait: t.shortLabel,
    score: t.score,
    fullMark: 100,
  }));

  const citations = Array.from(citationIdSet)
    .map((cid) => RESEARCH_CITATIONS[cid])
    .filter(Boolean);

  return {
    id,
    mode,
    createdAt,
    scores,
    archetypeKey: safeKey,
    archetype,
    traitDetails,
    radarData,
    citations,
  };
}

/**
 * เปรียบเทียบผลประเมินรอบล่าสุดกับรอบก่อนหน้า (สำหรับสมาชิกที่ทำซ้ำในอนาคต)
 */
export function compareAssessments(latestScores, previousScores) {
  if (!latestScores || !previousScores) return null;
  return TRAIT_KEYS.map((key) => {
    const curr = Number(latestScores[key]) || 0;
    const prev = Number(previousScores[key]) || 0;
    return {
      key,
      shortLabel: TRAIT_META[key].shortLabel,
      current: curr,
      previous: prev,
      delta: curr - prev,
    };
  });
}
