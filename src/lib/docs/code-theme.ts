const TEXT = "#dbe6ff";
const COMMENT = "#a3b4db";
const WORD = "#a9c3ff";
const VALUE = "#8fe3b6";
const OPTION = "#ffc2c2";

/** Code colors on the navy box, readable in the light and the dark theme. */
export const CODE_THEME = {
    name: "Advenia",
    appearance: "dark",
    style: {
        "editor.background": "#101c3c",
        "editor.foreground": TEXT,
        syntax: {
            comment: { color: COMMENT },
            keyword: { color: WORD },
            function: { color: WORD },
            property: { color: WORD },
            tag: { color: WORD },
            type: { color: WORD },
            string: { color: VALUE },
            number: { color: OPTION },
            boolean: { color: OPTION },
            constant: { color: OPTION },
            attribute: { color: OPTION },
        },
    },
};
