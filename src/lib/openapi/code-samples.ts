import {
    createCodeUsageGeneratorRegistry,
    type CodeUsageGenerator,
    type CodeUsageGeneratorRegistry,
} from "fumadocs-openapi/requests/generators";

export const REQUIRED_CODE_SAMPLE_LANGUAGES = ["curl", "js", "ts", "python"] as const;
export type RequiredCodeSampleLanguage = (typeof REQUIRED_CODE_SAMPLE_LANGUAGES)[number];

type GeneratorInput = Parameters<CodeUsageGenerator["generate"]>[0];
type AuthHeaderKind = "apiKey" | "metricsBearer" | "literal";

function classifyAuthHeader(name: string, value: string): AuthHeaderKind {
    const lower = name.toLowerCase();
    if (lower === "x-api-key") return "apiKey";
    if (lower === "authorization" && value.toLowerCase().startsWith("bearer")) return "metricsBearer";
    return "literal";
}

function collectHeaders(data: GeneratorInput): Array<[string, string]> {
    const entries: Array<[string, string]> = [];
    const hasBody = data.body !== undefined && data.body !== null;
    if (hasBody && data.bodyMediaType && data.bodyMediaType !== "multipart/form-data") {
        entries.push(["Content-Type", data.bodyMediaType]);
    }
    for (const [key, param] of Object.entries(data.header)) {
        if (key.toLowerCase() === "content-type" && entries.some(([k]) => k.toLowerCase() === "content-type")) {
            continue;
        }
        entries.push([key, String(param.value ?? "")]);
    }
    return entries;
}

