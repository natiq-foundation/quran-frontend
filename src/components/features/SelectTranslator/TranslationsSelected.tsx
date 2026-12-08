import { useEffect, useState } from "react";

import {
    client,
    translationsList,
    type TranslationList,
} from "@ntq/sdk";

import { type LangCodeType } from "@yakad/lib";

import { P, Label, useTheme } from "@yakad/ui";

import { useOptions } from "@/context/optionsContext";

client.setConfig({
    baseURL: import.meta.env.VITE_API_BASE_URL,
});

function TranslationsSelected() {
    const [options, setOptions] = useOptions();

    const { resolvedTheme } = useTheme();

    const isDark = resolvedTheme === "dark";

    const colors = { background: isDark ? "#101010" : "#FFFFFF", text: isDark ? "#F4EFE4" : "#29251E", muted: isDark ? "#B8B0A0" : "#777064", border: isDark ? "#332D22" : "#E3D9C5", gold: isDark ? "#D6B56F" : "#8B6B35", error: isDark ? "#E69A91" : "#B42318", };

    const [translations, setTranslations] = useState<TranslationList[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");

    useEffect(() => {
        let cancelled = false;

        async function getTranslations() {
            try {
                setLoading(true);
                setError("");

                const response = await translationsList({
                    query: {
                        rasm_ol_mushaf: "u",
                        limit: 1000,
                    },
                });

                if (response.error) {
                    throw new Error("Failed to fetch translations");
                }

                if (!cancelled) {
                    setTranslations(response.data ?? []);
                }
            } catch (err: unknown) {
                if (!cancelled) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "An unknown error occurred"
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        void getTranslations();

        return () => {
            cancelled = true;
        };
    }, []);

    const languages: LangCodeType[] = [
        ...new Set(
            translations.map(
                (item) => item.language as LangCodeType
            )
        ),
    ];

    useEffect(() => {
        if (translations.length === 0) return;

        const savedTranslator = translations.find(
            (item) => item.id === options.translation
        );

        const defaultLanguage: LangCodeType | undefined =
            languages.includes("en") ? "en" : languages[0];

        if (!defaultLanguage) return;

        const savedLanguageIsValid =
            options.selectedLanguage &&
            languages.includes(options.selectedLanguage as LangCodeType);

        const language: LangCodeType = savedLanguageIsValid
            ? options.selectedLanguage as LangCodeType
            : savedTranslator
                ? savedTranslator.language as LangCodeType
                : defaultLanguage;

        const translators = translations.filter(
            (item) => item.language === language
        );

        const selectedTranslator =
            savedTranslator?.language === language
                ? savedTranslator
                : translators[0];

        const translatorId = selectedTranslator?.id ?? "";

        const isRtl = Boolean(
            selectedTranslator?.language_is_rtl
        );

        if (
            options.selectedLanguage !== language ||
            options.translation !== translatorId ||
            options.languageIsRtl !== isRtl
        ) {
            setOptions({
                ...options,
                selectedLanguage: language,
                translation: translatorId,
                languageIsRtl: isRtl,
            });
        }
    }, [translations, options, setOptions]);

    const selectedLanguage: LangCodeType =
        options.selectedLanguage &&
        languages.includes(options.selectedLanguage as LangCodeType)
            ? options.selectedLanguage as LangCodeType
            : languages.includes("en")
                ? "en"
                : languages[0] ?? "en";

    const filteredTranslators = translations.filter(
        (item) => item.language === selectedLanguage
    );

    function handleLanguageChange(language: LangCodeType) {
        const translators = translations.filter(
            (item) => item.language === language
        );

        const firstTranslator = translators[0];

        setOptions({
            ...options,
            selectedLanguage: language,
            translation: firstTranslator?.id ?? "",
            languageIsRtl: Boolean(
                firstTranslator?.language_is_rtl
            ),
        });
    }

    function handleTranslatorChange(translatorId: string) {
        const selected = translations.find(
            (item) => item.id === translatorId
        );

        setOptions({
            ...options,
            translation: translatorId,
            languageIsRtl: Boolean(
                selected?.language_is_rtl
            ),
        });
    }

    const selectStyle = { width: "100%", border: `1px solid ${colors.border}`, borderRadius: "9px", backgroundColor: colors.background, padding: "11px 12px", fontSize: "14px", color: colors.text, outline: "none", cursor: "pointer", colorScheme: isDark ? "dark" as const : "light" as const, };

    if (loading) {
        return (
            <P variant="body5" style={{color: colors.muted }}>
                Loading translations...
            </P>
        );
    }

    if (error) {
        return (
            <P variant="body5" style={{color: colors.error }}>
                {error}
            </P>
        );
    }

    if (translations.length === 0) {
        return (
            <P variant="body5" style={{color: colors.muted }}>
                No translations found.
            </P>
        );
    }

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <Label style={{ fontSize: "13px", fontWeight: 500, color: colors.muted }}>
                    Select Language
                </Label>

                <select
                    value={selectedLanguage}
                    onChange={(event) =>
                        handleLanguageChange(event.target.value as LangCodeType)
                    }
                    style={selectStyle}
                >
                    {languages.map((language) => (
                        <option key={language} value={language}>
                            {new Intl.DisplayNames(["en"], {
                                type: "language",
                            }).of(language) ?? language.toUpperCase()}
                        </option>
                    ))}
                </select>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <Label style={{ fontSize: "13px", fontWeight: 500, color: colors.muted }}>
                    Select Translator
                </Label>

                <select value={options.translation ?? ""} disabled={filteredTranslators.length === 0} onChange={(event) => handleTranslatorChange(event.target.value) } style={{ ...selectStyle, opacity: filteredTranslators.length === 0 ? 0.5 : 1, cursor: filteredTranslators.length === 0     ? "not-allowed"     : "pointer", }} >
                    {filteredTranslators.map((translator) => (
                        <option key={translator.id} value={translator.id}>
                            {translator.translator?.name ?? "Unknown translator"}
                        </option>
                    ))}
                </select>
            </div>
        </div>
    );
}

export default TranslationsSelected;
