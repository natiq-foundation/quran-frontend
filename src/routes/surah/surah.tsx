import { useEffect, useState } from "react";

import {
    client,
    ayahsList,
    translationsAyahsList,
    type Ayah,
    type AyahTranslation,
} from "@ntq/sdk";

import { Material } from "@yakad/symbols";
import { P, Span, Button, H2, useTheme } from "@yakad/ui";

import { Link, useParams } from "react-router-dom";
import { useOptions } from "@/context/optionsContext";

import AyahBox from "./ayah";
import OptionsSetting from "@/components/features/Options/OptionsSetting";
import Loading from "@/components/features/Loading/Loading";

client.setConfig({
    baseURL: import.meta.env.VITE_API_BASE_URL,
});

type LastRead = {
    surahId: string;
    ayahNumber: number;
};

const LAST_READ_KEY = "natiq-last-read";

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
        ) {
            return null;
        }

        return {
            surahId: String(value.surahId),
            ayahNumber: value.ayahNumber,
        };
    } catch {
        return null;
    }
}

function SurahPage() {
    const { id } = useParams();
    const [options] = useOptions();
    const { resolvedTheme } = useTheme();

    const isDark = resolvedTheme === "dark";

    const colors = {background: isDark ? "#101010" : "#F7F5F0",surface: isDark ? "#181818" : "#FFFFFF",surfaceLight: isDark ? "#211F1A" : "#EEE7D9",border: isDark ? "#332D22" : "#E3D9C5",gold: "#C5A66B",goldLight: isDark ? "#E2CC9B" : "#80602D",text: isDark ? "#F4EFE4" : "#29251E",muted: isDark ? "#D0C7B8" : "#625B50",mutedDark: isDark ? "#B8B0A0" : "#70685D",danger: isDark ? "#E69A91" : "#B42318",};

    const [ayah, setAyah] = useState<Ayah[]>([]);
    const [loadingAyah, setLoadingAyah] = useState(true);
    const [errorAyah, setErrorAyah] = useState("");

    const [textTranslation, setTextTranslation] = useState<AyahTranslation[]>([]);
    const [loadingTranslation, setLoadingTranslation] = useState(false);
    const [translationError, setTranslationError] = useState("");

    const [showSurahInfo, setShowSurahInfo] = useState(false);
    const [lastRead, setLastRead] = useState<LastRead | null>(getLastRead);

    const firstAyah = ayah[0];
    const surah = firstAyah?.surah;

    const surahName = surah?.names?.[0]?.name ?? "Surah";
    const surahEnglishName = surah?.names?.[0]?.translation ?? "";
    const surahPronunciation = surah?.names?.[0]?.pronunciation ?? "";

    const bismillah = surah?.bismillah;

    const showBismillah = surah?.number !== 9 && bismillah?.is_ayah === false && Boolean(bismillah?.text);

    const showTranslation = Boolean(options.translation) && options.showTranslation !== false;

    const handleAyahClick = (ayahNumber: number) => {
        if (!id) return;

        const isSameAyah = lastRead?.surahId === id && lastRead?.ayahNumber === ayahNumber;

        if (isSameAyah) {
            try {
                localStorage.removeItem(LAST_READ_KEY);
            } catch {}

            setLastRead(null);
            window.dispatchEvent(new Event("natiq-last-read-change"));
            return;
        }

        const newLastRead: LastRead = {
            surahId: id,
            ayahNumber,
        };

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

            try {
                setAyah([]);
                setErrorAyah("");
                setLoadingAyah(true);

                const response = await ayahsList({
                    query: {
                        surah_id: id,
                        limit: 400,
                    },
                });

                if (response.error) {
                    throw new Error("Failed to fetch ayahs.");
                }

                if (!cancelled) {
                    setAyah(response.data ?? []);
                }
            } catch (error: unknown) {
                if (!cancelled) {
                    setErrorAyah(error instanceof Error ? error.message : "An unknown error occurred.");
                }
            } finally {
                if (!cancelled) {
                    setLoadingAyah(false);
                }
            }
        }

        getAyahs();

        return () => {
            cancelled = true;
        };
    }, [id]);

    useEffect(() => {
        let cancelled = false;

        async function getTranslation() {
            if (!id || !options.translation || !showTranslation) {
                setTextTranslation([]);
                setTranslationError("");
                setLoadingTranslation(false);
                return;
            }

            try {
                setTextTranslation([]);
                setTranslationError("");
                setLoadingTranslation(true);

                const response = await translationsAyahsList({
                    path: {
                        id: options.translation,
                    },
                    query: {
                        surah_id: id,
                    },
                });

                if (response.error) {
                    throw new Error("Failed to fetch translations.");
                }

                if (!cancelled) {
                    setTextTranslation(response.data ?? []);
                }
            } catch (error: unknown) {
                if (!cancelled) {
                    setTranslationError(error instanceof Error ? error.message : "Translation error.");
                }
            } finally {
                if (!cancelled) {
                    setLoadingTranslation(false);
                }
            }
        }

        getTranslation();

        return () => {
            cancelled = true;
        };
    }, [id, options.translation, showTranslation]);

    useEffect(() => {
        if (!id || loadingAyah || ayah.length === 0 || !lastRead || lastRead.surahId !== id) return;

        const target = document.getElementById(`ayah-${lastRead.ayahNumber}`);

        target?.scrollIntoView({
            behavior: "smooth",
            block: "center",
        });
    }, [id, ayah.length, loadingAyah, lastRead]);

    return (
        <main style={{ minHeight: "100vh", width: "100%", boxSizing: "border-box", padding: "24px 18px 80px", color: colors.text, background: `radial-gradient(ellipse at 50% 0%, rgba(197, 166, 107, 0.075), transparent 42%), ${colors.background}` }}>
            <div style={{ width: "100%", maxWidth: "820px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "30px" }}>
                <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", paddingBottom: "16px", borderBottom: `1px solid ${colors.border}` }}>
                    <Link to="/search" style={{ display: "inline-flex", alignItems: "center", gap: "9px", color: colors.muted, textDecoration: "none", fontSize: "13px" }}>
                        <Material icon="arrow_back" />
                        Back to Surahs
                    </Link>

                    <OptionsSetting />
                </header>

                {loadingAyah && <Loading text="Loading Surah..." />}

                {errorAyah && (
                    <div role="alert" style={{ padding: "20px", border: `1px solid ${colors.border}`, borderRadius: "12px", color: colors.danger, backgroundColor: colors.surface, textAlign: "center" }}>
                        {errorAyah}
                    </div>
                )}

                {!loadingAyah && !errorAyah && surah && (
                    <>
                        <section style={{ position: "relative", overflow: "hidden", padding: "30px 24px 26px", border: `1px solid ${colors.border}`, borderRadius: "18px", background: isDark ? "linear-gradient(145deg, #181818, #101010 75%)" : "linear-gradient(145deg, #FFFFFF, #F0ECE3 75%)" }}>
                            <div style={{ position: "absolute", top: "-65px", right: "-65px", width: "170px", height: "170px", border: "1px solid rgba(197,166,107,0.10)", borderRadius: "50%", pointerEvents: "none" }} />
                            <div style={{ position: "absolute", top: "-42px", right: "-42px", width: "125px", height: "125px", border: "1px solid rgba(197,166,107,0.08)", borderRadius: "50%", pointerEvents: "none" }} />

                            <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
                                <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                                    <Span variant="caption" style={{ color: colors.mutedDark }}>Surah</Span>
                                    <strong style={{ color: colors.gold, fontSize: "24px", fontWeight: 500 }}>
                                        {String(surah.number).padStart(2, "0")}
                                    </strong>
                                </div>

                                <div style={{ textAlign: "center", flex: 1, minWidth: 0 }}>
                                    <H2 variant="body1" style={{ fontFamily: "Hafs, serif", color: colors.text }}>
                                        {surahName}
                                    </H2>

                                    <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginTop: "9px" }}>
                                        <Span style={{ color: colors.gold }}>{surahPronunciation}</Span>
                                        <Span style={{ color: colors.muted }}>{surahEnglishName}</Span>
                                    </div>

                                    <div style={{ width: "42px", height: "2px", backgroundColor: colors.gold, borderRadius: "10px", margin: "10px auto 0" }} />
                                </div>

                                <Button type="button" onClick={() => setShowSurahInfo(!showSurahInfo)} aria-label="Show surah information" aria-expanded={showSurahInfo} style={{ border: `1px solid ${colors.border}`, borderRadius: "50%", backgroundColor: "transparent", color: colors.gold, transform: showSurahInfo ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.25s" }}>
                                    <Material icon="arrow_drop_down" />
                                </Button>
                            </div>

                            {showSurahInfo && (
                                <div style={{ position: "relative", display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "12px", marginTop: "24px", paddingTop: "20px", borderTop: `1px solid ${colors.border}` }}>
                                    <div style={{ padding: "14px 10px", borderRadius: "12px", backgroundColor: colors.surfaceLight, textAlign: "center" }}>
                                        <P variant="span" style={{ color: colors.mutedDark }}>REVELATION</P>
                                        <P variant="caption" style={{ color: colors.goldLight }}>{surah.period}</P>
                                    </div>

                                    <div style={{ padding: "14px 10px", borderRadius: "12px", backgroundColor: colors.surfaceLight, textAlign: "center" }}>
                                        <P variant="span" style={{ color: colors.mutedDark }}>TOTAL AYAHS</P>
                                        <P variant="caption" style={{ color: colors.goldLight }}>{surah.number_of_ayahs}</P>
                                    </div>
                                </div>
                            )}
                        </section>

                        {showTranslation && loadingTranslation && (
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "14px", padding: "20px", border: `1px solid ${colors.border}`, borderRadius: "12px", background: colors.surface }}>
                                <div className="natiq-loader-ring" style={{ width: "22px", height: "22px", flexShrink: 0, border: "2px solid transparent", borderTopColor: colors.gold, borderRightColor: colors.gold, borderRadius: "50%" }} />
                                <Span style={{ color: colors.muted, fontSize: "13px" }}>Loading translation...</Span>
                            </div>
                        )}

                        {translationError && (
                            <div role="alert" style={{ padding: "14px", color: colors.danger, fontSize: "13px", textAlign: "center" }}>
                                {translationError}
                            </div>
                        )}

                        <section style={{ display: "flex", flexDirection: "column" }}>
                            {showBismillah && (
                                <div dir="rtl" style={{ padding: "20px 8px 30px", textAlign: "center", borderBottom: `1px solid ${colors.border}` }}>
                                    <div style={{ color: colors.goldLight, fontFamily: "Hafs, serif", fontSize: "clamp(29px, 4vw, 38px)", lineHeight: 2.3 }}>
                                        {bismillah.text}
                                    </div>

                                    {showTranslation && !loadingTranslation && !translationError && (
                                        <div dir={options.languageIsRtl ? "rtl" : "ltr"} style={{ marginTop: "14px", color: colors.muted, fontSize: "18px", lineHeight: 2, textAlign: "center" }}>
                                            {textTranslation[0]?.bismillah ?? "Translation not found."}
                                        </div>
                                    )}
                                </div>
                            )}

                            {ayah.map((item, index) => {
                                const isLastRead = lastRead?.surahId === id && lastRead?.ayahNumber === item.number;

                                return (
                                    <article key={item.id} id={`ayah-${item.number}`} style={{ padding: "30px 6px", borderBottom: `1px solid ${colors.border}`, scrollMarginTop: "30px" }}>
                                        <div className="ayah-theme">
                                            <AyahBox data={item} isLastRead={isLastRead} onClick={() => handleAyahClick(item.number)} />
                                        </div>

                                        {showTranslation && !loadingTranslation && !translationError && (
                                            <div dir={options.languageIsRtl ? "rtl" : "ltr"} style={{ marginTop: "18px", padding: "10px 16px", borderRight: options.languageIsRtl ? `2px solid ${colors.gold}` : "none", borderLeft: !options.languageIsRtl ? `2px solid ${colors.gold}` : "none", textAlign: options.languageIsRtl ? "right" : "left" }}>
                                                <P variant="body5" style={{ color: colors.muted, textAlign: "justify" }}>
                                                    {textTranslation[index]?.text ?? "Translation not found."}
                                                </P>
                                            </div>
                                        )}
                                    </article>
                                );
                            })}

                            {ayah.length === 0 && (
                                <div style={{ padding: "35px 15px", color: colors.muted, textAlign: "center" }}>
                                    No ayahs found.
                                </div>
                            )}
                        </section>

                        {ayah.length > 0 && (
                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px", padding: "28px 0 10px" }}>
                                <div style={{ width: "34px", height: "1px", backgroundColor: colors.gold }} />
                                <Span onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} style={{ color: colors.mutedDark, fontSize: "10px", letterSpacing: "2px", cursor: "pointer" }}>
                                    END OF SURAH
                                </Span>
                            </div>
                        )}
                    </>
                )}
            </div>
        </main>
    );
}

export default SurahPage;