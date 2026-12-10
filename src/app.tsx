import { useEffect, useState } from 'preact/hooks';
import { regions, findLevel } from './content';
import type { Region } from './content/schema';
import { WorldMap } from './screens/WorldMap';
import { LevelPlayer } from './screens/LevelPlayer';
import { Profile } from './screens/Profile';
import { PracticeList, ProblemView, practiceLang } from './screens/Practice';
import { Sandbox, sandboxLang } from './screens/Sandbox';
import { problems } from './problems';
import type { LangId } from './runners/runner';
import { useProgress } from './state/progress';
import { dayKey, levelProgress, liveStreak } from './state/rules';
import { InstallButton } from './components/InstallButton';

type Route =
  | { k: 'map'; region: Region['id'] } | { k: 'play'; levelId: string } | { k: 'profile' }
  | { k: 'practice' } | { k: 'problem'; id: string; lang: LangId } | { k: 'sandbox'; lang: LangId };

const LANG_IDS: LangId[] = ['apl', 'haskell', 'fsharp'];

function parse(hash: string): Route {
  const [, a, b] = hash.replace(/^#/, '').split('/');
  if (a === 'play' && b && findLevel(b)) return { k: 'play', levelId: b };
  if (a === 'profile') return { k: 'profile' };
  if (a === 'practice') {
    const c = hash.replace(/^#/, '').split('/')[3] as LangId;
    if (b && problems.some((x) => x.id === b)) return { k: 'problem', id: b, lang: LANG_IDS.includes(c) ? c : practiceLang() };
    return { k: 'practice' };
  }
  if (a === 'sandbox') return { k: 'sandbox', lang: LANG_IDS.includes(b as LangId) ? (b as LangId) : sandboxLang() };
  if (a === 'map' && regions.some((r) => r.id === b)) return { k: 'map', region: b as Region['id'] };
  return { k: 'map', region: (localStorage.getItem('cq-region') as Region['id']) || 'apl' };
}
const go = (path: string) => { location.hash = path; };

export function App() {
  const [route, setRoute] = useState<Route>(() => parse(location.hash));
  useEffect(() => {
    const h = () => { setRoute(parse(location.hash)); scrollTo(0, 0); };
    addEventListener('hashchange', h);
    return () => removeEventListener('hashchange', h);
  }, []);

  if (route.k === 'play') {
    const found = findLevel(route.levelId)!;
    const { region, index } = found;
    const next = region.levels[index + 1];
    return (
      <div class={`app region-${region.id}`}>
        <LevelPlayer
          key={route.levelId}
          region={region}
          level={region.levels[index]}
          onExit={() => go(`/map/${region.id}`)}
          onNext={next ? () => go(`/play/${next.id}`) : undefined}
        />
      </div>
    );
  }

  if (route.k === 'problem') {
    const i = problems.findIndex((x) => x.id === route.id);
    const next = problems[i + 1];
    return (
      <div class={`app region-${route.lang}`}>
        <main>
          <ProblemView
            key={route.id}
            problem={problems[i]}
            lang={route.lang}
            onLang={(l) => { localStorage.setItem('cq-practice-lang', l); history.replaceState(null, '', `#/practice/${route.id}/${l}`); setRoute({ ...route, lang: l }); }}
            onBack={() => go('/practice')}
            onNext={next ? () => go(`/practice/${next.id}/${route.lang}`) : undefined}
          />
        </main>
      </div>
    );
  }

  if (route.k === 'sandbox') {
    const home = (localStorage.getItem('cq-region') as Region['id']) || 'apl';
    return (
      <div class={`app region-${route.lang}`}>
        <main>
          <Sandbox
            lang={route.lang}
            onLang={(l) => { localStorage.setItem('cq-sandbox-lang', l); history.replaceState(null, '', `#/sandbox/${l}`); setRoute({ k: 'sandbox', lang: l }); }}
            onBack={() => go(`/map/${home}`)}
          />
        </main>
      </div>
    );
  }

  if (route.k === 'practice') {
    const home = (localStorage.getItem('cq-region') as Region['id']) || 'apl';
    return (
      <div class="app region-practice">
        <TopBar onProfile={() => go('/profile')} onHome={() => go(`/map/${home}`)} />
        <main><PracticeList onOpen={(id) => go(`/practice/${id}`)} onBack={() => go(`/map/${home}`)} /></main>
      </div>
    );
  }

  const regionId = route.k === 'map' ? route.region : ((localStorage.getItem('cq-region') as Region['id']) || 'apl');
  return (
    <div class={`app region-${regionId}`}>
      <TopBar onProfile={() => go('/profile')} onHome={() => go(`/map/${regionId}`)} />
      <main>
        {route.k === 'profile' ? (
          <Profile onBack={() => history.length > 1 ? history.back() : go(`/map/${regionId}`)} />
        ) : (
          <WorldMap
            regionId={regionId}
            onRegion={(id) => { localStorage.setItem('cq-region', id); go(`/map/${id}`); }}
            onPlay={(id) => go(`/play/${id}`)}
            onPractice={() => go('/practice')}
            onSandbox={() => go(`/sandbox/${localStorage.getItem('cq-sandbox-lang') || regionId}`)}
          />
        )}
      </main>
    </div>
  );
}

function TopBar({ onProfile, onHome }: { onProfile: () => void; onHome: () => void }) {
  const p = useProgress();
  const lp = levelProgress(p.xp);
  const streak = liveStreak(p.streak, dayKey());
  const playedToday = p.streak.lastDay === dayKey();
  return (
    <header class="topbar">
      <button class="brand" onClick={onHome}><span class="brand-mark">⍺λ|&gt;</span> CodeQuest</button>
      <div class="topbar-stats">
        <InstallButton />
        <span class={`chip streak ${playedToday ? 'lit' : ''}`} title={playedToday ? 'Streak extended today!' : 'Finish a lesson today to keep your streak'}>🔥 {streak}</span>
        <button class="chip level" onClick={onProfile} title={`${p.xp} XP`}>
          <span class="lvl-ring" style={{ '--pct': `${lp.pct * 100}%` } as any}>{lp.level}</span>
          <span class="xp-text">{p.xp} XP</span>
        </button>
      </div>
    </header>
  );
}
