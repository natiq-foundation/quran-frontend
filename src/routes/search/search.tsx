import { useState, useEffect, useCallback } from "react";
import { client, surahsList, type Surah } from "@ntq/sdk";
import { Link } from "react-router-dom";
import { Card, P, Container, Span, Hr, Button, useTheme } from "@yakad/ui";
import { Material } from "@yakad/symbols";

import { useOptions } from "@/context/optionsContext";
import SearchBar from "@/components/features/Search bar/Searchـbar";
import Loading from "@/components/ui/Loading/Loading";
import { FooterSearch } from "@/components/features/Footer/FooterSearch";
import logo from "@/assets/icons/logoicon.svg";

client.setConfig({ baseURL: import.meta.env.VITE_API_BASE_URL });

const LAST_READ_KEY = "natiq-last-read";
const SITE_URL = "https://quran.natiq.net";

type LastRead = {
    surahId: string;
    ayahNumber: number;
};

function getLastRead(): LastRead | null {
    try {
        const saved = localStorage.getItem(LAST_READ_KEY);
        if (!saved) return null;

        const parsed: unknown = JSON.parse(saved);
        if (typeof parsed !== "object" || parsed === null) return null;

        const value = parsed as Record<string, unknown>;

        if (
            (typeof value.surahId !== "string" && typeof value.surahId !== "number") ||
            typeof value.ayahNumber !== "number" ||
            !Number.isInteger(value.ayahNumber) ||
            value.ayahNumber < 1
        ) return null;

        return {
            surahId: String(value.surahId),
            ayahNumber: value.ayahNumber
        };
    } catch {
        return null;
    }
}

