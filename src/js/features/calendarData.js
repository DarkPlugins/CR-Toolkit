(() => {
    // Both routes are retained for existing bookmarks; locale prefixes are optional.
    const isPath = path => /^(?:\/[a-z]{2}(?:-[a-z\d]+)*)?\/(?:releasecalendar|simulcastcalendar)\/?$/i.test(String(path || ""));
    const audioCodes = {
        JAJP: "ja-JP", DEDE: "de-DE", ENUS: "en-US", FRFR: "fr-FR",
        ESES: "es-ES", ESLA: "es-419", ES419: "es-419", PTBR: "pt-BR",
        PTPT: "pt-PT", ITIT: "it-IT", RURU: "ru-RU", ARSA: "ar-SA",
        HIIN: "hi-IN", KOKR: "ko-KR", ZHCN: "zh-CN", ZHTW: "zh-TW",
        PLPL: "pl-PL", THTH: "th-TH", IDID: "id-ID", TATR: "ta-IN",
        TAIN: "ta-IN", TEIN: "te-IN", MSMY: "ms-MY"
    };

    function getAvailability(card) {
        // Use release-specific data. A series can have several separate dub releases.
        const audio = card.getAttribute("data-audio-locale");
        const subtitles = card.getAttribute("data-subtitle-locales");
        const locale = audio || "";
        const audioLocales = new Set(locale ? [locale] : []);
        if (!audioLocales.size) {
            const urls = [card.getAttribute("data-popover-url"),
                ...Array.from(card.querySelectorAll('a[href*="/watch/"]'), link => link.getAttribute("href"))];
            for (const url of urls) {
                // Only recognize the structured ID format, never a title or random GUID suffix.
                const match = String(url || "").match(/\/(?:watch|popover)\/G[ES]\d{8}([A-Z0-9]{4,5})(?:[/?#]|$)/i);
                if (match && audioCodes[match[1].toUpperCase()]) {
                    audioLocales.add(audioCodes[match[1].toUpperCase()]);
                    break;
                }
            }
        }
        // The redesigned calendar exposes all release audio tracks as ISO-ish
        // labels next to its stable audio icon. Read those labels, not translated
        // aria text, so language filters work for multi-language releases too.
        const codeLocales = {
            JA: "ja-JP", DE: "de-DE", EN: "en-US", FR: "fr-FR", ES: "es-ES",
            PT: "pt-BR", IT: "it-IT", RU: "ru-RU", AR: "ar-SA", HI: "hi-IN",
            KO: "ko-KR", ZH: "zh-CN", PL: "pl-PL", TH: "th-TH", ID: "id-ID",
            TR: "tr-TR", NL: "nl-NL", SV: "sv-SE", DA: "da-DK", NO: "nb-NO",
            FI: "fi-FI", CS: "cs-CZ", HU: "hu-HU", RO: "ro-RO", UK: "uk-UA",
            EL: "el-GR", HE: "he-IL", VI: "vi-VN", MS: "ms-MY", TA: "ta-IN",
            TE: "te-IN"
        };
        card.querySelectorAll('svg[data-t="audio-svg"]').forEach(icon => {
            const notation = Array.from(icon.parentElement?.childNodes || [])
                .filter(node => node.nodeType === Node.TEXT_NODE)
                .map(node => node.textContent).join("").trim().toUpperCase();
            if (notation === "ES") {
                audioLocales.add("es-ES");
                audioLocales.add("es-419");
            } else if (notation === "PT") {
                audioLocales.add("pt-BR");
                audioLocales.add("pt-PT");
            } else if (notation && codeLocales[notation]) audioLocales.add(codeLocales[notation]);
        });
        const locales = Array.from(audioLocales);
        return {
            audioLocales: locales,
            subtitleLocales: subtitles ? subtitles.split(/[\s,]+/).filter(Boolean) : [],
            hasDub: locales.length ? locales.some(value => !/^ja(?:-|$)/i.test(value)) : null,
            hasSub: subtitles ? true : null
        };
    }

    window.CRToolkit = window.CRToolkit || {};
    window.CRToolkit.CalendarData = { isPath, getAvailability };
})();
