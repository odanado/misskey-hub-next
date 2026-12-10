import { test } from "node:test";
import assert from "node:assert/strict";
import { canonicalName, markdownFeatures } from "./markdown-features.ts";
import { minimumCover } from "./minimum-cover.ts";
import { readFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { loadPages } from "../../ssg/routes.mjs";
import { legacyMdcSources } from "../../nuxt-compat/legacy-markdown.ts";

test("Code examples cannot introduce rendered components or HTML tags", async () => {
	const { features } = await markdownFeatures('````md\n:::warning\n<video controls />\n```ts\ntext\n```\n::: \n````\n', "example.md");
	assert.ok(features.includes("code-language:md"));
	assert.ok(features.includes("code:long-fence"));
	assert.ok(!features.includes("component:warning"));
	assert.ok(!features.includes("html-tag:video"));
	assert.ok(!features.includes("code-language:ts"));
});

test("Component attributes, nesting and grammar variants are separate coverage", async () => {
	const { features } = await markdownFeatures('::::g-details{summary="Read"}\n:::tip\n```ts\nlet a = 1\n```\n:::\n::::\n\n<video autoplay muted src="a.mp4"></video>\n', "example.md");
	for (const feature of ["component:g-details", "component:tip", "component-nesting:g-details>tip", "component-content:tip>pre", "attribute:g-details@summary", "code-language:ts", "html-tag:video", "variant:video@autoPlay=true"])
		assert.ok(features.includes(feature), feature);
	assert.equal(canonicalName("GDetails"), "g-details");
	assert.equal(canonicalName("X__Docs__mi-card__Calculator"), "x--docs--mi-card--calculator");
});

test("MFM functions and arguments inside component props are covered", async () => {
	const { features } = await markdownFeatures('<MfmPreview text="$[spin.speed=2 hello]" />', "mfm.md");
	assert.ok(features.includes("mfm-function:spin"));
	assert.ok(features.includes("mfm-argument:spin@speed"));
});

test("The solver proves a smaller cover than the greedy choice", async () => {
	const result = await minimumCover([
		{ source: "greedy", features: ["a", "b", "c", "d"], cost: 1 },
		{ source: "left", features: ["a", "b", "e"], cost: 1 },
		{ source: "right", features: ["c", "d", "f"], cost: 1 },
	], ["a", "b", "c", "d", "e", "f"]);
	assert.equal(result.cardinalityStatus, "Optimal");
	assert.equal(result.minimum, 2);
	assert.deepEqual(result.selected.map((item) => item.source), ["left", "right"]);
});

test("The saved minimum suite matches the corpus and covers every declared feature", async () => {
	const report = JSON.parse(await readFile(new URL("./markdown-coverage/selection.json", import.meta.url), "utf8"));
	const features = JSON.parse(await readFile(new URL("./markdown-coverage/features.json", import.meta.url), "utf8"));
	const urls = JSON.parse(await readFile(new URL("./markdown-coverage/pages.json", import.meta.url), "utf8"));
	const hash = createHash("sha256");
	for (const source of (await readdir("content", { recursive: true })).filter((file) => file.endsWith(".md") && !file.split("/").some((part) => part.startsWith("."))).sort())
		hash.update(source).update("\0").update(await readFile("content/" + source)).update("\0");
	assert.equal(hash.digest("hex"), report.corpusSha256, "Markdown changed: run pnpm test:vrt:select");
	const definition = createHash("sha256").update(await readFile(new URL("./markdown-features.ts", import.meta.url))).update(await readFile(new URL("./select-markdown.ts", import.meta.url))).digest("hex");
	assert.equal(definition, report.featureDefinitionSha256, "Coverage definition changed: run pnpm test:vrt:select");
	const pages = await loadPages();
	const covered = new Set<string>();
	for (const item of report.selected) {
		const page = pages.find((page) => page.path === item.url);
		assert.ok(page, item.url);
		assert.ok(page.source === item.source || (page.pageFile === "pages/contact.vue" && item.source.startsWith(page.locale + "/contact-faq/")), item.source);
		const extracted = await markdownFeatures(await readFile("content/" + item.source, "utf8"), item.source);
		for (const feature of extracted.features) covered.add(feature);
		covered.add("page-kind:" + page.kind);
		covered.add("render-path:" + (legacyMdcSources.has(item.source) ? "legacy-mdc" : "ox"));
		if (/\/contact-faq\//.test(item.source)) covered.add("render-location:embedded-faq");
	}
	assert.equal(features.length, report.publicFeatures);
	assert.deepEqual(features.filter((item: any) => !covered.has(item.feature)), [], "Missing feature coverage");
	assert.equal(report.selected.length, report.minimumSourceFiles);
	assert.equal(urls.length, report.minimumPublicUrls);
	assert.deepEqual(urls, [...new Set(report.selected.map((item: any) => item.url))]);
	assert.equal(report.optimality.cardinalityStatus, "Optimal");
	assert.equal(report.optimality.urlCardinalityStatus, "Optimal");
});

test("The Vue sample contains one public URL for every fixed-page implementation", async () => {
	const urls = JSON.parse(await readFile(new URL("./vue-pages.json", import.meta.url), "utf8"));
	const pages = (await loadPages()).filter((page) => page.kind === "static");
	const expected = new Set(pages.map((page) => page.pageFile));
	const selected = urls.map((url: string) => {
		const page = pages.find((page) => page.path === url);
		assert.ok(page, "Unknown Vue page: " + url);
		return page.pageFile;
	});
	assert.equal(new Set(selected).size, selected.length, "Duplicate Vue implementation");
	assert.deepEqual(new Set(selected), expected);
});
