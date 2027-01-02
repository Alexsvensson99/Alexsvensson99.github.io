import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { buildToolTracking } from "../scripts/build-tool-tracking.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = fs.readFileSync(path.join(root, "js/analytics.js"), "utf8");
const products = JSON.parse(fs.readFileSync(path.join(root, "data/tools.json"), "utf8"));

function eventTarget(extra = {}) {
  const listeners = {};
  return Object.assign(extra, {
    addEventListener(type, callback) { (listeners[type] ||= []).push(callback); },
    dispatch(type, event = {}) { for (const callback of listeners[type] || []) callback(event); }
  });
}

function makeButton() {
  return eventTarget({ focus() {}, getAttribute() { return null; } });
}

function harness({ stored = null, href = "https://www.svensson.design/tools/shotlattice/?secret=1#copy", referrer = "https://search.example/results?q=private#x" } = {}) {
  let storageValue = stored;
  const events = [];
  const scripts = [];
  const frameWindow = {};
  const frame = { contentWindow: frameWindow };
  const handoverVideo=eventTarget();
  const accept = makeButton();
  const reject = makeButton();
  const settings = makeButton();
  const banner = {
    hidden: true,
    querySelector(selector) {
      if (selector === "[data-consent-accept]") return accept;
      if (selector === "[data-consent-reject]") return reject;
      return null;
    }
  };
  const document = eventTarget({
    readyState: "loading",
    referrer,
    documentElement: { lang: "en" },
    head: { appendChild(node) { scripts.push(node); } },
    body: { appendChild() {} },
    createElement(tag) { return { tagName: tag, setAttribute() {}, querySelector() { return null; } }; },
    querySelector(selector) {
      if (selector === "[data-consent-banner]") return banner;
      if (selector === 'iframe[data-product-demo="shotlattice"]') return frame;
      if (selector === "#handoffquay-demo video") return handoverVideo;
      return null;
    },
    querySelectorAll(selector) {
      if (selector === "[data-consent-accept]") return [accept];
      if (selector === "[data-consent-reject]") return [reject];
      if (selector === "[data-consent-settings]") return [settings];
      return [];
    }
  });
  const parsed = new URL(href);
  const window = eventTarget({
    document,
    URL,
    location: {
      href,
      origin: parsed.origin,
      hostname: parsed.hostname,
      pathname: parsed.pathname,
      protocol: parsed.protocol
    },
    localStorage: {
      getItem(key) { assert.equal(key, "svensson-analytics-consent"); return storageValue; },
      setItem(key, value) { assert.equal(key, "svensson-analytics-consent"); storageValue = value; }
    },
    __svenssonAnalyticsTestSink(name, parameters) { events.push({ name, parameters }); }
  });
  const context = vm.createContext({ window, document, URL, console, encodeURIComponent, Date });
  vm.runInContext(source, context);
  document.dispatch("DOMContentLoaded");
  return { window, document, banner, accept, reject, settings, events, scripts, frameWindow, handoverVideo, stored: () => storageValue };
}

test("nothing is queued or emitted before an explicit acceptance", () => {
  const h = harness();
  assert.equal(h.banner.hidden, false);
  assert.deepEqual(h.events, []);
  assert.equal(h.window.dataLayer, undefined);
  assert.equal(h.scripts.length, 0);

  h.reject.dispatch("click");
  assert.equal(h.stored(), "rejected");
  assert.deepEqual(h.events, []);
  assert.equal(h.window["ga-disable-G-HT5Y0FFG8L"], true);
});

test("acceptance emits a sanitized page view and revocation stops later events", () => {
  const h = harness();
  h.accept.dispatch("click");
  assert.equal(h.stored(), "accepted");
  assert.deepEqual(JSON.parse(JSON.stringify(h.events)), [{
    name: "page_view",
    parameters: {
      page_location: "https://www.svensson.design/tools/shotlattice/",
      page_referrer: "https://search.example/results"
    }
  }]);

  assert.equal(h.window.SvenssonAnalytics.trackDemoStart("shotlattice"), true);
  h.window.SvenssonAnalytics.setConsent("rejected");
  assert.equal(h.window["ga-disable-G-HT5Y0FFG8L"], true);
  assert.equal(h.window.SvenssonAnalytics.trackDemoStart("shotlattice"), false);
  assert.equal(h.events.length, 2);
});

