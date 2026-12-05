import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useEffect } from 'react';
import { ToastHost } from './components/effects/ToastHost';
import { useGame } from './stores/gameStore';
import { useMeta } from './stores/metaStore';
import { configureSound } from './utils/sound';
import { configureMusic, type MusicMood } from './utils/music';
import { seasonOf } from './components/game/season';
import { TitleScreen } from './pages/TitleScreen';
import { CharacterCreate } from './pages/CharacterCreate';
import { GameScreen } from './pages/GameScreen';
import { CollectionScreen } from './pages/CollectionScreen';

function useTheme() {
  const theme = useMeta((s) => s.settings.theme);
  useEffect(() => {
    const root = document.documentElement;
    const apply = (dark: boolean) => {
      root.dataset.theme = dark ? 'dark' : 'light';
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0E151D' : '#ECF0EC');
    };
    if (theme !== 'system') {
      apply(theme === 'dark');
      return;
    }
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    apply(mq.matches);
    const onChange = (e: MediaQueryListEvent) => apply(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [theme]);
}

export default function App() {
  const screen = useGame((s) => s.screen);
  const sound = useMeta((s) => s.settings.sound);
  const volume = useMeta((s) => s.settings.volume);
  const reduceMotion = useMeta((s) => s.settings.reduceMotion);
  useTheme();

  useEffect(() => {
    configureSound({ enabled: sound, volume });
  }, [sound, volume]);

  const bgm = useMeta((s) => s.settings.bgm);
  const musicMood = useGame((s): MusicMood => {
    const g = s.game;
    if (s.screen !== 'game' || !g) return 'title';
    if (g.phase === 'ending') return 'ending';
    if (g.phase === 'exam') return 'exam';
    if (g.phase === 'vacation') return 'summer';
    return seasonOf(g.time);
  });
  useEffect(() => {
    configureMusic({ enabled: bgm, volume, mood: musicMood });
  }, [bgm, volume, musicMood]);

  return (
    <MotionConfig reducedMotion={reduceMotion ? 'always' : 'user'}>
      <AnimatePresence mode="wait">
        <motion.div
          key={screen}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="min-h-dvh"
        >
          {screen === 'title' && <TitleScreen />}
          {screen === 'create' && <CharacterCreate />}
          {screen === 'game' && <GameScreen />}
          {screen === 'collection' && <CollectionScreen />}
        </motion.div>
      </AnimatePresence>
      <ToastHost />
    </MotionConfig>
  );
}
