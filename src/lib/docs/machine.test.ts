import { expect, it } from "vitest";
import { generateDocs, compareDocs } from "./machine";

it("lets an assistant find the Portuguese installation steps from the index", () => {
    const files = generateDocs();
    const index = files.get("pt/llms.txt")!;
    expect(index).toContain("pt-BR");
    expect(index).not.toContain("0.1.0");
    const href = index.match(/\[Instalação\]\((https?:\/\/[^)]+)\)/)![1];
    const guide = files.get(new URL(href).pathname.slice(1))!;
    expect(guide).toContain("docker compose up -d --wait");
    expect(guide).toContain("npx prisma migrate deploy");
    expect(files.get("pt/llms-full.txt")).toContain(guide);
    expect(files.get("pt/markdown/docs-home.md")).toContain("/pt/docs/instalacao");
});

it("publishes each localized operation with examples and just its referenced schemas", () => {
    const files = generateDocs();
    const metrics = files.get("pt/markdown/get-api-metrics.md")!;
    expect(metrics).toContain("GET /api/metrics");
    expect(metrics).toContain("ADVENIA_METRICS_TOKEN");
    expect(metrics).toContain("métricas Prometheus");
    expect(metrics).toContain("requests.request");
    expect(metrics).not.toContain("/api/health");
    expect(files.get("pt/llms-full.txt")).toContain(metrics);
    expect(files.get("es/markdown/webhook-church-updated.md")).toContain("church.updated");
});

it("rejects stale full text, cross-language replacements, missing files and broken index links even with unchanged counts", () => {
    const published = generateDocs();
    published.set("pt/llms-full.txt", published.get("pt/llms-full.txt")!.replace("npm run setup", "obsolete"));
    published.set("es/markdown/installation.md", published.get("en/markdown/installation.md")!);
    published.delete("pt/markdown/installation.md");
    published.set("pt/markdown/duplicate.md", "extra");
    published.set("en/llms.txt", published.get("en/llms.txt")!.replace("installation.md", "missing.md"));
    expect(compareDocs(published).sort()).toEqual([
        "en/llms.txt",
        "es/markdown/installation.md",
        "pt/llms-full.txt",
        "pt/markdown/duplicate.md",
        "pt/markdown/installation.md",
    ]);
});

it("preserves the text of multiline screenshot annotations", () => {
    const guide = generateDocs().get("pt/markdown/members-participation-history.md")!;
    expect(guide).toContain("Indica se cada registro está como Serviu");
    expect(guide).not.toContain("AnnotatedScreenshot");
});

it("uses a calendar month and valid Church settings in request examples", () => {
    const files = generateDocs();
    const monthly = files.get("en/markdown/get-api-v1-churches-id-schedules-monthly.md")!;
    expect(monthly.match(/month=2026-06/g)).toHaveLength(4);
    const create = files.get("en/markdown/post-api-v1-churches.md")!;
    expect(create).toContain('"country": "BR"');
    expect(create).toContain('"timeZone": "America/Sao_Paulo"');
});

it("publishes the assistant journey and API reference in each release index and full text", () => {
    const files = generateDocs();
    for (const locale of ["en", "pt", "es"]) {
        for (const section of ["instance-administrators", "church-administrators", "members", "troubleshooting", "reference"]) {
            const path = `${locale}/markdown/${section}-assistant.md`;
            expect(files.get(`${locale}/llms.txt`)).toContain("/" + path);
            expect(files.get(`${locale}/llms-full.txt`)).toContain(files.get(path));
        }
    }
});
