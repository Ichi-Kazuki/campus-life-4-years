import { AnimatePresence, motion } from 'motion/react';
import { lazy, Suspense } from 'react';
import { CeremonyOverlay } from '../components/effects/CeremonyOverlay';
import { PhaseTransition } from '../components/effects/PhaseTransition';
import { EventModal } from '../components/game/EventModal';
import { GameLayout } from '../components/layout/GameLayout';
import { TutorialOverlay } from '../components/tutorial/TutorialOverlay';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { useGame } from '../stores/gameStore';
import type { GameState } from '../types/game';
import { CareerView } from './views/CareerView';
import { ExamView } from './views/ExamView';
import { GradesView } from './views/GradesView';
import { HomeView } from './views/HomeView';
import { WalkView } from '../components/walk/WalkView';
import { useMeta } from '../stores/metaStore';
import { AchievementsView, SavesView, SettingsView } from './views/MiscViews';
import { RegistrationView } from './views/RegistrationView';
import { ResultsView } from './views/ResultsView';
import { TimetableView } from './views/TimetableView';
import { VacationView } from './views/VacationView';

// Chart-heavy screens load on demand to keep the first load small.
const ReportView = lazy(() => import('./views/ReportView').then((m) => ({ default: m.ReportView })));
const EndingScreen = lazy(() => import('./EndingScreen').then((m) => ({ default: m.EndingScreen })));

function Loading() {
  return <div className="grid min-h-[40vh] place-items-center text-[13px] text-ink-3">読み込み中…</div>;
}

function PlanningHome() {
  const mapMode = useMeta((s) => s.settings.mapMode);
  return mapMode ? <WalkView /> : <HomeView />;
}

function PhaseHome({ phase }: { phase: GameState['phase'] }) {
  switch (phase) {
    case 'registration':
      return <RegistrationView />;
    case 'exam':
      return <ExamView />;
    case 'results':
      return <ResultsView />;
    case 'vacation':
      return <VacationView />;
    case 'planning':
      return <PlanningHome />;
    default:
      return null;
  }
}

function VacationOutcome() {
  const lines = useGame((s) => s.vacationOutcome);
  const dismiss = useGame((s) => s.dismissVacationOutcome);
  const ceremonies = useGame((s) => s.game?.ceremonies.length ?? 0);
  return (
    <Modal open={!!lines && ceremonies === 0} onClose={dismiss} size="sm" labelledBy="vacation-title">
      <div className="p-6">
        <h2 id="vacation-title" className="text-lg font-bold">
          休暇の思い出
        </h2>
        <ul className="mt-3 flex flex-col gap-2">
          {lines?.map((l) => (
            <li key={l} className="rounded-[10px] bg-surface-2 px-3 py-2.5 text-[14px] leading-relaxed">
              {l}
            </li>
          ))}
        </ul>
        <div className="mt-5 flex justify-end">
          <Button variant="primary" onClick={dismiss} data-autofocus>
            新学期へ
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function GameScreen() {
  const game = useGame((s) => s.game);
  const view = useGame((s) => s.view);
  if (!game) return null;
  if (game.phase === 'ending' && game.ceremonies.length === 0) {
    return (
      <Suspense fallback={<Loading />}>
        <EndingScreen />
      </Suspense>
    );
  }

  return (
    <>
      <GameLayout>
        <AnimatePresence mode="wait">
          <motion.div
            key={`${view}-${view === 'home' ? game.phase : ''}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
          >
            {view === 'home' && <PhaseHome phase={game.phase} />}
            {view === 'timetable' && <TimetableView />}
            {view === 'grades' && <GradesView />}
            {view === 'report' && (
              <Suspense fallback={<Loading />}>
                <ReportView />
              </Suspense>
            )}
            {view === 'career' && <CareerView />}
            {view === 'achievements' && <AchievementsView />}
            {view === 'saves' && <SavesView />}
            {view === 'settings' && <SettingsView />}
          </motion.div>
        </AnimatePresence>
      </GameLayout>
      {game.phase === 'planning' && <EventModal />}
      <CeremonyOverlay />
      <PhaseTransition />
      <VacationOutcome />
      <TutorialOverlay />
    </>
  );
}
