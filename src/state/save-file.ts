// Moving a save game between devices and app installs: export it as a JSON file (or a copied
// "save code"), then import it in the new install. Includes the progress plus the app's own
// localStorage entries (practice and sandbox code, chosen region, keyboard page), all "cq-…".
import { Capacitor } from '@capacitor/core';
import { getProgress, replaceProgress, type Progress } from './progress';
import { levelForXp } from './rules';

const MAGIC = 'codequest-save';
const LOCAL_PREFIX = 'cq-';

export interface SaveFile {
  app: typeof MAGIC;
  format: 1;
  exported: string;
  progress: Progress;
  local: Record<string, string>;
}

export function buildSave(): string {
  const local: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)!;
    if (k.startsWith(LOCAL_PREFIX)) local[k] = localStorage.getItem(k) ?? '';
  }
  const save: SaveFile = { app: MAGIC, format: 1, exported: new Date().toISOString(), progress: getProgress(), local };
  return JSON.stringify(save);
}

/** Reads a save file or pasted save code. Throws an Error with a message for the player. */
export function parseSave(text: string): SaveFile {
  let data: any;
  try {
    data = JSON.parse(text.trim());
  } catch {
    throw new Error('This is not a CodeQuest save (it is not valid save data).');
  }
  // Also accept a bare Progress object, in case someone saved just that.
  if (data && data.version === 1 && typeof data.xp === 'number' && data.completed) {
    data = { app: MAGIC, format: 1, exported: '', progress: data, local: {} };
  }
  if (!data || data.app !== MAGIC) throw new Error('This is not a CodeQuest save.');
  if (data.format !== 1) throw new Error('This save comes from a newer version of CodeQuest. Update the app first.');
  const p = data.progress;
  if (!p || p.version !== 1 || typeof p.xp !== 'number' || typeof p.completed !== 'object') {
    throw new Error('The save is damaged: its progress data is missing.');
  }
  if (data.local && typeof data.local !== 'object') throw new Error('The save is damaged.');
  return { ...data, local: data.local ?? {} };
}

/** One line describing a save, shown before importing it. */
export function describeSave(s: SaveFile): string {
  const p = s.progress;
  const lessons = Object.keys(p.completed).length;
  const solved = new Set(Object.keys(p.solved ?? {}).map((k) => k.split('/')[0])).size;
  const when = s.exported ? ` · saved ${new Date(s.exported).toLocaleString()}` : '';
  return `Level ${levelForXp(p.xp)} · ${p.xp} XP · ${lessons} lessons · ${solved} practice problems${when}`;
}

/** Replaces the current save with this one. */
export async function applySave(s: SaveFile) {
  for (const [k, v] of Object.entries(s.local)) {
    if (k.startsWith(LOCAL_PREFIX) && typeof v === 'string') localStorage.setItem(k, v);
  }
  await replaceProgress(s.progress);
}

const fileName = () => `codequest-save-${new Date().toISOString().slice(0, 10)}.json`;

/**
 * Exports the save as a file. In the Android app it opens the share sheet (save to Drive or
 * Files, send by mail…); in a browser it downloads the file.
 */
export async function exportSaveFile(): Promise<'shared' | 'downloaded'> {
  const json = buildSave();
  if (Capacitor.isNativePlatform()) {
    const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem');
    const { Share } = await import('@capacitor/share');
    const { uri } = await Filesystem.writeFile({ path: fileName(), data: json, directory: Directory.Cache, encoding: Encoding.UTF8 });
    await Share.share({ title: 'CodeQuest save', dialogTitle: 'Keep your CodeQuest save', files: [uri] });
    return 'shared';
  }
  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: fileName() });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return 'downloaded';
}

/** Copies the save to the clipboard as text ("save code"). */
export async function copySave(): Promise<void> {
  const json = buildSave();
  try {
    await navigator.clipboard.writeText(json);
  } catch {
    // Older WebViews: fall back to a hidden text area
    const ta = Object.assign(document.createElement('textarea'), { value: json });
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.append(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    if (!ok) throw new Error('Could not copy to the clipboard.');
  }
}
