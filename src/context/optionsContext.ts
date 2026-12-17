import { createLocalStorageContext } from "./localStorageContext";

export interface BookmarkItem {
    ayahId: string;
    surahId: string;
    surahNumber: number;
    surahName: string;
    ayahNumber: number;
    ayahText: string;
    createdAt: number;
}

export interface Options {
    themeMode: "system" | "dark" | "light";
    translation: string;
    showTranslation: boolean;
    languageIsRtl: boolean;
    selectedLanguage: string;
    bookmarks: BookmarkItem[];
}

const defaultOptions: Options = {
    themeMode: "system",
    translation: "",
    showTranslation: true,
    languageIsRtl: false,
    selectedLanguage: "en",
    bookmarks: [],
};

export const [OptionsProvider, useOptions] =
    createLocalStorageContext<Options>(
        "options",
        defaultOptions,
    );