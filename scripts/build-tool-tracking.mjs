import fs from "node:fs";
import path from "node:path";

// Only the common internal and Gumroad slug belongs in the client script.
export function buildToolTracking(root, products) {
  const slugs = products.map(({ slug, gumroadUrl }) => {
    if (typeof slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
        Object.hasOwn(Object.prototype, slug) || gumroadUrl !== `https://itsjustmeal3x.gumroad.com/l/${slug}`) {
      throw new Error("Invalid tool slug or Gumroad destination for analytics");
    }
    return slug;
  }).sort();
  if (!slugs.length || new Set(slugs).size !== slugs.length) {
    throw new Error("Missing or duplicate tool slugs for analytics");
  }

  const file = path.join(root, "js/analytics.js");
  const source = fs.readFileSync(file, "utf8");
  const block = /^    var toolSlugs = \[[^\]]*\];$/gm;
  if (source.match(block)?.length !== 1) throw new Error("Expected one analytics tool list");
  const entries = slugs.map(slug => `        ${JSON.stringify(slug)}`).join(",\n");
  const updated = source.replace(block, `    var toolSlugs = [\n${entries}\n    ];`);
  if (source !== updated) fs.writeFileSync(file, updated);
}
