/**
 * What each guide points at on a screen. The capture measures these elements on the running product, so a mark follows
 * its control when the product changes. Selectors are Playwright selectors and never depend on the language. Lists
 * follow the alphabet of each language, so an item in one is found by the people in it.
 * A target made of several elements is the smallest box around all of them.
 */
export const SCREEN_TARGETS: Record<string, Record<string, string[]>> = {
    "member-church-home": {
        church: ["[data-slot=sidebar-group-label] >> nth=0"],
        navigation: ["[data-slot=sidebar-content]"],
        "header-controls": ["header button >> nth=-3", "header button >> nth=-1"],
        greeting: ["main .type-title >> nth=0"],
        assignments: ["section[aria-labelledby=upcoming-assignments]"],
        status: ["section[aria-labelledby=upcoming-assignments] li[id^=assignment-] >> nth=1 >> [data-slot=badge]"],
        response: [
            "section[aria-labelledby=upcoming-assignments] li[id^=assignment-] >> nth=1 >> button >> nth=0",
            "section[aria-labelledby=upcoming-assignments] li[id^=assignment-] >> nth=1 >> button >> nth=1",
        ],
        conflict: ["section[aria-labelledby=upcoming-assignments] li[id^=assignment-] >> nth=1 >> ul"],
        "next-service": ["section[aria-labelledby=home-next-service]"],
        "user-menu": ["[data-slot=sidebar-footer] button"],
    },
    "ministry-leader-schedules": {
        navigation: ["[data-slot=sidebar-content]"],
        "month-actions": ["main button[data-slot=dialog-trigger] >> nth=0", "main button[data-slot=dialog-trigger] >> nth=2"],
        "notice-board": ["main button[data-slot=dialog-trigger] >> nth=0"],
        "ministry-filter": ["form:has(#schedule-ministry)"],
        month: ['main a[href*="/schedules?month="] >> nth=0', "#schedule-month"],
        "next-month": ['main a[href*="/schedules?month="] >> nth=1'],
        "service-name": ["main h3 a >> nth=0"],
        draft: ["main li:has(h3) >> nth=1 >> [data-slot=badge] >> nth=-1"],
        conflict: ["main li:has(h3) >> nth=2 >> [data-slot=badge] >> nth=0"],
        published: ["main li:has(h3) >> nth=0 >> [data-slot=badge] >> nth=0"],
        swaps: ['[data-slot=sidebar-content] a[href$="/swaps"]'],
        "delivery-log": ['[data-slot=sidebar-content] a[href$="/delivery-log"]'],
    },
    "ministry-leader-schedule-draft": {
        draft: ["main h1 ~ [data-slot=badge], main :has(> h1) [data-slot=badge]"],
        coverage: [
            "section[aria-labelledby^=position-] >> nth=0 >> h2",
            "section[aria-labelledby^=position-] >> nth=0 >> p >> nth=0",
            "section[aria-labelledby^=position-] >> nth=0 >> p >> nth=1",
        ],
        override: ["section[aria-labelledby^=position-] >> nth=0 >> form >> nth=0"],
        "add-person": ["section[aria-labelledby^=position-] >> nth=0 >> button[data-slot=dialog-trigger]"],
        "move-remove": [
            "section[aria-labelledby^=position-] >> nth=0 >> ul form",
            "section[aria-labelledby^=position-] >> nth=0 >> ul button >> nth=-1",
        ],
    },
    "ministry-leader-ministry": {
        "name-leader": ["section:has(> * #ministry-leaders, > #ministry-leaders) button[data-slot=dialog-trigger]"],
        note: ["section:has(#ministry-note) form"],
        positions: ["section:has(#ministry-positions)"],
        "new-position": ["section:has(#ministry-positions) button[data-slot=dialog-trigger] >> nth=0"],
        "default-coverage": [
            "section:has(#ministry-positions) thead th >> nth=1",
            "section:has(#ministry-positions) tbody tr >> nth=-1 >> td >> nth=1",
        ],
        "position-actions": [
            "section:has(#ministry-positions) tbody td:last-child >> nth=0 >> button >> nth=0",
            "section:has(#ministry-positions) tbody td:last-child >> nth=0 >> button >> nth=1",
        ],
        people: ["section:has(#ministry-people)"],
    },
    "ministry-leader-reports": {
        reports: ["main nav"],
        downloads: ["main button >> nth=0", "main button >> nth=2"],
        filters: ["main form[role=search]"],
        table: ["main table"],
    },
    "church-admin-services": {
        navigation: ["[data-slot=sidebar-content]"],
        administration: [
            '[data-slot=sidebar-content] a[href$="/settings"] >> nth=0',
            '[data-slot=sidebar-content] a[href$="/audit-log"]',
            '[data-slot=sidebar-content] a[href$="/webhooks"]',
        ],
        "new-service": ["main button[data-slot=dialog-trigger] >> nth=0"],
        calendar: ["main table tbody tr:nth-child(1) td:last-child", "main table tbody tr:nth-child(2) td:nth-child(6)"],
        plan: ["section[aria-labelledby=service-list] ul ul >> nth=0"],
        "service-actions": [
            "section[aria-labelledby=service-list] li >> nth=0 >> button >> nth=0",
            "section[aria-labelledby=service-list] li >> nth=0 >> button >> nth=2",
        ],
    },
    "church-admin-unified-schedule": {
        back: ['main a[href*="/schedules?month="]'],
        download: ["section[aria-labelledby=notice-board-sheet] button"],
        ministries: ["section[aria-labelledby^=ministry-] >> nth=0", "section[aria-labelledby^=ministry-] >> nth=-1"],
        "open-slot": [
            `section[aria-labelledby^=ministry-]:has-text("Mateus Souza") li:not(:has-text("Mateus Souza")):not(:has-text("Camila Silva"))`,
        ],
    },
    "church-admin-people": {
        register: ["main button[data-slot=dialog-trigger] >> nth=0"],
        filters: ["main form[role=search]", "main nav", "main [role=combobox]"],
        status: ["main tbody tr:nth-child(1) td:nth-child(4)", "main tbody tr:nth-child(4) td:nth-child(4)"],
        person: ["main tbody tr:nth-child(5) a >> nth=0"],
    },
    "church-admin-ministries": {
        catalog: ["main button[data-slot=dialog-trigger] >> nth=0"],
        "new-ministry": ["main button[data-slot=dialog-trigger] >> nth=1"],
        ministry: [`main [data-slot=card]:has-text("Rafael Mendes")`],
        "ministry-actions": [`main [data-slot=card]:has-text("Rafael Mendes") button[data-slot=dropdown-menu-trigger]`],
    },
    "church-admin-delivery-log": {
        filters: ["main form[role=search]"],
        kind: ["main thead th:nth-child(3)", "main tbody tr:nth-child(6) td:nth-child(3)"],
        channel: ["main thead th:nth-child(4)", "main tbody tr:nth-child(6) td:nth-child(4)"],
        status: ["main thead th:nth-child(5)", "main tbody tr:nth-child(6) td:nth-child(5)"],
    },
    "church-admin-settings": {
        tabs: ["main [role=tablist] >> nth=0"],
        details: ["main [data-slot=card] >> nth=0 >> form"],
        save: ["main [data-slot=card] >> nth=0 >> button[type=submit]"],
        deadline: ["main [data-slot=card] >> nth=1"],
    },
    "church-admin-export": {
        tab: ["main [role=tab] >> nth=2"],
        steps: ["main ol >> nth=0"],
        warning: ["main [role=tabpanel] div:has(> svg):has(p) >> nth=0"],
        scope: ["main [role=tabpanel] [role=group] section >> nth=0", "main [role=tabpanel] [role=group] section >> nth=1"],
    },
    "church-admin-assistant": {
        enabled: ["main [data-slot=field]:has(#enabled-label)"],
    },
    "instance-admin-ai": {
        checks: [
            "main [data-slot=card] >> nth=1 >> button >> nth=0",
            "main [data-slot=card] >> nth=1 >> button >> nth=1",
            "main [data-slot=card] >> nth=1 >> button >> nth=2",
            "main [data-slot=card] >> nth=1 >> button >> nth=3",
            "main [data-slot=card] >> nth=1 >> button >> nth=4",
            "main [data-slot=card] >> nth=1 >> button >> nth=5",
        ],
    },
    "instance-admin-whatsapp-settings": {
        navigation: ["[data-slot=sidebar-content]"],
        tabs: ["main [role=tablist]"],
        provider: ["main [data-slot=card] >> nth=0"],
    },
    "instance-admin-churches": {
        create: ["main button[data-slot=dialog-trigger] >> nth=0"],
        church: ["main tbody tr >> nth=0"],
        actions: ["main button[data-slot=dropdown-menu-trigger] >> nth=0"],
    },
    "instance-admin-users": {
        invite: ["main button[data-slot=dialog-trigger] >> nth=0"],
        status: ["main thead th:nth-child(3)", "main tbody tr:nth-child(4) td:nth-child(4)"],
        actions: ["main button[data-slot=dropdown-menu-trigger] >> nth=0"],
    },
    "member-settings": {
        photo: ["main [data-slot=card] >> nth=0 >> [role=group] >> nth=0"],
        save: ["main [data-slot=card] >> nth=0 >> button[type=submit]"],
        email: ["main [data-slot=card] >> nth=0 >> button[data-slot=dialog-trigger]"],
        unavailability: ["main [data-slot=card] >> nth=1"],
        "unavailability-add": ["main [data-slot=card] >> nth=1 >> button >> nth=0"],
        "unavailability-list": ["main [data-slot=card] >> nth=1 >> li >> nth=0"],
        "unavailability-edit": [
            "main [data-slot=card] >> nth=1 >> li >> nth=0 >> button >> nth=0",
            "main [data-slot=card] >> nth=1 >> li >> nth=0 >> button >> nth=1",
        ],
    },
    "member-assistant": {
        assistant: ["main tbody button >> nth=0"],
    },
    "member-privacy-notice": {
        navigation: ['[data-slot=sidebar-content] a[href$="/privacy-notice"]'],
        version: ["main [data-slot=card-title] >> nth=0", "main [data-slot=card] >> nth=0 >> p >> nth=0"],
        "public-page": ['main a[href$="/privacy"]'],
    },
    "member-swaps": {
        handover: ["section[aria-labelledby=swap-requests] li a >> nth=0"],
        swap: ["section[aria-labelledby=swap-requests] li a >> nth=1"],
        "before-after": ["section[aria-labelledby=swap-title] div:has(> h3) >> nth=0"],
        withdraw: ["section[aria-labelledby=swap-title] button >> nth=-1"],
    },
    "member-history": {
        download: ["main button >> nth=0"],
        counts: ["main dl"],
        status: ["main ol [data-slot=badge] >> nth=0"],
    },
};

