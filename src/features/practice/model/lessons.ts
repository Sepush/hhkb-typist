import { normalizePassage } from './typing';

export type LessonCategory = 'words' | 'quotes' | 'code' | 'symbols' | 'numbers' | 'hhkb';
export type LessonLength = 'short' | 'medium' | 'long';

export interface Passage {
  text: string;
  source: string;
}

export const CATEGORY_OPTIONS: { label: string; value: LessonCategory }[] = [
  { label: '词流', value: 'words' },
  { label: '名句', value: 'quotes' },
  { label: '代码', value: 'code' },
  { label: '符号', value: 'symbols' },
  { label: '数字', value: 'numbers' },
  { label: '指法', value: 'hhkb' },
];

export const LENGTH_OPTIONS: { label: string; value: LessonLength }[] = [
  { label: '短句', value: 'short' },
  { label: '段落', value: 'medium' },
  { label: '长文', value: 'long' },
];

const COMMON_WORDS = (
  'the of and to in is you that it he was for on are with as his they be at one have this from or had by not ' +
  'word but what all were we when your can said there use an each which she do how their if will up other about out many then them ' +
  'these so some her would make like him into time has look two more go see no way could my than first been who its now people ' +
  'into just over think also after back once through into great ideas before turned away under never while might those both shall ' +
  'without still between should because around though during different number program code work world water long small large light ' +
  'sound music paper story point question answer school house river stone wind rain cloud tree forest mountain ocean field garden ' +
  'hand finger thumb wrist space shift control return escape enter left right press touch feel type write read learn study focus ' +
  'calm quiet simple clean clear sharp bright morning evening night today moment memory practice rhythm speed steady flow motion ' +
  'open close start stop create build change move carry hold find keep give take bring show follow form cross past behind above ' +
  'below beside toward inside outside system keyboard terminal command letter symbol line page screen window design craft'
).split(/\s+/);

