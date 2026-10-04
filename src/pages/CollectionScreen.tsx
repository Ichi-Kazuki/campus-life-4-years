import { ArrowLeft, Lock } from 'lucide-react';
import { AchievementGrid } from '../components/game/AchievementGrid';
import { Button } from '../components/ui/Button';
import { Icon } from '../components/ui/Icon';
import { ACHIEVEMENTS } from '../data/achievements';
import { ENDINGS } from '../data/endings';
import { useGame } from '../stores/gameStore';
import { useMeta } from '../stores/metaStore';
import { cn } from '../utils/format';

const TIER = { legendary: 'レジェンダリー', great: 'グレート', good: 'グッド', neutral: 'ノーマル', bitter: 'ビター' } as const;

export function CollectionScreen() {
  const goto = useGame((s) => s.goto);
  const endings = useMeta((s) => s.endings);
  const achievements = useMeta((s) => s.achievements);
  const plays = useMeta((s) => s.plays);
  const endingCount = ENDINGS.filter((e) => endings[e.id]).length;
  const achievementCount = ACHIEVEMENTS.filter((a) => achievements[a.id]).length;
  const ordered = [...ENDINGS].sort((a, b) => b.priority - a.priority);

  return (
    <div className="grid-paper min-h-dvh">
      <div className="mx-auto flex max-w-[1100px] flex-col gap-8 px-4 py-6 sm:px-8 sm:py-10">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <Button variant="ghost" size="sm" icon={<ArrowLeft size={16} />} onClick={() => goto('title')}>
            タイトルへ
          </Button>
          <p className="text-[12px] text-ink-3">入学した回数 {plays}</p>
        </header>

        <section className="flex flex-col gap-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold">エンディング図鑑</h1>
              <p className="mt-1 text-[13px] text-ink-2">卒業時の状態と進路で、結末が変わります。</p>
            </div>
            <p className="font-num text-[28px] font-bold">
              {endingCount}
              <span className="text-[14px] font-medium text-ink-3"> / {ENDINGS.length}</span>
            </p>
          </div>
          <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {ordered.map((e) => {
              const found = !!endings[e.id];
              return (
                <li key={e.id} className={cn('flex items-start gap-3 rounded-card border bg-surface p-4', found ? 'border-line' : 'border-dashed border-line opacity-75')}>
                  <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-[11px]', found ? 'bg-brand text-ginkgo' : 'bg-surface-2 text-ink-3')}>
                    {found ? <Icon name={e.icon} size={20} /> : <Lock size={16} />}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-ink-3">
                      {found ? e.subtitle : '未発見'}　{TIER[e.tier]}
                    </p>
                    <p className="font-bold">{found ? e.title : '？？？'}</p>
                    {found && <p className="mt-0.5 text-[11px] text-ink-3">{endings[e.id]}回到達</p>}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="flex flex-col gap-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-2xl font-bold">実績</h2>
            <p className="font-num text-[28px] font-bold">
              {achievementCount}
              <span className="text-[14px] font-medium text-ink-3"> / {ACHIEVEMENTS.length}</span>
            </p>
          </div>
          <AchievementGrid ever={achievements} />
        </section>
      </div>
    </div>
  );
}
