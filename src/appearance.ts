import schema from './schema.json';
export type Snapshot = Record<string, unknown>;
export interface Palette { id: string; name: string; mode: 'light' | 'dark'; colors: Record<string, number>; }
export const COLOR_FIELDS = ['customPrimaryColor', 'customSecondaryColor', 'sidebarBackgroundColor', 'inputBackgroundColor', 'bubbleAiBubbleColor', 'bubbleAiTextColor', 'bubbleUserBubbleColor', 'bubbleUserTextColor', 'cursorUserBubbleColor'] as const;
const allowed = new Set<string>([...COLOR_FIELDS, 'themeMode', 'useCustomColors']);
const fieldNames = new Set(schema.map(f => f.field));
const own = (value: Snapshot, key: string): boolean => Object.prototype.hasOwnProperty.call(value, key);
export function object(value: unknown): Snapshot {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('宿主未返回外观对象，未执行换肤。');
  return value as Snapshot;
}
export function canonical(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  const record = value as Snapshot;
  return '{' + Object.keys(record).sort().map(k => JSON.stringify(k) + ':' + canonical(record[k])).join(',') + '}';
}
export function captureSnapshot(ledger: Snapshot): Snapshot {
  // Saved records detect an unknown contract; they never supply appearance values.
  for (const [key, value] of Object.entries(ledger)) {
    if (!key.startsWith('theme_config_')) continue;
    for (const field of Object.keys(object(object(value).snapshot))) {
      if (!fieldNames.has(field)) throw new Error('宿主包含尚未支持的外观字段：' + field + '，未执行换肤。');
    }
  }
  const snapshot: Snapshot = {};
  for (const field of schema) {
    if (own(ledger, field.key)) snapshot[field.field] = ledger[field.key];
    else if (field.required) {
      if (field.kind.startsWith('Optional')) snapshot[field.field] = null;
      else throw new Error('宿主未提供实时字段：' + field.key + '，未执行换肤。');
    }
  }
  if (ledger.use_system_theme === true) snapshot.themeMode = 'system';
  return snapshot;
}
export function withPalette(snapshot: Snapshot, palette: Palette): Snapshot {
  if (!['light', 'dark'].includes(palette.mode)) throw new Error('无效日夜模式');
  if (Object.keys(palette.colors).length !== COLOR_FIELDS.length) throw new Error('配色字段不完整');
  const next: Snapshot = { ...snapshot, themeMode: palette.mode, useCustomColors: true };
  for (const field of COLOR_FIELDS) {
    const color = palette.colors[field];
    if (!Number.isInteger(color) || color < 0 || color > 0xffffffff) throw new Error('无效配色：' + field);
    next[field] = color;
  }
  for (const key of Object.keys(palette.colors)) if (!COLOR_FIELDS.includes(key as typeof COLOR_FIELDS[number])) throw new Error('不允许的配色字段：' + key);
  for (const key of Object.keys(snapshot)) if (!allowed.has(key) && canonical(snapshot[key]) !== canonical(next[key])) throw new Error('检测到非配色修改');
  return next;
}
export async function command(args: string[]): Promise<unknown> {
  const raw = await Tools.SoftwareSettings.exec(['--json', ...args]);
  return JSON.parse(raw);
}
export async function readAppearance(): Promise<Snapshot> { return object(await command(['theme', 'appearance'])); }
export function assertPaletteResult(before: Snapshot, after: Snapshot, palette: Palette): void {
  if (canonical(captureSnapshot(after)) !== canonical(withPalette(captureSnapshot(before), palette))) throw new Error('宿主应用结果与请求不一致，请查看外观设置。');
  const colorKeys = new Set(schema.filter(f => allowed.has(f.field)).map(f => f.key));
  for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
    if (colorKeys.has(key) || key === 'active_theme_config_id' || key === 'use_system_theme') continue;
    if (canonical(before[key]) !== canonical(after[key])) throw new Error('宿主改变了非配色偏好或已有主题：' + key);
  }
  if (after.active_theme_config_id != null) throw new Error('宿主未切换到自定义外观。');
}
export async function applyPalette(palette: Palette): Promise<void> {
  const before = await readAppearance();
  const next = withPalette(captureSnapshot(before), palette);
  if (canonical(await readAppearance()) !== canonical(before)) throw new Error('外观刚刚发生变化，请重新点击应用。');
  object(await command(['theme', 'custom', JSON.stringify(next)]));
  assertPaletteResult(before, await readAppearance(), palette);
}
