import type { Element, ElementContent, Properties, Root, RootContent, Text } from "hast";
import { toOperationId } from "../openapi/operation-id";
import { DOCS_CONTENT } from "./content";

/**
 * Gives every guide the same shape from its plain Markdown, in the three languages: the goal, what to check before
 * starting, numbered steps, the expected result, problems and questions that open, tables that fit small screens, and
 * links to other guides. It depends on the section ids that all the guides share, never on translated titles, except
 * for the "Recipe 1:" titles of the installation guide.
 */

interface VFileLike {
    path?: string;
}

interface Section {
    id: string;
    heading?: Element;
    nodes: RootContent[];
}

interface GuideContext {
    content: (typeof DOCS_CONTENT)["en"];
    isGlossary: boolean;
    isTechnical: boolean;
}

const BEFORE_IDS = new Set(["prerequisites", "permissions"]);
const TECHNICAL_FOLDERS = /\/(instance-administrators|developers-integrations)\//;
const RECIPE_TITLE = /^(?:Recipe|Receita|Receta) \d+:\s*/;
const ENDPOINT = /^(GET|POST|PUT|PATCH|DELETE) (\/\S*)$/;
const LONG_CODE = 24;

export function rehypeGuideSections() {
    return (tree: Root, file: VFileLike): void => {
        const path = (file.path ?? "").replaceAll("\\", "/");
        const locale = /\.(pt|es)\.mdx$/.exec(path)?.[1] as "pt" | "es" | undefined;
        const context: GuideContext = {
            content: DOCS_CONTENT[locale ?? "en"],
            isGlossary: path.includes("/glossary/"),
            isTechnical: TECHNICAL_FOLDERS.test(path),
        };
        const hasOperations = tree.children.some((node) => "name" in node && node.name === "ApiReferenceGroup");
        decorate(tree, hasOperations);
        tree.children = arrange(tree.children, context);
    };
}

/* Small builders */

function h(tagName: string, properties: Properties, children: ElementContent[] = []): Element {
    return { type: "element", tagName, properties, children };
}

const text = (value: string): Text => ({ type: "text", value });

/** An icon that the page gives to MDX as the `GuideIcon` component. */
function icon(name: "before" | "chevron" | "check" | "note"): ElementContent {
    return {
        type: "mdxJsxTextElement",
        name: "GuideIcon",
        attributes: [{ type: "mdxJsxAttribute", name: "name", value: name }],
        children: [],
    };
}

function isElement(node: RootContent | ElementContent | undefined, ...tagNames: string[]): node is Element {
    return node?.type === "element" && (tagNames.length === 0 || tagNames.includes(node.tagName));
}

function isBlank(node: RootContent | ElementContent): boolean {
    return node.type === "text" && node.value.trim() === "";
}

function toText(node: RootContent | ElementContent | Root): string {
    if (node.type === "text") return node.value;
    return "children" in node ? node.children.map(toText).join("") : "";
}

function trimStart(nodes: ElementContent[], pattern: RegExp): ElementContent[] {
    const [first, ...rest] = nodes;
    if (first?.type !== "text") return nodes;
    const value = first.value.replace(pattern, "");
    return value ? [text(value), ...rest] : rest;
}

/** The inline content of a list item, whether Markdown wrapped it in a paragraph or not, and the blocks after it. */
function splitItem(item: Element): { opening: ElementContent[]; blocks: ElementContent[] } {
    const nodes = item.children.filter((node) => !isBlank(node) || node.type !== "text" || !node.value.includes("\n"));
    if (isElement(nodes[0], "p")) return { opening: nodes[0].children, blocks: nodes.slice(1) };
    const firstBlock = nodes.findIndex((node) => isElement(node, "p", "ul", "ol", "pre", "table", "div", "figure"));
    return firstBlock < 0 ? { opening: nodes, blocks: [] } : { opening: nodes.slice(0, firstBlock), blocks: nodes.slice(firstBlock) };
}

const itemsOf = (list: Element) => list.children.filter((node) => isElement(node, "li"));

/* Elements that look the same in every section */

function decorate(parent: Root | Element, hasOperations: boolean): void {
    parent.children = parent.children.map((node) => {
        if (node.type !== "element") return node;
        decorate(node, hasOperations);
        if (node.tagName === "code" && parent.type === "element" && parent.tagName !== "pre") return toEndpoint(node, hasOperations);
        if (node.tagName === "blockquote") return h("div", { className: ["callout"] }, [icon("note"), h("div", {}, node.children)]);
        if (node.tagName === "table") return toFittingTable(node);
        if (node.tagName === "ul" && isLinkList(node)) return toLinkCards(node);
        if (node.tagName === "ol") return toSteps(node);
        return node;
    }) as Element["children"];
}

