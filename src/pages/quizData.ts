/** 結業小測驗: questions drawn fresh each round from what the app already shows (deities, collections, food, places, glyphs, stories). */
import { artifacts, assetById, assetUrl, deities, foods, glyphs, kindLabel, placeById, places } from '../data/content';
import { shuffle } from '../games/memory';
import { resolveDayLink } from './dayLinks';
import { maatQuestions } from './maatData';
import { mythPath, myths } from './mythData';

export const QUIZ_ROUND = 10;

export type QuizCat = 'deity' | 'artifact' | 'museum' | 'oldest' | 'food' | 'place' | 'glyph' | 'myth' | 'maat';

export interface QuizQuestion {
  /** Stable id of the subject, so a round never asks about the same thing twice. */
  key: string;
  cat: QuizCat;
  q: string;
  img?: { src: string; tag?: string };
  /** A hieroglyph shown big instead of a picture. */
  glyph?: string;
  options: string[];
  answer: number;
  why: string;
  link?: { to: string; label: string };
}

type Rand = () => number;
const pick = <T>(xs: T[], rand: Rand): T => xs[Math.floor(rand() * xs.length)];

/** Shuffle the right answer in with up to 3 wrong ones (distinct texts). */
function mc(right: string, pool: string[], rand: Rand): { options: string[]; answer: number } {
  const wrong = shuffle(
    [...new Set(pool)].filter((x) => x !== right),
    rand,
  ).slice(0, 3);
  const options = shuffle([right, ...wrong], rand);
  return { options, answer: options.indexOf(right) };
}

/** Picture + "示意" tag when it is not a real photo. */
function image(assetId: string | undefined): QuizQuestion['img'] {
  const src = assetUrl(assetId);
  if (!src) return undefined;
  const kind = assetById.get(assetId!)!.kind;
  return { src, tag: kind === 'photo' ? undefined : kindLabel[kind] };
}

const firstSentence = (s: string) => s.split(/(?<=[。！？])/)[0];

const museums = ['gem', 'egyptian-museum', 'nmec'].map((id) => placeById.get(id)!);
const quizPlaces = places.filter((p) => p.kind !== 'country' && assetById.get(p.heroAssetId ?? '')?.kind === 'photo');
const picArtifacts = artifacts.filter((a) => assetUrl(a.assetId));
const picFoods = foods.filter((f) => assetUrl(f.assetId));
const deityNames = deities.map((d) => d.nameZh);
const deityIds = new Set(deities.map((d) => d.id));

