import type { ArchetypeDef, EndingDef } from '../types/content';
import type { CompanyTier, GameState } from '../types/game';
import { cumulativeGpa } from '../game/grades';
import { getCompany } from './careers';

const gpa = (s: GameState) => cumulativeGpa(s.records) ?? 0;
const acceptedTier = (s: GameState): CompanyTier | null =>
  s.career.accepted ? (getCompany(s.career.accepted)?.tier ?? null) : null;
const graduated = (s: GameState) => s.flags.graduated === true;

/** Evaluated from highest priority down; the first match wins. */
export const ENDINGS: EndingDef[] = [
  {
    id: 'dropout',
    title: '別の道へ',
    subtitle: '中退',
    description:
      '大学という場所が、自分には合わなかった。悔しさも安堵もある。けれど、この決断を下したのは紛れもなく自分だ。学歴の外側にも道はある。ここから先は、地図のない旅になる。',
    icon: 'Compass',
    tier: 'bitter',
    priority: 1000,
    condition: (s) => s.flags.dropout === true,
  },
  {
    id: 'repeat',
    title: 'もう一度、春',
    subtitle: '留年',
    description:
      '卒業に必要な単位が足りなかった。同期が社会に出ていくのを見送る春は少し寒い。でも、もう1年あるということは、もう1年やり直せるということでもある。',
    icon: 'Repeat',
    tier: 'bitter',
    priority: 900,
    condition: (s) => !graduated(s),
  },
  {
    id: 'researcher',
    title: '研究者への道',
    subtitle: '大学院進学・研究志望',
    description:
      '学会で発表したあの日、自分の問いが誰かの問いと響き合う感覚を知った。大学院では、まだ誰も答えを知らない問題に挑む。いつか教科書に載る仕事をするかもしれない。',
    icon: 'Telescope',
    tier: 'legendary',
    priority: 800,
    condition: (s) =>
      (s.career.gradResult === 'pass' || s.career.gradAbroadResult === 'pass') &&
      s.progress.research >= 70 &&
      s.flags.conference === true,
  },
  {
    id: 'grad_abroad',
    title: '海を越えて',
    subtitle: '海外大学院進学',
    description:
      '合格通知のメールを開いた瞬間、部屋で叫んだ。秋からは世界中から集まった学生と机を並べる。英語で考え、英語で議論する日々が始まる。',
    icon: 'Earth',
    tier: 'legendary',
    priority: 790,
    condition: (s) => s.career.gradAbroadResult === 'pass',
  },
  {
    id: 'founder',
    title: '代表取締役、22歳',
    subtitle: '起業',
    description:
      'ピッチコンテストで掴んだ資金で、会社を登記した。社員は自分と仲間の3人だけ。不安しかないが、自分たちのプロダクトで世界を少し変えられると信じている。',
    icon: 'Rocket',
    tier: 'legendary',
    priority: 780,
    condition: (s) => s.career.startupResult === 'success',
  },
  {
    id: 'popular_company',
    title: '憧れの企業へ',
    subtitle: '人気企業内定',
    description:
      '倍率数百倍の選考を突破した。説明会で見たあの社員のように働けるだろうか。4年間で積み上げたものすべてが、この内定につながっている。',
    icon: 'Crown',
    tier: 'great',
    priority: 700,
    condition: (s) => acceptedTier(s) === 'popular',
  },
  {
    id: 'top_company',
    title: '大手企業内定',
    subtitle: '大手企業就職',
    description:
      '名前を言えば誰もが知る会社に内定した。親は泣いて喜んだ。安定した基盤の上で、どんなキャリアを描くかはここからの自分次第だ。',
    icon: 'Building2',
    tier: 'great',
    priority: 690,
    condition: (s) => acceptedTier(s) === 'major',
  },
  {
    id: 'grad_school',
    title: '学びの続き',
    subtitle: '大学院進学',
    description:
      '院試に合格し、あと2年、大学に残ることになった。学部の4年間では足りなかった探究を、今度は自分のテーマで深めていく。',
    icon: 'GraduationCap',
    tier: 'great',
    priority: 680,
    condition: (s) => s.career.gradResult === 'pass',
  },
  {
    id: 'civil_servant',
    title: 'まちを支える仕事',
    subtitle: '公務員',
    description:
      '公務員試験に最終合格した。派手さはないが、誰かの暮らしを確かに支える仕事だ。窓口で「ありがとう」と言われる日を思い浮かべている。',
    icon: 'Landmark',
    tier: 'great',
    priority: 670,
    condition: (s) => s.career.civilResult === 'pass',
  },
  {
    id: 'startup_job',
    title: 'ゼロイチの現場へ',
    subtitle: 'スタートアップ就職',
    description:
      '社員数十人のスタートアップに飛び込む。入社初日から任される仕事は、大企業なら5年目の内容だ。成長か消耗か、それは自分が決める。',
    icon: 'Zap',
    tier: 'good',
    priority: 660,
    condition: (s) => acceptedTier(s) === 'startup',
  },
  {
    id: 'academic_ace',
    title: '首席の称号',
    subtitle: '学業特化',
    description:
      '卒業式で学部総代として名前を呼ばれた。ひたすら机に向かった4年間。遊んだ記憶は少ないが、この成績表は誰にも真似できない努力の証明だ。',
    icon: 'Medal',
    tier: 'good',
    priority: 600,
    condition: (s) => gpa(s) >= 3.6,
  },
  {
    id: 'networker',
    title: '人脈王',
    subtitle: '人とのつながり',
    description:
      'スマホの連絡先は1000件を超えた。先輩、後輩、教授、バイト先の社長。卒業後の進路は、飲み会で出会った人の誘いで決まった。人生を動かすのは結局、人だ。',
    icon: 'Network',
    tier: 'good',
    priority: 590,
    condition: (s) => s.stats.social >= 90 && s.stats.reputation >= 65,
  },
  {
    id: 'freelance',
    title: '会社に属さない生き方',
    subtitle: 'フリーランス',
    description:
      '就職はしなかった。代わりに、在学中に磨いたスキルで仕事を受けている。収入は不安定だが、働く場所も時間も自分で決められる。',
    icon: 'Laptop',
    tier: 'good',
    priority: 580,
    condition: (s) =>
      s.stats.skill >= 70 && (s.career.startupResult === 'partial' || (s.career.accepted === null && s.career.offers.length === 0)),
  },
  {
    id: 'solid_company',
    title: '堅実な一歩',
    subtitle: '優良企業内定',
    description:
      '派手さはないが、社員を大切にする会社に内定した。面接で語った学生時代の話を、人事は最後まで楽しそうに聞いてくれた。いい会社に出会えたと思う。',
    icon: 'Handshake',
    tier: 'good',
    priority: 500,
    condition: (s) => acceptedTier(s) === 'solid',
  },
  {
    id: 'part_timer',
    title: 'バイト戦士、正社員へ',
    subtitle: 'バイト戦士',
    description:
      '4年間通い続けたバイト先の店長から「うちで社員にならないか」と声がかかった。誰よりも現場を知っているのは自分だ。気づけば副店長候補になっていた。',
    icon: 'Store',
    tier: 'neutral',
    priority: 400,
    condition: (s) => (s.counters.job ?? 0) >= 110,
  },
  {
    id: 'campus_life',
    title: '最高の4年間',
    subtitle: 'キャンパスライフ満喫',
    description:
      '進路はまだ決まっていない。でも、深夜のファミレス、学園祭の打ち上げ、海までのドライブ。卒業アルバムを開けば、全部のページで笑っている。それで十分だった。',
    icon: 'PartyPopper',
    tier: 'neutral',
    priority: 300,
    condition: (s) => s.stats.happiness >= 72 && s.stats.social >= 60,
  },
  {
    id: 'wanderer',
    title: '自分探しの途中',
    subtitle: '進路未定',
    description:
      '卒業はできた。けれど、何者になりたいのかはまだ分からない。焦りはある。それでも、立ち止まって考える時間を持てたことは、きっと無駄にはならない。',
    icon: 'Footprints',
    tier: 'neutral',
    priority: 0,
    condition: () => true,
  },
];

