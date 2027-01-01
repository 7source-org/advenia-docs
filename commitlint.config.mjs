const privateReference =
    /\.scratch\b|\b(?:batch|ticket)[\s_-]*(?:#\s*)?\d+\b|\b(?:initiatives|projects)\/[\w-]+\/(?:[\w-]+\/)?(?:issues|reviews|batches|spec|map)\b/i;

const publicMessage = ({ raw }) => [
    !privateReference.test(raw.replace(/\bpublic ticket #\d+\b/gi, "")),
    "Omit private planning references",
];

const summary = ({ header }) => [
    /^[a-z]+(?:\([a-z0-9-]+\))?!?: [a-z]/.test(header),
    "Use a lowercase scope and start the summary with a lowercase verb",
];

const config = {
    extends: ["@commitlint/config-conventional"],
    defaultIgnores: false,
    plugins: [{ rules: { "public-message": publicMessage, "summary-format": summary } }],
    rules: {
        "summary-format": [2, "always"],
        "public-message": [2, "always"],
        "header-max-length": [2, "always", 72],
        "body-max-line-length": [0],
        "footer-max-line-length": [0],
    },
};

export default config;
