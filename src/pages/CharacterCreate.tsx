import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Check, Dices, Minus, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SaveSlots } from '../components/game/SaveSlots';
import { StudentCard } from '../components/game/StudentCard';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { Icon } from '../components/ui/Icon';
import { Segmented } from '../components/ui/Controls';
import { BALANCE, CREATOR_STATS } from '../config/balance';
import { AVATARS, DEFAULT_NAMES, DEPARTMENTS, PERSONALITIES } from '../data/characters';
import { STAT_META } from '../data/stats';
import { emptyAllocation, startingStats, type CreatorStat } from '../game/newGame';
import { useGame } from '../stores/gameStore';
import type { DepartmentId, Gender } from '../types/game';
import { cn } from '../utils/format';
import { playSound } from '../utils/sound';

const STEPS = ['プロフィール', '学部', '性格', '初期能力', '入学'] as const;

const STAT_HINT: Record<CreatorStat, string> = {
  academic: '授業の理解が速くなる',
  stamina: '多く動いても倒れにくい',
  social: '友人ができやすく、イベントで有利',
  english: 'TOEFL・留学・外資系に直結',
  skill: 'バイトの時給やインターンで有利',
};

function OptionCard({
  selected,
  onClick,
  children,
  accent,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  accent?: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        'relative w-full rounded-card border bg-surface p-4 text-left transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-0.5',
        selected ? 'border-ink shadow-soft' : 'border-line hover:border-line-strong',
      )}
    >
      {selected && (
        <span className="absolute top-3 right-3 grid h-5 w-5 place-items-center rounded-full bg-ink text-surface">
          <Check size={12} strokeWidth={3} />
        </span>
      )}
      {accent && <span className="absolute top-4 left-0 h-6 w-[3px] rounded-r" style={{ background: accent }} />}
      {children}
    </button>
  );
}