function Search() {
    const { resolvedTheme } = useTheme();
    const isDark = resolvedTheme === "dark";

    const [options] = useOptions();

    const bookmarks = options.bookmarks ?? [];
    const bookmarkCount = bookmarks.length;

    const colors = {surface: isDark ? "#181818" : "#FFFFFF",border: isDark ? "#332D22" : "#E3D9C5",gold: isDark ? "#C5A66B" : "#8B6B35",goldLight: isDark ? "#E2CC9B" : "#80602D",text: isDark ? "#F4EFE4" : "#29251E",muted: isDark ? "#D0C7B8" : "#625B50",mutedDark: isDark ? "#B8B0A0" : "#70685D"};

    const pageBackground = {width: "100%",minHeight: "100vh",direction: "ltr" as const,backgroundImage: isDark? "radial-gradient(ellipse at 50% 0%, rgba(197, 166, 107, 0.13), transparent 60%), linear-gradient(180deg, #101010 0%, #12110F 100%)": "radial-gradient(ellipse at 50% 0%, rgba(197, 166, 107, 0.10), transparent 60%), linear-gradient(180deg, #F7F5F0 0%, #F0ECE3 100%)",backgroundAttachment: "fixed" as const};

    const [surahs, setSurahs] = useState<Surah[]>([]);
    const [filteredSurahs, setFilteredSurahs] = useState<Surah[]>([]);
    const [loadingSurahs, setLoadingSurahs] = useState(false);
    const [errorSurahs, setErrorSurahs] = useState("");
    const [lastRead, setLastRead] = useState<LastRead | null>(getLastRead);

    const getSurahs = useCallback(async () => {
        try {
            setSurahs([]);
            setFilteredSurahs([]);
            setErrorSurahs("");
            setLoadingSurahs(true);

            const response = await surahsList({
                query: {
                    rasm_ol_mushaf: "u",
                    limit: 200
                }
            });

            if (response.error) throw new Error("Failed to fetch surahs.");

            const data = response.data ?? [];

            setSurahs(data);
            setFilteredSurahs(data);
        } catch (error: unknown) {
            setErrorSurahs(
                error instanceof Error
                    ? error.message
                    : "An unknown error occurred while fetching surahs."
            );
        } finally {
            setLoadingSurahs(false);
        }
    }, []);

    useEffect(() => {
        void getSurahs();
    }, [getSurahs]);

    useEffect(() => {
        const pathname = window.location.pathname.replace(/\/+$/, "") || "/";
        const canonicalUrl = `${SITE_URL}${pathname === "/" ? "" : pathname}`;
        const logoUrl = new URL(logo, SITE_URL).href;

        const siteName = "Natiq Quran";
        const title = "Natiq Quran";
        const description =
            "Read the Holy Quran online with all 114 Surahs, authentic Arabic Quran text, and translations. Explore Quranic verses, discover Surah meanings, and enjoy a simple and accessible Quran reading experience with Natiq.";

        const setMeta = (
            attribute: "name" | "property",
            key: string,
            content: string
        ) => {
            let element = document.head.querySelector<HTMLMetaElement>(
                `meta[${attribute}="${key}"]`
            );

            if (!element) {
                element = document.createElement("meta");
                element.setAttribute(attribute, key);
                document.head.appendChild(element);
            }

            element.content = content;
        };

        document.title = title;
        document.documentElement.lang = "en";

        setMeta("name", "description", description);
        setMeta("name", "robots", "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1");
        setMeta("name", "googlebot", "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1");

        setMeta("property", "og:type", "website");
        setMeta("property", "og:site_name", siteName);
        setMeta("property", "og:title", title);
        setMeta("property", "og:description", description);
        setMeta("property", "og:url", canonicalUrl);
        setMeta("property", "og:locale", "en_US");

        setMeta("name", "twitter:card", "summary");
        setMeta("name", "twitter:title", title);
        setMeta("name", "twitter:description", description);

        let canonical = document.head.querySelector<HTMLLinkElement>(
            'link[rel="canonical"]'
        );

        if (!canonical) {
            canonical = document.createElement("link");
            canonical.rel = "canonical";
            document.head.appendChild(canonical);
        }

        canonical.href = canonicalUrl;

        const sortedSurahs = [...surahs].sort(
            (a, b) => a.number - b.number
        );

        const schema = {
            "@context": "https://schema.org",
            "@graph": [
                {
                    "@type": "Organization",
                    "@id": `${SITE_URL}/#organization`,
                    name: "Natiq",
                    url: SITE_URL,
                    logo: {
                        "@type": "ImageObject",
                        "@id": `${SITE_URL}/#logo`,
                        url: logoUrl,
                        contentUrl: logoUrl
                    }
                },
                {
                    "@type": "WebSite",
                    "@id": `${SITE_URL}/#website`,
                    name: "Natiq Quran",
                    alternateName: "Natiq",
                    url: SITE_URL,
                    inLanguage: "en",
                    publisher: {
                        "@id": `${SITE_URL}/#organization`
                    }
                },
                {
                    "@type": "CollectionPage",
                    "@id": `${canonicalUrl}#webpage`,
                    url: canonicalUrl,
                    name: title,
                    description,
                    inLanguage: "en",
                    isPartOf: {
                        "@id": `${SITE_URL}/#website`
                    },
                    about: {
                        "@type": "Thing",
                        name: "The Holy Quran",
                        alternateName: ["Quran", "Koran"]
                    },
                    mainEntity: {
                        "@type": "ItemList",
                        "@id": `${canonicalUrl}#surahs`,
                        name: "All 114 Surahs of the Holy Quran",
                        numberOfItems: sortedSurahs.length,
                        itemListOrder: "https://schema.org/ItemListOrderAscending",
                        itemListElement: sortedSurahs.map((surah, index) => ({
                            "@type": "ListItem",
                            position: index + 1,
                            name: surah.names?.[0]?.transliteration || `Surah ${surah.number}`,
                            url: `${SITE_URL}/surah/u${surah.number}`
                        }))
                    }
                }
            ]
        };

        let schemaScript = document.head.querySelector<HTMLScriptElement>(
            "#homepage-schema"
        );

        if (!schemaScript) {
            schemaScript = document.createElement("script");
            schemaScript.id = "homepage-schema";
            schemaScript.type = "application/ld+json";
            document.head.appendChild(schemaScript);
        }

        schemaScript.textContent = JSON.stringify(schema);

    }, [surahs]);

    const handleSearchResult = (result: Surah[]) => {
        setFilteredSurahs(result);
    };

    const handleCloseLastRead = () => {
        localStorage.removeItem(LAST_READ_KEY);
        setLastRead(null);
    };

    const lastReadSurah = lastRead
        ? surahs.find((item) => String(item.id) === lastRead.surahId)
        : undefined;

    if (loadingSurahs) {
        return (
            <div style={{ ...pageBackground, color: colors.text }}>
                <Loading text="Loading Surahs..." />
            </div>
        );
    }

    if (errorSurahs) {
        return (
            <div style={{ ...pageBackground, color: colors.text }}>
                <Container maxWidth="900px" style={{ minHeight: "100vh", padding: "20px", background: "transparent" }}>
                    <Card style={{ padding: "24px", border: `1px solid ${colors.border}`, borderRadius: "14px", background: colors.surface }}>
                        <P style={{ marginBottom: "16px", color: isDark ? "#E69A91" : "#B42318" }}>
                            {errorSurahs}
                        </P>
                        <Button onClick={() => void getSurahs()} style={{ padding: "9px 18px", border: `1px solid ${colors.border}`, borderRadius: "8px", background: isDark ? "#211F1A" : "#EEE7D9", color: colors.goldLight }}>
                            Retry
                        </Button>
                    </Card>
                </Container>
            </div>
        );
    }

    return (
        <div style={{ ...pageBackground, color: colors.text }}>
            <style>{`
                .natiq-header {
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    width: 100%;
                    margin: 12px 0 38px;
                }

                .natiq-brand {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 12px;
                    direction: ltr;
                    text-decoration: none;
                    transition: opacity 0.2s ease;
                }

                .natiq-brand:hover {
                    opacity: 0.8;
                }

                .natiq-brand img {
                    display: block;
                    width: 60px;
                    height: 60px;
                    object-fit: contain;
                    filter: ${isDark ? "brightness(0) invert(1)" : "brightness(0)"};
                }

                .natiq-brand-title {
                    color: ${colors.goldLight};
                    font-family: Georgia, serif;
                    font-size: 27px;
                    font-weight: 600;
                    letter-spacing: 0.5px;
                    line-height: 1;
                }

                .natiq-brand:focus-visible {
                    outline: 2px solid ${colors.gold};
                    outline-offset: 6px;
                    border-radius: 4px;
                }

                .surah-card-link {
                    display: block;
                    text-decoration: none;
                    outline: none;
                }

                .surah-card {
                    transition: transform 0.2s ease, border-color 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
                }

                .surah-card-link:hover .surah-card {
                    transform: translateY(-3px);
                    border-color: ${colors.gold};
                    background: ${isDark ? "#1D1B17" : "#F1EBDD"};
                    box-shadow: 0 7px 22px rgba(0, 0, 0, 0.12);
                }

                .surah-card-link:focus-visible .surah-card {
                    outline: 2px solid ${colors.gold};
                    outline-offset: 3px;
                }

                .footer-link {
                    color: ${colors.mutedDark};
                    text-decoration: none;
                    transition: color 0.2s ease;
                }

                .footer-link:hover {
                    color: ${colors.goldLight};
                }

                .last-read-close {
                    opacity: 0 !important;
                    visibility: hidden !important;
                    transition: opacity 0.2s ease, visibility 0.2s ease !important;
                }

                .last-read-card:hover .last-read-close {
                    opacity: 1 !important;
                    visibility: visible !important;
                }

                @media (max-width: 480px) {
                    .last-read-close {
                        opacity: 1 !important;
                        visibility: visible !important;
                    }

                    .natiq-brand img {
                        width: 42px;
                        height: 42px;
                    }

                    .natiq-brand-title {
                        font-size: 24px;
                    }
                }

                .search-footer {
                    flex-direction: column !important;
                    gap: 18px;
                    align-items: center !important;
                }

                .footer-links {
                    gap: 18px !important;
                    flex-wrap: wrap;
                    justify-content: center;
                }
            `}</style>

            <Container maxWidth="900px" style={{ minHeight: "100vh", padding: "20px", boxSizing: "border-box", background: "transparent" }}>

                <header className="natiq-header">
                    <Link to="/search" className="natiq-brand" aria-label="Natiq Quran Home">
                        <img src={logo} alt="Natiq" />
                        <span className="natiq-brand-title" style={{ fontFamily: "Amiri, serif", fontSize: "35px" }}>Natiq</span>
                    </Link>
                </header>

                <Card style={{ width: "100%", maxWidth: "600px", margin: "0 auto 38px", padding: "9px", boxSizing: "border-box", border: `1px solid ${colors.border}`, borderRadius: "14px", background: colors.surface, boxShadow: "0 8px 30px rgba(0, 0, 0, 0.12)" }}>
                    <SearchBar surahs={surahs} onSearch={handleSearchResult} />
                </Card>

                <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "20px" }}>
                    <Link to="/bookmarks" style={{ display: "inline-flex", alignItems: "center", gap: "9px", padding: "10px 15px", border: `1px solid ${colors.border}`, borderRadius: "10px", background: colors.surface, color: colors.goldLight, textDecoration: "none", fontSize: "13px", fontWeight: 600 }}>
                        <Material icon="bookmark" />
                        <span>Bookmarks</span>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minWidth: "22px", height: "22px", padding: "0 5px", borderRadius: "7px", background: isDark ? "#332D22" : "#EEE7D9", color: colors.goldLight, fontSize: "11px" }}>
                            {bookmarkCount}
                        </span>
                    </Link>
                </div>

                {lastRead && lastReadSurah && (
                    <Card className="last-read-card" style={{ width: "100%", marginBottom: "30px", padding: "16px 18px", boxSizing: "border-box", border: `1px solid ${colors.border}`, borderRadius: "13px", background: isDark ? "#1C1A16" : "#F1EBDD" }}>
                        <div style={{ position: "relative", height: "30px", marginBottom: "12px" }}>
                            <Span style={{ position: "absolute", left: 0, top: "50%", transform: "translateY(-50%)", color: colors.goldLight, fontSize: "11px", fontWeight: 700, letterSpacing: "1.2px", whiteSpace: "nowrap" }}>
                                CONTINUE READING
                            </Span>
                            <div style={{ position: "absolute", right: 0, top: "50%", transform: "translateY(-50%)", width: "30px", height: "30px" }}>
                                <Button type="button" onClick={handleCloseLastRead} aria-label="Close continue reading" title="Dismiss" className="last-read-close" style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "30px", height: "30px", minWidth: "30px", padding: 0, border: `1px solid ${colors.border}`, borderRadius: "50%", background: isDark ? "#25221C" : "#EAE3D5", color: colors.mutedDark, fontSize: "16px", cursor: "pointer" }}>
                                    <Material icon="close" />
                                </Button>
                            </div>
                        </div>

                        <Link to={`/surah/u${lastReadSurah.number}#ayah-${lastRead.ayahNumber}`} style={{ display: "flex", flexDirection: "row", direction: "ltr", alignItems: "center", justifyContent: "space-between", gap: "12px", width: "100%", textDecoration: "none" }}>
                            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "7px", direction: "ltr", minWidth: 0 }}>
                                <P style={{ margin: 0, color: colors.text, fontSize: "16px", fontWeight: 600 }}>
                                    {lastReadSurah.names?.[0]?.transliteration || "Surah"}
                                </P>
                                <Span style={{ color: colors.mutedDark, fontSize: "12px" }}>
                                    Ayah {lastRead.ayahNumber}
                                </Span>
                            </div>
                            <div style={{ width: "38px", height: "38px", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${colors.border}`, borderRadius: "50%", color: colors.gold, fontSize: "19px" }}>
                                <Material icon="arrow_circle_right" />
                            </div>
                        </Link>
                    </Card>
                )}

                <div style={{ display: "flex", flexDirection: "row", direction: "ltr", alignItems: "center", gap: "12px", width: "100%", marginBottom: "14px" }}>
                    <div style={{ width: "3px", height: "20px", flexShrink: 0, borderRadius: "4px", background: colors.gold }} />
                    <P style={{ margin: 0, color: colors.text }}>Surahs List</P>
                    <Span style={{ marginLeft: "auto", color: colors.mutedDark }}>
                        {filteredSurahs.length} Surahs
                    </Span>
                </div>

                <Hr />

                {filteredSurahs.length > 0 ? (
                    <div style={{ display: "grid", direction: "ltr", gridAutoFlow: "row", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "13px", width: "100%", marginTop: "20px" }}>
                        {filteredSurahs.map((surahItem) => {
                            const arabicName = surahItem.names?.[0]?.name || "";
                            const transliteration = surahItem.names?.[0]?.transliteration || "";
                            const translation = surahItem.names?.[0]?.translation || "";

                            return (
                                <Link key={surahItem.id} to={`/surah/u${surahItem.number}`} state={{ surah: surahItem }} className="surah-card-link">
                                    <Card className="surah-card" style={{ display: "flex", flexDirection: "row", direction: "ltr", alignItems: "center", gap: "12px", width: "100%", minHeight: "78px", boxSizing: "border-box", border: `1px solid ${colors.border}`, borderRadius: "12px", background: colors.surface, padding: "11px 14px", color: colors.text }}>
                                        <div dir="ltr" style={{ display: "flex", direction: "ltr", width: "40px", height: "40px", flexShrink: 0, alignItems: "center", justifyContent: "center", border: `1px solid ${colors.border}`, borderRadius: "10px", background: isDark ? "#211F1A" : "#EEE7D9", color: colors.gold, fontSize: "14px", fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
                                            {surahItem.number}
                                        </div>

                                        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-start", gap: "5px", flex: 1, minWidth: 0 }}>
                                            <Span style={{ fontFamily: "Lora, serif", fontWeight: 600, color: colors.text, direction: "ltr", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "100%" }}>
                                                {transliteration}
                                            </Span>
                                            <Span style={{ fontSize: "11px", color: colors.mutedDark, direction: "ltr", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "100%" }}>
                                                {translation}
                                            </Span>
                                        </div>

                                        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", justifyContent: "center", gap: "5px", flexShrink: 0, direction: "rtl" }}>
                                            <Span variant="body5" style={{ fontFamily: "Hafs, serif", fontWeight: 600, color: colors.goldLight }}>
                                                {arabicName}
                                            </Span>
                                            <P variant="span" style={{ margin: 0, borderRadius: "6px", border: `1px solid ${colors.border}`, background: isDark ? "#211F1A" : "#EEE7D9", padding: "3px 8px", fontSize: "10px", color: colors.muted }}>
                                                {surahItem.period}
                                            </P>
                                        </div>
                                    </Card>
                                </Link>
                            );
                        })}
                    </div>
                ) : (
                    <P variant="body4" style={{ padding: "40px 12px", textAlign: "center", color: colors.muted }}>
                        No surahs found.
                    </P>
                )}

                <FooterSearch borderColor={colors.border} isDark={isDark} />
            </Container>
        </div>
    );
}

export default Search;