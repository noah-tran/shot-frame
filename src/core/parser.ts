import type { CodeToken, EmbedTarget } from "../types";

export type ParsedSelection =
	| {
			kind: "code";
			code: string;
			language: string;
	  }
	| {
			kind: "quote";
			text: string;
			suggestedAttribution: string;
	  };

const FENCED_BLOCK_REGEX = /^\s*(`{3,}|~{3,})([^\n`~]*)\n([\s\S]*?)\n\s*\1\s*$/;

export function parseSelectionSource(
	selectedText: string,
	noteTitle = "",
): ParsedSelection {
	const trimmed = selectedText.trim();
	const fenceMatch = trimmed.match(FENCED_BLOCK_REGEX);
	if (fenceMatch) {
		const language = fenceMatch[2].trim().split(/\s+/)[0] ?? "";
		return {
			kind: "code",
			code: fenceMatch[3],
			language: language.toLowerCase(),
		};
	}

	const cleanedQuote = trimmed
		.split(/\r?\n/)
		.map((line) => line.replace(/^\s*>\s?/, ""))
		.join("\n")
		.trim();

	return {
		kind: "quote",
		text: cleanedQuote,
		suggestedAttribution: noteTitle.trim(),
	};
}

export function extractImageEmbedAtCursor(
	lineText: string,
	cursorCh: number,
): EmbedTarget | null {
	const wikiRegex = /!\[\[([^\]]+)\]\]/g;
	let match: RegExpExecArray | null;
	while ((match = wikiRegex.exec(lineText)) !== null) {
		const startCh = match.index;
		const endCh = startCh + match[0].length;
		if (cursorCh >= startCh && cursorCh <= endCh) {
			const inner = match[1];
			const pipeIdx = inner.indexOf("|");
			const rawTarget = (pipeIdx >= 0 ? inner.slice(0, pipeIdx) : inner).trim();
			const hashIdx = rawTarget.indexOf("#");
			const linkTarget = (
				hashIdx >= 0 ? rawTarget.slice(0, hashIdx) : rawTarget
			).trim();
			if (!linkTarget) {
				return null;
			}
			return {
				kind: "wikilink",
				raw: match[0],
				linkTarget,
				startCh,
				endCh,
			};
		}
	}

	const mdRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
	while ((match = mdRegex.exec(lineText)) !== null) {
		const startCh = match.index;
		const endCh = startCh + match[0].length;
		if (cursorCh >= startCh && cursorCh <= endCh) {
			let rawTarget = match[2].trim();
			if (rawTarget.startsWith("<") && rawTarget.endsWith(">")) {
				rawTarget = rawTarget.slice(1, -1).trim();
			} else {
				rawTarget = rawTarget.split(/\s+/)[0] ?? "";
			}
			if (!rawTarget || /^https?:\/\//i.test(rawTarget)) {
				return null;
			}
			return {
				kind: "markdown",
				raw: match[0],
				linkTarget: decodeURIComponentSafe(rawTarget),
				startCh,
				endCh,
			};
		}
	}

	return null;
}

function decodeURIComponentSafe(value: string): string {
	try {
		return decodeURIComponent(value);
	} catch {
		return value;
	}
}

