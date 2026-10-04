import type { LucideIcon } from 'lucide-react';
import { Award, Briefcase, CalendarDays, ChartSpline, GraduationCap, House, Save, Settings } from 'lucide-react';
import type { View } from '../../stores/gameStore';

export interface NavItem {
  id: View;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'キャンパス', icon: House },
  { id: 'timetable', label: '時間割', icon: CalendarDays },
  { id: 'grades', label: '成績', icon: GraduationCap },
  { id: 'report', label: '大学生活レポート', icon: ChartSpline },
  { id: 'career', label: 'キャリア', icon: Briefcase },
  { id: 'achievements', label: '実績', icon: Award },
  { id: 'saves', label: 'セーブ', icon: Save },
  { id: 'settings', label: '設定', icon: Settings },
];