function escapeShellSingleQuote(value: string): string {
    return value.replace(/'/g, "'\\''");
}

function formatJsonBody(body: unknown): string {
    if (typeof body === "string") return body;
    return JSON.stringify(body, null, 2);
}

function headerExpressionJs(name: string, value: string): string {
    const kind = classifyAuthHeader(name, value);
    if (kind === "apiKey") return 'process.env.ADVENIA_API_KEY ?? ""';
    if (kind === "metricsBearer") return '`Bearer ${process.env.ADVENIA_METRICS_TOKEN ?? ""}`';
    return JSON.stringify(value);
}

function headerExpressionPython(name: string, value: string): string {
    const kind = classifyAuthHeader(name, value);
    if (kind === "apiKey") return 'os.environ["ADVENIA_API_KEY"]';
    if (kind === "metricsBearer") return "f\"Bearer {os.environ['ADVENIA_METRICS_TOKEN']}\"";
    return JSON.stringify(value);
}

function headerArgCurl(name: string, value: string): string {
    const kind = classifyAuthHeader(name, value);
    if (kind === "apiKey") return `-H "x-api-key: $ADVENIA_API_KEY"`;
    if (kind === "metricsBearer") return `-H "Authorization: Bearer $ADVENIA_METRICS_TOKEN"`;
    return `-H '${escapeShellSingleQuote(`${name}: ${value}`)}'`;
}

function indent(text: string, spaces = 2): string {
    const pad = " ".repeat(spaces);
    return text
        .split("\n")
        .map((line) => (line.length > 0 ? `${pad}${line}` : line))
        .join("\n");
}

function toPythonLiteral(value: unknown, level = 0): string {
    if (value === null || value === undefined) return "None";
    if (typeof value === "boolean") return value ? "True" : "False";
    if (typeof value === "number") return String(value);
    if (typeof value === "string") return JSON.stringify(value);
    if (Array.isArray(value)) {
        if (value.length === 0) return "[]";
        const pad = "  ".repeat(level + 1);
        const closePad = "  ".repeat(level);
        return `[\n${value.map((item) => `${pad}${toPythonLiteral(item, level + 1)}`).join(",\n")}\n${closePad}]`;
    }
    if (typeof value === "object") {
        const entries = Object.entries(value as Record<string, unknown>);
        if (entries.length === 0) return "{}";
        const pad = "  ".repeat(level + 1);
        const closePad = "  ".repeat(level);
        return `{\n${entries.map(([k, v]) => `${pad}${JSON.stringify(k)}: ${toPythonLiteral(v, level + 1)}`).join(",\n")}\n${closePad}}`;
    }
    return JSON.stringify(String(value));
}

function buildFetchSetup(data: GeneratorInput, typed: boolean): { prelude: string[]; fetchOptions: string[] } {
    const method = data.method.toUpperCase();
    const headers = collectHeaders(data);
    const hasBody = data.body !== undefined && data.body !== null;
    const prelude: string[] = [];
    const fetchOptions: string[] = [`method: ${JSON.stringify(method)}`];

    if (headers.length > 0) {
        const headerBody = headers.map(([k, v]) => `${JSON.stringify(k)}: ${headerExpressionJs(k, v)}`).join(",\n");
        if (typed) {
            prelude.push(`const headers: HeadersInit = {\n${indent(headerBody)}\n};`);
            fetchOptions.push("headers");
        } else {
            fetchOptions.push(`headers: {\n${indent(headerBody)}\n}`);
        }
    }

    if (hasBody) {
        if (data.bodyMediaType === "application/json") {
            const decl = typed ? "const payload: Record<string, unknown>" : "const payload";
            prelude.push(`${decl} = ${formatJsonBody(data.body)};`);
            fetchOptions.push("body: JSON.stringify(payload)");
        } else if (data.bodyMediaType === "multipart/form-data") {
            prelude.push(
                'const { openAsBlob } = await import("node:fs");',
                "const form = new FormData();",
                'form.set("file", await openAsBlob("./avatar.png", { type: "image/png" }), "avatar.png");',
            );
            fetchOptions.push("body: form");
        } else if (data.bodyMediaType === "application/octet-stream") {
            prelude.push('const { openAsBlob } = await import("node:fs");');
            fetchOptions.push('body: await openAsBlob("./payload.bin")');
        } else {
            fetchOptions.push(`body: ${JSON.stringify(String(data.body))}`);
        }
    }

    return { prelude, fetchOptions };
}

const curlGenerator: CodeUsageGenerator = {
    label: "cURL",
    lang: "bash",
    generate(data) {
        const method = data.method.toUpperCase();
        const lines: string[] = [`curl -X ${method} "${data.url}"`];
        for (const [name, value] of collectHeaders(data)) {
            lines.push(`  ${headerArgCurl(name, value)}`);
        }
        if (data.body !== undefined && data.body !== null) {
            if (data.bodyMediaType === "application/json") {
                lines.push(`  -d '${escapeShellSingleQuote(formatJsonBody(data.body))}'`);
            } else if (data.bodyMediaType === "multipart/form-data") {
                lines.push(`  -F "file=@./avatar.png"`);
            } else {
                lines.push(`  --data-binary @./payload.bin`);
            }
        }
        return lines.join(" \\\n");
    },
};

const javascriptGenerator: CodeUsageGenerator = {
    label: "JavaScript",
    lang: "js",
    generate(data) {
        const { prelude, fetchOptions } = buildFetchSetup(data, false);
        const lines: string[] = [...prelude];
        if (prelude.length > 0) lines.push("");

        lines.push(`const response = await fetch(${JSON.stringify(data.url)}, {\n${indent(fetchOptions.join(",\n"))}\n});`);
        lines.push("if (!response.ok) {");
        lines.push("  throw new Error(`HTTP ${response.status}: ${await response.text()}`);");
        lines.push("}");
        lines.push('const contentType = response.headers.get("content-type") ?? "";');
        lines.push('const result = contentType.includes("application/json") ? await response.json() : await response.text();');
        lines.push("console.log(result);");
        return lines.join("\n");
    },
};

const typescriptGenerator: CodeUsageGenerator = {
    label: "TypeScript",
    lang: "ts",
    generate(data) {
        const { prelude, fetchOptions } = buildFetchSetup(data, true);
        const bodyLines: string[] = [
            ...prelude,
            `const response = await fetch(${JSON.stringify(data.url)}, {\n${indent(fetchOptions.join(",\n"))}\n});`,
            "if (!response.ok) {",
            '  const isJson = (response.headers.get("content-type") ?? "").includes("application/json");',
            "  const errBody = isJson ? ((await response.json()) as ApiErrorEnvelope) : await response.text();",
            "  throw new Error(`HTTP ${response.status}: ${JSON.stringify(errBody)}`);",
            "}",
            "if (response.status === 204) return null;",
            'const isJson = (response.headers.get("content-type") ?? "").includes("application/json");',
            "return isJson ? response.json() : response.text();",
        ];

        return [
            "interface ApiErrorEnvelope {",
            "  error: { code: string; message: string; details?: unknown; requestId?: string };",
            "}",
            "",
            "async function runRequest(): Promise<unknown> {",
            indent(bodyLines.join("\n")),
            "}",
            "",
            "void runRequest().then(console.log);",
        ].join("\n");
    },
};

const pythonGenerator: CodeUsageGenerator = {
    label: "Python",
    lang: "python",
    generate(data) {
        const method = data.method.toUpperCase();
        const headers = collectHeaders(data);
        const hasBody = data.body !== undefined && data.body !== null;
        const usesEnv = headers.some(([k, v]) => classifyAuthHeader(k, v) !== "literal");

        const lines: string[] = [];
        if (usesEnv) lines.push("import os");
        lines.push("import requests");
        lines.push("");
        lines.push(`url = ${JSON.stringify(data.url)}`);

        const callArgs: string[] = [JSON.stringify(method), "url"];
        if (headers.length > 0) {
            const headerBody = headers.map(([k, v]) => `  ${JSON.stringify(k)}: ${headerExpressionPython(k, v)}`).join(",\n");
            lines.push(`headers = {\n${headerBody}\n}`);
            callArgs.push("headers=headers");
        }
        if (hasBody) {
            if (data.bodyMediaType === "application/json") {
                lines.push(`payload = ${toPythonLiteral(data.body)}`);
                callArgs.push("json=payload");
            } else if (data.bodyMediaType === "multipart/form-data") {
                lines.push('files = {"file": open("avatar.png", "rb")}');
                callArgs.push("files=files");
            } else if (data.bodyMediaType === "application/octet-stream") {
                lines.push("from pathlib import Path", 'data = Path("payload.bin").read_bytes()');
                callArgs.push("data=data");
            } else {
                lines.push(`data = ${JSON.stringify(String(data.body))}`);
                callArgs.push("data=data");
            }
        }
        callArgs.push("timeout=15");
        lines.push(`response = requests.request(${callArgs.join(", ")})`);
        lines.push("response.raise_for_status()");
        lines.push("print(response.text)");
        return lines.join("\n");
    },
};

export function createAdveniaCodeUsageRegistry(): CodeUsageGeneratorRegistry {
    const registry = createCodeUsageGeneratorRegistry();
    registry.add("curl", curlGenerator);
    registry.add("js", javascriptGenerator);
    registry.add("ts", typescriptGenerator);
    registry.add("python", pythonGenerator);
    return registry;
}
