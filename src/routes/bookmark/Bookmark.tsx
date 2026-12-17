import { useOptions } from "@/context/optionsContext";
import { useTheme, P, H1, Button } from "@yakad/ui";
import { Material } from "@yakad/symbols";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";

const Bookmarks = () => {
    const [options, setOptions] = useOptions();
    const { resolvedTheme } = useTheme();

    const isDark = resolvedTheme === "dark";
    const bookmarks = options.bookmarks ?? [];

    const colors = {text: isDark ? "#F5F0E6" : "#29251F",muted: isDark ? "#B8B0A0" : "#70685D",surface: isDark ? "#181818" : "#FFFFFF",border: isDark ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.09)",gold: isDark ? "#E2CC9B" : "#80602D",background: isDark ? "#101010" : "#FAF9F6",};

    const removeBookmark = (ayahId: string) => {
        setOptions((previous) => ({
            ...previous,
            bookmarks: (previous.bookmarks ?? []).filter((item) => item.ayahId !== ayahId),
        }));
    };

    const clearBookmarks = () => {
        setOptions((previous) => ({ ...previous, bookmarks: [] }));
    };

    return (
        <>
            <Helmet>
                <title>My Bookmarks | Quran</title>
                <meta name="description" content="View and manage your saved Quran verses. Easily revisit your favorite ayahs." />
                <meta name="robots" content="noindex, follow" />
            </Helmet>

            <main style={{ minHeight: "100vh", background: colors.background, color: colors.text, padding: "32px 20px", boxSizing: "border-box" }}>
                <div style={{ maxWidth: "850px", margin: "0 auto" }}>

                    <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px", marginBottom: "32px", flexWrap: "wrap" }}>
                        <div>
                            <Link to="/search" style={{ display: "inline-flex", alignItems: "center", gap: "7px", color: colors.muted, textDecoration: "none", fontSize: "13px", marginBottom: "16px" }}>
                                <Material icon="arrow_back" />
                                Back to Surahs
                            </Link>

                            <H1 style={{ color: colors.text, fontSize: "28px", fontWeight: 700, margin: 0 }}>
                                Bookmarks
                            </H1>

                            <P style={{ color: colors.muted, marginTop: "8px" }}>
                                {bookmarks.length} saved {bookmarks.length === 1 ? "ayah" : "ayahs"}
                            </P>
                        </div>

                        {bookmarks.length > 0 && (
                            <Button type="button" onClick={clearBookmarks} title="Clear all bookmarks" style={{ display: "inline-flex", alignItems: "center", gap: "7px", border: "none", cursor: "pointer", color: "#C65B5B", background: "transparent" }}>
                                <Material icon="delete" />Surahs
                                Clear all
                            </Button>
                        )}
                    </header>

                    <section aria-label="Saved Quran verses">
                        {bookmarks.length === 0 ? (
                            <div style={{ padding: "60px 20px", textAlign: "center", background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: "18px" }}>
                                <Material icon="bookmark" style={{ fontSize: "42px", color: colors.gold }} />

                                <h2 style={{ color: colors.text, marginTop: "18px", fontSize: "20px" }}>
                                    No bookmarks yet
                                </h2>

                                <P style={{ color: colors.muted, marginTop: "10px" }}>
                                    Save your favorite ayahs while reading the Quran.
                                </P>

                                <Link to="/search" style={{ display: "inline-block", marginTop: "20px", color: colors.gold, textDecoration: "none", fontWeight: 600 }}>
                                    Explore Surahs
                                </Link>
                            </div>
                        ) : (
                            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                                {[...bookmarks].sort((a, b) => b.createdAt - a.createdAt).map((item) => (
                                    <article key={item.ayahId} style={{ padding: "14px", background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: "16px" }}>
                                        <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", marginBottom: "10px" }}>
                                            <div>
                                                <h2 style={{ color: colors.gold, fontWeight: 600, fontSize: "15px", margin: 0 }}>
                                                    {item.surahName}
                                                </h2>

                                                <P style={{ color: colors.muted, fontSize: "12px", marginTop: "5px" }}>
                                                    Ayah {item.ayahNumber}
                                                </P>
                                            </div>

                                            <Button type="button" onClick={() => removeBookmark(item.ayahId)} aria-label={`Remove ${item.surahName} ayah ${item.ayahNumber} from bookmarks`} title="Remove bookmark" style={{ width: "36px", height: "36px", border: "none", borderRadius: "10px", background: "transparent", color: colors.muted, cursor: "pointer" }}>
                                                <Material icon="delete" />
                                            </Button>
                                        </header>

                                        <div lang="ar" dir="rtl" style={{ color: colors.text, fontSize: "25px", lineHeight: 2.2, textAlign: "right", marginBottom: "18px" }}>
                                            {item.ayahText}
                                        </div>

                                        <Link to={`/surah/u${item.surahNumber}#ayah-${item.ayahNumber}`} aria-label={`Read ayah ${item.ayahNumber} of ${item.surahName}`} style={{ display: "inline-flex", alignItems: "center", gap: "7px", color: colors.gold, textDecoration: "none", fontSize: "13px", fontWeight: 600 }}>
                                            Read ayah
                                            <Material icon="arrow_forward" />
                                        </Link>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </main>
        </>
    );
};

export default Bookmarks;