const QUOTES: Passage[] = [
  { text: 'Simplicity is the ultimate sophistication.', source: 'Leonardo da Vinci' },
  { text: 'The quick brown fox jumps over the lazy dog near the river bank.', source: 'English Pangram' },
  { text: 'Talk is cheap. Show me the code.', source: 'Linus Torvalds' },
  {
    text: 'Programs must be written for people to read, and only incidentally for machines to execute.',
    source: 'Harold Abelson',
  },
  { text: 'Everything should be made as simple as possible, but not simpler.', source: 'Albert Einstein' },
  { text: 'The only way to do great work is to love what you do.', source: 'Steve Jobs' },
  { text: 'In the middle of difficulty lies opportunity.', source: 'Albert Einstein' },
  { text: 'It does not matter how slowly you go as long as you do not stop.', source: 'Confucius' },
  { text: 'First, solve the problem. Then, write the code.', source: 'John Johnson' },
  { text: 'Stay hungry, stay foolish.', source: 'Stewart Brand' },
  {
    text: 'Perfection is achieved not when there is nothing more to add, but when there is nothing left to take away.',
    source: 'Antoine de Saint-Exupéry',
  },
  { text: 'The secret of getting ahead is getting started.', source: 'Mark Twain' },
  { text: 'Quality is not an act, it is a habit.', source: 'Aristotle' },
  {
    text: 'What we hope ever to do with ease, we must learn first to do with diligence.',
    source: 'Samuel Johnson',
  },
  {
    text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.',
    source: 'Will Durant',
  },
  { text: 'The best way to predict the future is to invent it.', source: 'Alan Kay' },
  {
    text: 'Any sufficiently advanced technology is indistinguishable from magic.',
    source: 'Arthur C. Clarke',
  },
  { text: 'Debugging is twice as hard as writing the code in the first place.', source: 'Brian Kernighan' },
  { text: 'Premature optimization is the root of all evil.', source: 'Donald Knuth' },
  { text: 'Make it work, make it right, make it fast.', source: 'Kent Beck' },
  { text: 'Simplicity is prerequisite for reliability.', source: 'Edsger W. Dijkstra' },
  {
    text: 'The most important property of a program is whether it accomplishes the intention of its user.',
    source: 'C.A.R. Hoare',
  },
  { text: 'Controlling complexity is the essence of computer programming.', source: 'Brian Kernighan' },
  { text: 'Deleted code is debugged code.', source: 'Jeff Sickel' },
  { text: 'Good code is its own best documentation.', source: 'Steve McConnell' },
  { text: 'Before software can be reusable it first has to be usable.', source: 'Ralph Johnson' },
  { text: 'Truth can only be found in one place: the code.', source: 'Robert C. Martin' },
  { text: 'Clean code always looks like it was written by someone who cares.', source: 'Michael Feathers' },
  {
    text: 'You cannot connect the dots looking forward; you can only connect them looking backwards.',
    source: 'Steve Jobs',
  },
  { text: 'Whatever you do, work at it with all your heart.', source: 'Proverbs' },
  { text: 'A journey of a thousand miles begins with a single step.', source: 'Lao Tzu' },
  {
    text: 'It is not the strongest of the species that survives, but the one most responsive to change.',
    source: 'Leon C. Megginson',
  },
  { text: 'Luck is what happens when preparation meets opportunity.', source: 'Seneca' },
  { text: 'Knowing yourself is the beginning of all wisdom.', source: 'Aristotle' },
  { text: 'The unexamined life is not worth living.', source: 'Socrates' },
  { text: 'He who has a why to live can bear almost any how.', source: 'Friedrich Nietzsche' },
  {
    text: 'All happy families are alike; each unhappy family is unhappy in its own way.',
    source: 'Leo Tolstoy',
  },
  { text: 'The mind is everything. What you think you become.', source: 'Buddha' },
  { text: 'Life is really simple, but we insist on making it complicated.', source: 'Confucius' },
  { text: 'A room with books in it induces me to research.', source: 'Dorothy Parker' },
  { text: 'Nothing is impossible. The word itself says I am possible.', source: 'Audrey Hepburn' },
  {
    text: 'I have not failed. I have just found ten thousand ways that will not work.',
    source: 'Thomas A. Edison',
  },
  {
    text: 'Genius is one percent inspiration and ninety-nine percent perspiration.',
    source: 'Thomas A. Edison',
  },
  { text: 'Whether you think you can, or you think you cannot, you are right.', source: 'Henry Ford' },
  { text: 'Do what you can, with what you have, where you are.', source: 'Theodore Roosevelt' },
  { text: 'What we know is a drop, what we do not know is an ocean.', source: 'Isaac Newton' },
  { text: 'Science is a way of thinking much more than it is a body of knowledge.', source: 'Carl Sagan' },
  { text: 'Somewhere, something incredible is waiting to be known.', source: 'Carl Sagan' },
  {
    text: 'The important thing is not to stop questioning. Curiosity has its own reason for existing.',
    source: 'Albert Einstein',
  },
  {
    text: 'Great things are not done by impulse, but by a series of small things brought together.',
    source: 'Vincent van Gogh',
  },
];

