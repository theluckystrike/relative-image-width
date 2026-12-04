import { describe, expect, it } from 'vitest';
import vectors from './vectors/relative-image-width.json';
import { defaultSize, findPandocAttrs, isImageLink, parsePandocAttrs, parseSize, splitAlt } from '../src/size';

const fns: Record<string, (...args: never[]) => unknown> = { parseSize, splitAlt, parsePandocAttrs, findPandocAttrs, isImageLink, defaultSize };

describe('golden vectors (packages/spec/vectors/relative-image-width.json)', () => {
	it('covers acceptance groups 1 to 7', () => {
		for (const n of ['1', '2', '3', '4', '5', '6', '7']) expect(vectors.cases.some((c) => c.name.startsWith(`${n} `))).toBe(true);
		expect(vectors.cases.length).toBeGreaterThanOrEqual(40);
	});
	for (const c of vectors.cases) {
		it(c.name, () => {
			const fn = fns[c.fn];
			expect(fn).toBeTypeOf('function');
			expect(fn!(...(c.args as never[]))).toEqual(c.expected);
		});
	}
	it('handles CRLF, UTF-8 BOM, NaN, and malformed image links defensively', () => {
		expect(parseSize('\uFEFF50%\r\n')).toEqual({ width: '50%', height: null });
		expect(parsePandocAttrs('{width=50%\r\n}')).toBeNull();
		expect(findPandocAttrs('![[photo.png]]{width=50%}\r\n')).toHaveLength(1);
		expect(isImageLink('')).toBe(false);
		expect(isImageLink(null as never)).toBe(false);
		expect(isImageLink('![[photo.png')).toBe(false);
		expect(isImageLink('photo.png)')).toBe(false);
		expect(defaultSize('50%', Number.NaN)).toEqual({ width: '50%', height: null });
		expect(defaultSize('50%', Number.POSITIVE_INFINITY)).toEqual({ width: '50%', height: null });
	});
});