test("saved consent reloads without replaying denied interactions", () => {
  const rejected = harness({ stored: "rejected" });
  assert.deepEqual(rejected.events, []);
  assert.equal(rejected.banner.hidden, true);

  const accepted = harness({ stored: "accepted" });
  assert.equal(accepted.events.length, 1);
  assert.equal(accepted.events[0].name, "page_view");
});

test("cross-tab storage changes grant and revoke immediately", () => {
  const h = harness({ stored: "rejected" });
  h.window.dispatch("storage", { key: "svensson-analytics-consent", newValue: "accepted" });
  assert.equal(h.events[0].name, "page_view");
  h.window.dispatch("storage", { key: "svensson-analytics-consent", newValue: "rejected" });
  assert.equal(h.window["ga-disable-G-HT5Y0FFG8L"], true);
  assert.equal(h.window.SvenssonAnalytics.trackDemoStart("shotlattice"), false);
  h.window.dispatch("storage", { key: null, newValue: null });
  assert.equal(h.window.SvenssonAnalytics.getConsent(), null);
  assert.equal(h.banner.hidden, false);
});

test("demo start messages require consent, same origin, and the expected iframe", () => {
  const h = harness();
  const message = { type: "svensson-demo-start", product: "shotlattice" };
  h.window.dispatch("message", { source: h.frameWindow, origin: h.window.location.origin, data: message });
  assert.deepEqual(h.events, []);
  h.accept.dispatch("click");
  h.window.dispatch("message", { source: {}, origin: h.window.location.origin, data: message });
  h.window.dispatch("message", { source: h.frameWindow, origin: "https://evil.example", data: message });
  assert.equal(h.events.length, 1);
  h.window.dispatch("message", { source: h.frameWindow, origin: h.window.location.origin, data: message });
  h.window.dispatch("message", { source: h.frameWindow, origin: h.window.location.origin, data: message });
  assert.deepEqual(h.events.map(event => event.name), ["page_view", "demo_start"]);
});

function link(href, closest = () => null, attributes = {}) {
  return {
    href,
    closest,
    getAttribute(name) { return attributes[name] || null; }
  };
}

function click(h, href) {
  const anchor = link(href, selector => selector === "a[href]" ? anchor : null);
  h.document.dispatch("click", { target: anchor });
}

test("catalog clicks never load analytics or queue events before opt-in or after revocation", () => {
  const h = harness();
  delete h.window.__svenssonAnalyticsTestSink;
  const clickCatalog = () => {
    for (const { slug, gumroadUrl } of products) {
      click(h, `/verktyg/${slug}/`);
      click(h, `/tools/${slug}/`);
      click(h, gumroadUrl);
    }
  };
  clickCatalog();
  h.reject.dispatch("click");
  clickCatalog();
  assert.equal(h.scripts.length, 0);
  assert.equal(h.window.dataLayer, undefined);
  h.accept.dispatch("click");
  assert.equal(h.scripts.length, 1);
  const eventNames = () => [...h.window.dataLayer].filter(args => args[0] === "event").map(args => args[1]);
  assert.deepEqual(eventNames(), ["page_view"]);
  click(h, products[0].gumroadUrl);
  h.reject.dispatch("click");
  clickCatalog();
  assert.deepEqual(eventNames(), ["page_view", "outbound_click"]);
});

const previousSlugs={"handoffquay": "relayfolio", "rosterquay": "shift-coverage-audit", "localeslate": "app-store-copy-desk", "seatcairn": "seat-renewal-planner"};
test("every published tool shares one analytics slug across both languages and Gumroad", () => {
  const h = harness({ stored: "accepted" });
  const expected = [];
  for (const { slug, gumroadUrl } of products) {
    for (const route of ["tools", "verktyg"]) {
      click(h, `/${route}/${slug}/?secret=private#hidden`);
      expected.push({ name: "product_click", parameters: { product: previousSlugs[slug] ?? slug, placement: "other" } });
    }
    click(h, `${gumroadUrl}?utm_content=private#hidden`);
    expected.push({ name: "outbound_click", parameters: { destination: "gumroad", product: previousSlugs[slug] ?? slug, placement: "other" } });
    click(h, `/apps/${slug}/`);
  }
  assert.deepEqual(JSON.parse(JSON.stringify(h.events.slice(1))), expected);
});

