/**
 * Joplin settings registration and typed access.
 *
 * Formatter setting keys are identical to the FormatterOptions property names
 * so loading is a straight copy with no mapping table to keep in sync.
 */

import joplin from 'api';
import { SettingItemType } from 'api/types';
import { DEFAULT_OPTIONS, type FormatterOptions } from './formatter';

const SECTION = 'markdownFormatter';
const DISPLAY_TOAST_MESSAGES_KEY = 'displayToastMessages';
const SHOW_DIFF_PREVIEW_KEY = 'showDiffPreview';
const LEGACY_ALIGN_TABLES_KEY = 'alignTables';
const LEGACY_NORMALIZE_LINK_TEXT_SPACING_KEY = 'normalizeLinkTextSpacing';

const OPTION_KEYS: Array<keyof FormatterOptions> = [
    'collapseBlankLines',
    'trimTrailingWhitespace',
    'ensureHeadingBlankLines',
    'normalizeHeadingMarkerSpacing',
    'convertSetextHeadings',
    'removeHeadingIndentation',
    'ensureParagraphBlankLines',
    'ensureCodeBlockBlankLines',
    'setDefaultCodeBlockLanguage',
    'defaultCodeBlockLanguage',
    'ensureMathBlockBlankLines',
    'ensureTableBlankLines',
    'ensureBlockquoteBlankLines',
    'normalizeBlockquoteMarkerSpacing',
    'ensureListBlankLines',
    'ensureFrontmatterBlankLine',
    'normalizeHeadingLevels',
    'minimumHeadingLevel',
    'listSpacing',
    'indentation',
    'tableStyle',
    'emphasisMarker',
    'strongMarker',
    'doubleQuoteStyle',
    'singleQuoteStyle',
    'unorderedListMarker',
    'thematicBreakMarker',
    'normalizeOrderedListNumbering',
    'linkTextSpacing',
    'removeLeadingBlankLines',
    'ensureFinalNewline',
];

