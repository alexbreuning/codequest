import { useRef, useState } from 'preact/hooks';
import { GLYPH_NAMES, GLYPH_PAGES, keyFor } from '../lib/apl-keys';
import { insertText } from '../lib/input-target';

const PAGE_KEY = 'cq-apl-kb-page';

/**
 * On-screen APL keyboard. Phones have no APL keys, so this is how you type ⍳ ⍴ ⍵ …
 * The glyphs are split over pages (tabs); swipe sideways over the keys to flip pages.
 */
export function AplKeyboard() {
  const [open, setOpen] = useState(true);
  const [tip, setTip] = useState<string | null>(null);
  const [page, setPageState] = useState(() => {
    const i = GLYPH_PAGES.findIndex((p) => p.id === localStorage.getItem(PAGE_KEY));
    return i < 0 ? 0 : i;
  });
  const setPage = (i: number) => {
    const n = (i + GLYPH_PAGES.length) % GLYPH_PAGES.length;
    setPageState(n);
    localStorage.setItem(PAGE_KEY, GLYPH_PAGES[n].id);
  };
  const swipe = useRef<{ x: number; y: number } | null>(null);

  return (
    <div class="apl-kb" role="toolbar" aria-label="APL glyphs">
      <div class="apl-kb-head">
        <span>{tip ?? 'Tap a glyph to type it · on a PC you can also type ` then a key (`i → ⍳)'}</span>
        <button class="link" onClick={() => setOpen(!open)}>{open ? 'Hide' : 'Show glyphs'}</button>
      </div>
      {open && (
        <>
          <div class="apl-kb-tabs" role="tablist">
            {GLYPH_PAGES.map((p, i) => (
              <button
                key={p.id}
                role="tab"
                aria-selected={i === page}
                class={`apl-kb-tab ${i === page ? 'on' : ''}`}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => setPage(i)}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div
            class="apl-kb-keys"
            role="tabpanel"
            onPointerDown={(e) => { swipe.current = { x: e.clientX, y: e.clientY }; }}
            onPointerUp={(e) => {
              const s = swipe.current;
              swipe.current = null;
              if (!s) return;
              const dx = e.clientX - s.x, dy = e.clientY - s.y;
              if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) setPage(page + (dx < 0 ? 1 : -1));
            }}
          >
            {[...GLYPH_PAGES[page].keys].map((g) => {
              const name = GLYPH_NAMES[g] ?? g;
              const k = keyFor(g);
              const label = `${g}  ${name}${k ? `  (\`${k})` : ''}`;
              return (
                <button
                  key={g}
                  class="glyph"
                  title={label}
                  aria-label={name}
                  // keep focus in the editor
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={() => { insertText(g); setTip(label); }}
                >
                  {g}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