test("unknown, inherited, wrong-section and imitation destinations are ignored", () => {
  const h = harness({ stored: "accepted" });
  for (const slug of ["constructor", "__proto__", "toString", "unpublished-tool", "bokstavsbrus"]) {
    click(h, `/tools/${slug}/`);
    click(h, `/verktyg/${slug}/`);
    click(h, `https://itsjustmeal3x.gumroad.com/l/${slug}`);
  }
  click(h, "/apps/constructor/");
  click(h, "http://itsjustmeal3x.gumroad.com/l/shotlattice");
  click(h, "https://itsjustmeal3x.gumroad.com.example.org/l/shotlattice");
  click(h, "https://itsjustmeal3x.gumroad.com:444/l/shotlattice");
  assert.deepEqual(h.events.map(e => e.name), ["page_view"]);
});

test("tracking generation rejects duplicate, unsafe or mismatched destinations before writing", () => {
  const make = slug => ({ slug, gumroadUrl: `https://itsjustmeal3x.gumroad.com/l/${slug}` });
  const item = make("sample-tool");
  assert.throws(() => buildToolTracking(null, [item, item]), /duplicate tool/);
  for (const invalid of [make("constructor"), make("__proto__"), make("wrong/slug"),
    { ...item, gumroadUrl: products[0].gumroadUrl }]) {
    assert.throws(() => buildToolTracking(null, [invalid]), /Invalid tool/);
  }
});

test("click classification uses bounded products, destinations, and placements", () => {
  const h = harness({ stored: "rejected", href: "https://www.svensson.design/tools/shotlattice/" });
  const api = h.window.SvenssonAnalytics;
  assert.deepEqual(
    JSON.parse(JSON.stringify(api.classifyLink(link("https://www.svensson.design/tools/brieflattice/?private=yes", selector => selector.includes("article") ? {} : null)))),
    { name: "product_click", parameters: { product: "brieflattice", placement: "card" } }
  );
  assert.deepEqual(
    JSON.parse(JSON.stringify(api.classifyLink(link("https://www.svensson.design/verktyg/overlayhearth/")))),
    { name: "product_click", parameters: { product: "overlayhearth", placement: "other" } }
  );
  assert.deepEqual(
    JSON.parse(JSON.stringify(api.classifyLink(link("https://www.svensson.design/apps/perfeggtion/", selector => selector.includes("app-card") ? {} : null)))),
    { name: "product_click", parameters: { product: "perfeggtion", placement: "card" } }
  );
  assert.deepEqual(
    JSON.parse(JSON.stringify(api.classifyLink(link("https://apps.apple.com/se/app/perfeggtion/id6757096463", selector => selector.includes("app-hero") ? {} : null)))),
    { name: "outbound_click", parameters: { destination: "app_store", product: "perfeggtion", placement: "hero" } }
  );
  assert.deepEqual(
    JSON.parse(JSON.stringify(api.classifyLink(link("https://apps.apple.com/se/app/bokstavsbrus/id6757083326", selector => selector.includes("app-aside") ? {} : null)))),
    { name: "outbound_click", parameters: { destination: "app_store", product: "bokstavsbrus", placement: "details" } }
  );
  assert.equal(api.classifyLink(link("https://apps.apple.com/se/app/unknown/id1234567890")), null);
  assert.deepEqual(
    JSON.parse(JSON.stringify(api.classifyLink(link("https://itsjustmeal3x.gumroad.com/l/shotlattice?utm_content=user-text")))),
    { name: "outbound_click", parameters: { destination: "gumroad", product: "shotlattice", placement: "other" } }
  );
  assert.deepEqual(
    JSON.parse(JSON.stringify(api.classifyLink(link("https://www.svensson.design/prova/shotlattice/?draft=secret")))),
    { name: "demo_open", parameters: { product: "shotlattice", placement: "other" } }
  );
  assert.deepEqual(
    JSON.parse(JSON.stringify(api.classifyLink(link("https://www.svensson.design/PkgLift/")))),
    { name: "product_click", parameters: { product: "pkglift", placement: "other" } }
  );
  assert.equal(api.classifyLink(link("https://evil.example/PkgLift/")), null);
  assert.equal(api.classifyLink(link("https://evil.example/l/shotlattice")), null);
  assert.equal(api.classifyLink(link("https://itsjustmeal3x.gumroad.com/l/not-allowed")), null);
});