const CODE_SNIPPETS: Passage[] = [
  {
    text: 'const sum = (nums: number[]) => nums.reduce((acc, n) => acc + n, 0);',
    source: 'TypeScript · Reduce',
  },
  {
    text: 'export function cn(...parts: Array<string | false>) { return parts.filter(Boolean).join(" "); }',
    source: 'TypeScript · Utility',
  },
  { text: 'const [value, setValue] = useState<string>("");', source: 'React · Hooks' },
  {
    text: 'const promise = new Promise((resolve, reject) => setTimeout(resolve, 250));',
    source: 'JavaScript · Promise',
  },
  {
    text: 'fn main() { let names = vec!["topre", "hhkb", "type"]; for name in names { println!("{name}"); } }',
    source: 'Rust · Ownership',
  },
  { text: 'result := make(map[string]int); for _, key := range keys { result[key]++ }', source: 'Go · Map' },
  { text: 'grep -rn "TODO" src/ | awk -F: \'{print $1}\' | sort | uniq -c', source: 'Shell · Pipeline' },
  { text: 'git switch -c feat/keyboard && git add -A && git commit -m "feat: init"', source: 'Shell · Git' },
  {
    text: 'const handler = (event: KeyboardEvent) => { if (event.key === "Enter") event.preventDefault(); };',
    source: 'TypeScript · DOM',
  },
  {
    text: 'export const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);',
    source: 'TypeScript · Math',
  },
  {
    text: 'async function load<T>(url: string): Promise<T> { const res = await fetch(url); return res.json(); }',
    source: 'TypeScript · Fetch',
  },
  {
    text: 'const active = items.filter(item => item.done).map(item => item.id).join(", ");',
    source: 'JavaScript · Array',
  },
  {
    text: 'type Props = { children: ReactNode; className?: string; disabled?: boolean };',
    source: 'TypeScript · Types',
  },
  {
    text: 'const { data, isLoading, error } = useQuery({ queryKey: ["users"], queryFn: fetchUsers });',
    source: 'React · Query',
  },
  {
    text: 'SELECT id, name, created_at FROM users WHERE active = TRUE ORDER BY created_at DESC LIMIT 20;',
    source: 'SQL · Query',
  },
  { text: 'UPDATE profiles SET updated_at = NOW() WHERE user_id = $1 RETURNING id;', source: 'SQL · Update' },
  { text: 'docker compose up -d --build && docker compose logs -f --tail=100 web', source: 'Shell · Docker' },
  { text: 'find . -name "*.test.ts" -not -path "*/node_modules/*" | xargs ls -lh', source: 'Shell · Find' },
  {
    text: 'impl Default for Config { fn default() -> Self { Self { width: 80, height: 24 } } }',
    source: 'Rust · Trait',
  },
  {
    text: 'match action { Action::Push(key) => stack.push(key), Action::Clear => stack.clear() }',
    source: 'Rust · Match',
  },
  { text: 'package main; import "fmt"; func main() { fmt.Println("hello, hhkb") }', source: 'Go · Main' },
  { text: 'if err != nil { return fmt.Errorf("load config: %w", err) }', source: 'Go · Error' },
  {
    text: 'with open("notes.txt", "r", encoding="utf-8") as file: lines = [line.strip() for line in file]',
    source: 'Python · File',
  },
  {
    text: 'def chunk(items, size): return [items[i:i + size] for i in range(0, len(items), size)]',
    source: 'Python · Slice',
  },
  {
    text: 'const debounce = (fn, ms = 150) => { let id; return (...args) => { clearTimeout(id); id = setTimeout(() => fn(...args), ms); }; };',
    source: 'JavaScript · Timer',
  },
  {
    text: 'const memo = <T,>(fn: (x: T) => number) => { const cache = new Map(); return (x: T) => cache.get(x) ?? fn(x); };',
    source: 'TypeScript · Cache',
  },
  {
    text: 'useEffect(() => { const onResize = () => setWidth(window.innerWidth); window.addEventListener("resize", onResize); return () => window.removeEventListener("resize", onResize); }, []);',
    source: 'React · Effect',
  },
  {
    text: 'const routes = [{ path: "/", element: <Home /> }, { path: "/about", element: <About /> }];',
    source: 'React · Routes',
  },
  {
    text: 'interface User { readonly id: string; name: string; tags: Set<string>; createdAt: Date }',
    source: 'TypeScript · Interface',
  },
  { text: 'git log --oneline --graph --decorate -n 20', source: 'Shell · Git' },
  { text: "ps aux | grep node | grep -v grep | awk '{print $2}' | xargs kill -9", source: 'Shell · Process' },
  {
    text: 'let doubled: Vec<i32> = values.iter().map(|x| x * 2).filter(|x| *x > 10).collect();',
    source: 'Rust · Iterator',
  },
  { text: 'const groups = Object.groupBy(users, user => user.role);', source: 'JavaScript · GroupBy' },
  {
    text: 'export default function App() { return <main className="app-shell"><Outlet /></main>; }',
    source: 'React · Component',
  },
];

