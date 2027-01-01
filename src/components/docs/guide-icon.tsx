import { Check, ChevronDown, ClipboardList, Lightbulb } from "lucide-react";

const ICONS = { before: ClipboardList, chevron: ChevronDown, check: Check, note: Lightbulb };

export function GuideIcon({ name }: { name: keyof typeof ICONS }) {
    const Icon = ICONS[name];
    return <Icon className={name === "chevron" ? "icon chevron" : "icon"} aria-hidden />;
}