export function getEnding(id: string): EndingDef {
  return ENDINGS.find((e) => e.id === id) ?? ENDINGS[ENDINGS.length - 1];
}

export const ARCHETYPES: ArchetypeDef[] = [
  {
    id: 'scholar',
    name: '学究肌',
    description: '知ることそのものを楽しめる人。教授からの信頼も厚い。',
    match: (s) => s.stats.academic * 0.6 + gpa(s) * 12,
  },
  {
    id: 'global',
    name: 'グローバル人材',
    description: '言葉の壁を越えていける人。世界のどこでも生きていける。',
    match: (s) => s.stats.english * 0.95 + (s.flags.exchangeDone ? 15 : 0),
  },
  {
    id: 'sunshine',
    name: 'キャンパスの太陽',
    description: 'いるだけで場が明るくなる人。たくさんの友人に囲まれた4年間。',
    match: (s) => s.stats.social * 0.6 + s.stats.happiness * 0.35,
  },
  {
    id: 'hustler',
    name: '実務派ハスラー',
    description: '大学の外で経験を積んできた人。社会に出る準備は誰より早い。',
    match: (s) => s.stats.career * 0.9 + (s.counters.intern ?? 0) * 0.5,
  },
  {
    id: 'maker',
    name: 'つくる人',
    description: '手を動かして形にする人。スキルが最大の武器。',
    match: (s) => s.stats.skill * 0.95,
  },
  {
    id: 'worker',
    name: '働き者',
    description: '自分の力で稼ぎ、生活を回してきた人。たくましさは折り紙付き。',
    match: (s) => (s.counters.job ?? 0) * 0.7 + Math.min(30, s.totalEarned / 100000),
  },
  {
    id: 'free_spirit',
    name: '自由人',
    description: '自分のペースを崩さない人。ストレスとは無縁の4年間。',
    match: (s) => (100 - s.stats.stress) * 0.45 + s.stats.happiness * 0.35,
  },
  {
    id: 'romantic',
    name: 'ロマンチスト',
    description: '大切な人と過ごす時間を何より大事にした人。',
    match: (s) => (s.romance.status === 'dating' ? 45 : 0) + s.progress.affection * 0.35,
  },
  {
    id: 'balanced',
    name: 'オールラウンダー',
    description: '何でもそつなくこなす人。どの道に進んでもやっていける。',
    match: (s) => {
      const keys = ['academic', 'social', 'career', 'english', 'skill'] as const;
      return Math.min(...keys.map((k) => s.stats[k])) * 1.25;
    },
  },
];

export function getArchetype(id: string): ArchetypeDef {
  return ARCHETYPES.find((a) => a.id === id) ?? ARCHETYPES[ARCHETYPES.length - 1];
}