const SYMBOL_PARTS = [
  'const { a, b, ...rest } = payload;',
  'arr?.[index] ?? fallback;',
  'if (x >= 0 && x <= 100) { y++; }',
  'items.map(x => ({ ...x, ok: true }));',
  '/* TODO: refine */ // note',
  'type T = keyof typeof obj;',
  'fn::<Vec<u8>>(&[0x01, 0x7f])',
  'const s = `${head}:${tail}`;',
  'regex = /^[a-z0-9_-]+$/i.test(input);',
  '(a + b) * (c - d) / 2;',
  '[0, 1].reduce((p, c) => p + c, 0);',
  'assert!(ptr != null);',
  '"double" \'single\' `template`',
  'export { A as default } from "./mod";',
  'if (!ok) throw new Error("bad input");',
];

const NUMBER_TEMPLATES: ((r: () => number) => string)[] = [
  r => `${int(r, 10, 254)}.${int(r, 0, 255)}.${int(r, 0, 255)}.${int(r, 1, 254)}:${int(r, 1024, 65535)}`,
  r =>
    `2026-${pad2(int(r, 1, 12))}-${pad2(int(r, 1, 28))}T${pad2(int(r, 0, 23))}:${pad2(int(r, 0, 59))}:${pad2(int(r, 0, 59))}Z`,
  r => `v${int(r, 0, 9)}.${int(r, 0, 24)}.${int(r, 0, 99)}-rc.${int(r, 1, 9)}`,
  r => `0x${hex(r, 6)} 0x${hex(r, 4)} ${hex(r, 8)}`,
  r => `#${hex(r, 3)} #${hex(r, 6)} rgb(${int(r, 0, 255)}, ${int(r, 0, 255)}, ${int(r, 0, 255)})`,
  r => `?page=${int(r, 1, 99)}&limit=${int(r, 10, 100)}&q=hhkb`,
  r => `${int(r, -99, 999)} + ${int(r, 1, 99)} * ${int(r, 2, 12)} = ${int(r, 100, 9999)}`,
  r => `${(r() * 100).toFixed(2)}% ±${(r() * 5).toFixed(2)}%`,
  r => `${int(r, 100, 999)} ${int(r, 100, 999)} ${int(r, 100, 999)} ${int(r, 100, 999)}`,
  r => `id=${int(r, 10000, 99999)}&token=${hex(r, 8)}-${hex(r, 4)}`,
];

const HHKB_DRILL_GROUPS = [
  'asdf',
  'jkl;',
  'qwer',
  'uiop',
  'zxcv',
  'nm,.',
  'a;',
  's:',
  'd"',
  'fj',
  'jf',
  'gh',
  'hj',
  'jk',
  'kl',
  ';l',
  '[;',
  ']\\',
  '{[',
  '}]',
  '();',
  '{}',
  '[]',
  '()',
  'the',
  'and',
  'ing',
  'ion',
  'tion',
  'her',
  'ere',
  'ent',
  'ter',
  'was',
  'for',
  'are',
  'with',
  'his',
  'they',
  'been',
  'from',
];

const RECENT_LIMIT = 40;
const recentTexts: string[] = [];

