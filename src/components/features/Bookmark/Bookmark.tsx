import { useTheme } from "@yakad/ui";
import { Material } from "@yakad/symbols";
import { Button } from "@yakad/ui";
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
        <Button
            type="button"
            className={`bookmark-button ${isBookmarked ? "active" : ""}`}
            onClick={onToggle}
            aria-label={isBookmarked ? "Remove bookmark" : "Add bookmark"}
            aria-pressed={isBookmarked}
            title={isBookmarked ? "Remove bookmark" : "Add bookmark"}
            data-ayah-number={ayahNumber}
            style={{
                color: isBookmarked
                    ? (isDark ? "#C8B98F" : "#A68B60")
                    : (isDark ? "#FFFFFF" : "#555555"),
                opacity: isBookmarked ? 1 : 0.4,
            }}
        >
            {isBookmarked ? (
                <Material icon="bookmark" filled />
            ) : (
                <Material icon="bookmark" />
            )}
        </Button>
    );
};

export default Bookmark;