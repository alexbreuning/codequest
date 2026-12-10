import { useRef, useState } from 'preact/hooks';
import { Capacitor } from '@capacitor/core';
import { regions } from '../content';
import { applySave, copySave, describeSave, exportSaveFile, parseSave } from '../state/save-file';
import { BADGES } from '../state/badges';
import { resetProgress, setSound, useProgress } from '../state/progress';
import { dayKey, levelProgress, liveStreak } from '../state/rules';

export function Profile({ onBack }: { onBack: () => void }) {
  const p = useProgress();
  const lp = levelProgress(p.xp);
  const today = dayKey();
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const k = dayKey(d);
    return { k, label: d.toLocaleDateString(undefined, { weekday: 'narrow' }), xp: p.daily[k] ?? 0 };
  });
  const maxXp = Math.max(30, ...week.map((w) => w.xp));
  const acc = p.stats.answered ? Math.round((p.stats.correctFirstTry / p.stats.answered) * 100) : 0;

  return (
    <div class="profile">
      <div class="profile-head">
        <button class="icon-btn" onClick={onBack} aria-label="Back">←</button>
        <h1>Your progress</h1>
      </div>

      <section class="card level-card">
        <div class="big-level">Lv {lp.level}</div>
        <div class="xp-bar"><div class="xp-fill" style={{ width: `${lp.pct * 100}%` }} /></div>
        <div class="muted">{p.xp} XP total · {lp.needed - lp.into} XP to level {lp.level + 1}</div>
      </section>

      <section class="stat-row">
        <div class="stat"><div class="stat-num">🔥 {liveStreak(p.streak, today)}</div><div class="stat-label">day streak</div></div>
        <div class="stat"><div class="stat-num">🧊 {p.streak.freezes}</div><div class="stat-label">streak freezes</div></div>
        <div class="stat"><div class="stat-num">{p.streak.best}</div><div class="stat-label">best streak</div></div>
        <div class="stat"><div class="stat-num">{acc}%</div><div class="stat-label">first-try</div></div>
      </section>

      <section class="card">
        <h2>This week</h2>
        <div class="week">
          {week.map((w) => (
            <div class={`week-day ${w.k === today ? 'today' : ''}`} key={w.k} title={`${w.k}: ${w.xp} XP`}>
              <div class="week-bar"><div style={{ height: `${(w.xp / maxXp) * 100}%` }} /></div>
              <span>{w.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section class="card">
        <h2>Regions</h2>
        {regions.map((r) => {
          const n = r.levels.filter((l) => p.completed[l.id]).length;
          const stars = r.levels.reduce((s, l) => s + (p.completed[l.id]?.stars ?? 0), 0);
          return (
            <div class={`region-row region-${r.id}`} key={r.id}>
              <span>{r.emoji} {r.name}</span>
              <div class="mini-bar"><div style={{ width: `${(n / r.levels.length) * 100}%` }} /></div>
              <span class="muted">{n}/{r.levels.length} · ★{stars}</span>
            </div>
          );
        })}
      </section>

      <section class="card">
        <h2>Badges <span class="muted">{p.badges.length}/{BADGES.length}</span></h2>
        <div class="badge-grid">
          {BADGES.map((b) => {
            const has = p.badges.includes(b.id);
            return (
              <div class={`badge-card ${has ? 'earned' : 'locked'}`} key={b.id} title={b.desc}>
                <div class="badge-emoji">{has ? b.emoji : '?'}</div>
                <div><strong>{b.name}</strong><div class="muted">{b.desc}</div></div>
              </div>
            );
          })}
        </div>
      </section>

      <SaveData />

      <section class="card settings">
        <h2>Settings</h2>
        <label class="toggle">
          <input type="checkbox" checked={p.settings.sound} onChange={(e) => setSound(e.currentTarget.checked)} />
          <span>Sound effects</span>
        </label>
        <button class="btn danger" onClick={() => { if (confirm('Erase all XP, streaks and badges? This cannot be undone.')) resetProgress(); }}>
          Reset progress
        </button>
        <p class="muted small">
          Haskell runs on <a href="https://github.com/augustss/MicroHs" target="_blank" rel="noreferrer">MicroHs</a> (Apache-2.0),
          F# on <a href="https://fable.io" target="_blank" rel="noreferrer">Fable</a> (MIT). The APL interpreter is built into CodeQuest and follows Dyalog APL.
        </p>
      </section>
    </div>
  );
}

/** Export and import of the save game, to move progress to another device or a reinstalled app. */
function SaveData() {
  const native = Capacitor.isNativePlatform();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pasting, setPasting] = useState(false);
  const [pasted, setPasted] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const attempt = async (f: () => Promise<string | null>) => {
    try {
      const text = await f();
      if (text) setMsg({ ok: true, text });
    } catch (e: any) {
      setMsg({ ok: false, text: e?.message ?? String(e) });
    }
  };

  const importText = (text: string) => attempt(async () => {
    const save = parseSave(text);
    if (!confirm(`Replace your current progress with this save?\n\n${describeSave(save)}\n\nYour current progress on this device will be overwritten.`)) return null;
    await applySave(save);
    setPasting(false);
    setPasted('');
    return `Save loaded: ${describeSave(save)}`;
  });

  return (
    <section class="card save-data">
      <h2>Save data</h2>
      <p class="muted small">
        Your progress is stored on this device only. To keep it when you reinstall the app or move to another
        phone or PC, export it here and import it in the new app.
      </p>
      <div class="save-actions">
        <button class="btn" onClick={() => attempt(async () => (await exportSaveFile()) === 'shared' ? null : 'Save file downloaded.')}>
          {native ? '📤 Share save file' : '💾 Download save file'}
        </button>
        <button class="btn" onClick={() => attempt(async () => { await copySave(); return 'Save code copied. Paste it somewhere safe, like a note or a message to yourself.'; })}>
          📋 Copy save code
        </button>
      </div>
      <div class="save-actions">
        <button class="btn" onClick={() => fileRef.current?.click()}>📂 Import save file</button>
        <button class="btn" onClick={() => { setPasting(!pasting); setMsg(null); }}>✍️ Paste save code</button>
        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json,text/plain"
          hidden
          onChange={async (e) => {
            const file = e.currentTarget.files?.[0];
            e.currentTarget.value = '';
            if (file) importText(await file.text());
          }}
        />
      </div>
      {pasting && (
        <div class="save-paste">
          <textarea
            rows={4}
            placeholder='Paste the save code here (it starts with {"app":"codequest-save"…)'
            value={pasted}
            onInput={(e) => setPasted(e.currentTarget.value)}
            spellcheck={false}
          />
          <button class="btn primary" disabled={!pasted.trim()} onClick={() => importText(pasted)}>Load this save</button>
        </div>
      )}
      {msg && <p class={`save-msg ${msg.ok ? 'ok' : 'bad'}`} role="status">{msg.text}</p>}
    </section>
  );
}
