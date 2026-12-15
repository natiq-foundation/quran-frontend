import { useEffect, useState, useRef } from "react";
import {
    client,
    ayahsList,
    surahsList,
    translationsAyahsList,
    type Ayah,
    type AyahTranslation,
    type Surah,
} from "@ntq/sdk";
import { Material } from "@yakad/symbols";
import { P, Span, Button, useTheme, H6 } from "@yakad/ui";
import { Link, useParams, useLocation } from "react-router-dom";
import { useOptions } from "@/context/optionsContext";
import type { BookmarkItem } from "@/context/optionsContext";
import AyahBox, { type ReadingSize } from "./ayah";
import Bookmark from "@/components/features/Bookmark/Bookmark";
import TranslationSkeleton from "@/components/ui/TranslationSkeleton/TranslationSkeleton";
import "@/components/ui/TranslationSkeleton/TranslationSkeleton.css";
import OptionsSetting from "@/components/features/Options/OptionsSetting";
import Loading from "@/components/ui/Loading/Loading";

client.setConfig({ baseURL: import.meta.env.VITE_API_BASE_URL });

type LastRead = {
    surahId: string;
    ayahNumber: number;
};

type AyahTranslationDisplayProps = {
    text: string;
    readingSize: ReadingSize;
    isRtl?: boolean;
    variant?: "ayah" | "bismillah";
    color?: string;
    background?: string;
    accentColor?: string;
};

const LAST_READ_KEY = "natiq-last-read";
const PAGE_SIZE = 200;

const readingStyles = {
    small: { fontSize: "15px", lineHeight: 2 },
    medium: { fontSize: "17px", lineHeight: 2.1 },
    large: { fontSize: "20px", lineHeight: 2.2 },
};

function AyahTranslationDisplay({ text, readingSize, isRtl = false, variant = "ayah", color = "#F4EFE4", background = "transparent", accentColor = "#C5A66B" }: AyahTranslationDisplayProps) {
    const currentStyle = readingStyles[readingSize];
    const isBismillah = variant === "bismillah";

    return (
        <div dir={isRtl ? "rtl" : "ltr"} style={{ marginTop: isBismillah ? "18px" : "0", padding: isBismillah ? "12px 16px" : "14px 16px", background: isBismillah ? "transparent" : background, borderRadius: "0", borderRight: !isBismillah && isRtl ? `2px solid ${accentColor}` : "none", borderLeft: !isBismillah && !isRtl ? `2px solid ${accentColor}` : "none", color, fontSize: currentStyle.fontSize, lineHeight: currentStyle.lineHeight, fontWeight: 400, textAlign: isBismillah ? "center" : "justify", wordBreak: "normal", overflowWrap: "break-word", letterSpacing: isRtl ? "0" : "0.1px", transition: "font-size 0.2s ease" }}>
            {text}
        </div>
    );
}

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
            ayahNumber: value.ayahNumber,
        };
    } catch {
        return null;
    }
}

function getTranslationForAyah(translations: AyahTranslation[], ayahItem: Ayah, index: number): AyahTranslation | undefined {
    const matchedTranslation = translations.find((translation) => {
        const record = translation as unknown as Record<string, unknown>;

        const nestedAyah = typeof record.ayah === "object" && record.ayah !== null
            ? record.ayah as Record<string, unknown>
            : undefined;

        const relatedAyahId = record.ayah_id ?? record.ayahId ?? nestedAyah?.id;

        if (relatedAyahId !== undefined && relatedAyahId !== null) {
            return String(relatedAyahId) === String(ayahItem.id);
        }

        const relatedAyahNumber = record.ayah_number ?? record.ayahNumber ?? nestedAyah?.number;

        if (relatedAyahNumber !== undefined && relatedAyahNumber !== null) {
            return Number(relatedAyahNumber) === ayahItem.number;
        }

        return false;
    });

    return matchedTranslation ?? translations[index];
}

