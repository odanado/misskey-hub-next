import { createRequire } from "node:module";
import { fromHtml } from "hast-util-from-html";
import yaml from "js-yaml";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parse as parseMfm } from "mfm-js";
import Slugger from "github-slugger";
import { parseMdc } from "../../nuxt-compat/mdc.ts";

const require = createRequire(import.meta.url);
const mdcRequire = createRequire(require.resolve("@nuxtjs/mdc"));
// Use the same pinned Markdown grammar as the compatibility renderer.
const { unified } = await import(mdcRequire.resolve("unified"));
const { default: remarkParse } = await import(mdcRequire.resolve("remark-parse"));
const { default: remarkGfm } = await import(mdcRequire.resolve("remark-gfm"));
const { default: remarkMdc } = await import(mdcRequire.resolve("remark-mdc"));
const parser = unified().use(remarkParse).use(remarkGfm).use(remarkMdc);

const significantContent = new Set(["pre", "code", "table", "ul", "ol", "blockquote", "img", "video", "iframe", "details"]);
const variants = new Set(["type", "align", "position", "direction", "chara", "color", "size", "loading", "controls", "autoplay", "loop", "muted", "playsinline", "open", "colspan", "rowspan", "scope", "target"]);
export const canonicalName = (name: string) => name.replace(/([A-Z])([A-Z][a-z])/g, "$1-$2").replace(/([a-z0-9])([A-Z])/g, "$1-$2").replaceAll("_", "-").toLowerCase();
const components = new Set([
	...readdirSync(fileURLToPath(new URL("../../components/content/", import.meta.url))).filter((name) => name.endsWith(".vue")).map((name) => canonicalName(name.slice(0, -4))),
	"mk-schema-viewer", "mk-schema-viewer-item-object",
]);
const urlKind = (value: string) => value.startsWith("#") ? "fragment" : value.startsWith("/") && !value.startsWith("//") ? "root-relative" : /^https?:/.test(value) || value.startsWith("//") ? "external" : /^[a-z][\w+.-]*:/i.test(value) ? "protocol:" + value.split(":")[0] : "relative";

