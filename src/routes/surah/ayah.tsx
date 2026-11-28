import type { Ayah } from "@ntq/sdk";
import { Span } from "@yakad/ui";

type AyahBoxProps = {
    data: Ayah;
    isLastRead?: boolean;
    onClick?: () => void;
};

export default function AyahBox({ data, isLastRead = false, onClick }: AyahBoxProps) {
    return (
        <div dir="rtl" onClick={onClick} style={{ color: "#F4EFE4", borderRadius: "10px", background: isLastRead ? "rgba(197, 166, 107, 0.10)" : "transparent", padding: isLastRead ? "12px" : "0", transition: "background 0.2s ease", cursor: onClick ? "pointer" : "default" }}>
            <bdi dir="rtl" style={{ fontSize: "35px", fontFamily: "Hafs, serif", lineHeight: 2.5 }}>
                {data.text}
            </bdi>

            <Span variant="body5" style={{ color: isLastRead ? "#E2CC9B" : "#D6B875", fontFamily: "Amiri, serif" }}>
                ﴿{data.number.toLocaleString("fa")}﴾
            </Span>
        </div>
    );
}