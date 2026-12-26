/**
 * Core types for the formatter.
 *
 * The formatter never re-prints the document from an AST. Instead, each rule
 * inspects the parsed tree (for context) and emits targeted string edits
 * against the original text, so any syntax a rule does not explicitly handle
 * passes through byte-for-byte.
 */

import type { Root } from 'mdast';

import type { OffsetRange } from './protectedRanges';

type ListSpacing = 'semantic' | 'tight' | 'loose' | 'preserve';
export type Indentation = 'tabs' | 'spaces2' | 'spaces4';
type EmphasisMarker = '*' | '_';
type StrongMarker = '**' | '__';
type UnorderedListMarker = '-' | '*' | 'preserve';
type ThematicBreakMarker = '---' | '- - -' | '***' | '* * *';
export type QuoteStyle = 'preserve' | 'straight' | 'smart';
type TableStyle = 'preserve' | 'compact' | 'aligned';
type LinkTextSpacing = 'preserve' | 'spaces' | 'all';
export type MinimumHeadingLevel = 'none' | 'h2' | 'firstHeading';

export interface FormatterOptions {
    /** Collapse runs of 2+ blank lines (outside code/front matter/HTML) to a single blank line. */
    collapseBlankLines: boolean;
    /** Trim trailing spaces/tabs outside protected ranges, preserving two-space hard line breaks. */
    trimTrailingWhitespace: boolean;
    /** Ensure root-level headings have one blank line before and after neighboring content. */
    ensureHeadingBlankLines: boolean;
    /** Normalize whitespace between ATX heading markers and heading text to one space. */
    normalizeHeadingMarkerSpacing: boolean;
    /** Normalize whitespace after blockquote `>` marker(s) to one space. */
    normalizeBlockquoteMarkerSpacing: boolean;
    /** Rewrite single-line setext (underlined) headings as ATX headings. */
    convertSetextHeadings: boolean;
    /** Remove up to three leading spaces before root-level ATX heading markers. */
    removeHeadingIndentation: boolean;
    /** Ensure root-level paragraphs have one blank line before and after neighboring content. */
    ensureParagraphBlankLines: boolean;
    /** Ensure root-level code blocks have one blank line before and after neighboring content. */
    ensureCodeBlockBlankLines: boolean;
    /** Add the configured default language to fenced code blocks that do not specify one. */
    setDefaultCodeBlockLanguage: boolean;
    /** Language identifier used when setDefaultCodeBlockLanguage is enabled. */
    defaultCodeBlockLanguage: string;
    /** Ensure root-level math blocks have one blank line before and after neighboring content. */
    ensureMathBlockBlankLines: boolean;
    /** Ensure root-level tables have one blank line before and after neighboring content. */
    ensureTableBlankLines: boolean;
    /** Ensure root-level blockquotes have one blank line before and after neighboring content. */
    ensureBlockquoteBlankLines: boolean;
    /** Ensure root-level lists have one blank line before and after neighboring content. */
    ensureListBlankLines: boolean;
    /** Ensure YAML front matter has one blank line before following content. */
    ensureFrontmatterBlankLine: boolean;
    /** Lower skipped heading levels so headings increase by at most one level at a time. */
    normalizeHeadingLevels: boolean;
    /**
     * Shallowest heading level the document may use, applied alongside
     * normalizeHeadingLevels: `none` leaves the first heading's level alone,
     * `h2` moves the whole document so its first heading is level 2, and
     * `firstHeading` floors every heading at the first heading's own level.
     */
    minimumHeadingLevel: MinimumHeadingLevel;
    /**
     * Force lists tight or loose, keep each list's authored tight/loose
     * meaning while fixing mixed spacing (semantic), or leave spacing alone.
     * This option also owns spacing between blocks inside list items.
     */
    listSpacing: ListSpacing;
    /** Indentation unit for nested list content. */
    indentation: Indentation;
    /** Table layout: leave as written, single-space cell padding (compact), or pad cells so pipes line up (aligned). */
    tableStyle: TableStyle;
    /** Marker used for emphasis (italics). */
    emphasisMarker: EmphasisMarker;
    /** Marker used for strong (bold). */
    strongMarker: StrongMarker;
    /** Double quote style in prose text: leave as written, straight ("), or smart (“ ”). */
    doubleQuoteStyle: QuoteStyle;
    /** Single quote/apostrophe style in prose text: leave as written, straight ('), or smart (‘ ’). */
    singleQuoteStyle: QuoteStyle;
    /** Marker used for unordered list items, or preserve to leave markers as written. */
    unorderedListMarker: UnorderedListMarker;
    /** Marker used for horizontal rules / thematic breaks. */
    thematicBreakMarker: ThematicBreakMarker;
    /** Renumber ordered lists sequentially. */
    normalizeOrderedListNumbering: boolean;
    /**
     * Whitespace normalization inside link text: leave it as written, collapse
     * and trim only within a line (spaces), or also turn line breaks — soft and
     * hard — into a space so the label ends up on one line (all).
     */
    linkTextSpacing: LinkTextSpacing;
    /** Remove blank lines at the start of the document. */
    removeLeadingBlankLines: boolean;
    /** Ensure the document ends with exactly one trailing newline. */
    ensureFinalNewline: boolean;
}

