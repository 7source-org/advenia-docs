import {
    Baby,
    Bell,
    CalendarPlus,
    ChartColumn,
    Church,
    ClipboardList,
    Clock,
    Download,
    History,
    Languages,
    MapPin,
    MessageCircle,
    MicVocal,
    Plane,
    Printer,
    Repeat2,
    Scale,
    Send,
    ShieldCheck,
    Smartphone,
    TriangleAlert,
    UserRound,
    Users,
    WandSparkles,
    type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { LitList } from "@/components/motion/lit-list";
import { EmbraceCup } from "@/components/site/embrace";
import type { FeatureId, HomeContent } from "@/lib/home/types";
import { RequestPicture, ResponsesPicture, SheetPicture } from "./feature-pictures";

const ICONS: Record<FeatureId, LucideIcon> = {
    generate: WandSparkles,
    conflict: TriangleAlert,
    weekly: CalendarPlus,
    ready: Users,
    pending: ClipboardList,
    load: ChartColumn,
    message: MessageCircle,
    reminders: Bell,
    leaders: Users,
    deadline: Clock,
    confirm: Smartphone,
    swap: Repeat2,
    away: Plane,
    history: Clock,
    whatsapp: Send,
    privacy: ShieldCheck,
    overview: Church,
    noticeBoard: Printer,
    churches: MapPin,
    minors: Baby,
    guests: MicVocal,
    offline: UserRound,
    languages: Languages,
    export: Download,
    audit: History,
    law: Scale,
};

const FOR_LEADERS: FeatureId[] = [
    "generate",
    "conflict",
    "weekly",
    "ready",
    "pending",
    "load",
    "message",
    "reminders",
    "leaders",
    "deadline",
];
const FOR_VOLUNTEERS: FeatureId[] = ["confirm", "swap", "away", "history", "whatsapp", "privacy"];
const FOR_ADMINISTRATORS: FeatureId[] = [
    "overview",
    "noticeBoard",
    "churches",
    "minors",
    "guests",
    "offline",
    "languages",
    "export",
    "audit",
    "law",
];

interface AudienceProps {
    color: "royal" | "mist" | "navy";
    icon: LucideIcon;
    title: string;
    picture: ReactNode;
    features: FeatureId[];
    items: HomeContent["features"]["items"];
}

function Audience({ color, icon: Icon, title, picture, features, items }: AudienceProps) {
    return (
        <div className="audience" data-color={color}>
            <div className="audience__side">
                <h3>
                    <Icon className="icon" aria-hidden />
                    {title}
                </h3>
                <div className="audience__picture">
                    <EmbraceCup />
                    {picture}
                </div>
            </div>
            <LitList
                className="audience__features"
                interval={1100}
                items={features.map((id) => {
                    const FeatureIcon = ICONS[id];
                    return {
                        key: id,
                        content: (
                            <>
                                <FeatureIcon className="icon" aria-hidden />
                                <div>
                                    <b>{items[id].title}</b>
                                    <p>{items[id].text}</p>
                                </div>
                            </>
                        ),
                    };
                })}
            />
        </div>
    );
}

export function Features({ content }: { content: HomeContent["features"] }) {
    const { items } = content;
    return (
        <section className="wrap features" id="features">
            <h2>{content.heading}</h2>
            <Audience
                color="royal"
                icon={Users}
                title={content.leaders}
                picture={<ResponsesPicture scenes={content.responses} statuses={content.statuses} published={content.published} />}
                features={FOR_LEADERS}
                items={items}
            />
            <Audience
                color="mist"
                icon={UserRound}
                title={content.volunteers}
                picture={<RequestPicture scenes={content.requests} waiting={content.waiting} decline={content.decline} />}
                features={FOR_VOLUNTEERS}
                items={items}
            />
            <Audience
                color="navy"
                icon={Church}
                title={content.administrators}
                picture={<SheetPicture scenes={content.sheets} church={content.church} />}
                features={FOR_ADMINISTRATORS}
                items={items}
            />
        </section>
    );
}
