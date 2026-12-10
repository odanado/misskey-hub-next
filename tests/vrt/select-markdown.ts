import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, readdir, writeFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { markdownFeatures } from "./markdown-features.ts";
import { minimumCover } from "./minimum-cover.ts";
import { legacyMdcSources } from "../../nuxt-compat/legacy-markdown.ts";
import { loadPages } from "../../ssg/routes.mjs";

const root = resolve(import.meta.dirname, "../..");
process.chdir(root);
const out = resolve("tests/vrt/markdown-coverage");
const evidence = resolve(".vrt/markdown-selection");
await mkdir(out, { recursive: true });
await mkdir(evidence, { recursive: true });
const paths = (await readdir("content", { recursive: true })).filter((file) => file.endsWith(".md") && !file.split("/").some((part) => part.startsWith("."))).sort();
const pages = await loadPages();
const bySource = new Map<string, any[]>();
for (const page of pages) if (page.source?.endsWith(".md")) {
	if (!bySource.has(page.source)) bySource.set(page.source, []);
	bySource.get(page.source)!.push(page);
}
// These sources are queried by contact.vue and rendered inside its <details>.
for (const source of paths) if (/^[^/]+\/contact-faq\//.test(source)) {
	const locale = source.split("/")[0];
	const routes = pages.filter((page) => page.pageFile === "pages/contact.vue" && (page.locale === "ja-ks" ? "ja" : page.locale) === locale);
	if (routes.length) bySource.set(source, routes);
}
const corpus: any[] = [];
const hash = createHash("sha256");
for (const [index, source] of paths.entries()) {
	const raw = await readFile("content/" + source, "utf8");
	hash.update(source).update("\0").update(raw).update("\0");
	const extracted = await markdownFeatures(raw, source);
	const routes = (bySource.get(source) ?? []).sort((a, b) => (a.locale === "ja-ks" ? 1 : 0) - (b.locale === "ja-ks" ? 1 : 0) || a.path.localeCompare(b.path));
	const features = [...extracted.features, "render-path:" + (legacyMdcSources.has(source) ? "legacy-mdc" : "ox")];
	if (/\/contact-faq\//.test(source)) features.push("render-location:embedded-faq");
	for (const kind of new Set(routes.map((page) => page.kind))) features.push("page-kind:" + kind);
	corpus.push({ source, routes: routes.map((page) => page.path), url: routes[0]?.path, kind: routes[0]?.kind, ...extracted, features: [...new Set(features)].sort() });
	if ((index + 1) % 200 === 0) console.log(`Parsed ${index + 1}/${paths.length} Markdown files`);
}
const corpusSha256 = hash.digest("hex");
const members = new Map<string, string[]>();
for (const item of corpus) for (const feature of item.features) {
	if (!members.has(feature)) members.set(feature, []);
	members.get(feature)!.push(item.source);
}
const publicFiles = corpus.filter((item) => item.url);
const publicFeatures = new Set(publicFiles.flatMap((item) => item.features));
const unavailable = [...members.keys()].filter((feature) => !publicFeatures.has(feature)).sort();
const universe = [...publicFeatures].sort();
// Identical coverage can use the shorter page. Japanese is a deterministic tie preference.
const cost = (item: any) => item.nodes * 100 + Math.ceil(item.bytes / 100) + (item.source.startsWith("ja/") ? 0 : 1);
const groups = new Map<string, any[]>();
for (const item of publicFiles) {
	const signature = JSON.stringify(item.features);
	if (!groups.has(signature)) groups.set(signature, []);
	groups.get(signature)!.push(item);
}
const candidates = [...groups.values()].map((items) => items.sort((a, b) => cost(a) - cost(b) || a.source.localeCompare(b.source))[0]).sort((a, b) => a.source.localeCompare(b.source));
const solution = await minimumCover(candidates.map((item) => ({ ...item, cost: cost(item) })), universe);
// One contact URL contains multiple FAQ sources. Independently prove the URL
// lower bound using unions of every source rendered by a URL, not file counts.
const urlGroups = new Map<string, any[]>();
for (const item of publicFiles) {
	if (!urlGroups.has(item.url)) urlGroups.set(item.url, []);
	urlGroups.get(item.url)!.push(item);
}
const urlSolution = await minimumCover([...urlGroups].map(([url, items]) => ({
	source: url,
	features: [...new Set(items.flatMap((item) => item.features))],
	cost: items.reduce((sum, item) => sum + cost(item), 0),
})), universe);
const selectedSources = new Set(solution.selected.map((item) => item.source));
const selected = candidates.filter((item) => selectedSources.has(item.source));
const allCovered = new Set(selected.flatMap((item) => item.features));
assert.ok(universe.every((feature) => allCovered.has(feature)));
const featureRows = universe.map((feature) => ({ feature, files: members.get(feature), selected: selected.filter((item) => item.features.includes(feature)).map((item) => item.source) }));
const selection = selected.map((item) => ({ source: item.source, url: item.url, features: item.features.length, estimatedCost: cost(item), exclusivelyCovered: featureRows.filter((row) => row.selected.length === 1 && row.selected[0] === item.source).map((row) => row.feature) }));
const skipped = publicFiles.filter((item) => !selectedSources.has(item.source)).map((item) => ({ source: item.source, features: item.features.length, coveredBy: selected.filter((other) => other.features.some((feature) => item.features.includes(feature))).map((other) => other.source), uncovered: item.features.filter((feature: string) => !allCovered.has(feature)) }));
assert.ok(skipped.every((item) => !item.uncovered.length));
const report = {
	schemaVersion: 1, corpusSha256,
	featureDefinitionSha256: createHash("sha256").update(await readFile(new URL("./markdown-features.ts", import.meta.url))).update(await readFile(new URL("./select-markdown.ts", import.meta.url))).digest("hex"),
	markdownFiles: paths.length, publicMarkdownFiles: publicFiles.length,
	unpublishedSources: corpus.filter((item) => !item.url).map((item) => item.source),
	allFeatures: members.size, publicFeatures: universe.length,
	unavailableFeatures: unavailable.map((feature) => ({ feature, sources: members.get(feature) })),
	distinctCandidateSignatures: candidates.length, minimumSourceFiles: solution.minimum,
	minimumPublicUrls: urlSolution.minimum, selectedPublicUrls: new Set(selected.map((item) => item.url)).size,
	optimality: { solver: "highs@1.16.0", cardinalityStatus: solution.cardinalityStatus, urlCardinalityStatus: urlSolution.cardinalityStatus, costStatus: solution.costStatus, mipRelativeGap: 0, mipAbsoluteGap: 0, primaryObjective: "minimum number of Markdown source files", secondaryObjective: "minimum estimated node/byte capture cost at the proven minimum count" },
	selected: selection,
};
await writeFile(resolve(out, "selection.json"), JSON.stringify(report, null, 2) + "\n");
await writeFile(resolve(out, "features.json"), JSON.stringify(featureRows.map(({ feature, files, selected }) => ({ feature, sourceCount: files!.length, selected })), null, 2) + "\n");
await writeFile(resolve(evidence, "skipped.json"), JSON.stringify(skipped, null, 2) + "\n");
await writeFile(resolve(out, "pages.json"), JSON.stringify([...new Set(selection.map((item) => item.url))], null, "\t") + "\n");
const cases = selection.map((item) => {
	const document = selected.find((source) => source.source === item.source);
	return { source: item.source, url: item.url, states: document.features.includes("component:g-details") || /\/contact-faq\//.test(item.source) || document.features.includes("html-tag:details") ? ["initial", "details-open"] : ["initial"], pauseVideoAtSeconds: document.features.includes("html-tag:video") ? 0 : null };
});
await writeFile(resolve(out, "cases.json"), JSON.stringify(cases, null, 2) + "\n");
await writeFile(resolve(evidence, "features-with-sources.json"), JSON.stringify(featureRows, null, 2) + "\n");
await writeFile(resolve(evidence, "corpus.json"), JSON.stringify(corpus, null, 2) + "\n");
await writeFile(resolve(evidence, "minimum.lp"), solution.cardinalityModel);
await writeFile(resolve(evidence, "cost.lp"), solution.costModel);
await writeFile(resolve(evidence, "minimum-solution.json"), JSON.stringify(solution.cardinalitySolution, null, 2) + "\n");
await writeFile(resolve(evidence, "cost-solution.json"), JSON.stringify(solution.costSolution, null, 2) + "\n");
await writeFile(resolve(evidence, "minimum-urls.lp"), urlSolution.cardinalityModel);
await writeFile(resolve(evidence, "minimum-urls-solution.json"), JSON.stringify(urlSolution.cardinalitySolution, null, 2) + "\n");
console.log(JSON.stringify({ markdownFiles: paths.length, publicMarkdownFiles: publicFiles.length, features: universe.length, unavailableFeatures: unavailable.length, signatures: candidates.length, minimum: solution.minimum, status: solution.cardinalityStatus, selected: selection.map((item) => ({ source: item.source, url: item.url, exclusive: item.exclusivelyCovered.length })) }, null, 2));
