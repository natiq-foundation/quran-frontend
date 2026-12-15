import { useOptions } from "@/context/optionsContext";
import { useTheme, H6, P, Button } from "@yakad/ui";
import { Material } from "@yakad/symbols";
import { Link } from "react-router-dom";

const Bookmarks = () => {
    const [options, setOptions] = useOptions();
    const { resolvedTheme } = useTheme();

    const isDark = resolvedTheme === "dark";
    const bookmarks = options.bookmarks ?? [];

    const colors = {text: isDark ? "#F5F0E6" : "#29251F",muted: isDark ? "#B8B0A0" : "#70685D",surface: isDark ? "#181818" : "#FFFFFF",border: isDark ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.09)",gold: isDark ? "#E2CC9B" : "#80602D",background: isDark ? "#101010" : "#FAF9F6",};

    const removeBookmark = (ayahId: string) => {
        setOptions((previous) => ({
            ...previous,
            bookmarks: (previous.bookmarks ?? []).filter(
                (item) => item.ayahId !== ayahId
            ),
        }));
    };

    const clearBookmarks = () => {
        setOptions((previous) => ({
            ...previous,
            bookmarks: [],
        }));
    };

    return (
        <div style={{ minHeight: "100vh", background: colors.background, color: colors.text, padding: "32px 20px", boxSizing: "border-box", }} >
            <div style={{ maxWidth: "850px", margin: "0 auto" }}>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px", marginBottom: "32px", flexWrap: "wrap", }} >
                    <div>
                        <Link to="/search" style={{ display: "inline-flex", alignItems: "center", gap: "7px", color: colors.muted, textDecoration: "none", fontSize: "13px", marginBottom: "16px", }} >
                            <Material icon="arrow_back" />
                            Back to Surahs
                        </Link>

                        <H6 style={{ color: colors.text, margin: 0 }}>
                            Bookmarks
                        </H6>

                        <P style={{ color: colors.muted, marginTop: "8px" }}>
                            {bookmarks.length} saved {bookmarks.length === 1 ? "ayah" : "ayahs"}
                        </P>
                    </div>

                    {bookmarks.length > 0 && (
                        <Button type="button" onClick={clearBookmarks} style={{ color: "#C65B5B", background: "transparent", }} >
                            <Material icon="delete" />
                            Clear all
                        </Button>
                    )}
                </div>

                {bookmarks.length === 0 ? (
                    <div style={{ padding: "60px 20px", textAlign: "center", background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: "18px", }} >
                        <Material icon="bookmark" style={{ fontSize: "42px", color: colors.gold, }} />

                        <H6 style={{ color: colors.text, marginTop: "18px" }}>
                            No bookmarks yet
                        </H6>

                        <P style={{ color: colors.muted, marginTop: "10px" }}>
                            Save your favorite ayahs while reading the Quran.
                        </P>

                        <Link to="/search" style={{ display: "inline-block", marginTop: "20px", color: colors.gold, textDecoration: "none", fontWeight: 600, }} >
                            Explore Surahs
                        </Link>
                    </div>
                ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px", }} >
                        {[...bookmarks]
                            .sort((a, b) => b.createdAt - a.createdAt)
                            .map((item) => (
                                <div key={item.ayahId} style={{ padding: "22px", background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: "16px", }} >
                                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", marginBottom: "18px", }} >
                                        <div>
                                            <div style={{ color: colors.gold, fontWeight: 600, fontSize: "15px", }} >
                                                {item.surahName}
                                            </div>

                                            <P style={{ color: colors.muted, fontSize: "12px", marginTop: "5px", }} >
                                                Ayah {item.ayahNumber}
                                            </P>
                                        </div>

                                        <button type="button" onClick={() => removeBookmark(item.ayahId)} aria-label="Remove bookmark" title="Remove bookmark" style={{ width: "36px", height: "36px", border: "none", borderRadius: "10px", background: "transparent", color: colors.muted, cursor: "pointer", }} >
                                            <Material icon="delete" />
                                        </button>
                                    </div>

                                    <div dir="rtl" style={{ color: colors.text, fontSize: "25px", lineHeight: 2.2, textAlign: "right", marginBottom: "18px", }} >
                                        {item.ayahText}
                                    </div>

                                    <Link to={`/surah/u${item.surahNumber}#ayah-${item.ayahNumber}`} style={{ display: "inline-flex", alignItems: "center", gap: "7px", color: colors.gold, textDecoration: "none", fontSize: "13px", fontWeight: 600, }} >
                                        Read ayah
                                        <Material icon="arrow_forward" />
                                    </Link>
                                </div>
                            ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Bookmarks;