const makers: Record<QuizCat, (rand: Rand) => QuizQuestion> = {
  deity: (rand) => {
    const d = pick(deities, rand);
    return {
      key: `deity:${d.id}`,
      cat: 'deity',
      q: '這位神是誰？',
      img: image(d.assetId),
      ...mc(d.nameZh, deityNames, rand),
      why: firstSentence(d.role),
      link: resolveDayLink({ kind: 'deity', id: d.id }),
    };
  },
  artifact: (rand) => {
    const a = pick(picArtifacts, rand);
    return {
      key: `artifact:${a.id}`,
      cat: 'artifact',
      q: '這件館藏是？',
      img: image(a.assetId),
      ...mc(
        a.nameZh,
        picArtifacts.map((x) => x.nameZh),
        rand,
      ),
      why: a.look,
      link: resolveDayLink({ kind: 'artifact', id: a.id }),
    };
  },
  museum: (rand) => {
    const a = pick(artifacts, rand);
    const home = placeById.get(a.placeId)!;
    return {
      key: `artifact:${a.id}`,
      cat: 'museum',
      q: `${a.icon} ${a.nameZh}，收藏在哪間博物館？`,
      img: image(a.assetId),
      ...mc(
        home.nameZh,
        museums.map((m) => m.nameZh),
        rand,
      ),
      why: `在${home.nameZh}的「${a.hall}」。`,
      link: resolveDayLink({ kind: 'artifact', id: a.id }),
    };
  },
  oldest: (rand) => {
    // Four pieces at least 300 years apart, so the answer is clear.
    const chosen: typeof artifacts = [];
    for (const a of shuffle(
      artifacts.filter((x) => x.year !== undefined),
      rand,
    )) {
      if (chosen.every((c) => Math.abs(c.year! - a.year!) >= 300)) chosen.push(a);
      if (chosen.length === 4) break;
    }
    const oldest = chosen.reduce((m, a) => (a.year! < m.year! ? a : m));
    const options = shuffle(
      chosen.map((a) => a.nameZh),
      rand,
    );
    return {
      key: `oldest:${oldest.id}`,
      cat: 'oldest',
      q: '哪一件最古老？',
      options,
      answer: options.indexOf(oldest.nameZh),
      why: `${oldest.nameZh}：${oldest.era}。`,
      link: resolveDayLink({ kind: 'artifact', id: oldest.id }),
    };
  },
  food: (rand) => {
    const f = pick(picFoods, rand);
    return {
      key: `food:${f.id}`,
      cat: 'food',
      q: '這道是什麼？',
      img: image(f.assetId),
      ...mc(
        f.nameZh,
        picFoods.map((x) => x.nameZh),
        rand,
      ),
      why: f.look,
      link: resolveDayLink({ kind: 'food', id: f.id }),
    };
  },
  place: (rand) => {
    const p = pick(quizPlaces, rand);
    // Wrong answers of the same kind (temple vs temple) when there are enough.
    const same = quizPlaces.filter((x) => x.kind === p.kind);
    const pool = (same.length >= 4 ? same : quizPlaces).map((x) => x.nameZh);
    return {
      key: `place:${p.id}`,
      cat: 'place',
      q: '這是哪裡？',
      img: image(p.heroAssetId),
      ...mc(p.nameZh, pool, rand),
      why: p.question,
      link: { to: `/place/${p.id}`, label: `📍 ${p.nameZh}` },
    };
  },
  glyph: (rand) => {
    const g = pick(glyphs, rand);
    return {
      key: `glyph:${g.id}`,
      cat: 'glyph',
      q: '這個象形文字是？',
      glyph: g.glyph,
      ...mc(
        g.nameZh,
        glyphs.map((x) => x.nameZh),
        rand,
      ),
      why: firstSentence(g.meaning),
      link: resolveDayLink({ kind: 'glyph', id: g.id }),
    };
  },
  myth: (rand) => {
    const withGods = myths
      .map((m) => ({ m, cast: [...new Set(m.panels.flatMap((p) => p.cast).filter((c): c is string => typeof c === 'string' && deityIds.has(c)))] }))
      .filter((x) => x.cast.length > 0 && x.cast.length <= deities.length - 3);
    const { m, cast } = pick(withGods, rand);
    const godId = pick(cast, rand);
    const god = deities.find((d) => d.id === godId)!;
    const pool = deities.filter((d) => !cast.includes(d.id)).map((d) => d.nameZh);
    const options = shuffle([god.nameZh, ...shuffle(pool, rand).slice(0, 3)], rand);
    return {
      key: `myth:${m.id}`,
      cat: 'myth',
      q: `誰出現在「${m.title}」裡？`,
      options,
      answer: options.indexOf(god.nameZh),
      why: m.question,
      link: { to: mythPath(m), label: `${m.icon} ${m.title}` },
    };
  },
  maat: (rand) => {
    const k = Math.floor(rand() * maatQuestions.length);
    const mq = maatQuestions[k];
    const order = shuffle(
      mq.options.map((_, i) => i),
      rand,
    );
    return {
      key: `maat:${k}`,
      cat: 'maat',
      q: mq.q,
      options: order.map((i) => mq.options[i]),
      answer: order.indexOf(mq.answer),
      why: mq.why,
      link: mq.link && resolveDayLink(mq.link),
    };
  },
};

/** At most this many questions per category in one round, so every round is a mix. */
const PER_CAT = 2;

export function newQuiz(rand: Rand = Math.random, n = QUIZ_ROUND): QuizQuestion[] {
  const out: QuizQuestion[] = [];
  const used = new Set<string>();
  const count: Partial<Record<QuizCat, number>> = {};
  const cats = Object.keys(makers) as QuizCat[];
  for (let tries = 0; out.length < n && tries < 500; tries++) {
    const open = cats.filter((c) => (count[c] ?? 0) < PER_CAT);
    const cat = pick(open.length ? open : cats, rand);
    const q = makers[cat](rand);
    if (used.has(q.key)) continue;
    used.add(q.key);
    count[cat] = (count[cat] ?? 0) + 1;
    out.push(q);
  }
  return out;
}

export interface QuizTitle {
  min: number;
  icon: string;
  name: string;
  line: string;
}

/** End-of-trip titles, by number right out of 10. */
export const quizTitles: QuizTitle[] = [
  { min: 10, icon: '👑', name: '法老本人', line: '全對！整個埃及都記在你心裡。' },
  { min: 8, icon: '👁️', name: '阿蒙大祭司', line: '神殿裡的祕密，你幾乎都知道。' },
  { min: 6, icon: '📜', name: '神廟書記', line: '筆記做得很認真，回家能當導遊了。' },
  { min: 4, icon: '⛵', name: '尼羅河船夫', line: '一路看了很多，有些還在河上漂。' },
  { min: 2, icon: '🐪', name: '駱駝上的觀光客', line: '風景都看到了，名字被風吹走了。' },
  { min: 0, icon: '🏜️', name: '迷路的沙漠旅人', line: '沒關係，這是再去一次埃及的好理由！' },
];

export function quizTitle(right: number, total = QUIZ_ROUND): QuizTitle {
  const score = total ? Math.round((right / total) * QUIZ_ROUND) : 0;
  return quizTitles.find((t) => score >= t.min)!;
}