/** Left, top, width and height in CSS pixels of the captured page. */
export type MarkBox = [x: number, y: number, width: number, height: number];

export interface ScreenMarks {
    /** Height of the whole image. It grows past the first fold when a target sits lower on the page. */
    height: number;
    targets: Record<string, MarkBox>;
}

/** Screen, then product locale. */
export type CaptureMarks = Record<string, Record<string, ScreenMarks>>;

const MARK_PADDING = 6;
const CROP = { ratio: 0.46, minWidth: 520, maxWidth: 720, margin: 50 };

export function markAround(
    boxes: readonly { x: number; y: number; width: number; height: number }[],
    page: { width: number; height: number },
): MarkBox {
    const left = Math.max(2, Math.min(...boxes.map(({ x }) => x)) - MARK_PADDING);
    const top = Math.max(2, Math.min(...boxes.map(({ y }) => y)) - MARK_PADDING);
    const right = Math.min(page.width - 2, Math.max(...boxes.map(({ x, width }) => x + width)) + MARK_PADDING);
    const bottom = Math.min(page.height - 2, Math.max(...boxes.map(({ y, height }) => y + height)) + MARK_PADDING);
    return [left, top, right - left, bottom - top].map(Math.round) as MarkBox;
}

/** The part of the screen around a mark. A mark larger than the part shows its start. */
export function cropAround([x, y, width, height]: MarkBox, page: { width: number; height: number }): MarkBox {
    const wanted = Math.max(width + 2 * CROP.margin, (height + CROP.margin) / CROP.ratio);
    const cropWidth = Math.round(Math.min(CROP.maxWidth, Math.max(CROP.minWidth, wanted)));
    const cropHeight = Math.round(cropWidth * CROP.ratio);
    const place = (start: number, size: number, crop: number, limit: number) => {
        const ideal = size + 24 > crop ? start - 12 : start + size / 2 - crop / 2;
        return Math.round(Math.max(0, Math.min(limit - crop, ideal)));
    };
    return [place(x, width, cropWidth, page.width), place(y, height, cropHeight, page.height), cropWidth, cropHeight];
}
