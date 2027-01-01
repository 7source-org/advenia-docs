/** The anchor and file name of an operation or webhook, such as `get-api-v1-churches-id`. */
export function toOperationId(prefix: string, key: string): string {
    const slug = key
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    return `${prefix.toLowerCase()}-${slug}`;
}
