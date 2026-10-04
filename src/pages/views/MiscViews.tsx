import { AchievementGrid } from '../../components/game/AchievementGrid';
import { SaveSlots } from '../../components/game/SaveSlots';
import { SettingsPanel } from '../../components/game/SettingsPanel';
import { Panel } from '../../components/ui/Panel';
import { ProgressBar } from '../../components/ui/Meter';
import { ACHIEVEMENTS } from '../../data/achievements';
import { useGameState } from '../../hooks/useGameState';
import { useGame } from '../../stores/gameStore';
import { useMeta } from '../../stores/metaStore';

export function AchievementsView() {
  const g = useGameState();
  const ever = useMeta((s) => s.achievements);
  const count = g.achievements.length;
  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">実績</h1>
          <p className="mt-1 text-[13px] text-ink-2">今回のプレイで獲得した実績は金色で表示されます。</p>
        </div>
        <div className="w-full max-w-[240px]">
          <p className="mb-1 text-right text-[12px] text-ink-3">
            今回 <span className="font-num font-bold text-ink">{count}</span> / {ACHIEVEMENTS.length}
          </p>
          <ProgressBar value={(count / ACHIEVEMENTS.length) * 100} color="var(--ginkgo)" height={6} />
        </div>
      </header>
      <AchievementGrid run={g.achievements} ever={ever} />
    </div>
  );
}

export function SavesView() {
  const slot = useGame((s) => s.slot);
  const load = useGame((s) => s.load);
  const saveError = useGame((s) => s.saveError);
  return (
    <div className="flex max-w-[720px] flex-col gap-5">
      <header>
        <h1 className="text-2xl font-bold">セーブ</h1>
        <p className="mt-1 text-[13px] text-ink-2">
          進行状況は操作のたびにスロット{slot}へ自動でセーブされています。別のスロットをロードすると、そちらの続きから遊べます。
        </p>
      </header>
      {saveError && (
        <p className="rounded-[10px] bg-brick-soft px-3 py-2 text-[13px] font-bold text-brick">
          セーブに失敗しました。ブラウザのストレージが一杯か、プライベートモードの可能性があります。
        </p>
      )}
      <SaveSlots mode="load" activeSlot={slot} onLoad={(s) => load(s)} />
    </div>
  );
}

export function SettingsView() {
  return (
    <div className="flex max-w-[720px] flex-col gap-5">
      <h1 className="text-2xl font-bold">設定</h1>
      <Panel>
        <SettingsPanel inGame />
      </Panel>
    </div>
  );
}
