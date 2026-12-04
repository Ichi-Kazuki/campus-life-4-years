import { motion } from 'motion/react';
import { BookMarked, FolderOpen, Play, Plus, Settings } from 'lucide-react';
import { useState } from 'react';
import { CampusArt } from '../components/game/CampusArt';
import { SaveSlots } from '../components/game/SaveSlots';
import { SettingsPanel } from '../components/game/SettingsPanel';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { ACHIEVEMENTS } from '../data/achievements';
import { UNIVERSITY } from '../data/characters';
import { ENDINGS } from '../data/endings';
import { phaseName, TERM_LABEL } from '../game/time';
import { useGame } from '../stores/gameStore';
import { useMeta } from '../stores/metaStore';
import { playSound } from '../utils/sound';
import { latestSave } from '../utils/save';

function TitleStrip() {
  return (
    <div className="flex w-full max-w-[420px] items-center gap-[6px]" aria-hidden>
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className={`relative h-3 flex-1 overflow-hidden rounded-[3px] bg-line ${i % 2 === 1 ? 'mr-[5px]' : ''}`}>
          <motion.div
            className="absolute inset-0 origin-left"
            style={{ background: i === 7 ? 'var(--ginkgo)' : 'var(--ink)' }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.5 + i * 0.12, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      ))}
    </div>
  );
}

