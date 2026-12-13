import type { Node } from 'unist';

import { computeLineStarts, isBlankLine, lineIndexOfOffset, lineStartAt } from '../lines';
import type { Edit, FormatterOptions, Rule, RuleContext, RuleName } from '../types';
import { walkWithAncestors } from '../walk';

interface BlockSpacingConfig {
    /** Rule name, e.g. `'headingSpacing'`. */
    name: RuleName;
    /** Boolean option that toggles the rule. */
    option: keyof FormatterOptions;
    /** mdast node type to space, e.g. `'heading'` or `'code'`. */
    nodeType: string;
}

/** True when the visited node is a direct child of the document root. */
function isRootLevel(ancestors: readonly Node[]): boolean {
    return ancestors.length === 1 && ancestors[0]?.type === 'root';
}

/**
 * Build a rule that ensures a given block node type has exactly one blank line
 * around it when neighboring content exists.
 *
 * Only blocks at the document root are spaced, because inside a container a
 * blank line is never free: in a blockquote it splits the quote in two, and in
 * a list item it turns the whole list from tight to loose. Blank lines inside
 * list items therefore belong to listSpacing, which owns tight/loose and
 * already spaces the blocks of a loose item.
 */
export function createBlockSpacingRule({ name, option, nodeType }: BlockSpacingConfig): Rule {
    return {
        name,

        isEnabled(options) {
            return options[option] === true;
        },

        apply({ text, tree }: RuleContext): Edit[] {
            const { edits, addEdit } = createEditSink(text);
            const lineStarts = computeLineStarts(text);
            const lineEnd = (i: number): number => lineStarts[i + 1] ?? text.length;

            walkWithAncestors(tree, (node, ancestors) => {
                if (node.type !== nodeType) return;
                if (!isRootLevel(ancestors)) return;
                const start = node.position?.start.offset;
                const end = node.position?.end.offset;
                if (start === undefined || end === undefined) return;

                const firstLine = lineIndexOfOffset(lineStarts, start);
                const lastLine = lineIndexOfOffset(lineStarts, Math.max(start, end - 1));
                addSpacingAbove(text, lineStarts, lineEnd, firstLine, addEdit);
                addSpacingBelow(text, lineStarts, lineEnd, lastLine, addEdit);
            });

            return edits;
        },
    };
}

/** Create a dedup sink for {@link Edit}s: no-op replacements and repeat edits are dropped. */
export function createEditSink(text: string): { edits: Edit[]; addEdit: (edit: Edit) => void } {
    const edits: Edit[] = [];
    const editKeys = new Set<string>();
    const addEdit = (edit: Edit): void => {
        if (text.slice(edit.start, edit.end) === edit.replacement) return;
        const key = `${edit.start}:${edit.end}:${edit.replacement}`;
        if (editKeys.has(key)) return;
        editKeys.add(key);
        edits.push(edit);
    };
    return { edits, addEdit };
}

export function addSpacingAbove(
    text: string,
    lineStarts: number[],
    lineEnd: (i: number) => number,
    lineIndex: number,
    addEdit: (edit: Edit) => void
): void {
    if (lineIndex === 0) return;

    const previous = lineIndex - 1;
    if (!isBlankLine(text, lineStartAt(lineStarts, previous), lineEnd(previous))) {
        addEdit({
            start: lineStartAt(lineStarts, lineIndex),
            end: lineStartAt(lineStarts, lineIndex),
            replacement: '\n',
        });
        return;
    }

    let runStart = previous;
    while (runStart > 0 && isBlankLine(text, lineStartAt(lineStarts, runStart - 1), lineEnd(runStart - 1))) {
        runStart--;
    }
    if (runStart === 0) return;

    addEdit({ start: lineStartAt(lineStarts, runStart), end: lineStartAt(lineStarts, lineIndex), replacement: '\n' });
}

export function addSpacingBelow(
    text: string,
    lineStarts: number[],
    lineEnd: (i: number) => number,
    lineIndex: number,
    addEdit: (edit: Edit) => void
): void {
    const next = lineIndex + 1;
    if (next >= lineStarts.length) return;

    if (!isBlankLine(text, lineStartAt(lineStarts, next), lineEnd(next))) {
        const insertAt = lineEnd(lineIndex);
        addEdit({ start: insertAt, end: insertAt, replacement: '\n' });
        return;
    }

    let runEnd = next + 1;
    while (runEnd < lineStarts.length && isBlankLine(text, lineStartAt(lineStarts, runEnd), lineEnd(runEnd))) {
        runEnd++;
    }
    if (runEnd === lineStarts.length) return;

    addEdit({ start: lineStartAt(lineStarts, next), end: lineStartAt(lineStarts, runEnd), replacement: '\n' });
}
