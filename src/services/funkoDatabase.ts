import { Product } from '../types';

export interface FunkoDbRecord {
  id: string;
  title: string;
  handle: string;
  image: string;
  series: string[];
  seriesLower: string;
  titleLower: string;
  priceUSD: number;
  isExclusive: boolean;
  isChase: boolean;
  product: Product;
}

export type SearchFacet =
  | 'all'
  | 'in_stock'
  | 'marvel'
  | 'disney'
  | 'star_wars'
  | 'animation'
  | 'movies'
  | 'television'
  | 'games'
  | 'heroes'
  | 'exclusives';

export type SearchSort = 'relevance' | 'price_asc' | 'price_desc' | 'title_asc';

export interface SearchOptions {
  query: string;
  facet?: SearchFacet;
  sort?: SearchSort;
  onlyExclusive?: boolean;
  limit?: number;
  storeProducts?: Product[];
}

export interface SearchResult {
  items: Product[];
  totalMatched: number;
  expandedQuery: string | null;
  elapsedMs: number;
}

// Bilingual (UA / RU -> EN) character & franchise alias map
const ALIAS_MAP: Record<string, string> = {
  'человек паук': 'spider-man',
  'человек-паук': 'spider-man',
  'людина павук': 'spider-man',
  'людина-павук': 'spider-man',
  'спайдермен': 'spider-man',
  'спайдер-мен': 'spider-man',
  'железный человек': 'iron man',
  'залізна людина': 'iron man',
  'айронмен': 'iron man',
  'айрон мен': 'iron man',
  'стич': 'stitch',
  'стітч': 'stitch',
  'стіч': 'stitch',
  'лило': 'lilo',
  'ліло': 'lilo',
  'гарри поттер': 'harry potter',
  'гаррі поттер': 'harry potter',
  'дарт вейдер': 'darth vader',
  'звездные войны': 'star wars',
  'зорні війни': 'star wars',
  'зоряні війни': 'star wars',
  'очень странные дела': 'stranger things',
  'дивні дива': 'stranger things',
  'бэтмен': 'batman',
  'бетмен': 'batman',
  'джокер': 'joker',
  'супермен': 'superman',
  'флеш': 'flash',
  'флэш': 'flash',
  'дэдпул': 'deadpool',
  'дедпул': 'deadpool',
  'веном': 'venom',
  'карнаж': 'carnage',
  'халк': 'hulk',
  'тор': 'thor',
  'локи': 'loki',
  'локі': 'loki',
  'танос': 'thanos',
  'капитан америка': 'captain america',
  'капітан америка': 'captain america',
  'черная пантера': 'black panther',
  'чорна пантера': 'black panther',
  'росомаха': 'wolverine',
  'наруто': 'naruto',
  'саске': 'sasuke',
  'гоку': 'goku',
  'пикачу': 'pikachu',
  'пікачу': 'pikachu',
  'покемон': 'pokemon',
  'фредди': 'freddy',
  'фредді': 'freddy',
  'фнаф': 'five nights at freddy',
  'мандалорец': 'mandalorian',
  'мандалорець': 'mandalorian',
  'грогу': 'grogu',
  'йода': 'yoda',
  'марвел': 'marvel',
  'дисней': 'disney',
  'дісней': 'disney',
  'аниме': 'animation',
  'аніме': 'animation',
  'рик и морти': 'rick and morty',
  'рік і морті': 'rick and morty',
  'симпсоны': 'simpsons',
  'сімпсони': 'simpsons',
  'майнкрафт': 'minecraft',
  'фортнайт': 'fortnite',
  'микки маус': 'mickey mouse',
  'міккі маус': 'mickey mouse',
  'шрек': 'shrek',
  'соник': 'sonic',
  'сонік': 'sonic',
  'годзилла': 'godzilla',
  'годзілла': 'godzilla',
  'ведьмак': 'witcher',
  'відьмак': 'witcher',
  'санта': 'santa',
  'дед мороз': 'santa'
};

// RU/UA keyboard layout -> QWERTY
const RU_TO_EN_KEYS: Record<string, string> = {
  й: 'q', ц: 'w', у: 'e', к: 'r', е: 't', н: 'y', г: 'u', ш: 'i', щ: 'o', з: 'p',
  ф: 'a', ы: 's', і: 's', в: 'd', а: 'f', п: 'g', р: 'h', о: 'j', л: 'k', д: 'l',
  я: 'z', ч: 'x', с: 'c', м: 'v', и: 'b', т: 'n', ь: 'm'
};