test("localhost acceptance uses the test sink and never creates a network script", () => {
  const h = harness({ stored: "accepted", href: "http://localhost:8000/?private=1" });
  assert.equal(h.events[0].name, "page_view");
  assert.equal(h.events[0].parameters.page_location, "http://localhost:8000/");
  assert.equal(h.scripts.length, 0);
  assert.equal(h.window.dataLayer, undefined);
});

test("blocked storage still permits an explicit in-memory choice", () => {
  const h = harness();
  h.window.localStorage.setItem = () => { throw new Error("blocked"); };
  h.accept.dispatch("click");
  assert.equal(h.window.SvenssonAnalytics.getConsent(), "accepted");
  assert.equal(h.events[0].name, "page_view");
});

test('AI referral classification is opt-in and allow-listed, without search query leakage',()=>{
  const h=harness({href:'https://www.svensson.design/apps/perfeggtion/?utm_source=chatgpt.com&private=secret',referrer:''});
  assert.deepEqual(h.events,[]);
  h.accept.dispatch('click');
  assert.equal(h.events[0].parameters.ai_referral_source,'chatgpt');
  assert.equal(h.events[0].parameters.page_location,'https://www.svensson.design/apps/perfeggtion/');
  assert.doesNotMatch(JSON.stringify(h.events),/secret|utm_source/);
  const p=harness({stored:'accepted',referrer:'https://www.perplexity.ai/search?q=private'});
  assert.equal(p.events[0].parameters.ai_referral_source,'perplexity');
  assert.doesNotMatch(JSON.stringify(p.events),/q=private/);
  const fake=harness({stored:'accepted',referrer:'https://chatgpt.com.example.org/foo',href:'https://www.svensson.design/?utm_source=private'});
  assert.equal(fake.events[0].parameters.ai_referral_source,undefined);
  const denied=harness({stored:'rejected',href:'https://www.svensson.design/?utm_source=chatgpt.com'});
  assert.deepEqual(denied.events,[]);
});

test("HandoffQuay links emit one consented event per step without leaking URL or free text", () => {
  const h = harness({ href: "https://www.svensson.design/guides/website-handover-checklist/?private=1#notes" });
  function activate(href, placement) {
    const anchor = link(href, selector => selector === "a[href]" ? anchor : null,
      { "data-analytics-placement": placement });
    h.document.dispatch("click", { target: anchor });
  }
  function followLinks() {
    activate("/tools/handoffquay/?private=1", "guide_demo");
    activate("https://itsjustmeal3x.gumroad.com/l/apoyl?utm_content=private", "hero");
  }
  followLinks();
  h.reject.dispatch("click");
  followLinks();
  assert.deepEqual(h.events, []);
  h.accept.dispatch("click");
  followLinks();
  activate("/guides/assets/website-handover-checklist.md");
  activate("/guides/assets/website-handover-checklist.docx");
  h.handoverVideo.dispatch("play");
  h.handoverVideo.dispatch("play");
  activate("/guides/assets/handoffquay-handover.mp4");
  activate("/tools/handoffquay/", "arbitrary private text");
  h.reject.dispatch("click");
  followLinks();
  assert.deepEqual(JSON.parse(JSON.stringify(h.events.slice(1))), [
    { name: "product_click", parameters: { product: "relayfolio", placement: "guide_demo" } },
    { name: "outbound_click", parameters: { destination: "gumroad", product: "relayfolio", placement: "hero" } },
    { name: "sample_download", parameters: { product: "relayfolio", format:"markdown", placement:"other" } },
    { name: "sample_download", parameters: { product: "relayfolio", format:"word", placement:"other" } },
    { name: "demo_start", parameters: { product: "relayfolio", placement:"guide_demo" } },
    { name: "product_click", parameters: { product: "relayfolio", placement: "other" } }
  ]);
  assert.doesNotMatch(JSON.stringify(h.events), /private|notes/);
  assert.equal(h.scripts.length, 0);
});

