type TranslationSkeletonProps = {
    isRtl?: boolean;
    variant?: "ayah" | "bismillah";
};

export default function TranslationSkeleton({
    isRtl = false,
    variant = "ayah",
}: TranslationSkeletonProps) {
    const isBismillah = variant === "bismillah";

    return (
        <div
            className={`translation-skeleton ${
                isBismillah ? "translation-skeleton-bismillah" : ""
            }`}
            dir={isRtl ? "rtl" : "ltr"}
            aria-hidden="true"
        >
            <span className="translation-skeleton-line" />
        </div>
    );
}