export function TitleScreen() {
  const goto = useGame((s) => s.goto);
  const load = useGame((s) => s.load);
  const endings = useMeta((s) => s.endings);
  const achievements = useMeta((s) => s.achievements);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [savesOpen, setSavesOpen] = useState(false);
  const latest = latestSave();

  const endingCount = ENDINGS.filter((e) => endings[e.id]).length;
  const achievementCount = ACHIEVEMENTS.filter((a) => achievements[a.id]).length;

  return (
    <div className="grid-paper relative flex min-h-dvh flex-col overflow-hidden">
      <header className="relative z-10 flex items-center justify-between px-5 pt-5 sm:px-10 sm:pt-7">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-[9px] bg-brand">
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden>
              <path d="M12 3c-3.6 3.2-5.6 6.4-5.6 9.6a5.6 5.6 0 0 0 11.2 0C17.6 9.4 15.6 6.2 12 3Z" fill="var(--ginkgo)" />
              <path d="M12 8v13" stroke="var(--brand)" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </span>
          <div className="leading-tight">
            <p className="text-[13px] font-bold">{UNIVERSITY.name}</p>
            <p className="text-[11px] text-ink-3">{UNIVERSITY.nameEn}</p>
          </div>
        </div>
        <button
          onClick={() => {
            playSound('page');
            goto('collection');
          }}
          className="flex items-center gap-2 rounded-full border border-line bg-surface/80 px-3.5 py-1.5 text-[12px] font-bold whitespace-nowrap text-ink-2 backdrop-blur transition-colors hover:text-ink"
        >
          <BookMarked size={14} />
          記録
          <span className="hidden text-ink-3 sm:inline">
            エンディング {endingCount}/{ENDINGS.length}　実績 {achievementCount}/{ACHIEVEMENTS.length}
          </span>
        </button>
      </header>

      <main className="relative z-10 mx-auto grid w-full max-w-[1240px] flex-1 items-center gap-8 px-5 py-6 sm:px-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
        <div className="order-2 flex flex-col gap-6 lg:order-1 lg:gap-8">
          <div className="flex flex-col gap-5">
            <h1 className="font-display text-[length:clamp(52px,min(10vw,15vh),128px)] leading-[0.86] font-bold tracking-[-0.04em] text-ink">
              {['CAMPUS', 'LIFE'].map((word, wi) => (
                <span key={word} className="block overflow-hidden pb-[0.04em]">
                  <motion.span
                    className="block"
                    initial={{ y: '105%' }}
                    animate={{ y: 0 }}
                    transition={{ delay: 0.08 + wi * 0.12, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {word}
                  </motion.span>
                </span>
              ))}
            </h1>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <TitleStrip />
              <motion.span
                className="font-display text-[clamp(18px,2.4vw,26px)] font-medium tracking-[0.18em] text-ink-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5 }}
              >
                4 YEARS
              </motion.span>
            </div>
            <motion.p
              className="max-w-[32em] text-[15px] leading-[1.9] text-ink-2 [word-break:auto-phrase]"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1, duration: 0.5 }}
            >
              授業、バイト、サークル、恋愛、就活。時間もお金も体力も足りない。
              <br className="hidden sm:block" />
              あなたは大学の4年間を、どう使いますか。
            </motion.p>
          </div>

          <motion.div
            className="flex w-full max-w-[420px] flex-col gap-2.5"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3, duration: 0.5 }}
          >
            <Button
              size="lg"
              variant="primary"
              block
              icon={<Plus size={18} />}
              className="justify-start font-display tracking-[0.08em]"
              onClick={() => {
                playSound('confirm');
                goto('create');
              }}
            >
              NEW GAME
            </Button>
            <Button
              size="lg"
              block
              disabled={!latest}
              icon={<Play size={18} />}
              className="justify-start font-display tracking-[0.08em]"
              onClick={() => {
                if (!latest) return;
                playSound('confirm');
                load(latest.slot);
              }}
              trailing={
                <span className="ml-auto truncate pl-3 font-sans text-[12px] font-medium tracking-normal text-ink-3">
                  {latest
                    ? `${latest.name}　${latest.year}年${TERM_LABEL[latest.term]}${latest.week > 0 ? ` ${phaseName(latest.week)}` : ''}`
                    : 'セーブデータなし'}
                </span>
              }
            >
              CONTINUE
            </Button>
            <div className="flex gap-2.5">
              <Button
                size="lg"
                variant="ghost"
                className="flex-1 justify-start font-display tracking-[0.08em]"
                icon={<Settings size={18} />}
                onClick={() => setSettingsOpen(true)}
              >
                SETTINGS
              </Button>
              <Button size="lg" variant="ghost" icon={<FolderOpen size={18} />} onClick={() => setSavesOpen(true)}>
                データ管理
              </Button>
            </div>
          </motion.div>
        </div>

        <motion.div
          className="order-1 lg:order-2"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.8 }}
        >
          <div className="relative aspect-[16/10] overflow-hidden rounded-[28px] border border-line shadow-pop lg:aspect-auto lg:h-[min(58vh,500px)]">
            <CampusArt season="fall" fit="meet" clouds className="h-full w-full" />
            <div className="absolute right-4 bottom-4 left-4 flex items-end justify-between gap-3 text-[11px] text-white/90 sm:right-6 sm:bottom-5 sm:left-6">
              <span className="rounded-full bg-black/25 px-2.5 py-1 backdrop-blur-sm">{UNIVERSITY.name} 中央キャンパス</span>
              <span className="rounded-full bg-black/25 px-2.5 py-1 backdrop-blur-sm">124単位で卒業</span>
            </div>
          </div>
        </motion.div>
      </main>

      <footer className="relative z-10 px-5 pb-5 text-[11px] text-ink-3 sm:px-10">
        個人制作のシミュレーションゲームです。登場する大学・企業・人物はすべて架空のものです。
      </footer>

      <Modal open={settingsOpen} onClose={() => setSettingsOpen(false)} labelledBy="settings-title">
        <div className="p-6">
          <h2 id="settings-title" className="text-lg font-bold">
            設定
          </h2>
          <SettingsPanel />
          <div className="mt-2 flex justify-end">
            <Button variant="primary" onClick={() => setSettingsOpen(false)}>
              閉じる
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={savesOpen} onClose={() => setSavesOpen(false)} labelledBy="saves-title">
        <div className="p-6">
          <h2 id="saves-title" className="mb-1 text-lg font-bold">
            セーブデータ
          </h2>
          <p className="mb-4 text-[13px] text-ink-3">ターンが進むたびに自動でセーブされます。</p>
          <SaveSlots
            mode="load"
            onLoad={(slot) => {
              setSavesOpen(false);
              load(slot);
            }}
          />
        </div>
      </Modal>
    </div>
  );
}