test("Stillwater sample opens and downloads are anonymized and gated by consent",()=>{
 const h=harness({stored:"rejected"});
 click(h,"/tools/stillwater-atlas/sample/?private=secret");
 click(h,"/tools/assets/stillwater-atlas-free-sample-4k.mp4?private=secret");
 assert.equal(h.events.length,0);
 const accepted=harness({stored:"accepted"});
 click(accepted,"/verktyg/stillwater-atlas/sample/?private=secret");
 click(accepted,"/tools/assets/stillwater-atlas-free-sample-4k.mp4?private=secret#hidden");
 assert.deepEqual(JSON.parse(JSON.stringify(accepted.events.slice(1))),[
 {name:"demo_open",parameters:{product:"stillwater-atlas",placement:"other"}},
 {name:"sample_download",parameters:{product:"stillwater-atlas",placement:"other"}}
 ]);
});

test("Rails competition and standalone game click events obey existing consent and exact destination rules",()=>{
 const gallery="https://astra-games.ycombinator.com/g/rails-in-your-wake-2l9";
 const game="/games/rails-in-your-wake/";
 const rejected=harness({stored:"rejected"});
 click(rejected,gallery);
 click(rejected,game);
 assert.equal(rejected.events.length,0);
 const accepted=harness({stored:"accepted"});
 click(accepted,gallery+"?private=secret#hidden");
 click(accepted,game+"?private=secret");
 click(accepted,"https://astra-games.ycombinator.com.example.org/g/rails-in-your-wake-2l9");
 click(accepted,"https://astra-games.ycombinator.com/g/some-other-game");
 click(accepted,"/games/other-game/");
 assert.deepEqual(JSON.parse(JSON.stringify(accepted.events.slice(1))),[
 {name:"outbound_click",parameters:{destination:"astra_games",product:"rails-in-your-wake",placement:"other"}},
 {name:"product_click",parameters:{product:"rails-in-your-wake",placement:"other"}}
 ]);
});

test("campaign attribution requires consent and a known landing page; no raw parameters", () => {
  for (const [path, name, source, medium] of [
    ["guides/website-handover-checklist", "relayfolio_14d", "x", "social"],
    ["tools/stillwater-atlas/sample", "stillwater_preview_14d", "x", "social"],
    ["tools/stillwater-atlas/sample", "stillwater_preview_14d", "youtube", "video"],
    ["verktyg/stillwater-atlas/sample", "4k_launch_2026_12", "x", "social"]
  ]) {
    const base = "https://www.svensson.design/"+path+"/";
    const h = harness({href:base+"?utm_campaign="+name+"&utm_source="+source+"&utm_medium="+medium+"&utm_content=private@example.org&secret=hide#hide"});
    delete h.window.__svenssonAnalyticsTestSink;
    h.reject.dispatch("click");
    assert.equal(h.window.dataLayer, undefined);
    assert.equal(h.scripts.length,0);
    h.accept.dispatch("click");
    h.accept.dispatch("click");
    const queue=h.window.dataLayer;
    assert.equal(queue.filter(x=>x[0]==="config").length,1);
    assert.equal(queue.filter(x=>x[1]==="page_view").length,1);
    for(const args of queue.filter(x=>x[0]==="config" || x[1]==="page_view")){
      assert.equal(args[2].campaign_name,name);
      assert.equal(args[2].campaign_source,source);
      assert.equal(args[2].campaign_medium,medium);
      assert.equal(args[2].page_location,base);
    }
    assert.doesNotMatch(JSON.stringify(queue),/utm_|private|hide|secret|@/i);
    h.reject.dispatch("click");
    assert.equal(h.window.SvenssonAnalytics.getConsent(),"rejected");
  }
});

test("reject ambiguous, private and off-route campaign fields",()=>{
  const base="https://www.svensson.design/guides/website-handover-checklist/?utm_source=x&utm_medium=social&utm_campaign=relayfolio_14d";
  for(const href of [base+"&utm_source=x",base+"&utm_campaign=bad",base+"&utm_medium=email",
    base.replace("relayfolio_14d","stillwater_preview_14d"),base.replace("social","private"),
    base.replace("=x","=private%40example.org"),base.replace("relayfolio_14d","constructor"),
    base.replace("website-handover-checklist","unrelated")]){
    const h=harness({href,stored:"accepted"});
    assert.doesNotMatch(JSON.stringify(h.events),/campaign_|utm_|private|@/);
  }
});
