import {
  AlertTriangle, BadgeDollarSign, Banknote, Briefcase, Building2, CalendarClock, CalendarDays, Check, CircleHelp,
  ClipboardList, Gavel, GraduationCap, HandCoins, Home, Mail, Package, PenLine, Phone, ReceiptText, Stethoscope,
  type LucideIcon,
} from "lucide-react";
import type { IconKey } from "./schema";

export const ICONS: Record<IconKey, LucideIcon> = {
  pay: BadgeDollarSign,
  money: Banknote,
  appointment: CalendarDays,
  doctor: Stethoscope,
  hospital: Building2,
  call: Phone,
  deadline: CalendarClock,
  home: Home,
  letter: Mail,
  warning: AlertTriangle,
  form: ClipboardList,
  sign: PenLine,
  bring: Package,
  benefits: HandCoins,
  tax: ReceiptText,
  fine: Gavel,
  school: GraduationCap,
  work: Briefcase,
  nothing_to_do: Check,
  question: CircleHelp,
};