function SurahPage() {
    const { id } = useParams();
    const location = useLocation();

    const [options, setOptions] = useOptions();
    const bookmarks = options.bookmarks ?? [];

    const { resolvedTheme } = useTheme();
    const isDark = resolvedTheme === "dark";

    const colors = {
        background: isDark ? "#101010" : "#F7F5F0",
        surface: isDark ? "#181818" : "#FFFFFF",
        surfaceLight: isDark ? "#211F1A" : "#EEE7D9",
        border: isDark ? "#332D22" : "#E3D9C5",
        gold: "#C5A66B",
        goldLight: isDark ? "#E2CC9B" : "#80602D",
        text: isDark ? "#F4EFE4" : "#29251E",
        muted: isDark ? "#D0C7B8" : "#625B50",
        mutedDark: isDark ? "#B8B0A0" : "#70685D",
        danger: isDark ? "#E69A91" : "#B42318",
    };

    const surahNumber = id?.startsWith("u") ? Number(id.slice(1)) : null;
    const isNumberUrl = surahNumber !== null && Number.isInteger(surahNumber) && surahNumber >= 1 && surahNumber <= 114;

    const [readingSize, setReadingSize] = useState<ReadingSize>("medium");

    const [ayah, setAyah] = useState<Ayah[]>([]);
    const [loadingAyah, setLoadingAyah] = useState(true);
    const [errorAyah, setErrorAyah] = useState("");

    const [textTranslation, setTextTranslation] = useState<AyahTranslation[]>([]);
    const [loadingTranslation, setLoadingTranslation] = useState(false);
    const [translationError, setTranslationError] = useState("");

    const [loadedTranslationKey, setLoadedTranslationKey] = useState<string | null>(null);
    const activeTranslationKey = useRef<string | null>(null);
    const requestedTranslationKey = useRef<string | null>(null);
    const translationCache = useRef(new Map<string, AyahTranslation[]>());

    const [showSurahInfo, setShowSurahInfo] = useState(false);
    const [showScrollTop, setShowScrollTop] = useState(false);
    const [lastRead, setLastRead] = useState<LastRead | null>(getLastRead);

    const surahInfo = location.state?.surah as Surah | undefined;

    const [surahFromApi, setSurahFromApi] = useState<Surah | null>(null);
    const [loadedSurahRouteId, setLoadedSurahRouteId] = useState<string | null>(null);

    const currentRouteSurah = isNumberUrl
        ? loadedSurahRouteId === id
            ? surahFromApi
            : surahInfo?.number === surahNumber
                ? surahInfo
                : null
        : null;

    const currentSurahId = isNumberUrl
        ? currentRouteSurah?.id ? String(currentRouteSurah.id) : undefined
        : id;

    const firstAyah = ayah[0];
    const surah = currentRouteSurah ?? surahInfo ?? surahFromApi ?? firstAyah?.surah;

    const surahName = surah?.names?.[0]?.name ?? "Surah";
    const surahEnglishName = surah?.names?.[0]?.translation ?? "";
    const surahPronunciation = surah?.names?.[0]?.pronunciation ?? "";
    const bismillah = surah?.bismillah;

    const showBismillah = surah?.number !== 9 && bismillah?.is_ayah === false && Boolean(bismillah?.text);
    const showTranslation = Boolean(options.translation) && options.showTranslation !== false;

    // Add or remove an ayah bookmark
    const handleToggleBookmark = (item: Ayah) => {
        if (!currentSurahId || !surah) return;

        const ayahId = String(item.id);

        const isBookmarked = bookmarks.some(
            (bookmark) => bookmark.ayahId === ayahId
        );

        setOptions((previous) => ({
            ...previous,
            bookmarks: isBookmarked
                ? (previous.bookmarks ?? []).filter(
                    (bookmark) => bookmark.ayahId !== ayahId
                )
                : [
                    ...(previous.bookmarks ?? []),
                    {
                        ayahId,
                        surahId: currentSurahId,
                        surahNumber: surah.number,
                        surahName,
                        ayahNumber: item.number,
                        ayahText: item.text,
                        createdAt: Date.now(),
                    } satisfies BookmarkItem,
                ],
        }));
    };

    useEffect(() => {
        if (!surah || !currentSurahId) return;

        const origin = window.location.origin;
        const canonicalUrl = new URL(window.location.pathname, origin).href;
        const siteName = "Natiq";
        const surahTitle = surahPronunciation || surahEnglishName || `Surah ${surah.number}`;
        const surahMeaning = surahEnglishName && surahPronunciation ? ` (${surahEnglishName})` : "";
        const title = `${surahTitle}${surahMeaning} | Read Surah ${surah.number} Online | Quran & Translation | Natiq`;
        const description = `Read Surah ${surahTitle}${surahMeaning} (${surah.number}) of the Holy Quran online. Explore its complete Arabic text, all ${surah.number_of_ayahs} verses, and available translations in a clear, accessible reading experience with Natiq.`;

        document.title = title;

        const setMeta = (attribute: "name" | "property", key: string, content: string) => {
            let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);

            if (!element) {
                element = document.createElement("meta");
                element.setAttribute(attribute, key);
                document.head.appendChild(element);
            }

            element.content = content;
        };

        setMeta("name", "description", description);
        setMeta("name", "robots", "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1");
        setMeta("name", "googlebot", "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1");

        setMeta("property", "og:type", "article");
        setMeta("property", "og:site_name", siteName);
        setMeta("property", "og:title", title);
        setMeta("property", "og:description", description);
        setMeta("property", "og:url", canonicalUrl);
        setMeta("property", "og:locale", "en_US");
        setMeta("property", "article:section", "The Holy Quran");

        setMeta("name", "twitter:card", "summary");
        setMeta("name", "twitter:title", title);
        setMeta("name", "twitter:description", description);

        let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');

        if (!canonical) {
            canonical = document.createElement("link");
            canonical.rel = "canonical";
            document.head.appendChild(canonical);
        }

        canonical.href = canonicalUrl;

        const schema = {
            "@context": "https://schema.org",
            "@graph": [
                {
                    "@type": "WebSite",
                    "@id": `${origin}/#website`,
                    name: siteName,
                    url: `${origin}/`,
                    inLanguage: "en",
                },
                {
                    "@type": "WebPage",
                    "@id": `${canonicalUrl}#webpage`,
                    url: canonicalUrl,
                    name: title,
                    description,
                    inLanguage: "en",
                    isPartOf: { "@id": `${origin}/#website` },
                    about: {
                        "@type": "Thing",
                        name: "The Holy Quran",
                        alternateName: ["Quran", "Koran", "Al-Quran"],
                    },
                    mainEntity: {
                        "@type": "Chapter",
                        "@id": `${canonicalUrl}#surah`,
                        name: `Surah ${surahTitle}${surahMeaning}`,
                        alternateName: surahName,
                        position: surah.number,
                        inLanguage: "ar",
                        isPartOf: {
                            "@type": "Book",
                            name: "The Holy Quran",
                            alternateName: ["Quran", "Al-Quran"],
                            inLanguage: "ar",
                        },
                    },
                },
                {
                    "@type": "BreadcrumbList",
                    "@id": `${canonicalUrl}#breadcrumb`,
                    itemListElement: [
                        { "@type": "ListItem", position: 1, name: "Home", item: `${origin}/` },
                        { "@type": "ListItem", position: 2, name: "Surahs", item: `${origin}/search` },
                        { "@type": "ListItem", position: 3, name: `Surah ${surahTitle}`, item: canonicalUrl },
                    ],
                },
            ],
        };

        let script = document.getElementById("surah-schema") as HTMLScriptElement | null;

        if (!script) {
            script = document.createElement("script");
            script.id = "surah-schema";
            script.type = "application/ld+json";
            document.head.appendChild(script);
        }

        script.textContent = JSON.stringify(schema);

        return () => {
            document.getElementById("surah-schema")?.remove();
        };
    }, [currentSurahId, surah?.id, surah?.number, surah?.number_of_ayahs, surahName, surahEnglishName, surahPronunciation]);

    useEffect(() => {
        let cancelled = false;

        async function getSurahInfo() {
            if (!id) return;

            if (surahInfo && (!isNumberUrl || Number(surahInfo.number) === surahNumber)) {
                setSurahFromApi(surahInfo);
                setLoadedSurahRouteId(id);
                return;
            }

            try {
                const response = await surahsList({ query: { rasm_ol_mushaf: "u" } });

                if (response.error) throw new Error("Failed to fetch surah information.");

                const selectedSurah = response.data?.find((item) =>
                    isNumberUrl ? Number(item.number) === surahNumber : String(item.id) === id
                );

                if (!selectedSurah) throw new Error("Surah not found.");

                if (!cancelled) {
                    setSurahFromApi(selectedSurah);
                    setLoadedSurahRouteId(id);
                }
            } catch (error) {
                if (!cancelled) {
                    console.error("Surah information error:", error);

                    if (isNumberUrl) {
                        setErrorAyah("Surah not found.");
                        setLoadingAyah(false);
                    }
                }
            }
        }

        getSurahInfo();

        return () => {
            cancelled = true;
        };
    }, [id, surahInfo, isNumberUrl, surahNumber]);

    const handleAyahClick = (ayahNumber: number) => {
        if (!currentSurahId) return;

        const isSameAyah = lastRead?.surahId === currentSurahId && lastRead?.ayahNumber === ayahNumber;

        if (isSameAyah) {
            try {
                localStorage.removeItem(LAST_READ_KEY);
            } catch {}

            setLastRead(null);
            window.dispatchEvent(new Event("natiq-last-read-change"));
            return;
        }

        const newLastRead: LastRead = { surahId: currentSurahId, ayahNumber };

        try {
            localStorage.setItem(LAST_READ_KEY, JSON.stringify(newLastRead));
        } catch {}

        setLastRead(newLastRead);
        window.dispatchEvent(new Event("natiq-last-read-change"));
    };

    useEffect(() => {
        let cancelled = false;

        async function getAyahs() {
            if (!id) {
                setAyah([]);
                setLoadingAyah(false);
                return;
            }

            if (isNumberUrl && !currentSurahId) {
                setLoadingAyah(true);
                return;
            }

            if (!currentSurahId) {
                setAyah([]);
                setLoadingAyah(false);
                return;
            }

            try {
                setAyah([]);
                setErrorAyah("");
                setLoadingAyah(true);

                const allAyahs: Ayah[] = [];
                const receivedIds = new Set<string>();
                let offset = 0;

                while (!cancelled) {
                    const response = await ayahsList({
                        query: {
                            surah_id: currentSurahId,
                            limit: PAGE_SIZE,
                            offset,
                            ordering: "asc",
                        },
                    });

                    if (response.error) throw new Error(`Failed to fetch ayahs at offset ${offset}.`);

                    const page = response.data ?? [];
                    if (page.length === 0) break;

                    const newAyahs = page.filter((item) => {
                        const itemId = String(item.id);
                        if (receivedIds.has(itemId)) return false;
                        receivedIds.add(itemId);
                        return true;
                    });

                    allAyahs.push(...newAyahs);

                    if (page.length < PAGE_SIZE || newAyahs.length === 0) break;
                    offset += page.length;
                }

                allAyahs.sort((a, b) => a.number - b.number);

                if (!cancelled) setAyah(allAyahs);
            } catch (error: unknown) {
                if (!cancelled) {
                    setErrorAyah(error instanceof Error ? error.message : "An unknown error occurred.");
                }
            } finally {
                if (!cancelled) setLoadingAyah(false);
            }
        }

        window.scrollTo(0, 0);
        getAyahs();

        return () => {
            cancelled = true;
        };
    }, [id, currentSurahId, isNumberUrl]);

    useEffect(() => {
        if (!loadingAyah) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [loadingAyah]);

    useEffect(() => {
        const key = currentSurahId && options.translation
            ? `${currentSurahId}:${options.translation}`
            : null;

        activeTranslationKey.current = key;

        if (!key) {
            setLoadingTranslation(false);
            setTranslationError("");
            setTextTranslation([]);
            return;
        }

        if (!showTranslation) {
            setLoadingTranslation(false);
            return;
        }

        const cached = translationCache.current.get(key);

        if (cached) {
            setTextTranslation(cached);
            setLoadedTranslationKey(key);
            setLoadingTranslation(false);
            setTranslationError("");
            return;
        }

        if (loadedTranslationKey === key) {
            setLoadingTranslation(false);
            return;
        }

        if (requestedTranslationKey.current === key) return;

        requestedTranslationKey.current = key;

        async function getTranslation() {
            try {
                setTextTranslation([]);
                setTranslationError("");
                setLoadingTranslation(true);

                const allTranslations: AyahTranslation[] = [];
                let offset = 0;

                while (true) {
                    const response = await translationsAyahsList({
                        path: { id: String(options.translation) },
                        query: {
                            surah_id: currentSurahId!,
                            limit: PAGE_SIZE,
                            offset,
                            ordering: "asc",
                        },
                    });

                    if (response.error) throw new Error(`Failed to fetch translations at offset ${offset}.`);

                    const page = response.data ?? [];
                    if (page.length === 0) break;

                    allTranslations.push(...page);

                    if (page.length < PAGE_SIZE) break;
                    offset += page.length;
                }

                if (key && activeTranslationKey.current === key) {
                    translationCache.current.set(key, allTranslations);
                    setTextTranslation(allTranslations);
                    setLoadedTranslationKey(key);
                }
            } catch (error) {
                if (activeTranslationKey.current === key) {
                    setTranslationError(error instanceof Error ? error.message : "Translation error.");
                }
            } finally {
                if (requestedTranslationKey.current === key) requestedTranslationKey.current = null;
                if (activeTranslationKey.current === key) setLoadingTranslation(false);
            }
        }

        getTranslation();
    }, [currentSurahId, options.translation, showTranslation, loadedTranslationKey]);

    useEffect(() => {
        const handleScroll = () => {
            const scrollTop = window.scrollY;
            const windowHeight = window.innerHeight;
            const documentHeight = document.documentElement.scrollHeight;
            setShowScrollTop(scrollTop + windowHeight >= documentHeight - 10);
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        window.addEventListener("resize", handleScroll);
        handleScroll();

        return () => {
            window.removeEventListener("scroll", handleScroll);
            window.removeEventListener("resize", handleScroll);
        };
    }, []);

    useEffect(() => {
        if (!currentSurahId || loadingAyah || ayah.length === 0 || !lastRead || lastRead.surahId !== currentSurahId) return;

        document.getElementById(`ayah-${lastRead.ayahNumber}`)?.scrollIntoView({
            behavior: "smooth",
            block: "center",
        });
    }, [currentSurahId, ayah.length, loadingAyah, lastRead]);

    return (
        <main style={{ minHeight: "100vh", width: "100%", boxSizing: "border-box", padding: "24px 18px 80px", color: colors.text, background: `radial-gradient(ellipse at 50% 0%, rgba(197, 166, 107, 0.075), transparent 42%), ${colors.background}` }}>
            <div style={{ width: "100%", maxWidth: "820px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "30px" }}>
                <header style={{ display: "flex", flexDirection: "row", direction: "ltr", alignItems: "center", justifyContent: "space-between", gap: "12px", paddingBottom: "16px", borderBottom: `1px solid ${colors.border}` }}>
                    <Link to="/search" style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: "6px", direction: "ltr", textDecoration: "none", color: colors.text }}>
                        <Material icon="arrow_back" />
                        Back to Surahs
                    </Link>

                    <div style={{ direction: "rtl" }}>
                        <OptionsSetting readingSize={readingSize} onReadingSizeChange={setReadingSize} />
                    </div>
                </header>

                {surah && (
                    <section className="royal-header" style={{ position: "relative", overflow: "hidden", border: `1px solid ${colors.border}`, borderRadius: "22px", background: isDark ? "linear-gradient(145deg, #211F1A 0%, #181818 48%, #101010 100%)" : "linear-gradient(145deg, #FFFFFF 0%, #F7F3EA 55%, #EEE7D9 100%)", boxShadow: isDark ? "0 18px 50px rgba(0,0,0,0.25)" : "0 18px 50px rgba(80,60,20,0.07)" }}>
                        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: isDark ? 0.7 : 0.45, backgroundImage: "repeating-linear-gradient(45deg, transparent, transparent 17px, rgba(197,166,107,0.045) 17px, rgba(197,166,107,0.045) 18px), repeating-linear-gradient(-45deg, transparent, transparent 17px, rgba(197,166,107,0.045) 17px, rgba(197,166,107,0.045) 18px)" }} />
                        <div style={{ position: "absolute", top: "-105px", right: "-75px", width: "230px", height: "230px", border: "1px solid rgba(197,166,107,0.18)", borderRadius: "50%", pointerEvents: "none" }} />
                        <div style={{ position: "absolute", top: "-75px", right: "-45px", width: "170px", height: "170px", border: "1px solid rgba(197,166,107,0.13)", borderRadius: "50%", pointerEvents: "none" }} />

                        <div style={{ position: "relative", padding: "32px 22px 28px" }}>
                            <div style={{ display: "grid", gridTemplateColumns: "40px minmax(0, 1fr) 55px", alignItems: "center", gap: "10px" }}>
                                <Button type="button" onClick={() => setShowSurahInfo((previous) => !previous)} aria-label="Show surah information" aria-expanded={showSurahInfo} style={{ width: "40px", height: "40px", padding: 0, display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${colors.border}`, borderRadius: "50%", background: "transparent", color: colors.gold, transform: showSurahInfo ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.3s ease" }}>
                                    <Material icon="arrow_drop_down" />
                                </Button>

                                <div style={{ minWidth: 0, textAlign: "center" }}>
                                    <h1 style={{ margin: 0, color: colors.goldLight, fontFamily: "Hafs, serif", fontSize: "clamp(34px, 6vw, 46px)", fontWeight: 500, lineHeight: 1.8 }}>{surahName}</h1>
                                    <Span style={{ display: "block", marginTop: "8px", color: colors.gold, fontSize: "13px", fontWeight: 500, letterSpacing: "0.7px" }}>{surahPronunciation}</Span>
                                    <Span style={{ display: "block", marginTop: "5px", color: colors.muted, fontSize: "13px", letterSpacing: "0.3px" }}>{surahEnglishName}</Span>
                                    <div style={{ width: "52px", height: "2px", margin: "15px auto 0", borderRadius: "10px", background: `linear-gradient(90deg, transparent, ${colors.gold}, transparent)` }} />
                                </div>

                                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "7px" }}>
                                    <Span style={{ color: colors.mutedDark, fontSize: "10px", letterSpacing: "1.5px" }}>SURAH</Span>
                                    <strong style={{ color: colors.gold, fontSize: "28px", fontWeight: 500, lineHeight: 1.2, fontVariantNumeric: "tabular-nums" }}>{String(surah.number).padStart(2, "0")}</strong>
                                </div>
                            </div>

                            {showSurahInfo && (
                                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "12px", marginTop: "27px", paddingTop: "22px", borderTop: `1px solid ${colors.border}` }}>
                                    <div style={{ padding: "15px 10px", borderRadius: "12px", background: colors.surfaceLight, textAlign: "center" }}>
                                        <Span style={{ display: "block", color: colors.mutedDark, fontSize: "10px", letterSpacing: "1px" }}>TOTAL AYAHS</Span>
                                        <P variant="caption" style={{ marginTop: "7px", color: colors.goldLight }}>{surah.number_of_ayahs}</P>
                                    </div>
                                    <div style={{ padding: "15px 10px", borderRadius: "12px", background: colors.surfaceLight, textAlign: "center" }}>
                                        <Span style={{ display: "block", color: colors.mutedDark, fontSize: "10px", letterSpacing: "1px" }}>REVELATION</Span>
                                        <P variant="caption" style={{ marginTop: "7px", color: colors.goldLight }}>{surah.period}</P>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div style={{ height: "2px", background: "linear-gradient(90deg, transparent, #C5A66B, transparent)" }} />
                    </section>
                )}

                {loadingAyah && <div className="-mt-40"><Loading text="Loading Surah..." /></div>}

                {errorAyah && (
                    <div role="alert" style={{ padding: "20px", border: `1px solid ${colors.border}`, borderRadius: "12px", color: colors.danger, backgroundColor: colors.surface, textAlign: "center" }}>
                        {errorAyah}
                    </div>
                )}

                {!loadingAyah && !errorAyah && surah && (
                    <>
                        {translationError && (
                            <div role="alert" style={{ padding: "14px", color: colors.danger, fontSize: "13px", textAlign: "center" }}>{translationError}</div>
                        )}

                        <section style={{ display: "flex", flexDirection: "column" }}>
                            {showBismillah && (
                                <div dir="rtl" style={{ padding: "20px 8px 30px", textAlign: "center", borderBottom: `1px solid ${colors.border}` }}>
                                    <div style={{ color: colors.goldLight, fontFamily: "Hafs, serif", fontSize: readingSize === "small" ? "29px" : readingSize === "medium" ? "34px" : "40px", lineHeight: 2.3, transition: "font-size 0.2s ease" }}>{bismillah.text}</div>

                                    {showTranslation && (
                                        loadingTranslation ? (
                                            <TranslationSkeleton isRtl={options.languageIsRtl} variant="bismillah" />
                                        ) : !translationError ? (
                                            <AyahTranslationDisplay text={textTranslation[0]?.bismillah ?? "Translation not found."} readingSize={readingSize} isRtl={options.languageIsRtl} variant="bismillah" color={colors.muted} />
                                        ) : null
                                    )}
                                </div>
                            )}

                            {ayah.map((item, index) => {
                                const isLastRead = lastRead?.surahId === currentSurahId && lastRead?.ayahNumber === item.number;
                                const translation = getTranslationForAyah(textTranslation, item, index);

                                const isBookmarked = bookmarks.some(
                                    (bookmark) => bookmark.ayahId === String(item.id)
                                );

                                return (
                                    <article key={item.id} id={`ayah-${item.number}`} style={{ padding: readingSize === "small" ? "20px 6px" : readingSize === "medium" ? "30px 6px" : "40px 6px", borderBottom: `1px solid ${colors.border}`, scrollMarginTop: "30px", transition: "padding 0.2s ease" }}>
                                        <div className="ayah-theme">
                                           <div style={{ display: "flex", justifyContent: "flex-start", alignItems: "center", marginBottom: "10px" }}>
                                                <Bookmark
                                                    isBookmarked={isBookmarked}
                                                    onToggle={() => handleToggleBookmark(item)}
                                                    ayahNumber={item.number}
                                                />
                                            </div>

                                            <AyahBox data={item} isLastRead={isLastRead} onClick={() => handleAyahClick(item.number)} readingSize={readingSize} />
                                        </div>

                                        {showTranslation && (
                                            <div style={{ marginTop: readingSize === "small" ? "12px" : readingSize === "medium" ? "18px" : "24px", textAlign: "justify" }}>
                                                {loadingTranslation ? (
                                                    <TranslationSkeleton isRtl={options.languageIsRtl} />
                                                ) : !translationError ? (
                                                    <AyahTranslationDisplay text={translation?.text ?? "Translation not found."} readingSize={readingSize} isRtl={options.languageIsRtl} color={colors.muted} background="transparent" accentColor={colors.gold} />
                                                ) : null}
                                            </div>
                                        )}
                                    </article>
                                );
                            })}

                            {ayah.length === 0 && (
                                <div style={{ padding: "35px 15px", color: colors.muted, textAlign: "center" }}>No ayahs found.</div>
                            )}

                            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "14px", margin: "35px auto 10px", padding: "18px 0", width: "100%" }}>
                                <div style={{ flex: 1, maxWidth: "100px", height: "1px", background: `linear-gradient(90deg, transparent, ${colors.gold})` }} />
                                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "7px" }}>
                                    <H6 variant="span" style={{ margin: 0, padding: 0, color: colors.goldLight, fontSize: "11px", fontWeight: 700, letterSpacing: "2px" }}>END OF SURAH</H6>
                                </div>
                                <div style={{ flex: 1, maxWidth: "100px", height: "1px", background: `linear-gradient(90deg, ${colors.gold}, transparent)` }} />
                            </div>

                            <Button type="button" className="surah-scroll-top" aria-label="Back to top" title="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} style={{ color: "#C5A66B", position: "fixed", left: "50%", bottom: "24px", zIndex: 9999, transform: showScrollTop ? "translate(-50%, 0)" : "translate(-50%, 30px)", opacity: showScrollTop ? 1 : 0, visibility: showScrollTop ? "visible" : "hidden", pointerEvents: showScrollTop ? "auto" : "none", transition: "opacity 0.3s ease, transform 0.3s ease, visibility 0.3s ease" }}>
                                <Material icon="arrow_circle_up" size="extraLarge" />
                            </Button>
                        </section>
                    </>
                )}
            </div>
        </main>
    );
}

export default SurahPage;