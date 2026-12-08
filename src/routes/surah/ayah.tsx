import type { Ayah } from "@ntq/sdk";
import { Span, useTheme } from "@yakad/ui";

export type ReadingSize = "small" | "medium" | "large";

type AyahBoxProps = {
    data: Ayah;
    isLastRead?: boolean;
    onClick?: () => void;
    readingSize?: ReadingSize;
};

const readingStyles = {small: {fontSize: "32px",lineHeight: 2.2,},medium: {fontSize: "44px",lineHeight: 2.3,},large: {fontSize: "56px",lineHeight: 2.4,},};

export default function AyahBox({
    data,
    isLastRead = false,
    onClick,
    readingSize = "medium",
}: AyahBoxProps) {
    const { resolvedTheme } = useTheme();

    const isDark = resolvedTheme === "dark";
    const currentStyle = readingStyles[readingSize];

    const colors = { text: isDark ? "#E2CC9B" : "#80602D", number: isDark ? "#D6B875" : "#8B6B35", selectedBackground: isDark ? "rgba(197, 166, 107, 0.10)" : "rgba(139, 107, 53, 0.10)", selectedNumber: isDark ? "#E2CC9B" : "#80602D", };

    return (
        <div dir="rtl" onClick={onClick} style={{ color: colors.text, borderRadius: "10px", background: isLastRead     ? colors.selectedBackground     : "transparent", padding: isLastRead ? "12px" : "0", transition: "background 0.2s ease", cursor: onClick ? "pointer" : "default", textAlign: "right", overflowWrap: "break-word", }} >
            <bdi dir="rtl" style={{ display: "inline", fontSize: currentStyle.fontSize, fontFamily: "Hafs, serif", lineHeight: currentStyle.lineHeight, transition: "font-size 0.2s ease", }} >
                {data.text}
            </bdi>

            {" "}

            <Span variant="body5" style={{ color: isLastRead ? colors.selectedNumber : colors.number, fontFamily: "Amiri, serif", fontSize: "25px", whiteSpace: "nowrap", }} >
                ﴿{data.number.toLocaleString("en")}﴾
            </Span>
        </div>
    );
}