// Cyrillic -> Latin phonetic transliteration
const CYR_TO_LAT: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', ґ: 'g', д: 'd', е: 'e', є: 'ye', ё: 'e',
  ж: 'zh', з: 'z', и: 'i', і: 'i', ї: 'yi', й: 'y', к: 'k', л: 'l', м: 'm',
  н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h',
  ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya'
};

function hasCyrillic(str: string): boolean {
  return /[а-яёіїєґ]/i.test(str);
}

function transliterateCyrillic(str: string): string {
  return str
    .toLowerCase()
    .split('')
    .map((ch) => CYR_TO_LAT[ch] ?? ch)
    .join('');
}

function convertKeyboardLayout(str: string): string {
  return str
    .toLowerCase()
    .split('')
    .map((ch) => RU_TO_EN_KEYS[ch] ?? ch)
    .join('');
}

/**
 * Generates normalized search variants (original, alias-expanded, transliterated, layout-fixed)
 */
export function buildQueryVariants(raw: string): { variants: string[]; expanded: string | null } {
  const clean = raw.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!clean) return { variants: [], expanded: null };

  const variants = new Set<string>([clean]);
  let expanded: string | null = null;

  // Direct alias match or partial phrase replacement
  let aliasReplaced = clean;
  for (const [k, v] of Object.entries(ALIAS_MAP)) {
    if (aliasReplaced.includes(k)) {
      aliasReplaced = aliasReplaced.replaceAll(k, v);
      expanded = aliasReplaced;
    }
  }
  if (aliasReplaced !== clean) {
    variants.add(aliasReplaced);
  }

  if (hasCyrillic(clean)) {
    const translit = transliterateCyrillic(clean);
    variants.add(translit);
    const layout = convertKeyboardLayout(clean);
    if (layout !== clean && /^[a-z0-9\s\-!']+$/i.test(layout)) {
      variants.add(layout);
    }
    if (!expanded) expanded = translit;
  }

  // Also add hyphen-collapsed variant (e.g. "spiderman" <-> "spider-man")
  for (const v of Array.from(variants)) {
    if (v.includes('-')) variants.add(v.replaceAll('-', ' '));
    if (v.includes('spiderman')) variants.add(v.replaceAll('spiderman', 'spider-man'));
    if (v.includes('ironman')) variants.add(v.replaceAll('ironman', 'iron man'));
  }

  return { variants: Array.from(variants), expanded };
}

/** Fast bounded Levenshtein distance (returns > maxDist early) */
function boundedLevenshtein(a: string, b: string, maxDist = 2): number {
  if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
  const m = a.length;
  const n = b.length;
  let prev = new Array<number>(n + 1);
  let curr = new Array<number>(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;

  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    let rowMin = i;
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= n; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      const val = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      curr[j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDist) return maxDist + 1;
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }
  return prev[n];
}

function matchesFacet(record: FunkoDbRecord, facet: SearchFacet): boolean {
  if (facet === 'all') return true;
  if (facet === 'in_stock') return false; // handled separately by storeProducts
  const s = record.seriesLower;
  const t = record.titleLower;
  switch (facet) {
    case 'marvel':
      return s.includes('marvel') || t.includes('spider-man') || t.includes('iron man') || t.includes('avengers');
    case 'disney':
      return s.includes('disney') || t.includes('stitch') || t.includes('mickey');
    case 'star_wars':
      return s.includes('star wars') || t.includes('darth') || t.includes('mandalorian');
    case 'animation':
      return s.includes('animation') || s.includes('anime');
    case 'movies':
      return s.includes('movies');
    case 'television':
      return s.includes('television') || t.includes('stranger things');
    case 'games':
      return s.includes('pop! games') || t.includes('freddy');
    case 'heroes':
      return s.includes('heroes') || t.includes('batman') || t.includes('joker') || t.includes('superman');
    case 'exclusives':
      return record.isExclusive || record.isChase;
    default:
      return true;
  }
}

let cachedDb: FunkoDbRecord[] | null = null;
let loadPromise: Promise<FunkoDbRecord[]> | null = null;

export function getLoadedDbCount(): number {
  return cachedDb ? cachedDb.length : 0;
}

