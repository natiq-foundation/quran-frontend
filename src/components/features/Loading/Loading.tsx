
import { P, useTheme } from "@yakad/ui";
import "./Loading.css";

type LoadingProps = {
    text?: string;
};

function Loading({ text = "Loading..." }: LoadingProps) {
    const { resolvedTheme } = useTheme();
    const isDark = resolvedTheme === "dark";

    const colors = {
        border: isDark ? "#332D22" : "#E3D9C5",
        gold: isDark ? "#C5A66B" : "#8B6B35",
        goldLight: isDark ? "#E2CC9B" : "#80602D",
        background: isDark
            ? "rgba(197,166,107,0.16)"
            : "rgba(197,166,107,0.12)",
    };

    return (
        <div className="natiq-loading-container">
            <div className="natiq-loading">
                <div
                    className="natiq-loading-ring"
                    style={{
                        borderColor: colors.border,
                        borderTopColor: colors.gold,
                        borderRightColor: colors.gold,
                    }}
                />

                <div
                    className="natiq-loading-inner"
                    style={{
                        background: colors.background,
                        color: colors.gold,
                    }}
                >
                    ✦
                </div>
            </div>

            <P
                style={{
                    color: colors.goldLight,
                    fontSize: "14px",
                    fontWeight: 600,
                }}
            >
                {text}
            </P>
        </div>
    );
}

export default Loading;