function toEndpoint(code: Element, linkToOperation: boolean): Element {
    const [, method, path] = ENDPOINT.exec(toText(code)) ?? [];
    if (!method || !path) return code;
    const children = [h("span", { className: ["method"], dataMethod: method.toLowerCase() }, [text(method)]), h("code", {}, [text(path)])];
    return linkToOperation
        ? h("a", { className: ["endpoint"], href: `#${toOperationId(method, path)}` }, children)
        : h("span", { className: ["endpoint"] }, children);
}

function toSteps(list: Element): Element {
    const start = Number(list.properties.start ?? 1);
    return h("ol", { ...list.properties, className: ["steps-list"], style: `counter-reset: step ${start - 1}` }, list.children);
}

/** True for lists with only "link" or "link — description" items. */
function isLinkList(list: Element): boolean {
    const items = itemsOf(list);
    return (
        items.length > 0 &&
        items.every((item) => {
            const { opening, blocks } = splitItem(item);
            const [link, ...rest] = opening;
            return (
                blocks.length === 0 &&
                isElement(link, "a") &&
                !link.properties.className &&
                (rest.length === 0 || /^\s*[—–-]/.test(toText(rest[0]!)))
            );
        })
    );
}

function toLinkCards(list: Element): Element {
    return h(
        "div",
        { className: ["link-cards"] },
        itemsOf(list).map((item) => {
            const [link, ...rest] = splitItem(item).opening;
            const { properties, children } = link as Element;
            const description = trimStart(rest, /^\s*[—–-]\s*/);
            return h("a", properties, [h("b", {}, children), ...(description.length > 0 ? [h("span", {}, description)] : [])]);
        }),
    );
}

/** Tables never scroll sideways: wide ones show one card per row, and every cell knows its column name. */
function toFittingTable(table: Element): Element {
    const rows = findAll(table, "tr");
    const [head, ...body] = rows;
    const names = head ? head.children.filter((cell) => isElement(cell, "th")).map((cell) => toText(cell).trim()) : [];
    const hasLongCode = body.some((row) => findAll(row, "code").some((code) => toText(code).length >= LONG_CODE));

    for (const row of body) {
        row.children
            .filter((cell) => isElement(cell, "td"))
            .forEach((cell, index) => {
                cell.properties.dataLabel = names[index] ?? "";
                if (index === 0 && /^\d+$/.test(toText(cell).trim())) cell.children.unshift(text(`${names[0]} `));
                for (const code of findAll(cell, "code")) code.children = code.children.flatMap(breakLongCode);
            });
    }

    const asCards = names.length > 4 || (names.length === 4 && hasLongCode);
    return h("div", { className: ["table-box"], dataColumns: names.length, dataCards: asCards || undefined }, [table]);
}

/** Lets a long name such as `SHUTDOWN_DRAIN_SECONDS` break after its separators. */
function breakLongCode(node: ElementContent): ElementContent[] {
    if (node.type !== "text") return [node];
    const parts = node.value.split(/(?<=[_/=])(?=[^\s_/=])/);
    return parts.flatMap((part, index) => (index === 0 ? [text(part)] : [h("wbr", {}), text(part)]));
}

function findAll(parent: Element, tagName: string): Element[] {
    return parent.children.flatMap((node) => {
        if (!isElement(node)) return [];
        return node.tagName === tagName ? [node] : findAll(node, tagName);
    });
}

/* Sections */

function splitSections(nodes: RootContent[]): Section[] {
    const sections: Section[] = [{ id: "", nodes: [] }];
    for (const node of nodes) {
        if (isElement(node, "h2")) sections.push({ id: String(node.properties.id ?? ""), heading: node, nodes: [] });
        else sections.at(-1)!.nodes.push(node);
    }
    return sections;
}

function arrange(nodes: RootContent[], context: GuideContext): RootContent[] {
    const isCode = (node: RootContent) => node.type === "mdxjsEsm";
    const sections = splitSections(nodes.filter((node) => !isCode(node)));
    const recipes = sections.filter(({ heading }) => heading && RECIPE_TITLE.test(toText(heading)));
    const output: RootContent[] = nodes.filter(isCode);

    for (let index = 0; index < sections.length; index++) {
        const section = sections[index]!;
        if (BEFORE_IDS.has(section.id)) {
            const group = [section];
            while (BEFORE_IDS.has(sections[index + 1]?.id ?? "")) group.push(sections[++index]!);
            output.push(toBefore(group, context));
            continue;
        }
        if (section === recipes[0] && recipes.length > 1) output.push(toRecipeChooser(recipes, context));
        output.push(...toSection(section, context));
    }
    return output;
}

