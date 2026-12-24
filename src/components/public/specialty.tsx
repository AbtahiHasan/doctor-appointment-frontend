import {
  Baby,
  Bone,
  Brain,
  Ear,
  Eye,
  HeartPulse,
  Pill,
  Sparkles,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";

const SPECIALTY_ICONS: Record<string, LucideIcon> = {
  cardiology: HeartPulse,
  dermatology: Sparkles,
  neurology: Brain,
  orthopedics: Bone,
  pediatrics: Baby,
  ophthalmology: Eye,
  ent: Ear,
  medicine: Pill,
  gynecology: Stethoscope,
  dentistry: Stethoscope,
};

const TONES = [
  { tile: "bg-rose-50 text-rose-600", ring: "ring-rose-100" },
  { tile: "bg-blue-50 text-blue-600", ring: "ring-blue-100" },
  { tile: "bg-violet-50 text-violet-600", ring: "ring-violet-100" },
  { tile: "bg-amber-50 text-amber-600", ring: "ring-amber-100" },
  { tile: "bg-teal-50 text-teal-600", ring: "ring-teal-100" },
  { tile: "bg-emerald-50 text-emerald-600", ring: "ring-emerald-100" },
];

export function specialtyIcon(name: string): LucideIcon {
  return SPECIALTY_ICONS[name.trim().toLowerCase()] ?? Stethoscope;
}

export function specialtyTone(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % TONES.length;
  }
  return TONES[hash];
}
