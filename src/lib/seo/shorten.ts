/** Cuts a text between words, with an ellipsis, to fit in `limit` characters. */
export function shorten(text: string, limit: number): string {
    if (text.length <= limit) return text;
    const room = text.slice(0, limit);
    const end = room.lastIndexOf(" ");
    return `${(end > 0 ? room.slice(0, end) : room.slice(0, -1)).replace(/[\s,;:.]+$/, "")}…`;
}
