
import type { ReadingSize } from "@/routes/surah/ayah";

type AyahTranslationProps = {
    text: string;
    readingSize: ReadingSize;
    isRtl?: boolean;
    variant?: "ayah" | "bismillah";
    color?: string;
    background?: string;
    accentColor?: string;
};

const readingStyles = {
    small: {
        fontSize: "15px",
        lineHeight: 2,
    },
    medium: {
        fontSize: "17px",
        lineHeight: 2.1,
    },
    large: {
        fontSize: "20px",
        lineHeight: 2.2,
    },
};

function AyahTranslation({
    text,
    readingSize,
    isRtl = false,
    variant = "ayah",
    color = "#F4EFE4",
    background = "transparent",
    accentColor = "#C5A66B",
}: AyahTranslationProps) {
    const currentStyle = readingStyles[readingSize];
    const isBismillah = variant === "bismillah";

    return (
        <div
            dir={isRtl ? "rtl" : "ltr"}
            style={{
                marginTop: isBismillah ? "18px" : "0",
                padding: isBismillah
                    ? "12px 16px"
                    : "14px 16px",
                background: isBismillah
                    ? "transparent"
                    : background,
                borderRadius: "10px",
                borderRight:
                    !isBismillah && isRtl
                        ? `2px solid ${accentColor}`
                        : "none",
                borderLeft:
                    !isBismillah && !isRtl
                        ? `2px solid ${accentColor}`
                        : "none",
                color,
                fontSize: currentStyle.fontSize,
                lineHeight: currentStyle.lineHeight,
                fontWeight: 400,
                textAlign: isBismillah
                    ? "center"
                    : isRtl
                      ? "right"
                      : "left",
                wordBreak: "normal",
                overflowWrap: "break-word",
                letterSpacing: isRtl ? "0" : "0.1px",
            }}
        >
            {text}
        </div>
    );
}

export default AyahTranslation;
