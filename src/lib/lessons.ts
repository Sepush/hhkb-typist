import { normalizePassage } from './typing';

export type LessonCategory = 'quotes' | 'code' | 'symbols' | 'numbers' | 'hhkb';
export type LessonLength = 'short' | 'medium' | 'long';

export interface Passage {
  text: string;
  source: string;
}

export const CATEGORY_OPTIONS: { label: string; value: LessonCategory }[] = [
  { label: '英文名句', value: 'quotes' },
  { label: '代码片段', value: 'code' },
  { label: '符号标点', value: 'symbols' },
  { label: '数字混合', value: 'numbers' },
  { label: 'HHKB 指法', value: 'hhkb' },
];

export const LENGTH_OPTIONS: { label: string; value: LessonLength }[] = [
  { label: '短句', value: 'short' },
  { label: '段落', value: 'medium' },
  { label: '长文', value: 'long' },
];

const POOLS: Record<LessonCategory, Passage[]> = {
  quotes: [
    { text: 'Simplicity is the ultimate sophistication.', source: 'Leonardo da Vinci' },
    { text: 'The quick brown fox jumps over the lazy dog near the river bank.', source: 'Pangram' },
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
    { text: 'Stay hungry, stay foolish, and keep your fingers on the home row.', source: 'Practice Notes' },
    {
      text: 'A keyboard without legends teaches your hands what your eyes no longer see.',
      source: 'HHKB Notes',
    },
    {
      text: 'Perfection is achieved not when there is nothing more to add, but when there is nothing left to take away.',
      source: 'Antoine de Saint-Exupéry',
    },
    { text: 'The secret of getting ahead is getting started.', source: 'Mark Twain' },
    { text: 'Less is more. Fewer keys mean shorter travel and calmer hands.', source: 'Keyboard Notes' },
    { text: 'Quality is not an act, it is a habit.', source: 'Aristotle' },
    {
      text: 'What we hope ever to do with ease, we must learn first to do with diligence.',
      source: 'Samuel Johnson',
    },
  ],
  code: [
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
    {
      text: 'result := make(map[string]int); for _, key := range keys { result[key]++ }',
      source: 'Go · Map',
    },
    { text: 'grep -rn "TODO" src/ | awk -F: \'{print $1}\' | sort | uniq -c', source: 'Shell · Pipeline' },
    {
      text: 'git switch -c feat/keyboard && git add -A && git commit -m "feat: init"',
      source: 'Shell · Git',
    },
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
  ],
  symbols: [
    { text: '{ [ ( ) ] } ; : , . / \\ | ` ~ ! @ # $ % ^ & * - _ = +', source: '符号全谱' },
    { text: 'const obj = { a: [1, 2, 3], b: (x) => ({ ...x, ok: !0 }) };', source: '括号与展开' },
    { text: 'if (a && b || !c) { return x ?? y; } // <= >= == === != !==', source: '逻辑与比较' },
    { text: '`${name}` -> ${`nested_${index}`} :: <T extends keyof U>', source: '模板与泛型' },
    { text: '"quotes" \'single\' `tick` /regex/g; /* comment */ // line', source: '引号与注释' },
    { text: 'fn_1 = (a=1, b=2) => a => b ? (a << 2) : (b >> 1);', source: '位运算' },
  ],
  numbers: [
    { text: '192.168.1.100:8080/api/v2/users?page=1&size=50&active=true', source: '网络与接口' },
    { text: '0x1f 0x2b 0x7e 0x3a 3.14159 2.71828 -273.15 +86.5%', source: '数值混合' },
    { text: '2026-12-24 19:30:05 #42 v1.0.3-b2 build 007', source: '时间与版本' },
    { text: '349, 901, 277, 812, 640, 103, 586, 423, 975', source: '数字节奏' },
    { text: 'id=42&token=8f3a-9c2d-71b0&timeout=3000&retries=5', source: '参数串' },
  ],
  hhkb: [
    { text: 'asdf jkl; asdf jkl; a s d f j k l ; aa ss dd ff jj kk ll ;;', source: '基准键位定位' },
    { text: 'ctrl esc del bsp tab enter diamond alt space fn', source: 'HHKB 修饰键分布' },
    { text: "hjkl h j k l hjkl ; l k j h asdf ghjk l;';", source: '指尖横向迁移' },
    { text: '[ ] { } ( ) ` ~ \\ | - = _ + ; : \' " < > ?', source: '无刻符号寻位' },
    { text: 'the and that with have this from they their would there', source: '英文高频词流' },
    { text: 'q w e r t y u i o p z x c v b n m qaz wsx edc rfv tgb', source: '上列与下列伸展' },
    { text: 'jkl; uio p [ ] m, ./ hjkl ;lkj fdsa 1234 5678 90-= ', source: '左右分区平衡' },
  ],
};

const TARGET_LENGTH: Record<LessonLength, number> = {
  short: 52,
  medium: 115,
  long: 210,
};

function sliceAtWordBoundary(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  const slice = text.slice(0, maxLength);
  const lastSpace = slice.lastIndexOf(' ');
  return (lastSpace > maxLength * 0.65 ? slice.slice(0, lastSpace) : slice).trim();
}

export function buildLesson(
  category: LessonCategory,
  length: LessonLength,
  previousText?: string,
  random: () => number = Math.random,
): Passage {
  const pool = POOLS[category];
  const targetLength = TARGET_LENGTH[length];

  if (length === 'short') {
    const candidates = pool.filter(item => item.text !== previousText);
    const list = candidates.length > 0 ? candidates : pool;
    return list[Math.floor(random() * list.length) % list.length];
  }

  const desiredParts = length === 'medium' ? 2 : 4;
  const chosen: Passage[] = [];
  const used = new Set<string>(previousText ? [previousText] : []);

  for (let i = 0; i < desiredParts; i += 1) {
    const available = pool.filter(item => !used.has(item.text));
    const list = available.length > 0 ? available : pool;
    const pick = list[Math.floor(random() * list.length) % list.length];
    chosen.push(pick);
    used.add(pick.text);
  }

  const joined = normalizePassage(chosen.map(item => item.text).join(' '));
  const text = sliceAtWordBoundary(joined, targetLength);
  const sources = [...new Set(chosen.map(item => item.source))];
  return { text, source: sources.join(' · ') };
}

export function getPassageSourceByText(text: string): string {
  for (const pool of Object.values(POOLS)) {
    const found = pool.find(item => item.text === text);
    if (found) return found.source;
  }
  return '自由文本';
}
