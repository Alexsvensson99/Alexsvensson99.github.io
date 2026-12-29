import fs from "node:fs";
import path from "node:path";
import {checkoutPath} from "./tool-data.mjs";

// Only the common internal and Gumroad slug belongs in the client script.
export function buildToolTracking(root, products) {
  const slugs = products.map(({ slug, gumroadUrl }) => {
    if (typeof slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
        Object.hasOwn(Object.prototype, slug) || gumroadUrl !== `https://itsjustmeal3x.gumroad.com/l/${checkoutPath(slug)}`) {
      throw new Error("Invalid tool slug or Gumroad destination for analytics");
    }
    return slug;
  }).sort();
  if (!slugs.length || new Set(slugs).size !== slugs.length) {
    throw new Error("Missing or duplicate tool slugs for analytics");
  }

  const aliases = Object.fromEntries(slugs.map(slug => [checkoutPath(slug),slug]));
  if (Object.keys(aliases).length !== slugs.length) throw new Error("Duplicate checkout destination");
  const file = path.join(root, "js/analytics.js");
  const source = fs.readFileSync(file, "utf8");
  const block = /^    var toolSlugs = \[[^\]]*\];$/gm;
  if (source.match(block)?.length !== 1) throw new Error("Expected one analytics tool list");
  const entries = slugs.map(slug => `        ${JSON.stringify(slug)}`).join(",\n");
  const aliasBlock = /^    var gumroadProducts = \{[^}]*\};$/gm;
  if (source.match(aliasBlock)?.length !== 1) throw new Error("Expected one analytics checkout registry");
  const updated = source.replace(block, `    var toolSlugs = [\n${entries}\n    ];`).replace(aliasBlock, `    var gumroadProducts = ${JSON.stringify(aliases)};`);
  if (source !== updated) fs.writeFileSync(file, updated);
}