function toSection(section: Section, context: GuideContext): RootContent[] {
    const { id, heading, nodes } = section;
    const body = nodes as ElementContent[];
    if (!heading) return body.every(isBlank) ? [] : [h("div", { className: ["guide-intro"] }, body)];
    if (id === "goal") {
        heading.properties.className = ["sr-only"];
        return [h("section", { className: ["guide-goal"] }, [heading, ...body])];
    }
    if (id === "observable-success") {
        heading.children.unshift(icon("check"));
        return [h("section", { className: ["guide-success"] }, [heading, ...body])];
    }
    if (id === "common-problems") return [h("section", {}, [heading, ...body.map(toProblems)])];
    if (id === "faq") return [h("section", {}, [heading, ...toQuestions(body)])];
    if (context.isGlossary) return [h("section", { dataTerms: true }, [heading, ...toTerms(body, context)])];
    return [h("section", {}, [heading, ...body])];
}

function toBefore(sections: Section[], { content, isTechnical }: GuideContext): Element {
    return h("details", { className: ["guide-before"], open: isTechnical }, [
        h("summary", {}, [icon("before"), h("span", {}, [text(content.guide.before)]), icon("chevron")]),
        h(
            "div",
            {},
            sections.map(({ heading, nodes }) => h("section", {}, [heading!, ...(nodes as ElementContent[])])),
        ),
    ]);
}

function toRecipeChooser(recipes: Section[], { content }: GuideContext): Element {
    return h("nav", { className: ["recipes"], ariaLabel: content.guide.chooseRecipe }, [
        h("p", {}, [text(content.guide.chooseRecipe)]),
        h(
            "div",
            {},
            recipes.map(({ id, heading }, index) =>
                h("a", { href: `#${id}` }, [
                    h("span", { className: ["recipes__number"] }, [text(String(index + 1))]),
                    h("b", {}, [text(toText(heading!).replace(RECIPE_TITLE, ""))]),
                ]),
            ),
        ),
    ]);
}

function toDisclosure(question: ElementContent[], answer: ElementContent[], properties: Properties = {}): Element {
    return h("details", properties, [h("summary", {}, [h("span", {}, question), icon("chevron")]), h("div", {}, answer)]);
}

/** In "Common problems", the bold opening of each item is what the reader sees. The rest opens below it. */
function toProblems(node: ElementContent): ElementContent {
    if (!isElement(node, "ul")) return node;
    return h(
        "div",
        { className: ["disclosures"] },
        itemsOf(node).map((item) => {
            const { opening, blocks } = splitItem(item);
            const [symptom, ...rest] = opening;
            if (!isElement(symptom, "strong")) return h("div", { className: ["disclosures__plain"] }, item.children);
            const last = symptom.children.at(-1);
            if (last?.type === "text") last.value = last.value.replace(/[:.]?\s*$/, (end) => (end.startsWith(".") ? "." : ""));
            const answer = trimStart(rest, /^\s*[:—–]?\s*/);
            return toDisclosure(symptom.children, [...(answer.length > 0 ? [h("p", {}, answer)] : []), ...blocks]);
        }),
    );
}

/** In the FAQ, each third-level title is a question. Its id stays, so old links still arrive. */
function toQuestions(nodes: ElementContent[]): ElementContent[] {
    const before: ElementContent[] = [];
    const questions: Array<{ heading: Element; answer: ElementContent[] }> = [];
    for (const node of nodes) {
        if (isElement(node, "h3")) questions.push({ heading: node, answer: [] });
        else (questions.at(-1)?.answer ?? before).push(node);
    }
    if (questions.length === 0) return before;
    return [
        ...before,
        h(
            "div",
            { className: ["disclosures"] },
            questions.map(({ heading, answer }) => toDisclosure(heading.children, answer, { id: heading.properties.id })),
        ),
    ];
}

function toTerms(nodes: ElementContent[], { content }: GuideContext): ElementContent[] {
    const before: ElementContent[] = [];
    const terms: Element[] = [];
    for (const node of nodes) {
        if (isElement(node, "h3")) terms.push(h("article", { className: ["term"], dataTerm: true }, [node]));
        else (terms.at(-1)?.children ?? before).push(splitSeeAlso(node, content.glossary.seeAlso));
    }
    return terms.length > 0 ? [...before, h("div", { className: ["terms"] }, terms)] : before;
}

/** Puts "See also:" and its links on their own line. */
function splitSeeAlso(node: ElementContent, label: string): ElementContent {
    if (!isElement(node, "p")) return node;
    const index = node.children.findIndex((child) => child.type === "text" && child.value.includes(label));
    const mark = node.children[index];
    if (mark?.type !== "text") return node;
    const at = mark.value.indexOf(label);
    const before = mark.value.slice(0, at).trimEnd();
    const links = [text(mark.value.slice(at)), ...node.children.slice(index + 1)];
    return h("p", {}, [
        ...node.children.slice(0, index),
        ...(before ? [text(before)] : []),
        h("span", { className: ["term__links"] }, links),
    ]);
}
