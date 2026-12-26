import type { Heading } from 'mdast';

import { trailingWhitespaceStart } from '../lines';
import type { Edit, Rule, RuleContext } from '../types';
import { walk } from '../walk';

/**
 * A trailing run of `#` that ATX would read as a closing sequence, e.g. the
 * `#` in `C #` or the whole of `#######`. Escaping its first `#` keeps it as text.
 */
const CLOSING_SEQUENCE_LIKE = /(?:^|[\t ])#+$/;

/**
 * Rewrite single-line setext headings (`Title` underlined with `===` or `---`)
 * as ATX headings (`# Title` / `## Title`), keeping any container prefix such
 * as `> ` or list indentation on the content line.
 *
 * Multi-line setext headings are left alone: ATX headings cannot span lines,
 * and joining the lines could change hard breaks or line-spanning inline HTML.
 */
export const setextHeadings: Rule = {
    name: 'setextHeadings',

    isEnabled(options) {
        return options.convertSetextHeadings;
    },

    apply({ text, tree }: RuleContext): Edit[] {
        const edits: Edit[] = [];

        walk(tree, (node) => {
            if (node.type !== 'heading') return;

            const start = node.position?.start.offset;
            const end = node.position?.end.offset;
            if (start === undefined || end === undefined) return;

            // The heading's source starts at its content. ATX headings never
            // contain a line break; a single-line setext heading has exactly
            // one, before the underline.
            const source = text.slice(start, end);
            const underlineBreak = source.indexOf('\n');
            if (underlineBreak === -1) return;
            if (source.indexOf('\n', underlineBreak + 1) !== -1) return; // Multi-line content.

            const firstLine = source.slice(0, underlineBreak).replace(/\r$/, '');
            const content = firstLine.slice(0, trailingWhitespaceStart(firstLine));
            const closing = CLOSING_SEQUENCE_LIKE.exec(content);
            const markerIndex = closing ? content.indexOf('#', closing.index) : -1;
            const escaped =
                markerIndex === -1 ? content : `${content.slice(0, markerIndex)}\\${content.slice(markerIndex)}`;

            edits.push({ start, end, replacement: `${'#'.repeat((node as Heading).depth)} ${escaped}` });
        });

        return edits;
    },
};
