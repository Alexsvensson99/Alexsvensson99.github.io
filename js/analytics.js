(function () {
    "use strict";

    var measurementId = "G-HT5Y0FFG8L";
    var storageKey = "svensson-analytics-consent";
    // Generated from the public catalog by scripts/build-tool-tracking.mjs.
    var gumroadProducts = {"backlog-triage-desk":"backlog-triage-desk","bakery-day-planner":"bakery-day-planner","brieflattice":"brieflattice","captionweave":"captionweave","catalog-change-preview":"catalog-change-preview","chapter-cut-map":"chapter-cut-map","rwsifx":"circuit-depths","consignment-reconciliation":"consignment-reconciliation","elective-choice-matcher":"elective-choice-matcher","equipment-loan-desk":"equipment-loan-desk","european-capitals-4k":"european-capitals-4k","gpx-journey-atlas":"gpx-journey-atlas","apoyl":"handoffquay","hst-quilt-studio":"hst-quilt-studio","nsvydz":"inside-the-machine","jacket-tile-studio":"jacket-tile-studio","grgupx":"liquid-geometry","locale-review-exchange":"locale-review-exchange","tynsos":"localeslate","maker-batch-planner":"maker-batch-planner","offcut-layout-planner":"offcut-layout-planner","overlayhearth":"overlayhearth","photo-pick-review":"photo-pick-review","picture-book-rehearsal":"picture-book-rehearsal","portrait-run-list":"portrait-run-list","print-crop-proofs":"print-crop-proofs","puzzle-reset-lab":"puzzle-reset-lab","hlhecx":"rain-and-glass","ixwfvkq":"river-and-ice","tfpqp":"rosterquay","rundown-recovery":"rundown-recovery","scene-continuity-check":"scene-continuity-check","ngdoe":"seatcairn","shared-market-booth":"shared-market-booth","shotlattice":"shotlattice","cvbaa":"silicon-city","xeghs":"skerry-and-timber","sponsor-evidence-pack":"sponsor-evidence-pack","stage-changeover-map":"stage-changeover-map","fnzhfc":"stillwater-atlas","wprktl":"storage-and-signal","support-desk-drills":"support-desk-drills","tendercairn":"tendercairn","the-slow-meridian-five-earth-loops":"the-slow-meridian-five-earth-loops","inyllp":"thermal-flow","osqnsy":"tidal-horizon","two-ink-trap-lab":"two-ink-trap-lab","usability-test-studio":"usability-test-studio","workshop-rotation-cards":"workshop-rotation-cards"};
    var toolSlugs = [
        "backlog-triage-desk",
        "bakery-day-planner",
        "brieflattice",
        "captionweave",
        "catalog-change-preview",
        "chapter-cut-map",
        "circuit-depths",
        "consignment-reconciliation",
        "elective-choice-matcher",
        "equipment-loan-desk",
        "european-capitals-4k",
        "gpx-journey-atlas",
        "handoffquay",
        "hst-quilt-studio",
        "inside-the-machine",
        "jacket-tile-studio",
        "liquid-geometry",
        "locale-review-exchange",
        "localeslate",
        "maker-batch-planner",
        "offcut-layout-planner",
        "overlayhearth",
        "photo-pick-review",
        "picture-book-rehearsal",
        "portrait-run-list",
        "print-crop-proofs",
        "puzzle-reset-lab",
        "rain-and-glass",
        "river-and-ice",
        "rosterquay",
        "rundown-recovery",
        "scene-continuity-check",
        "seatcairn",
        "shared-market-booth",
        "shotlattice",
        "silicon-city",
        "skerry-and-timber",
        "sponsor-evidence-pack",
        "stage-changeover-map",
        "stillwater-atlas",
        "storage-and-signal",
        "support-desk-drills",
        "tendercairn",
        "the-slow-meridian-five-earth-loops",
        "thermal-flow",
        "tidal-horizon",
        "two-ink-trap-lab",
        "usability-test-studio",
        "workshop-rotation-cards"
    ];
    var appStoreProducts = {
        "6757083326": "bokstavsbrus",
        "6757096463": "perfeggtion",
        "6825929603": "tintward"
    };
    var appSlugs = Object.keys(appStoreProducts).map(function (id) { return appStoreProducts[id]; });
    var consent = null;
    var pageViewSent = false;
    var demoStarted = false;
    var handoverDemoStarted = false;

    function each(nodes, callback) {
        Array.prototype.forEach.call(nodes || [], callback);
    }

    function readConsent() {
        try {
            var value = window.localStorage.getItem(storageKey);
            return value === "accepted" || value === "rejected" ? value : null;
        } catch (error) {
            return null;
        }
    }

    function saveConsent(value) {
        try {
            window.localStorage.setItem(storageKey, value);
        } catch (error) {
            return false;
        }
        return true;
    }

    function isNetworkAllowed() {
        var hostname = window.location.hostname.toLowerCase();
        return window.location.protocol === "https:" &&
            (hostname === "www.svensson.design" || hostname === "svensson.design");
    }

    function cleanUrl(value, base) {
        try {
            var url = new URL(value, base || window.location.href);
            return url.origin === "null" ? url.pathname : url.origin + url.pathname;
        } catch (error) {
            return "";
        }
    }

    // Only classify a small allow-list of named sources; never emit the raw query string.
    // Referrals are signals, not proof that a particular AI answer recommended a product.
    function aiReferralSource() {
        var sources = {
            "chatgpt.com": "chatgpt", "chat.openai.com": "chatgpt",
            "perplexity.ai": "perplexity", "www.perplexity.ai": "perplexity",
            "copilot.microsoft.com": "copilot", "gemini.google.com": "gemini",
            "claude.ai": "claude", "grok.com": "grok"
        };
        try {
            var referrer = document.referrer ? new URL(document.referrer) : null;
            if (referrer && referrer.protocol === "https:" && Object.prototype.hasOwnProperty.call(sources, referrer.hostname)) {
                return sources[referrer.hostname];
            }
            // ChatGPT's known publisher referral parameter; only read this exact value.
            var source = new URL(window.location.href).searchParams.get("utm_source");
            return source === "chatgpt.com" ? "chatgpt" : null;
        } catch (error) {
            return null;
        }
    }

    // Only copy fixed campaign labels, never raw values, content, IDs or query strings.
    function campaignFields() {
        if (consent !== "accepted" || !isNetworkAllowed()) return {};
        var url = new URL(window.location.href);
        var query = url.searchParams;
        var path = url.pathname;
        var relay = path === "/guides/website-handover-checklist/" ||
            /^\/(tools|verktyg)\/(?:relayfolio|handoffquay)\/$/.test(path);
        var sample = /^\/(tools|verktyg)\/stillwater-atlas\/(sample\/)?$/.test(path);
        var campaigns = relay ? ["relayfolio_14d"] :
            sample ? ["stillwater_preview_14d", "4k_launch_2026_12"] : [];
        var channels = [["x", "social"], ["youtube", "video"], ["svensson-design", "website"]];
        function matches(key, label) {
            var values = query.getAll("utm_" + key);
            return values.length === 1 && values[0] === label;
        }
        var name = campaigns.find(function (label) { return matches("campaign", label); });
        var channel = channels.find(function (pair) {
            return matches("source", pair[0]) && matches("medium", pair[1]);
        });
        if (!name || !channel) return {};
        return { campaign_name: name, campaign_source: channel[0], campaign_medium: channel[1] };
    }

    function pageParameters() {
        var parameters = campaignFields();
        parameters.page_location = cleanUrl(window.location.href);
        var referrer = cleanUrl(document.referrer);
        if (referrer) {
            parameters.page_referrer = referrer;
        }
        var aiSource = aiReferralSource();
        if (aiSource) parameters.ai_referral_source = aiSource;
        return parameters;
    }

    function emit(name, parameters) {
        if (consent !== "accepted") {
            return false;
        }
        if (typeof window.__svenssonAnalyticsTestSink === "function") {
            window.__svenssonAnalyticsTestSink(name, parameters || {});
            return true;
        }
        if (!isNetworkAllowed() || typeof window.gtag !== "function") {
            return false;
        }
        window.gtag("event", name, parameters || {});
        return true;
    }

    function sendPageView() {
        if (!pageViewSent && emit("page_view", pageParameters())) {
            pageViewSent = true;
        }
    }

    function loadAnalytics() {
        var script;
        var safePage;
        window["ga-disable-" + measurementId] = false;

        if (typeof window.__svenssonAnalyticsTestSink === "function") {
            sendPageView();
            return;
        }
        if (!isNetworkAllowed()) {
            return;
        }
        if (!window.__svenssonAnalyticsLoaded) {
            window.__svenssonAnalyticsLoaded = true;
            window.dataLayer = window.dataLayer || [];
            window.gtag = function () {
                window.dataLayer.push(arguments);
            };
            window.gtag("consent", "default", {
                ad_storage: "denied",
                ad_user_data: "denied",
                ad_personalization: "denied",
                analytics_storage: "granted"
            });
            window.gtag("js", new Date());
            safePage = pageParameters();
            window.gtag("config", measurementId, Object.assign(campaignFields(), {
                allow_google_signals: false,
                allow_ad_personalization_signals: false,
                anonymize_ip: true,
                page_location: safePage.page_location,
                page_referrer: safePage.page_referrer || "",
                send_page_view: false
            }));
            script = document.createElement("script");
            script.async = true;
            script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(measurementId);
            document.head.appendChild(script);
        } else if (typeof window.gtag === "function") {
            window.gtag("consent", "update", { analytics_storage: "granted" });
        }
        sendPageView();
    }

    function stopAnalytics() {
        window["ga-disable-" + measurementId] = true;
        if (typeof window.gtag === "function") {
            window.gtag("consent", "update", { analytics_storage: "denied" });
        }
    }

    var consentCopy = {
    "sv": {
        "title": "Valfri besöksstatistik",
        "body": "Google Analytics används endast om du godkänner det. Sidan fungerar likadant om du tackar nej.",
        "accept": "Godkänn statistik",
        "reject": "Nej tack",
        "privacy": "Läs Googles integritetspolicy."
    },
    "en": {
        "title": "Optional visitor statistics",
        "body": "Google Analytics is used only if you accept. The site works the same if you decline.",
        "accept": "Accept statistics",
        "reject": "No thanks",
        "privacy": "Read Google's privacy policy."
    },
    "de": {
        "title": "Optionale Besucherstatistik",
        "body": "Google Analytics wird nur mit deiner Zustimmung verwendet. Die Website funktioniert auch ohne Zustimmung.",
        "accept": "Statistik akzeptieren",
        "reject": "Nein, danke",
        "privacy": "Datenschutzerklärung von Google lesen."
    },
    "fr": {
        "title": "Statistiques de visite facultatives",
        "body": "Google Analytics est utilisé uniquement avec votre accord. Le site fonctionne de la même façon si vous refusez.",
        "accept": "Accepter les statistiques",
        "reject": "Non merci",
        "privacy": "Lire la politique de confidentialité de Google."
    },
    "es": {
        "title": "Estadísticas de visitas opcionales",
        "body": "Google Analytics solo se utiliza si das tu consentimiento. El sitio funciona igual si lo rechazas.",
        "accept": "Aceptar estadísticas",
        "reject": "No, gracias",
        "privacy": "Leer la política de privacidad de Google."
    },
    "it": {
        "title": "Statistiche di visita facoltative",
        "body": "Google Analytics viene utilizzato solo con il tuo consenso. Il sito funziona allo stesso modo se rifiuti.",
        "accept": "Accetta statistiche",
        "reject": "No, grazie",
        "privacy": "Leggi le norme sulla privacy di Google."
    },
    "pt": {
        "title": "Estatísticas de visitas opcionais",
        "body": "O Google Analytics só é usado se você aceitar. O site funciona da mesma forma se você recusar.",
        "accept": "Aceitar estatísticas",
        "reject": "Não, obrigado",
        "privacy": "Leia a política de privacidade do Google."
    },
    "ja": {
        "title": "任意のアクセス解析",
        "body": "同意した場合にのみ Google Analytics が使用されます。同意しなくてもサイトは同じようにご利用いただけます。",
        "accept": "解析に同意する",
        "reject": "同意しない",
        "privacy": "Google のプライバシーポリシーを読む。"
    },
    "ko": {
        "title": "선택적 방문 통계",
        "body": "동의한 경우에만 Google Analytics를 사용합니다. 거부해도 사이트는 동일하게 작동합니다.",
        "accept": "통계 수락",
        "reject": "거부",
        "privacy": "Google 개인정보 처리방침 읽기."
    },
    "zh": {
        "title": "可选的访问统计",
        "body": "仅在你同意后才使用 Google Analytics。即使拒绝，网站也能正常使用。",
        "accept": "接受统计",
        "reject": "拒绝",
        "privacy": "阅读 Google 隐私政策。"
    },
    "fi": {
        "title": "Valinnaiset kävijätilastot",
        "body": "Google Analyticsia käytetään vain, jos annat siihen suostumuksesi. Sivusto toimii samalla tavalla, vaikka kieltäytyisit.",
        "accept": "Hyväksy tilastointi",
        "reject": "Ei kiitos",
        "privacy": "Lue Googlen tietosuojakäytäntö."
    },
    "nb": {
        "title": "Valgfri besøksstatistikk",
        "body": "Google Analytics brukes bare hvis du godkjenner det. Nettstedet fungerer på samme måte hvis du takker nei.",
        "accept": "Godkjenn statistikk",
        "reject": "Nei takk",
        "privacy": "Les Googles personvernregler."
    },
    "da": {
        "title": "Valgfri besøgsstatistik",
        "body": "Google Analytics bruges kun, hvis du accepterer det. Hjemmesiden fungerer på samme måde, hvis du takker nej.",
        "accept": "Acceptér statistik",
        "reject": "Nej tak",
        "privacy": "Læs Googles privatlivspolitik."
    },
    "pt-pt": {
        "title": "Estatísticas de visitas opcionais",
        "body": "O Google Analytics só é utilizado se aceitar. O site funciona da mesma forma se recusar.",
        "accept": "Aceitar estatísticas",
        "reject": "Não, obrigado",
        "privacy": "Leia a política de privacidade da Google."
    },
    "zh-hant": {
        "title": "選用的訪客統計",
        "body": "僅在你同意後才使用 Google Analytics。即使拒絕，網站也能正常運作。",
        "accept": "接受統計",
        "reject": "拒絕",
        "privacy": "閱讀 Google 隱私權政策。"
    },
    "ar": {
        "title": "إحصاءات الزيارات الاختيارية",
        "body": "لا تُستخدم Google Analytics إلا بموافقتك. يعمل الموقع بالطريقة نفسها إذا رفضت.",
        "accept": "قبول الإحصاءات",
        "reject": "لا، شكرًا",
        "privacy": "اقرأ سياسة خصوصية Google."
    },
    "cs": {
        "title": "Volitelné statistiky návštěvnosti",
        "body": "Google Analytics používáme pouze s vaším souhlasem. Pokud odmítnete, web bude fungovat stejně.",
        "accept": "Přijmout statistiky",
        "reject": "Ne, děkuji",
        "privacy": "Přečtěte si zásady ochrany soukromí Google."
    },
    "id": {
        "title": "Statistik kunjungan opsional",
        "body": "Google Analytics hanya digunakan jika Anda menyetujuinya. Situs tetap berfungsi sama jika Anda menolak.",
        "accept": "Terima statistik",
        "reject": "Tidak, terima kasih",
        "privacy": "Baca kebijakan privasi Google."
    },
    "nl": {
        "title": "Optionele bezoekersstatistieken",
        "body": "Google Analytics wordt alleen gebruikt als je akkoord gaat. De website werkt hetzelfde als je weigert.",
        "accept": "Statistieken accepteren",
        "reject": "Nee, bedankt",
        "privacy": "Lees het privacybeleid van Google."
    },
    "pl": {
        "title": "Opcjonalne statystyki odwiedzin",
        "body": "Google Analytics jest używany tylko za twoją zgodą. Strona działa tak samo, jeśli odmówisz.",
        "accept": "Akceptuję statystyki",
        "reject": "Nie, dziękuję",
        "privacy": "Przeczytaj politykę prywatności Google."
    },
    "th": {
        "title": "สถิติการเข้าชมแบบเลือกได้",
        "body": "Google Analytics จะทำงานก็ต่อเมื่อคุณยินยอม เว็บไซต์จะยังใช้งานได้เหมือนเดิมหากคุณปฏิเสธ",
        "accept": "ยอมรับสถิติ",
        "reject": "ไม่ ขอบคุณ",
        "privacy": "อ่านนโยบายความเป็นส่วนตัวของ Google"
    },
    "tr": {
        "title": "İsteğe bağlı ziyaret istatistikleri",
        "body": "Google Analytics yalnızca kabul ederseniz kullanılır. Reddetseniz de site aynı şekilde çalışır.",
        "accept": "İstatistikleri kabul et",
        "reject": "Hayır, teşekkürler",
        "privacy": "Google’ın gizlilik politikasını okuyun."
    },
    "vi": {
        "title": "Thống kê lượt truy cập tùy chọn",
        "body": "Google Analytics chỉ được sử dụng nếu bạn đồng ý. Trang web vẫn hoạt động bình thường nếu bạn từ chối.",
        "accept": "Chấp nhận thống kê",
        "reject": "Không, cảm ơn",
        "privacy": "Đọc chính sách quyền riêng tư của Google."
    }
};

    function language() {
        var exact = String(document.documentElement.lang || "sv").toLowerCase();
        var prefix = exact.split("-")[0];
        return Object.prototype.hasOwnProperty.call(consentCopy, exact) ? exact : Object.prototype.hasOwnProperty.call(consentCopy, prefix) ? prefix : "en";
    }

    function createBanner() {
        var banner = document.querySelector("[data-consent-banner]");
        var copy;
        if (banner) {
            return banner;
        }
        copy = consentCopy[language()];
        banner = document.createElement("div");
        banner.className = "consent-banner";
        banner.hidden = true;
        banner.setAttribute("role", "dialog");
        banner.setAttribute("aria-modal", "false");
        banner.setAttribute("aria-labelledby", "analytics-consent-title");
        banner.setAttribute("aria-describedby", "analytics-consent-description");
        banner.setAttribute("data-consent-banner", "");
        banner.innerHTML = "<div><strong id=\"analytics-consent-title\"></strong><p id=\"analytics-consent-description\"></p></div>" +
            "<div class=\"consent-actions\"><button class=\"button button-primary\" type=\"button\" data-consent-accept></button>" +
            "<button class=\"button button-quiet\" type=\"button\" data-consent-reject></button></div>";
        banner.querySelector("strong").textContent = copy.title;
        banner.querySelector("p").textContent = copy.body;
        var privacyLink = document.createElement("a");
        privacyLink.href = "https://policies.google.com/privacy";
        privacyLink.target = "_blank";
        privacyLink.rel = "noopener noreferrer";
        privacyLink.textContent = copy.privacy;
        banner.querySelector("p").appendChild(document.createTextNode(" "));
        banner.querySelector("p").appendChild(privacyLink);
        banner.querySelector("[data-consent-accept]").textContent = copy.accept;
        banner.querySelector("[data-consent-reject]").textContent = copy.reject;
        document.body.appendChild(banner);
        return banner;
    }

    function openBanner() {
        var banner = createBanner();
        banner.hidden = false;
        var button = banner.querySelector("[data-consent-accept]");
        if (button && typeof button.focus === "function") {
            button.focus();
        }
    }

    function closeBanner() {
        var banner = document.querySelector("[data-consent-banner]");
        if (banner) {
            banner.hidden = true;
        }
    }

    function setConsent(value) {
        if (value !== "accepted" && value !== "rejected") {
            return;
        }
        consent = value;
        saveConsent(value);
        closeBanner();
        if (value === "accepted") {
            loadAnalytics();
        } else {
            stopAnalytics();
        }
    }

    // Keep historical event dimensions stable across product renames.
    var previousSlugs = {"handoffquay": "relayfolio", "rosterquay": "shift-coverage-audit", "localeslate": "app-store-copy-desk", "seatcairn": "seat-renewal-planner"};
    function trackingSlug(slug) {
        return Object.prototype.hasOwnProperty.call(previousSlugs, slug) ? previousSlugs[slug] : slug;
    }

    function productFromPath(pathname) {
        var match = String(pathname || "").match(/^\/(tools|verktyg|apps)\/([a-z0-9-]+)\/?$/);
        if (!match) return "";
        if (match[1] !== "apps" && Object.values(previousSlugs).indexOf(match[2]) !== -1) return match[2];
        var slugs = match[1] === "apps" ? appSlugs : toolSlugs;
        return slugs.indexOf(match[2]) !== -1 ? trackingSlug(match[2]) : "";
    }

    function placementFor(link) {
        if (link.getAttribute("data-analytics-placement")) {
            var explicit = link.getAttribute("data-analytics-placement");
            if (/^(hero|card|details|navigation|footer|guide_demo)$/.test(explicit)) return explicit;
        }
        if (link.closest && link.closest(".hero,.product-hero,.featured-tool,.app-hero")) return "hero";
        if (link.closest && link.closest(".purchase-panel,.app-aside")) return "details";
        if (link.closest && link.closest("article,.tool-card,.guide-card,.discovery-card,.app-card")) return "card";
        if (link.closest && link.closest("nav")) return "navigation";
        if (link.closest && link.closest("footer")) return "footer";
        return "other";
    }

    function classifyLink(link) {
        var url;
        try {
            url = new URL(link.href, window.location.href);
        } catch (error) {
            return null;
        }
        var placement = placementFor(link);
        var product;
        if (url.protocol === "https:" && url.hostname === "www.svensson.design" && url.pathname === "/PkgLift/") {
            return { name: "product_click", parameters: { product: "pkglift", placement: placement } };
        }
        if (url.origin === "https://astra-games.ycombinator.com" &&
                url.pathname === "/g/rails-in-your-wake-2l9") {
            return { name: "outbound_click", parameters: { destination: "astra_games", product: "rails-in-your-wake", placement: placement } };
        }
        if (url.origin === window.location.origin) {
            if (url.pathname === "/games/rails-in-your-wake/") {
                return { name: "product_click", parameters: { product: "rails-in-your-wake", placement: placement } };
            }

            if (/^\/prova\/shotlattice\/?$/.test(url.pathname) || /^\/tools\/shotlattice\/demo\/?$/.test(url.pathname)) {
                return { name: "demo_open", parameters: { product: "shotlattice", placement: placement } };
            }
            if (/^\/(?:tools|verktyg)\/stillwater-atlas\/sample\/?$/.test(url.pathname)) {
                return { name: "demo_open", parameters: { product: "stillwater-atlas", placement: placement } };
            }
            if (url.pathname === "/tools/assets/stillwater-atlas-free-sample-4k.mp4") {
                return { name: "sample_download", parameters: { product: "stillwater-atlas", placement: placement } };
            }
            if (window.location.pathname === "/guides/website-handover-checklist/" &&
                /^\/guides\/assets\/website-handover-checklist\.(md|docx)$/.test(url.pathname)) {
                return {name:"sample_download", parameters:{product:"relayfolio", format:url.pathname.endsWith(".md")?"markdown":"word", placement:placement}};
            }
            product = productFromPath(url.pathname);
            return product ? { name: "product_click", parameters: { product: product, placement: placement } } : null;
        }
        if (url.origin === "https://itsjustmeal3x.gumroad.com") {
            var gumroadMatch = url.pathname.match(/^\/l\/([a-z0-9-]+)\/?$/);
            if (!gumroadMatch || !Object.prototype.hasOwnProperty.call(gumroadProducts,gumroadMatch[1])) return null;
            return { name: "outbound_click", parameters: { destination: "gumroad", product: trackingSlug(gumroadProducts[gumroadMatch[1]]), placement: placement } };
        }
        if (url.origin === "https://apps.apple.com") {
            var appStoreMatch = url.pathname.match(/\/id(\d+)\/?$/);
            product = appStoreMatch && Object.prototype.hasOwnProperty.call(appStoreProducts, appStoreMatch[1]) && appStoreProducts[appStoreMatch[1]];
            return product ? { name: "outbound_click", parameters: { destination: "app_store", product: product, placement: placement } } : null;
        }
        return null;
    }

    function setupClicks() {
        document.addEventListener("click", function (event) {
            var link = event.target && event.target.closest ? event.target.closest("a[href]") : null;
            var classified = link && classifyLink(link);
            if (classified) emit(classified.name, classified.parameters);
        });
    }

    function setupDemoMessages() {
        window.addEventListener("message", function (event) {
            var frame = document.querySelector('iframe[data-product-demo="shotlattice"]');
            if (demoStarted || consent !== "accepted" || !frame || !frame.contentWindow ||
                    event.source !== frame.contentWindow || event.origin !== window.location.origin ||
                    !event.data || event.data.type !== "svensson-demo-start" || event.data.product !== "shotlattice") {
                return;
            }
            if (emit("demo_start", { product: "shotlattice" })) demoStarted = true;
        });
    }

    function setupControls() {
        var banner = createBanner();
        each(document.querySelectorAll("[data-consent-accept]"), function (button) {
            if (button.classList) {
                button.classList.remove("button-primary", "button-quiet");
                button.classList.add("button-secondary");
            }
            button.addEventListener("click", function () { setConsent("accepted"); });
        });
        each(document.querySelectorAll("[data-consent-reject]"), function (button) {
            if (button.classList) {
                button.classList.remove("button-primary", "button-quiet");
                button.classList.add("button-secondary");
            }
            button.addEventListener("click", function () { setConsent("rejected"); });
        });
        each(document.querySelectorAll("[data-consent-settings]"), function (button) {
            button.addEventListener("click", openBanner);
        });
        consent = readConsent();
        if (consent === "accepted") loadAnalytics();
        else if (consent === "rejected") stopAnalytics();
        else banner.hidden = false;
    }

    function setupStorageSync() {
        window.addEventListener("storage", function (event) {
            if (event.key !== storageKey && event.key !== null) return;
            if (event.newValue === "accepted") {
                consent = "accepted";
                closeBanner();
                loadAnalytics();
            } else if (event.newValue === "rejected") {
                consent = "rejected";
                closeBanner();
                stopAnalytics();
            } else {
                consent = null;
                stopAnalytics();
                openBanner();
            }
        });
    }

    function init() {
        setupControls();
        setupClicks();
        setupDemoMessages();
        var handoverVideo = window.location.pathname === "/guides/website-handover-checklist/" && document.querySelector("#handoffquay-demo video");
        if (handoverVideo) handoverVideo.addEventListener("play", function(){
            if (!handoverDemoStarted && emit("demo_start", {product:"relayfolio", placement:"guide_demo"})) handoverDemoStarted = true;
        });
        setupStorageSync();
    }

    window.SvenssonAnalytics = {
        classifyLink: classifyLink,
        cleanUrl: cleanUrl,
        getConsent: function () { return consent; },
        setConsent: setConsent,
        trackDemoStart: function (product) {
            if (product !== "shotlattice" || demoStarted) return false;
            if (emit("demo_start", { product: product })) {
                demoStarted = true;
                return true;
            }
            return false;
        }
    };

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
}());