export async function registerSettings(): Promise<void> {
    await joplin.settings.registerSection(SECTION, {
        label: 'Markdown Formatter',
        iconName: 'fas fa-align-left',
        description: 'Formatting applied by the "Format Markdown" command.',
    });

    await joplin.settings.registerSettings({
        unorderedListMarker: {
            value: DEFAULT_OPTIONS.unorderedListMarker,
            type: SettingItemType.String,
            section: SECTION,
            public: true,
            isEnum: true,
            options: { '-': '- (dash)', '*': '* (asterisk)', preserve: 'Preserve (leave markers unchanged)' },
            label: 'Unordered list marker',
            description:
                'Note: CommonMark treats adjacent lists with different bullets as separate lists; normalizing their markers merges them.',
        },
        normalizeOrderedListNumbering: {
            value: DEFAULT_OPTIONS.normalizeOrderedListNumbering,
            type: SettingItemType.Bool,
            section: SECTION,
            public: true,
            label: 'Normalize ordered list numbering',
            description: 'Renumber ordered lists sequentially, keeping the first item’s number.',
        },
        thematicBreakMarker: {
            value: DEFAULT_OPTIONS.thematicBreakMarker,
            type: SettingItemType.String,
            section: SECTION,
            public: true,
            isEnum: true,
            options: {
                '---': '---',
                '- - -': '- - -',
                '***': '***',
                '* * *': '* * *',
            },
            label: 'Horizontal rule marker',
        },
        emphasisMarker: {
            value: DEFAULT_OPTIONS.emphasisMarker,
            type: SettingItemType.String,
            section: SECTION,
            public: true,
            isEnum: true,
            options: { '*': '*emphasis*', _: '_emphasis_' },
            label: 'Emphasis (italic) marker',
        },
        strongMarker: {
            value: DEFAULT_OPTIONS.strongMarker,
            type: SettingItemType.String,
            section: SECTION,
            public: true,
            isEnum: true,
            options: { '**': '**bold**', __: '__bold__' },
            label: 'Bold marker',
        },
        doubleQuoteStyle: {
            value: DEFAULT_OPTIONS.doubleQuoteStyle,
            type: SettingItemType.String,
            section: SECTION,
            public: true,
            isEnum: true,
            options: {
                preserve: 'Preserve (leave quotes unchanged)',
                straight: 'Straight ("quote")',
                smart: 'Smart (“quote”)',
            },
            label: 'Double quote style',
            description:
                'Convert double quotes in prose text. Code, math, HTML, front matter, and link titles are never changed.',
        },
        singleQuoteStyle: {
            value: DEFAULT_OPTIONS.singleQuoteStyle,
            type: SettingItemType.String,
            section: SECTION,
            public: true,
            isEnum: true,
            options: {
                preserve: 'Preserve (leave quotes unchanged)',
                straight: "Straight ('quote', don't)",
                smart: 'Smart (‘quote’, don’t)',
            },
            label: 'Single quote style',
            description:
                'Convert single quotes and apostrophes in prose text. Code, math, HTML, front matter, and link titles are never changed.',
        },
        linkTextSpacing: {
            value: DEFAULT_OPTIONS.linkTextSpacing,
            type: SettingItemType.String,
            section: SECTION,
            public: true,
            isEnum: true,
            options: {
                all: 'All (also collapse line breaks, keeping labels on one line)',
                spaces: 'Spaces only (preserve line breaks inside labels)',
                preserve: 'Preserve (leave link text unchanged)',
            },
            label: 'Link text spacing',
            description:
                'Collapse excess internal whitespace and trim leading/trailing spaces inside link text, including reference links. All also turns line breaks (soft and hard) into a space; spaces only preserves line breaks and their surrounding whitespace while normalizing other whitespace on each line. Inline code inside link text and image alt text are never changed.',
        },
        // Deprecated: replaced by linkTextSpacing. Kept hidden so an existing
        // "off" choice can be migrated once, then reset.
        [LEGACY_NORMALIZE_LINK_TEXT_SPACING_KEY]: {
            value: true,
            type: SettingItemType.Bool,
            section: SECTION,
            public: false,
            label: 'Normalize link text spacing (deprecated)',
        },
        listSpacing: {
            value: DEFAULT_OPTIONS.listSpacing,
            type: SettingItemType.String,
            section: SECTION,
            public: true,
            isEnum: true,
            options: {
                semantic: 'Semantic (keep tight/loose as authored, fix mixed spacing)',
                preserve: 'Preserve as written',
                tight: 'Tight (no blank lines between items)',
                loose: 'Loose (blank line between items)',
            },
            label: 'List spacing',
            description:
                'Semantic keeps each list tight or loose as authored and only makes mixed spacing consistent, so rendering never changes. This setting also controls spacing between blocks inside list items; the individual block-spacing settings only affect root-level blocks. Note: Tightening is skipped for a whole list when any item holds multi-block content (e.g. a second paragraph)',
        },
        indentation: {
            value: DEFAULT_OPTIONS.indentation,
            type: SettingItemType.String,
            section: SECTION,
            public: true,
            isEnum: true,
            options: { tabs: 'Tabs', spaces2: '2 spaces', spaces4: '4 spaces' },
            label: 'List indentation',
            description:
                'Preferred indentation before nested list markers. It may be widened to preserve CommonMark nesting; for example, 2 spaces becomes 3 beneath `1.` and 4 beneath `10.`.',
        },
        tableStyle: {
            value: DEFAULT_OPTIONS.tableStyle,
            type: SettingItemType.String,
            section: SECTION,
            public: true,
            isEnum: true,
            options: {
                preserve: 'Preserve (leave tables unchanged)',
                compact: 'Compact (one space of cell padding)',
                aligned: 'Aligned (pad cells so pipes line up)',
            },
            label: 'Table style',
            description: 'How to lay out table cells and delimiter rows.',
        },
        // Deprecated: replaced by tableStyle. Kept hidden so an existing
        // "align tables" choice can be migrated once, then reset.
        [LEGACY_ALIGN_TABLES_KEY]: {
            value: false,
            type: SettingItemType.Bool,
            section: SECTION,
            public: false,
            label: 'Align table columns (deprecated)',
        },
        ensureHeadingBlankLines: {
            value: DEFAULT_OPTIONS.ensureHeadingBlankLines,
            type: SettingItemType.Bool,
            section: SECTION,
            public: true,
            label: 'Ensure blank lines around headings',
            description: 'Add one blank line before and after root-level headings when neighboring content exists.',
        },
        normalizeHeadingMarkerSpacing: {
            value: DEFAULT_OPTIONS.normalizeHeadingMarkerSpacing,
            type: SettingItemType.Bool,
            section: SECTION,
            public: true,
            label: 'Normalize heading marker spacing',
            description:
                'Use one space between ATX heading markers and heading text, including optional closing markers.',
        },
        convertSetextHeadings: {
            value: DEFAULT_OPTIONS.convertSetextHeadings,
            type: SettingItemType.Bool,
            section: SECTION,
            public: true,
            label: 'Convert setext headings to ATX',
            description:
                'Rewrite underlined headings (=== or ---) as # or ## headings. Headings whose text spans multiple lines are unchanged.',
        },
        removeHeadingIndentation: {
            value: DEFAULT_OPTIONS.removeHeadingIndentation,
            type: SettingItemType.Bool,
            section: SECTION,
            public: true,
            label: 'Remove heading indentation',
            description:
                'Move root-level ATX headings to the start of the line. Indented code and headings inside lists or blockquotes are unchanged.',
        },
        ensureParagraphBlankLines: {
            value: DEFAULT_OPTIONS.ensureParagraphBlankLines,
            type: SettingItemType.Bool,
            section: SECTION,
            public: true,
            label: 'Ensure blank lines around paragraphs',
            description: 'Add one blank line before and after root-level paragraphs when neighboring content exists.',
        },
        ensureCodeBlockBlankLines: {
            value: DEFAULT_OPTIONS.ensureCodeBlockBlankLines,
            type: SettingItemType.Bool,
            section: SECTION,
            public: true,
            label: 'Ensure blank lines around code blocks',
            description: 'Add one blank line before and after root-level code blocks when neighboring content exists.',
        },
        setDefaultCodeBlockLanguage: {
            value: DEFAULT_OPTIONS.setDefaultCodeBlockLanguage,
            type: SettingItemType.Bool,
            section: SECTION,
            public: true,
            label: 'Set default language on unlabeled code blocks',
            description:
                'Add the configured language to fenced code blocks that do not specify one. Indented code blocks are left unchanged.',
        },
        defaultCodeBlockLanguage: {
            value: DEFAULT_OPTIONS.defaultCodeBlockLanguage,
            type: SettingItemType.String,
            section: SECTION,
            public: true,
            label: 'Default code block language',
            description:
                'Language identifier to add when the default code block language rule is enabled, for example text, javascript, or bash.',
        },
        ensureMathBlockBlankLines: {
            value: DEFAULT_OPTIONS.ensureMathBlockBlankLines,
            type: SettingItemType.Bool,
            section: SECTION,
            public: true,
            label: 'Ensure blank lines around math blocks',
            description: 'Add one blank line before and after root-level math blocks when neighboring content exists.',
        },
        ensureTableBlankLines: {
            value: DEFAULT_OPTIONS.ensureTableBlankLines,
            type: SettingItemType.Bool,
            section: SECTION,
            public: true,
            label: 'Ensure blank lines around tables',
            description: 'Add one blank line before and after root-level tables when neighboring content exists.',
        },
        ensureBlockquoteBlankLines: {
            value: DEFAULT_OPTIONS.ensureBlockquoteBlankLines,
            type: SettingItemType.Bool,
            section: SECTION,
            public: true,
            label: 'Ensure blank lines around blockquotes',
            description: 'Add one blank line before and after root-level blockquotes when neighboring content exists.',
        },
        normalizeBlockquoteMarkerSpacing: {
            value: DEFAULT_OPTIONS.normalizeBlockquoteMarkerSpacing,
            type: SettingItemType.Bool,
            section: SECTION,
            public: true,
            label: 'Normalize blockquote marker spacing',
            description:
                'Use one space between blockquote `>` markers and quoted content, and between markers in nested quotes (`>>` becomes `> >`). Content requiring exact indentation (e.g. code inside the quote) and lists inside blockquotes are left unchanged.',
        },
        ensureListBlankLines: {
            value: DEFAULT_OPTIONS.ensureListBlankLines,
            type: SettingItemType.Bool,
            section: SECTION,
            public: true,
            label: 'Ensure blank lines around lists',
            description: 'Add one blank line before and after root-level lists when neighboring content exists.',
        },
        ensureFrontmatterBlankLine: {
            value: DEFAULT_OPTIONS.ensureFrontmatterBlankLine,
            type: SettingItemType.Bool,
            section: SECTION,
            public: true,
            label: 'Ensure blank line after front matter',
            description: 'Add one blank line between YAML front matter and following content.',
        },
        normalizeHeadingLevels: {
            value: DEFAULT_OPTIONS.normalizeHeadingLevels,
            type: SettingItemType.Bool,
            section: SECTION,
            public: true,
            label: 'Normalize heading level increments',
            description: 'Lower skipped heading levels so headings increase by at most one level at a time.',
        },
        minimumHeadingLevel: {
            value: DEFAULT_OPTIONS.minimumHeadingLevel,
            type: SettingItemType.String,
            section: SECTION,
            public: true,
            isEnum: true,
            options: {
                none: 'None (no minimum heading level)',
                h2: 'H2 (start the note at level 2)',
                firstHeading: 'First heading (start at the first heading’s own level)',
            },
            label: 'Minimum heading level',
            description:
                'Shallowest heading level the note may use, applied by the heading level increment rule. H2 moves every heading by the same amount so the first one becomes level 2, keeping the note’s relative hierarchy. First heading keeps the first heading as written and raises any later heading that goes above it. Setext (underlined) headings that are not converted to ATX are left as written.',
        },
        collapseBlankLines: {
            value: DEFAULT_OPTIONS.collapseBlankLines,
            type: SettingItemType.Bool,
            section: SECTION,
            public: true,
            label: 'Collapse consecutive blank lines',
            description: 'Reduce runs of blank lines to a single blank line (outside code blocks).',
        },
        trimTrailingWhitespace: {
            value: DEFAULT_OPTIONS.trimTrailingWhitespace,
            type: SettingItemType.Bool,
            section: SECTION,
            public: true,
            label: 'Trim trailing whitespace',
            description:
                'Remove trailing spaces and tabs outside protected content, preserving two-space hard line breaks.',
        },
        removeLeadingBlankLines: {
            value: DEFAULT_OPTIONS.removeLeadingBlankLines,
            type: SettingItemType.Bool,
            section: SECTION,
            public: true,
            label: 'Remove leading blank lines',
            description: 'Start the note with its first content or front matter, without blank lines before it.',
        },
        ensureFinalNewline: {
            value: DEFAULT_OPTIONS.ensureFinalNewline,
            type: SettingItemType.Bool,
            section: SECTION,
            public: true,
            label: 'Ensure trailing newline',
            description: 'End the note with exactly one newline.',
        },
        [SHOW_DIFF_PREVIEW_KEY]: {
            value: false,
            type: SettingItemType.Bool,
            section: SECTION,
            public: true,
            label: 'Preview changes before applying',
            description: 'Show the formatting changes as a diff, with buttons to apply or cancel them.',
        },
        [DISPLAY_TOAST_MESSAGES_KEY]: {
            value: true,
            type: SettingItemType.Bool,
            section: SECTION,
            public: true,
            label: 'Display toast messages',
            description: 'Show a toast after formatting with the number of characters added and removed.',
        },
    });

    await migrateLegacyAlignTables();
    await migrateLegacyLinkTextSpacing();
}