export const DEFAULT_OPTIONS: FormatterOptions = {
    collapseBlankLines: true,
    trimTrailingWhitespace: true,
    ensureHeadingBlankLines: true,
    normalizeHeadingMarkerSpacing: true,
    normalizeBlockquoteMarkerSpacing: true,
    convertSetextHeadings: true,
    removeHeadingIndentation: true,
    ensureParagraphBlankLines: true,
    ensureCodeBlockBlankLines: true,
    setDefaultCodeBlockLanguage: false,
    defaultCodeBlockLanguage: 'txt',
    ensureMathBlockBlankLines: true,
    ensureTableBlankLines: true,
    ensureBlockquoteBlankLines: true,
    ensureListBlankLines: true,
    ensureFrontmatterBlankLine: true,
    normalizeHeadingLevels: true,
    minimumHeadingLevel: 'none',
    listSpacing: 'semantic',
    indentation: 'tabs',
    tableStyle: 'preserve',
    emphasisMarker: '*',
    strongMarker: '**',
    doubleQuoteStyle: 'preserve',
    singleQuoteStyle: 'preserve',
    unorderedListMarker: '-',
    thematicBreakMarker: '* * *',
    normalizeOrderedListNumbering: true,
    linkTextSpacing: 'all',
    removeLeadingBlankLines: true,
    ensureFinalNewline: true,
};

/** A replacement of the half-open character range [start, end) with `replacement`. */
export interface Edit {
    start: number;
    end: number;
    replacement: string;
}

/**
 * Everything a rule gets to work with. `tree` is parsed from `text` and is
 * shared across rules while the text is unchanged — rules must treat it as
 * read-only.
 */
export interface RuleContext {
    text: string;
    tree: Root;
    /** Source range of every blockquote `>` marker, parsed alongside `tree`. */
    blockquoteMarkers: OffsetRange[];
    /** Source range of every table delimiter row, parsed alongside `tree`. */
    tableDelimiterRows: OffsetRange[];
    /** Source range of every link's text between its brackets, parsed alongside `tree`. */
    linkLabels: OffsetRange[];
    options: FormatterOptions;
}

/**
 * Every rule's name. A closed union rather than `string` so a renamed or
 * mistyped rule name — in a rule definition or in a verify.ts exemption — is a
 * compile error instead of a silently disabled exemption.
 */
export type RuleName =
    | 'blockquoteMarkerSpacing'
    | 'blockquoteSpacing'
    | 'codeBlockLanguage'
    | 'codeBlockSpacing'
    | 'collapseBlankLines'
    | 'emphasisStyle'
    | 'finalNewline'
    | 'frontmatterSpacing'
    | 'headingIndentation'
    | 'headingLevels'
    | 'headingMarkerSpacing'
    | 'headingSpacing'
    | 'leadingBlankLines'
    | 'linkTextSpacing'
    | 'listBoundarySpacing'
    | 'listIndentation'
    | 'listMarkers'
    | 'listSpacing'
    | 'mathBlockSpacing'
    | 'orderedListNumbers'
    | 'paragraphSpacing'
    | 'quoteStyle'
    | 'setextHeadings'
    | 'tableSpacing'
    | 'tableStyle'
    | 'thematicBreaks'
    | 'trimTrailingWhitespace';

export interface Rule {
    name: RuleName;
    isEnabled(options: FormatterOptions): boolean;
    /** Return non-overlapping edits against `context.text`. Offsets must reference the current text. */
    apply(context: RuleContext): Edit[];
}