export function CharacterCreate() {
  const goto = useGame((s) => s.goto);
  const newGame = useGame((s) => s.newGame);
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [avatarId, setAvatarId] = useState(AVATARS[0].id);
  const [gender, setGender] = useState<Gender>('none');
  const [departmentId, setDepartmentId] = useState<DepartmentId>('econ');
  const [personalityId, setPersonalityId] = useState(PERSONALITIES[0].id);
  const [allocation, setAllocation] = useState(emptyAllocation);

  const used = Object.values(allocation).reduce((a, b) => a + b, 0);
  const left = BALANCE.start.creatorPoints - used;
  const stats = useMemo(() => startingStats({ departmentId, personalityId, allocation }), [departmentId, personalityId, allocation]);

  const next = () => {
    playSound('select');
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const back = () => {
    playSound('deselect');
    if (step === 0) goto('title');
    else {
      setStep((s) => s - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const adjust = (k: CreatorStat, delta: number) => {
    const v = allocation[k] + delta;
    if (v < 0 || v > BALANCE.start.creatorMaxPerStat || (delta > 0 && left <= 0)) return;
    playSound('click');
    setAllocation({ ...allocation, [k]: v });
  };

  const randomize = () => {
    playSound('select');
    setName(DEFAULT_NAMES[Math.floor(Math.random() * DEFAULT_NAMES.length)]);
    setAvatarId(AVATARS[Math.floor(Math.random() * AVATARS.length)].id);
  };

  const start = (slot: number) => {
    playSound('fanfare');
    newGame({ name: name.trim() || DEFAULT_NAMES[0], avatarId, gender, departmentId, personalityId, allocation }, slot);
  };

  return (
    <div className="grid-paper min-h-dvh">
      <div className="mx-auto flex max-w-[1180px] flex-col gap-6 px-4 py-5 sm:px-8 sm:py-8">
        <header className="flex items-center justify-between gap-4">
          <Button variant="ghost" size="sm" icon={<ArrowLeft size={16} />} onClick={back}>
            {step === 0 ? 'タイトルへ' : '戻る'}
          </Button>
          <ol className="flex items-center gap-1 sm:gap-2" aria-label="入学手続きの進行状況">
            {STEPS.map((label, i) => (
              <li key={label} className="flex items-center gap-1 sm:gap-2">
                <span
                  className={cn(
                    'font-num grid h-6 w-6 place-items-center rounded-full text-[11px] transition-colors',
                    i < step ? 'bg-ink text-surface' : i === step ? 'bg-ginkgo text-ginkgo-ink' : 'bg-surface-3 text-ink-3',
                  )}
                  aria-current={i === step ? 'step' : undefined}
                >
                  {i < step ? <Check size={12} strokeWidth={3} /> : i + 1}
                </span>
                <span className={cn('hidden text-[12px] font-bold md:inline', i === step ? 'text-ink' : 'text-ink-3')}>{label}</span>
                {i < STEPS.length - 1 && <span className="h-px w-3 bg-line-strong sm:w-6" />}
              </li>
            ))}
          </ol>
          <span className="w-[92px]" />
        </header>

        <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px] lg:gap-10">
          <section className="min-h-[520px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.22 }}
                className="flex flex-col gap-6"
              >
                {step === 0 && (
                  <>
                    <div>
                      <h1 className="text-2xl font-bold sm:text-[28px]">入学手続き</h1>
                      <p className="mt-1 text-ink-2">まずはあなたのことを教えてください。</p>
                    </div>
                    <label className="flex flex-col gap-2">
                      <span className="text-[13px] font-bold">名前</span>
                      <div className="flex gap-2">
                        <input
                          value={name}
                          onChange={(e) => setName(e.target.value.slice(0, 12))}
                          placeholder="例：水瀬 陽"
                          className="h-12 flex-1 rounded-control border border-line-strong bg-surface px-4 text-[15px] outline-none transition-colors focus:border-ink"
                          autoFocus
                        />
                        <Button size="lg" onClick={randomize} icon={<Dices size={18} />} aria-label="ランダムに決める">
                          <span className="hidden sm:inline">おまかせ</span>
                        </Button>
                      </div>
                    </label>
                    <div className="flex flex-col gap-2">
                      <span className="text-[13px] font-bold">アバター</span>
                      <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-8">
                        {AVATARS.map((a) => (
                          <button
                            key={a.id}
                            onClick={() => {
                              playSound('click');
                              setAvatarId(a.id);
                            }}
                            aria-pressed={avatarId === a.id}
                            aria-label={`アバター ${a.id}`}
                            className={cn(
                              'grid aspect-square place-items-center rounded-card border bg-surface transition-[border-color,transform] hover:-translate-y-0.5',
                              avatarId === a.id ? 'border-ink' : 'border-line',
                            )}
                          >
                            <Avatar id={a.id} size={52} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <span className="text-[13px] font-bold">性別</span>
                      <Segmented<Gender>
                        value={gender}
                        onChange={setGender}
                        options={[
                          { value: 'male', label: '男性' },
                          { value: 'female', label: '女性' },
                          { value: 'none', label: '回答しない' },
                        ]}
                      />
                      <span className="text-[12px] text-ink-3">ゲームの能力や展開には影響しません。</span>
                    </div>
                  </>
                )}

                {step === 1 && (
                  <>
                    <div>
                      <h1 className="text-2xl font-bold sm:text-[28px]">学部を選ぶ</h1>
                      <p className="mt-1 text-ink-2">学部によって必修科目と、得意な進路が変わります。</p>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {DEPARTMENTS.map((d) => (
                        <OptionCard key={d.id} selected={departmentId === d.id} onClick={() => setDepartmentId(d.id)} accent={d.color}>
                          <p className="text-[11px] font-bold" style={{ color: d.color }}>
                            {d.nameEn}
                          </p>
                          <p className="text-lg font-bold">{d.name}</p>
                          <p className="mt-1.5 text-[13px] leading-relaxed text-ink-2">{d.description}</p>
                          <ul className="mt-3 flex flex-col gap-1">
                            {d.perks.map((p) => (
                              <li key={p} className="flex items-center gap-1.5 text-[12px] text-ink">
                                <Plus size={12} className="text-ivy" strokeWidth={3} />
                                {p}
                              </li>
                            ))}
                          </ul>
                        </OptionCard>
                      ))}
                    </div>
                  </>
                )}

                {step === 2 && (
                  <>
                    <div>
                      <h1 className="text-2xl font-bold sm:text-[28px]">性格を選ぶ</h1>
                      <p className="mt-1 text-ink-2">どの性格にも長所と短所があります。最強の性格はありません。</p>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {PERSONALITIES.map((p) => (
                        <OptionCard key={p.id} selected={personalityId === p.id} onClick={() => setPersonalityId(p.id)}>
                          <div className="flex items-center gap-2.5">
                            <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-surface-3">
                              <Icon name={p.icon} size={18} />
                            </span>
                            <p className="text-lg font-bold">{p.name}</p>
                          </div>
                          <p className="mt-2 text-[13px] leading-relaxed text-ink-2">{p.description}</p>
                          <ul className="mt-3 flex flex-col gap-1">
                            {p.perks.map((x) => (
                              <li key={x} className="flex items-center gap-1.5 text-[12px]">
                                <Plus size={12} className="text-ivy" strokeWidth={3} />
                                {x}
                              </li>
                            ))}
                            {p.drawbacks.map((x) => (
                              <li key={x} className="flex items-center gap-1.5 text-[12px] text-ink-2">
                                <Minus size={12} className="text-brick" strokeWidth={3} />
                                {x}
                              </li>
                            ))}
                          </ul>
                        </OptionCard>
                      ))}
                    </div>
                  </>
                )}

                {step === 3 && (
                  <>
                    <div className="flex flex-wrap items-end justify-between gap-3">
                      <div>
                        <h1 className="text-2xl font-bold sm:text-[28px]">初期能力を割り振る</h1>
                        <p className="mt-1 text-ink-2">高校時代までに身につけた力です。1項目につき最大{BALANCE.start.creatorMaxPerStat}ポイント。</p>
                      </div>
                      <div className="flex items-baseline gap-1.5 rounded-card border border-line bg-surface px-4 py-2">
                        <span className="text-[12px] text-ink-3">残り</span>
                        <span className={cn('font-num text-2xl font-bold', left === 0 ? 'text-ivy' : 'text-ink')}>{left}</span>
                        <span className="text-[12px] text-ink-3">/ {BALANCE.start.creatorPoints}</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2.5">
                      {CREATOR_STATS.map((k) => (
                        <div key={k} className="flex items-center gap-4 rounded-card border border-line bg-surface p-3.5 sm:p-4">
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[11px]" style={{ background: `color-mix(in srgb, ${STAT_META[k].color} 14%, transparent)`, color: STAT_META[k].color }}>
                            <Icon name={STAT_META[k].icon} size={20} />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="font-bold">{STAT_META[k].label}</p>
                            <p className="truncate text-[12px] text-ink-3">{STAT_HINT[k]}</p>
                          </div>
                          <div className="flex items-center gap-1">
                            {Array.from({ length: BALANCE.start.creatorMaxPerStat }, (_, i) => (
                              <span
                                key={i}
                                className="h-5 w-2.5 rounded-sm transition-colors"
                                style={{ background: i < allocation[k] ? STAT_META[k].color : 'var(--surface-3)' }}
                              />
                            ))}
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => adjust(k, -1)}
                              disabled={allocation[k] === 0}
                              className="grid h-9 w-9 place-items-center rounded-[10px] border border-line text-ink-2 transition-colors hover:border-ink-3 disabled:opacity-30"
                              aria-label={`${STAT_META[k].label}を下げる`}
                            >
                              <Minus size={16} />
                            </button>
                            <button
                              onClick={() => adjust(k, 1)}
                              disabled={left === 0 || allocation[k] >= BALANCE.start.creatorMaxPerStat}
                              className="grid h-9 w-9 place-items-center rounded-[10px] border border-line text-ink-2 transition-colors hover:border-ink-3 disabled:opacity-30"
                              aria-label={`${STAT_META[k].label}を上げる`}
                            >
                              <Plus size={16} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {step === 4 && (
                  <>
                    <div>
                      <h1 className="text-2xl font-bold sm:text-[28px]">入学の準備ができました</h1>
                      <p className="mt-1 text-ink-2">セーブするスロットを選ぶと、大学生活が始まります。進行は毎週自動でセーブされます。</p>
                    </div>
                    <SaveSlots mode="pick" onPick={start} />
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </section>

          <aside className="flex flex-col gap-4 lg:sticky lg:top-8">
            <StudentCard name={name} avatarId={avatarId} departmentId={departmentId} personalityId={personalityId} stats={stats} />
            {step < 4 && (
              <Button variant="primary" size="lg" block onClick={next} disabled={step === 3 && left > 0}>
                {step === 3 && left > 0 ? `あと${left}ポイント割り振れます` : '次へ'}
              </Button>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
