import { Play, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { getEnding } from '../../data/endings';
import { formatGpa } from '../../game/grades';
import { phaseName, TERM_LABEL } from '../../game/time';
import { cn, relativeTime, yen } from '../../utils/format';
import { deleteSave, listSaves, type SaveSummary } from '../../utils/save';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

function progressText(s: SaveSummary): string {
  if (s.endingId) return `エンディング：${getEnding(s.endingId).title}`;
  if (s.phase === 'registration') return `${s.year}年${TERM_LABEL[s.term]} 履修登録`;
  if (s.phase === 'vacation') return `${s.year}年 ${s.term === 'spring' ? '夏休み' : '春休み'}`;
  return `${s.year}年${TERM_LABEL[s.term]} ${phaseName(s.week)}`;
}

export function SaveSlots({
  mode,
  activeSlot,
  onLoad,
  onPick,
}: {
  /** load: pick a save to continue. pick: choose a slot for a new game. */
  mode: 'load' | 'pick';
  activeSlot?: number | null;
  onLoad?: (slot: number) => void;
  onPick?: (slot: number) => void;
}) {
  const [, setVersion] = useState(0);
  const [pendingDelete, setPendingDelete] = useState<number | null>(null);
  const [pendingOverwrite, setPendingOverwrite] = useState<number | null>(null);
  const saves = listSaves();

  return (
    <div className="flex flex-col gap-2.5">
      {saves.map((s, i) => {
        const slot = i + 1;
        const isActive = activeSlot === slot;
        return (
          <div
            key={slot}
            className={cn(
              'flex items-center gap-3 rounded-card border p-3 transition-colors',
              isActive ? 'border-ginkgo bg-ginkgo-soft/40' : 'border-line bg-surface-2',
            )}
          >
            <span className="font-num w-6 text-center text-[12px] text-ink-3">{slot}</span>
            {s ? (
              <>
                <Avatar id={s.avatarId} size={40} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">
                    {s.name}
                    <span className="ml-2 text-[12px] font-medium text-ink-3">{s.department}</span>
                  </p>
                  <p className="truncate text-[12px] text-ink-2">{progressText(s)}</p>
                  <p className="text-[11px] text-ink-3">
                    GPA {formatGpa(s.gpa)}　{s.credits}単位　{yen(s.money)}　{relativeTime(s.savedAt)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {mode === 'load' && !isActive && (
                    <Button size="sm" variant="primary" icon={<Play size={14} />} onClick={() => onLoad?.(slot)}>
                      {s.endingId ? '見る' : 'ロード'}
                    </Button>
                  )}
                  {mode === 'pick' && (
                    <Button size="sm" onClick={() => setPendingOverwrite(slot)}>
                      上書き
                    </Button>
                  )}
                  {!isActive && (
                    <button
                      className="rounded-lg p-2 text-ink-3 transition-colors hover:bg-brick-soft hover:text-brick"
                      onClick={() => setPendingDelete(slot)}
                      aria-label={`スロット${slot}を削除`}
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="flex-1 text-sm text-ink-3">空きスロット</div>
                {mode === 'pick' && (
                  <Button size="sm" variant="primary" icon={<Plus size={14} />} onClick={() => onPick?.(slot)}>
                    ここに作成
                  </Button>
                )}
              </>
            )}
          </div>
        );
      })}

      <Modal open={pendingDelete !== null} onClose={() => setPendingDelete(null)} size="sm">
        <div className="p-6">
          <h3 className="text-lg font-bold">スロット{pendingDelete}を削除しますか？</h3>
          <p className="mt-2 text-sm text-ink-2">このセーブデータは完全に消え、元に戻せません。</p>
          <div className="mt-6 flex justify-end gap-2">
            <Button onClick={() => setPendingDelete(null)}>やめる</Button>
            <Button
              variant="danger"
              onClick={() => {
                if (pendingDelete !== null) deleteSave(pendingDelete);
                setPendingDelete(null);
                setVersion((v) => v + 1);
              }}
            >
              削除する
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={pendingOverwrite !== null} onClose={() => setPendingOverwrite(null)} size="sm">
        <div className="p-6">
          <h3 className="text-lg font-bold">スロット{pendingOverwrite}に上書きしますか？</h3>
          <p className="mt-2 text-sm text-ink-2">今のセーブデータは消えて、新しい大学生活で上書きされます。</p>
          <div className="mt-6 flex justify-end gap-2">
            <Button onClick={() => setPendingOverwrite(null)}>やめる</Button>
            <Button
              variant="danger"
              onClick={() => {
                const slot = pendingOverwrite;
                setPendingOverwrite(null);
                if (slot !== null) onPick?.(slot);
              }}
            >
              上書きして始める
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