export async function loadFunkoDatabase(): Promise<FunkoDbRecord[]> {
  if (cachedDb) return cachedDb;
  if (loadPromise) return loadPromise;

  loadPromise = fetch('/data/funko-db.json?v=5')
    .then((res) => {
      if (!res.ok) throw new Error('Failed to load Funko database');
      return res.json();
    })
    .then((raw: { imgBase: string; series: string[]; items: [string, string, string, number[], number][] }) => {
      const { imgBase, series, items } = raw;
      const records: FunkoDbRecord[] = new Array(items.length);

      for (let i = 0; i < items.length; i++) {
        const [title, rawHandle, imgRel, sIds, priceUSD] = items[i];
        const handle =
          rawHandle ||
          title
            .toLowerCase()
            .replace(/['\u2019]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');
        const sNames = sIds.map((id) => series[id] || '').filter(Boolean);
        const primarySeries = sNames[0] || 'Pop! Vinyl';
        const image = imgRel
          ? imgRel.startsWith('http')
            ? imgRel
            : `/api/img?p=${encodeURIComponent(imgRel)}`
          : '/pop-logo.webp';
        const titleLower = title.toLowerCase();
        const seriesLower = sNames.join(' ').toLowerCase();
        const isChase = titleLower.includes('chase');
        const isExclusive =
          isChase ||
          seriesLower.includes('exclusive') ||
          titleLower.includes('metallic') ||
          titleLower.includes('blacklight') ||
          titleLower.includes('glow') ||
          titleLower.includes('flocked');

        const category: 'marvel' | 'disney' | 'other' = seriesLower.includes('marvel')
          ? 'marvel'
          : seriesLower.includes('disney')
          ? 'disney'
          : 'other';

        const priceUAH = Math.round(priceUSD * 41.5);
        const priceEUR = Math.max(12, Math.round(priceUSD * 0.93));

        const product: Product = {
          id: `db-${handle}-${i}`,
          title,
          subtitle: sNames.slice(0, 2).join(' • ') || 'Funko POP! Vinyl',
          popNumber: String(i + 1),
          franchise: primarySeries,
          category,
          image,
          description: sNames.length
            ? `Офіційна серія: ${sNames.join(', ')}. Оригінальна вінілова фігурка Funko POP!`
            : 'Офіційна колекційна вінілова фігурка Funko POP! з повної бази.',
          basePriceUSD: priceUSD,
          regionalPricing: {
            UA: { currency: 'UAH', price: priceUAH },
            EU: { currency: 'EUR', price: priceEUR },
            US: { currency: 'USD', price: priceUSD }
          },
          tags: sNames.slice(0, 4),
          inStock: true
        };

        records[i] = {
          id: product.id,
          title,
          handle,
          image,
          series: sNames,
          seriesLower,
          titleLower,
          priceUSD,
          isExclusive,
          isChase,
          product
        };
      }

      cachedDb = records;
      return records;
    })
    .catch((err) => {
      loadPromise = null;
      throw err;
    });

  return loadPromise;
}

function scoreTextMatch(
  titleLower: string,
  metaLower: string,
  variants: string[],
  allowFuzzy: boolean
): number {
  let best = 0;

  for (const v of variants) {
    if (!v) continue;
    if (titleLower === v) return 1000;
    if (titleLower.startsWith(v)) {
      best = Math.max(best, 820 - Math.min(titleLower.length, 60));
      continue;
    }
    const idx = titleLower.indexOf(v);
    if (idx !== -1) {
      const wordBoundary = idx === 0 || titleLower[idx - 1] === ' ' || titleLower[idx - 1] === '-';
      best = Math.max(best, wordBoundary ? 680 : 540);
      continue;
    }

    // Multi-token AND match across title + series/meta
    const tokens = v.split(/\s+/).filter((tk) => tk.length >= 2);
    if (tokens.length > 0) {
      let matchedTokens = 0;
      let titleTokenHits = 0;
      for (const tk of tokens) {
        if (titleLower.includes(tk)) {
          matchedTokens++;
          titleTokenHits++;
        } else if (metaLower.includes(tk)) {
          matchedTokens++;
        }
      }
      if (matchedTokens === tokens.length) {
        best = Math.max(best, 360 + titleTokenHits * 70);
        continue;
      }

      // Fuzzy fallback for typos on longer tokens
      if (allowFuzzy && best === 0) {
        const words = titleLower.split(/[\s\-()]+/).filter((w) => w.length >= 3);
        let fuzzyHits = 0;
        for (const tk of tokens) {
          if (tk.length < 4) continue;
          const maxDist = tk.length >= 7 ? 2 : 1;
          for (const w of words) {
            if (Math.abs(w.length - tk.length) <= maxDist) {
              const dist = boundedLevenshtein(tk, w, maxDist);
              if (dist <= maxDist) {
                fuzzyHits++;
                break;
              }
            }
          }
        }
        if (fuzzyHits === tokens.length) {
          best = Math.max(best, 220);
        }
      }
    }
  }

  return best;
}

export function searchAllFunkos(
  db: FunkoDbRecord[],
  options: SearchOptions
): SearchResult {
  const t0 = performance.now();
  const {
    query,
    facet = 'all',
    sort = 'relevance',
    onlyExclusive = false,
    limit = 36,
    storeProducts = []
  } = options;

  const { variants, expanded } = buildQueryVariants(query);
  const hasQuery = variants.length > 0;

  const scored: { product: Product; score: number; price: number }[] = [];

  // 1. Score featured in-stock store products first (with priority boost)
  if (facet === 'all' || facet === 'in_stock' || facet === 'marvel' || facet === 'disney') {
    for (const p of storeProducts) {
      if (facet === 'marvel' && p.category !== 'marvel') continue;
      if (facet === 'disney' && p.category !== 'disney') continue;
      const tLow = p.title.toLowerCase();
      const mLow = `${p.subtitle} ${p.description} ${p.franchise} ${p.popNumber} ${(p.tags || []).join(' ')}`.toLowerCase();
      if (onlyExclusive && !mLow.includes('exclusive') && !mLow.includes('blacklight')) continue;

      if (!hasQuery) {
        scored.push({ product: p, score: 1500, price: p.basePriceUSD });
      } else {
        const s = scoreTextMatch(tLow, mLow, variants, true);
        if (s > 0) {
          scored.push({ product: p, score: s + 400, price: p.basePriceUSD });
        }
      }
    }
  }

  // 2. Score full 23,939 Funko database
  if (facet !== 'in_stock') {
    // Pass 1: exact / substring / multi-token (super fast ~8ms)
    let dbHits = 0;
    for (let i = 0; i < db.length; i++) {
      const rec = db[i];
      if (onlyExclusive && !rec.isExclusive) continue;
      if (!matchesFacet(rec, facet)) continue;

      if (!hasQuery) {
        scored.push({ product: rec.product, score: rec.isExclusive ? 120 : 100, price: rec.priceUSD });
        dbHits++;
        if (sort === 'relevance' && dbHits >= limit * 3) break;
      } else {
        const s = scoreTextMatch(rec.titleLower, rec.seriesLower, variants, false);
        if (s > 0) {
          scored.push({ product: rec.product, score: s, price: rec.priceUSD });
          dbHits++;
        }
      }
    }

    // Pass 2: if query yielded very few exact hits (< 8), run typo-tolerant fuzzy pass!
    if (hasQuery && dbHits < 8) {
      const existingIds = new Set(scored.map((x) => x.product.id));
      for (let i = 0; i < db.length; i++) {
        const rec = db[i];
        if (existingIds.has(rec.id)) continue;
        if (onlyExclusive && !rec.isExclusive) continue;
        if (!matchesFacet(rec, facet)) continue;
        const s = scoreTextMatch(rec.titleLower, rec.seriesLower, variants, true);
        if (s > 0) {
          scored.push({ product: rec.product, score: s, price: rec.priceUSD });
        }
      }
    }
  }

  // Sort results
  if (sort === 'price_asc') {
    scored.sort((a, b) => a.price - b.price || b.score - a.score);
  } else if (sort === 'price_desc') {
    scored.sort((a, b) => b.price - a.price || b.score - a.score);
  } else if (sort === 'title_asc') {
    scored.sort((a, b) => a.product.title.localeCompare(b.product.title));
  } else {
    scored.sort((a, b) => b.score - a.score);
  }

  const totalMatched = !hasQuery && facet === 'all' && !onlyExclusive
    ? storeProducts.length + db.length
    : scored.length;

  return {
    items: scored.slice(0, limit).map((x) => x.product),
    totalMatched,
    expandedQuery: expanded,
    elapsedMs: Math.round(performance.now() - t0)
  };
}
