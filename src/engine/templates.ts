// Four-bar progressions per weekday. Each bar is a scale degree (letter steps, semitones above the
// tonic) plus a chord quality; `featuredBar` is the bar that carries the day's move.
import type { Quality } from './theory';

export type Degree = readonly [steps: number, semis: number, quality: Quality];

export interface LabMove {
  slug: string;
  label: string;
}

export interface Template {
  id: string;
  roman: string;
  bars: readonly [Degree, Degree, Degree, Degree];
  featuredBar: number;
}

export interface WeekdayPlan {
  moveName: string;
  labMove: LabMove | null;
  templates: readonly Template[];
  /** Window width range in semitones (inclusive). */
  width: readonly [number, number];
  extraPins: number;
  allTags: boolean;
  maxTags: number;
}

const I: Degree = [0, 0, 'maj7'];
const ii: Degree = [1, 2, 'm7'];
const iii: Degree = [2, 4, 'm7'];
const iv7: Degree = [3, 5, 'm7'];
const IVmaj7: Degree = [3, 5, 'maj7'];
const V7: Degree = [4, 7, '7'];
const vi: Degree = [5, 9, 'm7'];

const t = (id: string, roman: string, bars: Template['bars'], featuredBar: number): Template => ({
  id,
  roman,
  bars,
  featuredBar,
});

const MONDAY: Template[] = [
  t('mon-1625', 'I–vi–ii–V', [I, vi, ii, V7], 3),
  t('mon-2516', 'ii–V–I–vi', [ii, V7, I, vi], 1),
  t('mon-3625', 'iii–vi–ii–V', [iii, vi, ii, V7], 3),
];

const TUESDAY: Template[] = [
  t('tue-1VI25', 'I–VI7–ii–V', [I, [5, 9, '7'], ii, V7], 1),
  t('tue-3VI25', 'iii–VI7–ii–V', [iii, [5, 9, '7'], ii, V7], 1),
  t('tue-1III6V', 'I–III7–vi–V', [I, [2, 4, '7'], vi, V7], 1),
];

const WEDNESDAY: Template[] = [
  t('wed-1s1dim2', 'I–♯I°7–ii–V', [I, [0, 1, 'dim7'], ii, V7], 1),
  t('wed-2s2dim3', 'ii–♯II°7–iii–VI7', [ii, [1, 3, 'dim7'], iii, [5, 9, '7']], 1),
  t('wed-4s4dim', 'IV–♯IV°7–V–I', [IVmaj7, [3, 6, 'dim7'], V7, I], 1),
];

const THURSDAY: Template[] = [
  t('thu-1ivb7', 'I–iv7–♭VII7–I', [I, iv7, [6, 10, '7'], I], 2),
  t('thu-ivb7II', 'iv7–♭VII7–I–I', [iv7, [6, 10, '7'], I, I], 1),
  t('thu-16ivb7', 'I–vi–iv7–♭VII7', [I, vi, iv7, [6, 10, '7']], 3),
];

const FRIDAY: Template[] = [
  t('fri-1VI2b2', 'I–VI7–ii–♭II7', [I, [5, 9, '7'], ii, [1, 1, '7']], 3),
  t('fri-2b2II', 'ii–♭II7–I–I', [ii, [1, 1, '7'], I, I], 1),
  t('fri-3b32b2', 'iii–♭III7–ii–♭II7', [iii, [2, 3, '7'], ii, [1, 1, '7']], 1),
];

const SUNDAY: Template[] = [
  t('sun-1b3b6b2', 'I–♭III7–♭VImaj7–♭II7', [I, [2, 3, '7'], [5, 8, 'maj7'], [1, 1, '7']], 1),
  t('sun-1b6b2V', 'I–♭VI7–♭IImaj7–V', [I, [5, 8, '7'], [1, 1, 'maj7'], V7], 1),
  t('sun-1b3b6V', 'I–♭IIImaj7–♭VImaj7–V', [I, [2, 3, 'maj7'], [5, 8, 'maj7'], V7], 2),
];

const MOVE = {
  secondary: { slug: 'secondary-ii-v', label: 'Secondary Dominant' },
  diminished: { slug: 'diminished-pivot', label: 'Passing Diminished' },
  backdoor: { slug: 'backdoor-dominant', label: 'Backdoor Dominant' },
  tritone: { slug: 'tritone-sub', label: 'Tritone Sub' },
  mediant: { slug: 'chromatic-mediant', label: 'Chromatic Mediant' },
} as const;

/** Indexed by weekday, 0 = Sunday. */
export const WEEKDAY_PLANS: readonly WeekdayPlan[] = [
  { moveName: 'Chromatic mediant', labMove: MOVE.mediant, templates: SUNDAY, width: [14, 16], extraPins: 1, allTags: false, maxTags: 4 },
  { moveName: 'Approach notes', labMove: null, templates: MONDAY, width: [16, 17], extraPins: 2, allTags: true, maxTags: 4 },
  { moveName: 'Secondary dominant', labMove: MOVE.secondary, templates: TUESDAY, width: [15, 17], extraPins: 1, allTags: false, maxTags: 4 },
  { moveName: 'Passing °7', labMove: MOVE.diminished, templates: WEDNESDAY, width: [14, 16], extraPins: 1, allTags: false, maxTags: 4 },
  { moveName: 'Backdoor', labMove: MOVE.backdoor, templates: THURSDAY, width: [13, 15], extraPins: 0, allTags: false, maxTags: 4 },
  { moveName: 'Tritone sub', labMove: MOVE.tritone, templates: FRIDAY, width: [13, 15], extraPins: 0, allTags: false, maxTags: 4 },
  { moveName: 'Hard walk', labMove: null, templates: [...THURSDAY, ...FRIDAY], width: [12, 14], extraPins: 0, allTags: false, maxTags: 1 },
];

/** Saturday borrows Thursday/Friday templates; its move is the template's own. */
export function moveForTemplate(template: Template): { moveName: string; labMove: LabMove } {
  return template.id.startsWith('thu')
    ? { moveName: 'Backdoor', labMove: MOVE.backdoor }
    : { moveName: 'Tritone sub', labMove: MOVE.tritone };
}

export const ALL_TEMPLATES: readonly Template[] = [
  ...MONDAY,
  ...TUESDAY,
  ...WEDNESDAY,
  ...THURSDAY,
  ...FRIDAY,
  ...SUNDAY,
];
