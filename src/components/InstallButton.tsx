import { useEffect, useState } from 'preact/hooks';

/** Shows "Install" when the browser offers to install the app (Chrome/Edge on PC and Android). */
export function InstallButton() {
  const [evt, setEvt] = useState<any>(null);
  useEffect(() => {
    const h = (e: Event) => { e.preventDefault(); setEvt(e); };
    addEventListener('beforeinstallprompt', h);
    addEventListener('appinstalled', () => setEvt(null));
    return () => removeEventListener('beforeinstallprompt', h);
  }, []);
  if (!evt) return null;
  return (
    <button class="chip install" onClick={async () => { evt.prompt(); await evt.userChoice; setEvt(null); }}>
      ⬇ Install
    </button>
  );
}
