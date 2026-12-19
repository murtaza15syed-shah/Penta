import {
  Compass, Building2, BookOpen, FileText, Stamp, HeartHandshake,
  Headphones, Mic, Bot, Laptop, Briefcase, Cog, HeartPulse,
  BrainCircuit, Server, Users, Library, Award, Plane,
} from 'lucide-react';

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  compass: Compass,
  'building-2': Building2,
  'book-open': BookOpen,
  'file-text': FileText,
  stamp: Stamp,
  'heart-handshake': HeartHandshake,
  headphones: Headphones,
  mic: Mic,
  bot: Bot,
  laptop: Laptop,
  briefcase: Briefcase,
  cog: Cog,
  'heart-pulse': HeartPulse,
  'brain-circuit': BrainCircuit,
  server: Server,
  users: Users,
  library: Library,
  award: Award,
  plane: Plane,
};

export function Icon({ name, className = 'h-5 w-5' }: { name: string; className?: string }) {
  const Cmp = ICONS[name];
  if (!Cmp) return <BookOpen className={className} />;
  return <Cmp className={className} />;
}
