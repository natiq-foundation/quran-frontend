
import { useState, useEffect, useCallback } from "react";
import { client, surahsList, type Surah } from "@ntq/sdk";
import { Link } from "react-router-dom";
import {
    Card,
    P,
    Container,
    Span,
    Hr,
    Footer,
    AppBar,
    Button,
    useTheme,
} from "@yakad/ui";
import { Material } from "@yakad/symbols";

import SearchBar from "@/components/features/Search bar/Searchـbar";
import Loading from "@/components/features/Loading/Loading";
import logo from "@/assets/icons/logoicon.svg";

client.setConfig({
    baseURL: import.meta.env.VITE_API_BASE_URL,
});

const LAST_READ_KEY = "natiq-last-read";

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
        ) {
            return null;
        }

        return { surahId: String(value.surahId), ayahNumber: value.ayahNumber };
    } catch {
        return null;
    }
}

function Search() {
    const { resolvedTheme } = useTheme();
    const isDark = resolvedTheme === "dark";

    const colors = {
        surface: isDark ? "#181818" : "#FFFFFF",
        border: isDark ? "#332D22" : "#E3D9C5",
        gold: isDark ? "#C5A66B" : "#8B6B35",
        goldLight: isDark ? "#E2CC9B" : "#80602D",
        text: isDark ? "#F4EFE4" : "#29251E",
        muted: isDark ? "#D0C7B8" : "#625B50",
        mutedDark: isDark ? "#B8B0A0" : "#70685D",
    };

    const pageBackground = {
        width: "100%",
        minHeight: "100vh",
        background: isDark
            ? "radial-gradient(ellipse at 50% 0%, rgba(197, 166, 107, 0.13), transparent 60%), linear-gradient(180deg, #101010 0%, #12110F 100%)"
            : "radial-gradient(ellipse at 50% 0%, rgba(197, 166, 107, 0.10), transparent 60%), linear-gradient(180deg, #F7F5F0 0%, #F0ECE3 100%)",
        backgroundAttachment: "fixed" as const,
    };

    const [surahs, setSurahs] = useState<Surah[]>([]);
    const [filteredSurahs, setFilteredSurahs] = useState<Surah[]>([]);
    const [loadingSurahs, setLoadingSurahs] = useState(false);
    const [errorSurahs, setErrorSurahs] = useState("");

    const [lastRead] = useState<LastRead | null>(getLastRead);

    const getSurahs = useCallback(async () => {
        try {
            setSurahs([]);
            setFilteredSurahs([]);
            setErrorSurahs("");
            setLoadingSurahs(true);

            const response = await surahsList({
                query: {
                    rasm_ol_mushaf: "hafs",
                },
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

    const handleSearchResult = (result: Surah[]) => {
        setFilteredSurahs(result);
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
                <Container
                    maxWidth="900px"
                    style={{
                        minHeight: "100vh",
                        padding: "20px",
                        background: "transparent",
                    }}
                >
                    <Card
                        style={{
                            padding: "24px",
                            border: `1px solid ${colors.border}`,
                            borderRadius: "14px",
                            background: colors.surface,
                        }}
                    >
                        <P
                            style={{
                                marginBottom: "16px",
                                color: isDark ? "#E69A91" : "#B42318",
                            }}
                        >
                            {errorSurahs}
                        </P>

                        <Button
                            onClick={() => void getSurahs()}
                            style={{
                                padding: "9px 18px",
                                border: `1px solid ${colors.border}`,
                                borderRadius: "8px",
                                background: isDark ? "#211F1A" : "#EEE7D9",
                                color: colors.goldLight,
                            }}
                        >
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
                .appbar-actions {
                    position: absolute;
                    inset: 0;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    pointer-events: none;
                }

                .appbar-action {
                    width: 40px;
                    height: 40px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: 1px solid ${colors.border};
                    border-radius: 10px;
                    background: ${colors.surface};
                    color: ${colors.gold};
                    font-size: 21px;
                    cursor: pointer;
                    pointer-events: auto;
                    transition: all 0.2s ease;
                }

                .appbar-action:hover {
                    border-color: ${colors.gold};
                    background: ${isDark ? "#211F1A" : "#EEE7D9"};
                    transform: translateY(-2px);
                }

                .appbar-logo {
                    position: absolute;
                    left: 50%;
                    transform: translateX(-50%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 10px;
                    width: max-content;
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

                @media (max-width: 480px) {
                    .search-footer {
                        flex-direction: column;
                        gap: 18px;
                        align-items: center !important;
                    }

                    .footer-links {
                        gap: 18px !important;
                        flex-wrap: wrap;
                        justify-content: center;
                    }
                }
            `}</style>

            <Container
                maxWidth="900px"
                style={{
                    minHeight: "100vh",
                    padding: "20px",
                    boxSizing: "border-box",
                    background: "transparent",
                }}
            >
                <div style={{ marginBottom: "38px" }}>
                    <AppBar>
                        <div className="appbar-actions">
                            <button
                                type="button"
                                className="appbar-action"
                                aria-label="Bookmarks"
                                title="Bookmarks"
                            >
                                <Material icon="bookmark" />
                            </button>

                            <button
                                type="button"
                                className="appbar-action"
                                aria-label="Settings"
                                title="Settings"
                            >
                                <Material icon="settings" />
                            </button>
                        </div>

                        <div className="appbar-logo">
                            <img
                                src={logo}
                                alt="Natiq Logo"
                                width={52}
                                height={52}
                                className="natiq-logo"
                            />

                            <Span
                                style={{
                                    fontSize: "23px",
                                    fontWeight: 700,
                                    letterSpacing: "0.5px",
                                    color: colors.goldLight,
                                }}
                            >
                                Natiq
                            </Span>
                        </div>
                    </AppBar>
                </div>

                <Card
                    style={{
                        width: "100%",
                        maxWidth: "600px",
                        margin: "0 auto 38px",
                        padding: "9px",
                        boxSizing: "border-box",
                        border: `1px solid ${colors.border}`,
                        borderRadius: "14px",
                        background: colors.surface,
                        boxShadow: "0 8px 30px rgba(0, 0, 0, 0.12)",
                    }}
                >
                    <SearchBar
                        surahs={surahs}
                        onSearch={handleSearchResult}
                    />
                </Card>

                {lastRead && lastReadSurah && (
                    <Card
                        style={{
                            width: "100%",
                            marginBottom: "30px",
                            padding: "17px",
                            boxSizing: "border-box",
                            border: `1px solid ${colors.border}`,
                            borderRadius: "13px",
                            background: isDark ? "#1C1A16" : "#F1EBDD",
                        }}
                    >
                        <Link
                            to={`/surah/${lastRead.surahId}#ayah-${lastRead.ayahNumber}`}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "12px",
                                textDecoration: "none",
                            }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "8px",
                                }}
                            >
                                <Span
                                    style={{
                                        color: colors.goldLight,
                                        fontSize: "11px",
                                        fontWeight: 700,
                                        letterSpacing: "1.2px",
                                    }}
                                >
                                    CONTINUE READING
                                </Span>

                                <P
                                    style={{
                                        margin: 0,
                                        color: colors.text,
                                        fontSize: "16px",
                                        fontWeight: 600,
                                    }}
                                >
                                    {lastReadSurah.names?.[0]?.transliteration || "Surah"}
                                </P>

                                <Span
                                    style={{
                                        color: colors.mutedDark,
                                        fontSize: "12px",
                                    }}
                                >
                                    Ayah {lastRead.ayahNumber}
                                </Span>
                            </div>

                            <div
                                style={{
                                    width: "38px",
                                    height: "38px",
                                    flexShrink: 0,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    border: `1px solid ${colors.border}`,
                                    borderRadius: "50%",
                                    color: colors.gold,
                                    fontSize: "19px",
                                }}
                            >
                                <Material icon="arrow_circle_right" />
                            </div>
                        </Link>
                    </Card>
                )}

                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        marginBottom: "14px",
                    }}
                >
                    <div
                        style={{
                            width: "3px",
                            height: "20px",
                            borderRadius: "4px",
                            background: colors.gold,
                        }}
                    />

                    <P style={{ margin: 0, color: colors.text }}>
                        Surahs List
                    </P>

                    <Span
                        variant="span"
                        style={{
                            marginLeft: "auto",
                            color: colors.mutedDark,
                        }}
                    >
                        {filteredSurahs.length} Surahs
                    </Span>
                </div>

                <Hr />

                {filteredSurahs.length > 0 ? (
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                            gap: "13px",
                            width: "100%",
                            marginTop: "20px",
                        }}
                    >
                        {filteredSurahs.map((surahItem) => {
                            const arabicName = surahItem.names?.[0]?.name || "";
                            const transliteration = surahItem.names?.[0]?.transliteration || "";
                            const pronunciation = surahItem.names?.[0]?.pronunciation || "";
                            const translation = surahItem.names?.[0]?.translation || "";

                            return (
                                <Link
                                    key={surahItem.id}
                                    to={`/surah/${surahItem.id}`}
                                    className="surah-card-link"
                                >
                                    <Card
                                        className="surah-card"
                                        style={{
                                            display: "flex",
                                            flexDirection: "row",
                                            alignItems: "center",
                                            gap: "12px",
                                            width: "100%",
                                            minHeight: "78px",
                                            boxSizing: "border-box",
                                            border: `1px solid ${colors.border}`,
                                            borderRadius: "12px",
                                            background: colors.surface,
                                            padding: "11px 14px",
                                            color: colors.text,
                                        }}
                                    >
                                        <div
                                            style={{
                                                display: "flex",
                                                width: "40px",
                                                height: "40px",
                                                flexShrink: 0,
                                                alignItems: "center",
                                                justifyContent: "center",
                                                border: `1px solid ${colors.border}`,
                                                borderRadius: "10px",
                                                background: isDark ? "#211F1A" : "#EEE7D9",
                                                color: colors.gold,
                                                fontSize: "14px",
                                                fontWeight: 600,
                                            }}
                                        >
                                            {surahItem.number}
                                        </div>

                                        <div
                                            title={pronunciation}
                                            style={{
                                                display: "flex",
                                                flexDirection: "column",
                                                justifyContent: "center",
                                                alignItems: "flex-start",
                                                gap: "5px",
                                                flex: 1,
                                                minWidth: 0,
                                            }}
                                        >
                                            <Span
                                                variant="span"
                                                style={{
                                                    fontFamily: "Lora, serif",
                                                    fontWeight: 600,
                                                    color: colors.text,
                                                    direction: "ltr",
                                                    overflow: "hidden",
                                                    textOverflow: "ellipsis",
                                                    whiteSpace: "nowrap",
                                                    maxWidth: "100%",
                                                }}
                                            >
                                                {transliteration}
                                            </Span>

                                            <Span
                                                style={{
                                                    fontSize: "11px",
                                                    color: colors.mutedDark,
                                                    direction: "ltr",
                                                    overflow: "hidden",
                                                    textOverflow: "ellipsis",
                                                    whiteSpace: "nowrap",
                                                    maxWidth: "100%",
                                                }}
                                            >
                                                {translation}
                                            </Span>
                                        </div>

                                        <div
                                            style={{
                                                display: "flex",
                                                flexDirection: "column",
                                                alignItems: "flex-end",
                                                justifyContent: "center",
                                                gap: "5px",
                                                flexShrink: 0,
                                            }}
                                        >
                                            <Span
                                                variant="body5"
                                                style={{
                                                    fontFamily: "Hafs, serif",
                                                    fontWeight: 600,
                                                    color: colors.goldLight,
                                                }}
                                            >
                                                {arabicName}
                                            </Span>

                                            <P
                                                variant="span"
                                                style={{
                                                    margin: 0,
                                                    borderRadius: "6px",
                                                    border: `1px solid ${colors.border}`,
                                                    background: isDark ? "#211F1A" : "#EEE7D9",
                                                    padding: "3px 8px",
                                                    fontSize: "10px",
                                                    color: colors.muted,
                                                }}
                                            >
                                                {surahItem.period}
                                            </P>
                                        </div>
                                    </Card>
                                </Link>
                            );
                        })}
                    </div>
                ) : (
                    <P
                        variant="body4"
                        style={{
                            padding: "40px 12px",
                            textAlign: "center",
                            color: colors.muted,
                        }}
                    >
                        No surahs found.
                    </P>
                )}

                <Footer
                    className="search-footer"
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        width: "100%",
                        marginTop: "40px",
                        padding: "22px 0",
                        borderTop: `1px solid ${colors.border}`,
                        boxSizing: "border-box",
                    }}
                >
                    <Link to="/privacy-policy" className="footer-link" style={{ fontSize: "13px" }}>
                        Privacy Policy
                    </Link>

                    <div
                        className="footer-links"
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "24px",
                        }}
                    >
                        <Link to="/blog" className="footer-link" style={{ fontSize: "13px" }}>
                            Blog
                        </Link>

                        <a href="mailto:sponsor@example.com" className="footer-link" style={{ fontSize: "13px" }}>
                            Sponsor
                        </a>

                        <a
                            href="https://github.com/natiq-foundation"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="footer-link"
                            style={{ fontSize: "13px" }}
                        >
                            GitHub
                        </a>
                    </div>
                </Footer>
            </Container>
        </div>
    );
}

export default Search;