export async function markdownFeatures(raw: string, source: string) {
	const front = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(raw);
	const fields: any = front ? yaml.load(front[1]) ?? {} : {};
	const body = front ? raw.slice(front[0].length) : raw;
	const tree = parser.parse(body);
	const features = new Set<string>();
	const add = (id: string) => features.add(id);
	let nodes = 0;
	const headingSlugs = new Set<string>();
	function attributes(tag: string, props: Record<string, any> = {}) {
		for (const [key, value] of Object.entries(props)) {
			add(`attribute:${tag}@${key}`);
			if (key.startsWith(":")) {
				add(`binding:${tag}@${key}`);
				if (String(value).includes("\n")) add("mdc:multiline-bound-prop");
			}
			if (variants.has(key.toLowerCase()) && ["string", "number", "boolean"].includes(typeof value))
				add(`variant:${tag}@${key}=${value}`);
			if (key === "class" || key === "className")
				for (const token of (Array.isArray(value) ? value.join(" ") : String(value)).split(/\s+/).filter(Boolean))
					add(`authored-class:${tag}.${token}`);
			if (key === "style")
				for (const property of String(value).split(";").map((item) => item.split(":")[0].trim()).filter(Boolean))
					add(`authored-style:${tag}@${property}`);
		}
	}
	function syntax(node: any, parent?: any, component?: string, listDepth = 0, quoteDepth = 0) {
		if (!["root", "text", "html"].includes(node.type)) add("markdown:" + node.type);
		if (node.type === "heading") {
			add("heading:h" + node.depth);
			const text = (item: any): string => item.value ?? item.children?.map(text).join("") ?? "";
			const slug = new Slugger().slug(text(node));
			if (headingSlugs.has(slug)) add("heading:duplicate-slug");
			headingSlugs.add(slug);
			if (node.data?.hProperties?.id) add("heading:custom-id");
		}
		if (node.type === "code") {
			add("code-language:" + (node.lang?.toLowerCase() || "plain"));
			if (node.meta) {
				add("code-meta:present");
				if (/\[[^\]]+\]/.test(node.meta)) add("code-meta:filename");
				if (/\{[\d, -]+\}/.test(node.meta)) add("code-meta:line-range");
				if (/line-numbers/.test(node.meta)) add("code-meta:line-numbers");
			}
			if (node.lang === "vue" && /<route\b/.test(node.value)) add("code:vue-route-block");
			if (/^(md|markdown|mdc)$/.test(node.lang ?? "") && /```|::\w|<\w/.test(node.value)) add("code:literal-markdown-example");
			if (node.position?.start.offset !== undefined && body.slice(node.position.start.offset).startsWith("````")) add("code:long-fence");
		}
		if (node.type === "list") {
			listDepth++;
			add(`list:${node.ordered ? "ordered" : "unordered"}`);
			add(`list:${node.spread ? "loose" : "tight"}`);
			if (listDepth > 1) add("list:nested");
			if (node.ordered && node.start > 1) add("list:non-one-start");
		}
		if (typeof node.checked === "boolean") add("task:" + (node.checked ? "checked" : "unchecked"));
		if (node.type === "blockquote" && ++quoteDepth > 1) add("blockquote:nested");
		if (node.type === "table") for (const align of node.align ?? []) add("table-align:" + (align ?? "default"));
		if (node.type === "link" || node.type === "definition" || node.type === "image") {
			const kind = node.type === "image" ? "image" : "link";
			add(kind + "-target:" + urlKind(node.url));
			if (node.title) add(kind + ":title");
			if (/\.md(?:#|\?|$)/.test(node.url)) add("link:markdown-rewrite");
			if (kind === "image") {
				const ext = node.url.split(/[?#]/)[0].match(/\.([a-z0-9]+)$/i)?.[1];
				if (ext) add("image-format:" + ext.toLowerCase());
			}
		}
		if (["containerComponent", "leafComponent", "textComponent"].includes(node.type)) {
			const name = canonicalName(node.name);
			add("mdc-syntax:" + node.type);
			if (components.has(name)) {
				add("component:" + name);
				if (component) add(`component-nesting:${component}>${name}`);
				component = name;
			}
			attributes(name, node.attributes);
		}
		if (node.type === "componentContainerSection") add(`slot:${component ?? "unknown"}#${node.name}`);
		if (node.type === "html") {
			add("markdown:html");
			if (/<!--/.test(node.value)) add("html:comment");
			const normalized = node.value.replace(/(<\/?)([A-Za-z][\w-]*)/g, (_: string, open: string, tag: string) => open + canonicalName(tag));
			const fragment = fromHtml(normalized, { fragment: true });
			const visit = (item: any) => {
				if (item.tagName) attributes(item.tagName, item.properties);
				for (const child of item.children ?? []) visit(child);
			};
			visit(fragment);
		}
		if (node.type === "text") {
			for (const [name, pattern] of [["han", /\p{Script=Han}/u], ["kana", /[\p{Script=Hiragana}\p{Script=Katakana}]/u], ["hangul", /\p{Script=Hangul}/u], ["thai", /\p{Script=Thai}/u], ["latin", /\p{Script=Latin}/u]] as const)
				if (pattern.test(node.value)) add("text-script:" + name);
			if (/:[a-z][a-z0-9_+-]*:/i.test(node.value)) add("markdown:emoji-shortcode");
		}
		for (const child of node.children ?? []) syntax(child, node, component, listDepth, quoteDepth);
	}
	syntax(tree);
	const parsed = await parseMdc(raw, source);
	function rendered(node: any, parent?: string, component?: string) {
		const tag = node.tag ? canonicalName(node.tag) : undefined;
		if (tag) {
			nodes++;
			add((components.has(tag) ? "component:" : ["binding", "component-slot"].includes(tag) ? "mdc-runtime:" : "html-tag:") + tag);
			if (parent) add(`structure:${parent}>${tag}`);
			if (components.has(tag)) component = tag;
			else if (component && significantContent.has(tag)) add(`component-content:${component}>${tag}`);
			if (tag === "mfm-preview" && typeof node.props?.text === "string") {
				const visitMfm = (item: any) => {
					add("mfm-node:" + item.type);
					if (item.type === "fn") {
						add("mfm-function:" + item.props.name);
						for (const arg of Object.keys(item.props.args ?? {})) add(`mfm-argument:${item.props.name}@${arg}`);
					}
					for (const child of item.children ?? []) visitMfm(child);
				};
				parseMfm(node.props.text).forEach(visitMfm);
			}
			// Generated IDs, syntax colors and text are deliberately not individual features.
			for (const key of Object.keys(node.props ?? {})) add(`rendered-attribute:${tag}@${key}`);
		}
		for (const child of node.children ?? []) rendered(child, tag ?? parent, component);
	}
	rendered(parsed.body);
	for (const key of ["toc", "layout", "_TYPE_", "hideTitle", "navigation", "draft", "partial", "maxTocDepth", "ignoreDirBasedNav"])
		if (fields[key] !== undefined) add(`frontmatter:${key}=${typeof fields[key] === "object" ? "object" : fields[key]}`);
	for (const key of ["title", "description", "date", "image", "question"])
		if (fields[key] !== undefined) add("frontmatter:" + key + ":present");
	return { features: [...features].sort(), nodes, bytes: Buffer.byteLength(raw) };
}
