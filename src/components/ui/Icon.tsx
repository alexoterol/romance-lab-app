/**
 * The app's only icon surface. Every icon is lucide, at one stroke weight,
 * referenced by kebab-case name so content JSON can name an icon without
 * importing a component.
 */

import React from 'react';
import {
  ArrowRight,
  Bell,
  BookCheck,
  BookOpen,
  CalendarCheck,
  CalendarClock,
  ChartColumn,
  Check,
  ChevronDown,
  ChevronRight,
  Circle,
  CircleCheck,
  Clock,
  Compass,
  FileText,
  Flame,
  Footprints,
  Gauge,
  History,
  History as HistoryIcon,
  Hourglass,
  Languages,
  LayoutList,
  Library,
  Lightbulb,
  Link,
  Lock,
  MessagesSquare,
  Palette,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  ScrollText,
  Settings,
  Snowflake,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  TriangleAlert,
  Trophy,
  User,
  Users,
  Volume2,
  X,
  Zap,
} from 'lucide-react-native';

import { useTheme } from '../../theme/ThemeProvider';

const ICONS = {
  'arrow-right': ArrowRight,
  bell: Bell,
  'book-check': BookCheck,
  'book-open': BookOpen,
  'calendar-check': CalendarCheck,
  'calendar-clock': CalendarClock,
  'chart-column': ChartColumn,
  check: Check,
  'chevron-down': ChevronDown,
  'chevron-right': ChevronRight,
  circle: Circle,
  'circle-check': CircleCheck,
  clock: Clock,
  compass: Compass,
  'file-text': FileText,
  flame: Flame,
  footprints: Footprints,
  gauge: Gauge,
  history: History ?? HistoryIcon,
  hourglass: Hourglass,
  languages: Languages,
  'layout-list': LayoutList,
  library: Library,
  lightbulb: Lightbulb,
  link: Link,
  lock: Lock,
  'messages-square': MessagesSquare,
  palette: Palette,
  pause: Pause,
  play: Play,
  repeat: Repeat,
  'rotate-ccw': RotateCcw,
  'scroll-text': ScrollText,
  settings: Settings,
  snowflake: Snowflake,
  sparkles: Sparkles,
  star: Star,
  target: Target,
  'trending-up': TrendingUp,
  'triangle-alert': TriangleAlert,
  trophy: Trophy,
  user: User,
  users: Users,
  'volume-2': Volume2,
  x: X,
  zap: Zap,
} as const;

export type IconName = keyof typeof ICONS;

export function isIconName(value: string): value is IconName {
  return value in ICONS;
}

export interface IconProps {
  name: IconName | string;
  size?: number;
  color?: string;
}

export function Icon({ name, size = 20, color }: IconProps) {
  const theme = useTheme();
  const Component = isIconName(name) ? ICONS[name] : ICONS.circle;

  return <Component size={size} color={color ?? theme.colors.textPrimary} strokeWidth={theme.iconStroke} />;
}
