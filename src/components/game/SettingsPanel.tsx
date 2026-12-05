import { Monitor, Moon, Sun, Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import { useMeta, type ThemeSetting } from '../../stores/metaStore';
import { useToasts } from '../../stores/toastStore';
import { playSound } from '../../utils/sound';
import { Button } from '../ui/Button';
import { Segmented, Toggle } from '../ui/Controls';
import { Modal } from '../ui/Modal';

function Row({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-line py-4 last:border-0">
      <div className="min-w-0">
        <p className="text-sm font-bold text-ink">{title}</p>
        {desc && <p className="text-[12px] text-ink-3">{desc}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

export function SettingsPanel({ inGame = false }: { inGame?: boolean }) {
  const settings = useMeta((s) => s.settings);
  const update = useMeta((s) => s.updateSettings);
  const setTutorialDone = useMeta((s) => s.setTutorialDone);
  const resetProgress = useMeta((s) => s.resetProgress);
  const push = useToasts((s) => s.push);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div>
      <Row title="効果音" desc="ボタンやターン送り、実績獲得の音">
        <Toggle
          checked={settings.sound}
          onChange={(v) => {
            update({ sound: v });
            if (v) window.setTimeout(() => playSound('select'), 30);
          }}
          label="効果音"
        />
      </Row>
      <Row title="BGM" desc="季節や試験で曲調が変わります">
        <Toggle checked={settings.bgm} onChange={(v) => update({ bgm: v })} label="BGM" />
      </Row>
      <Row title="音量">
        <div className="flex items-center gap-2">
          {settings.volume === 0 ? <VolumeX size={16} className="text-ink-3" /> : <Volume2 size={16} className="text-ink-3" />}
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={settings.volume}
            onChange={(e) => update({ volume: Number(e.target.value) })}
            onPointerUp={() => playSound('click')}
            className="w-32 accent-[var(--ivy)]"
            aria-label="音量"
            disabled={!settings.sound && !settings.bgm}
          />
        </div>
      </Row>
      <Row title="テーマ">
        <Segmented<ThemeSetting>
          size="sm"
          value={settings.theme}
          onChange={(v) => update({ theme: v })}
          options={[
            { value: 'light', label: <Sun size={14} aria-label="ライト" /> },
            { value: 'dark', label: <Moon size={14} aria-label="ダーク" /> },
            { value: 'system', label: <Monitor size={14} aria-label="システム" /> },
          ]}
        />
      </Row>
      <Row title="アニメーションを減らす" desc="動きが苦手な方向け">
        <Toggle checked={settings.reduceMotion} onChange={(v) => update({ reduceMotion: v })} label="アニメーションを減らす" />
      </Row>
      <Row title="前の期間の計画を引き継ぐ" desc="オンにすると、同じ過ごし方を選び直す手間が省けます">
        <Toggle checked={settings.keepPlan} onChange={(v) => update({ keepPlan: v })} label="前の期間の計画を引き継ぐ" />
      </Row>
      <Row title="チュートリアル" desc={inGame ? '画面の見方をもう一度表示します' : '次にゲームを始めたときに表示します'}>
        <Button
          size="sm"
          onClick={() => {
            setTutorialDone(false);
            push({ kind: 'info', title: 'チュートリアルを再表示します', icon: 'Compass' });
          }}
        >
          もう一度見る
        </Button>
      </Row>
      <Row title="記録をリセット" desc="実績とエンディング図鑑を消去します。セーブデータは残ります">
        <Button size="sm" variant="ghost" className="text-brick" onClick={() => setConfirmReset(true)}>
          リセット
        </Button>
      </Row>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} size="sm">
        <div className="p-6">
          <h3 className="text-lg font-bold">記録をリセットしますか？</h3>
          <p className="mt-2 text-sm text-ink-2">獲得した実績と、発見したエンディングの記録がすべて消えます。この操作は取り消せません。</p>
          <div className="mt-6 flex justify-end gap-2">
            <Button onClick={() => setConfirmReset(false)}>やめる</Button>
            <Button
              variant="danger"
              onClick={() => {
                resetProgress();
                setConfirmReset(false);
                push({ kind: 'info', title: '記録をリセットしました', icon: 'Repeat' });
              }}
            >
              リセットする
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