function int(r: () => number, min: number, max: number): number {
  return Math.floor(r() * (max - min + 1)) + min;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function hex(r: () => number, len: number): string {
  let out = '';
  for (let i = 0; i < len; i += 1) out += int(r, 0, 15).toString(16);
  return out;
}

function pick<T>(list: readonly T[], r: () => number): T {
  return list[Math.floor(r() * list.length) % list.length];
}

function generateWords(length: LessonLength, r: () => number): string {
  const count = length === 'short' ? int(r, 12, 16) : length === 'medium' ? int(r, 26, 34) : int(r, 50, 64);
  const words: string[] = [];
  let prev = '';
  for (let i = 0; i < count; i += 1) {
    let w = pick(COMMON_WORDS, r);
    if (w === prev) w = pick(COMMON_WORDS, r);
    words.push(w);
    prev = w;
  }
  return words.join(' ');
}

function generateSymbols(length: LessonLength, r: () => number): string {
  const count = length === 'short' ? 3 : length === 'medium' ? 6 : 10;
  return pickMany(SYMBOL_PARTS, count, r).join(' ');
}

function generateNumbers(length: LessonLength, r: () => number): string {
  const count = length === 'short' ? 4 : length === 'medium' ? 8 : 14;
  return Array.from({ length: count }, () => pick(NUMBER_TEMPLATES, r)(r)).join('  ');
}

function generateHhkb(length: LessonLength, r: () => number): string {
  const groups = length === 'short' ? 8 : length === 'medium' ? 15 : 26;
  const out: string[] = [];
  for (let i = 0; i < groups; i += 1) {
    if (i % 5 === 4) {
      out.push(pick(['asdf jkl;', 'jkl; asdf', 'a s d f j k l ;', 'q w e r u i o p'], r));
    } else {
      out.push(pick(HHKB_DRILL_GROUPS, r));
    }
  }
  return out.join(' ');
}

function pickMany<T>(list: readonly T[], count: number, r: () => number): T[] {
  const pool = [...list];
  const result: T[] = [];
  while (result.length < count && pool.length > 0) {
    const index = Math.floor(r() * pool.length) % pool.length;
    result.push(pool[index]);
    pool.splice(index, 1);
  }
  return result;
}

function sliceAtWordBoundary(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  const slice = text.slice(0, maxLength);
  const lastSpace = slice.lastIndexOf(' ');
  return (lastSpace > maxLength * 0.65 ? slice.slice(0, lastSpace) : slice).trim();
}

const TARGET_LENGTH: Record<Exclude<LessonLength, 'short'> | 'short', number> = {
  short: 72,
  medium: 148,
  long: 280,
};

function generateCandidate(
  category: LessonCategory,
  length: LessonLength,
  r: () => number,
  previousText?: string,
): Passage {
  switch (category) {
    case 'words':
      return { text: generateWords(length, r), source: '高频词随机流' };
    case 'symbols':
      return { text: generateSymbols(length, r), source: '符号组合生成' };
    case 'numbers':
      return { text: generateNumbers(length, r).replace(/\s+/g, ' '), source: '数值与参数生成' };
    case 'hhkb':
      return { text: generateHhkb(length, r), source: 'HHKB 指法随机组合' };
    case 'quotes':
    case 'code': {
      const pool = category === 'quotes' ? QUOTES : CODE_SNIPPETS;
      if (length === 'short') {
        const available = pool.filter(item => item.text !== previousText);
        return pick(available.length > 0 ? available : pool, r);
      }
      const count = length === 'medium' ? int(r, 2, 3) : int(r, 4, 6);
      const chosen = pickMany(pool, count, r);
      const joined = normalizePassage(chosen.map(item => item.text).join(' '));
      return {
        text: sliceAtWordBoundary(joined, TARGET_LENGTH[length]),
        source: category === 'quotes' ? '英文精选' : '代码精选',
      };
    }
  }
}

export function buildLesson(
  category: LessonCategory,
  length: LessonLength,
  previousText?: string,
  random: () => number = Math.random,
): Passage {
  let candidate = generateCandidate(category, length, random, previousText);
  for (let attempt = 0; attempt < 10; attempt += 1) {
    if (candidate.text !== previousText && !recentTexts.includes(candidate.text)) break;
    candidate = generateCandidate(category, length, random, previousText);
  }
  recentTexts.push(candidate.text);
  if (recentTexts.length > RECENT_LIMIT) recentTexts.splice(0, recentTexts.length - RECENT_LIMIT);
  return candidate;
}
