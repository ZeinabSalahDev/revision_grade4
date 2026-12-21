import {
  Accessibility,
  BarChart3,
  Cpu,
  LifeBuoy,
  Lock,
  Monitor,
  Presentation,
  Radar,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  Star,
  Trophy,
  Wrench,
} from 'lucide-react';

export function LessonIcon({ name, className = 'w-6 h-6' }: { name: string; className?: string }) {
  switch (name) {
    case 'Radar':
      return <Radar className={className} aria-hidden="true" />;
    case 'Monitor':
      return <Monitor className={className} aria-hidden="true" />;
    case 'Cpu':
      return <Cpu className={className} aria-hidden="true" />;
    case 'Accessibility':
      return <Accessibility className={className} aria-hidden="true" />;
    case 'Wrench':
      return <Wrench className={className} aria-hidden="true" />;
    case 'BarChart3':
      return <BarChart3 className={className} aria-hidden="true" />;
    case 'ShieldAlert':
      return <ShieldAlert className={className} aria-hidden="true" />;
    case 'Scale':
      return <Scale className={className} aria-hidden="true" />;
    case 'Search':
      return <Search className={className} aria-hidden="true" />;
    case 'LifeBuoy':
      return <LifeBuoy className={className} aria-hidden="true" />;
    case 'Lock':
      return <Lock className={className} aria-hidden="true" />;
    case 'Presentation':
      return <Presentation className={className} aria-hidden="true" />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} aria-hidden="true" />;
    case 'Trophy':
      return <Trophy className={className} aria-hidden="true" />;
    case 'Star':
      return <Star className={className} aria-hidden="true" />;
    default:
      return <Star className={className} aria-hidden="true" />;
  }
}
