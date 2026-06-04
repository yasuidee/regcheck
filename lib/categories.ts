export interface Category {
  value: string;
  label: string;
  icon: string;
  group: string;
}

export const CATEGORIES: Category[] = [
  // ── お茶・飲料
  { value: 'tea',          icon: '🍵', label: 'お茶・緑茶',           group: '飲料' },
  { value: 'health_tea',   icon: '🌿', label: '健康茶・ハーブティー',   group: '飲料' },
  { value: 'powder_drink', icon: '🧉', label: '粉末飲料・ミックス',     group: '飲料' },
  { value: 'beverage',     icon: '🥤', label: '清涼飲料水・ジュース',   group: '飲料' },
  // ── サプリ・機能性
  { value: 'supplement',       icon: '💊', label: 'サプリメント・健康補助食品', group: 'サプリ・機能性' },
  { value: 'functional_food',  icon: '🌟', label: '機能性食品・栄養補助食品',  group: 'サプリ・機能性' },
  // ── 加工食品
  { value: 'confection',    icon: '🍬', label: '菓子・スナック・グミ',      group: '加工食品' },
  { value: 'dairy',         icon: '🥛', label: '乳製品・ヨーグルト・アイス', group: '加工食品' },
  { value: 'processed_food',icon: '🍱', label: '加工食品・レトルト・その他', group: '加工食品' },
];

export const CATEGORY_MAP: Record<string, string> = Object.fromEntries(
  CATEGORIES.map(c => [c.value, `${c.icon} ${c.label}`]),
);

/** value → 表示ラベル（アイコンなし） */
export function categoryLabel(value: string): string {
  const found = CATEGORIES.find(c => c.value === value);
  return found ? found.label : value;
}
