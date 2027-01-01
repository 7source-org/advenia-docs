import { BookA, BookOpen, Church, Code, Compass, HeartHandshake, LifeBuoy, Server, UserRound, Users, type LucideIcon } from "lucide-react";
import type { DocsSectionId } from "@/lib/docs/navigation";

export const SECTION_ICONS: Record<DocsSectionId, LucideIcon> = {
    "getting-started": Compass,
    members: UserRound,
    "ministry-leaders": Users,
    "church-administrators": Church,
    "instance-administrators": Server,
    "developers-integrations": Code,
    contributors: HeartHandshake,
    reference: BookOpen,
    troubleshooting: LifeBuoy,
    glossary: BookA,
};
