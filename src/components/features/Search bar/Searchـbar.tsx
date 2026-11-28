
import { useState, type ChangeEvent } from "react";
import { Input } from "@yakad/ui";
import type { Surah } from "@ntq/sdk";

import {
    filterArrayBySearch,
    handleSearchError,
} from "./lib";

interface SearchBarProps {
    surahs: Surah[];
    onSearch: (result: Surah[], searchValue: string) => void;
}

function SearchBar({ surahs, onSearch }: SearchBarProps) {
    const [search, setSearch] = useState<string>("");
    const [searchError, setSearchError] = useState<boolean>(false);

    function handleChange(event: ChangeEvent<HTMLInputElement>) {
        const value = event.target.value;

        setSearch(value);

        const searchValue = value.trim();

        try {
            if (!searchValue) {
                setSearchError(false);
                onSearch(surahs, "");
                return;
            }

            const ignoredKeys = [
                "id",
                "number_of_ayahs",
                "bismillah",
            ];

            const result = filterArrayBySearch(
                surahs,
                searchValue,
                ignoredKeys
            );

            setSearchError(false);

            onSearch(result, searchValue);

        } catch (error: unknown) {
            handleSearchError(error);

            setSearchError(true);

            onSearch([], searchValue);
        }
    }

    return (
        <div style={{ width: "100%", maxWidth: "600px" }}>
            <Input type="text" placeholder="Search surahs and ayahs..." value={search} onChange={handleChange} style={{ width: "100%", maxWidth: "600px", padding: "12px 16px", borderRadius: "12px", border: "1px solid var(--border)", background: "var(--card)", color: "var(--foreground)", fontSize: "15px", }} />

            {searchError && (
                <p role="alert" style={{ color: "red", textAlign: "center", marginTop: "12px", }} >
                    Something went wrong. Please try again.
                </p>
            )}
        </div>
    );
}

export default SearchBar;
