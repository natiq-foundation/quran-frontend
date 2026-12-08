import { createLocalStorageContext } from "@yakad/lib";

export interface Options {
    themeMode: "system" | "dark" | "light";
    translation?: string;
    showTranslation: boolean;
    languageIsRtl?: boolean;
    selectedLanguage?: string;
}

const defaultOptions = {
    translation: "",
    showTranslation: true,
    languageIsRtl: false,
} as Options;

export const [OptionsProvider, useOptions] =
    createLocalStorageContext<Options>(
        "options",
        defaultOptions,
    );