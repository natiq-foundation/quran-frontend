import { useTheme } from "@yakad/ui";
import { Material } from "@yakad/symbols";
import "./Bookmark.css";

type BookmarkProps = {
    isBookmarked: boolean;
    onToggle: () => void;
    ayahNumber?: number;
};

const Bookmark = ({ isBookmarked, onToggle, ayahNumber }: BookmarkProps) => {
    const { resolvedTheme } = useTheme();
    const isDark = resolvedTheme === "dark";

    return (
        <button
            type="button"
            className={`bookmark-button ${isBookmarked ? "active" : ""}`}
            onClick={onToggle}
            aria-label={isBookmarked ? "Remove bookmark" : "Add bookmark"}
            aria-pressed={isBookmarked}
            title={isBookmarked ? "Remove bookmark" : "Add bookmark"}
            data-ayah-number={ayahNumber}
            style={{ color: isBookmarked ? (isDark ? "#E2CC9B" : "#80602D") : undefined }}
        >
            <Material icon="bookmark" />
        </button>
    );
};

export default Bookmark;