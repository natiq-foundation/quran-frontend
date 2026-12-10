import { createLocalStorageContext } from "@yakad/lib";

export interface Options {
    themeMode: "system" | "dark" | "light";
    translation: string;
    showTranslation: boolean;
    languageIsRtl: boolean;
    selectedLanguage: string;
}

const defaultOptions: Options = {
    themeMode: "system",
    translation: "",
    showTranslation: true,
    languageIsRtl: false,
    selectedLanguage: "en",
};

export const [OptionsProvider, useOptions] =
    createLocalStorageContext<Options>(
        "options",
        defaultOptions,
    );