/** One-time migration: alignTables=true becomes tableStyle='aligned'. */
async function migrateLegacyAlignTables(): Promise<void> {
    if (await joplin.settings.value(LEGACY_ALIGN_TABLES_KEY)) {
        await joplin.settings.setValue('tableStyle', 'aligned');
        await joplin.settings.setValue(LEGACY_ALIGN_TABLES_KEY, false);
    }
}

/**
 * One-time migration: normalizeLinkTextSpacing=false becomes
 * linkTextSpacing='preserve'. The old setting was on by default, and its `true`
 * state matches the new default, so only an explicit opt-out needs carrying
 * over. The legacy key is reset to its default afterwards so this runs once.
 */
async function migrateLegacyLinkTextSpacing(): Promise<void> {
    if ((await joplin.settings.value(LEGACY_NORMALIZE_LINK_TEXT_SPACING_KEY)) === false) {
        await joplin.settings.setValue('linkTextSpacing', 'preserve');
        await joplin.settings.setValue(LEGACY_NORMALIZE_LINK_TEXT_SPACING_KEY, true);
    }
}

export async function loadFormatterOptions(): Promise<FormatterOptions> {
    const values = await joplin.settings.values(OPTION_KEYS);
    return { ...DEFAULT_OPTIONS, ...(values as Partial<FormatterOptions>) };
}

export async function loadDisplayToastMessages(): Promise<boolean> {
    return Boolean(await joplin.settings.value(DISPLAY_TOAST_MESSAGES_KEY));
}

export async function loadShowDiffPreview(): Promise<boolean> {
    return Boolean(await joplin.settings.value(SHOW_DIFF_PREVIEW_KEY));
}