export function sanitizeFilename(baseName: string): string {
	const cleaned = baseName
		.trim()
		.replace(/[\\/:*?"<>|]/g, "-")
		.replace(/\s+/g, "-")
		.replace(/-+/g, "-")
		.replace(/^-+|-+$/g, "");
	return cleaned || "shot-frame";
}

export function resolveUniqueOutputPathWithCheck(
	outputFolder: string,
	baseName: string,
	suffix: string,
	pathExists: (candidatePath: string) => boolean,
): string {
	const normalizedFolder = outputFolder.trim().replace(/^\/+|\/+$/g, "");
	const safeBase = sanitizeFilename(baseName);
	const safeSuffix = suffix.trim().replace(/[\\/:*?"<>|]/g, "");
	const prefix = normalizedFolder ? `${normalizedFolder}/` : "";

	const firstCandidate = `${prefix}${safeBase}${safeSuffix}.png`;
	if (!pathExists(firstCandidate)) {
		return firstCandidate;
	}

	let counter = 2;
	while (counter < 10000) {
		const candidate = `${prefix}${safeBase}${safeSuffix}-${counter}.png`;
		if (!pathExists(candidate)) {
			return candidate;
		}
		counter += 1;
	}
	return `${prefix}${safeBase}${safeSuffix}-${Date.now()}.png`;
}

export function resolveUniqueOutputPath(
	outputFolder: string,
	baseName: string,
	suffix: string,
	existingPaths: Set<string>,
): string {
	return resolveUniqueOutputPathWithCheck(
		outputFolder,
		baseName,
		suffix,
		(candidate) => existingPaths.has(candidate),
	);
}

export function formatVaultImageLink(
	filePath: string,
	useMarkdownLinks: boolean,
): string {
	const normalized = filePath.replace(/^\/+/, "");
	if (useMarkdownLinks) {
		const encoded = normalized
			.split("/")
			.map((segment) => encodeURIComponent(segment))
			.join("/");
		return `![](${encoded})`;
	}
	return `![[${normalized}]]`;
}

const KEYWORDS_BY_LANG: ReadonlySet<string> = new Set([
	"abstract",
	"as",
	"async",
	"await",
	"break",
	"case",
	"catch",
	"class",
	"const",
	"continue",
	"def",
	"default",
	"defer",
	"delete",
	"do",
	"elif",
	"else",
	"enum",
	"export",
	"extends",
	"false",
	"finally",
	"fn",
	"for",
	"from",
	"func",
	"function",
	"if",
	"impl",
	"import",
	"in",
	"interface",
	"let",
	"match",
	"new",
	"none",
	"null",
	"package",
	"private",
	"pub",
	"public",
	"raise",
	"return",
	"select",
	"self",
	"static",
	"struct",
	"switch",
	"throw",
	"true",
	"try",
	"type",
	"typeof",
	"undefined",
	"use",
	"var",
	"void",
	"where",
	"while",
	"with",
	"yield",
]);

export function tokenizeCodeLine(line: string, language: string): CodeToken[] {
	if (!line) {
		return [{ kind: "plain", text: "" }];
	}

	const lang = language.toLowerCase();
	const hashCommentLangs = new Set([
		"py",
		"python",
		"sh",
		"bash",
		"zsh",
		"yaml",
		"yml",
		"toml",
		"rb",
		"ruby",
	]);
	const tokens: CodeToken[] = [];
	let i = 0;

	while (i < line.length) {
		const rest = line.slice(i);

		if (
			rest.startsWith("//") ||
			(lang === "sql" && rest.startsWith("--")) ||
			(hashCommentLangs.has(lang) && rest.startsWith("#"))
		) {
			tokens.push({ kind: "comment", text: rest });
			break;
		}

		const quoteChar = line[i];
		if (quoteChar === `"` || quoteChar === "'" || quoteChar === "`") {
			let j = i + 1;
			while (j < line.length) {
				if (line[j] === "\\" && j + 1 < line.length) {
					j += 2;
					continue;
				}
				if (line[j] === quoteChar) {
					j += 1;
					break;
				}
				j += 1;
			}
			tokens.push({ kind: "string", text: line.slice(i, j) });
			i = j;
			continue;
		}

		const numMatch = rest.match(/^(?:0x[0-9a-fA-F]+|\d+(?:\.\d+)?)\b/);
		if (numMatch && (i === 0 || !/[a-zA-Z0-9_]/.test(line[i - 1]))) {
			tokens.push({ kind: "number", text: numMatch[0] });
			i += numMatch[0].length;
			continue;
		}

		const wordMatch = rest.match(/^[a-zA-Z_$][a-zA-Z0-9_$]*/);
		if (wordMatch) {
			const word = wordMatch[0];
			const kind = KEYWORDS_BY_LANG.has(word.toLowerCase())
				? "keyword"
				: "plain";
			tokens.push({ kind, text: word });
			i += word.length;
			continue;
		}

		const opMatch = rest.match(/^[=+\-*/<>!&|?:{}[\]().,;]+/);
		if (opMatch) {
			tokens.push({ kind: "operator", text: opMatch[0] });
			i += opMatch[0].length;
			continue;
		}

		const spaceMatch = rest.match(/^\s+/);
		if (spaceMatch) {
			tokens.push({ kind: "plain", text: spaceMatch[0] });
			i += spaceMatch[0].length;
			continue;
		}

		tokens.push({ kind: "plain", text: line[i] });
		i += 1;
	}

	return tokens;
}
