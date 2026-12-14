import { useState, type ChangeEvent } from "react";
import { Button, H2, Label, Input, useTheme, P, Span } from "@yakad/ui";
import { Material } from "@yakad/symbols";

import { useOptions } from "@/context/optionsContext";
import TranslationsSelected from "../SelectTranslator/TranslationsSelected";
import type { ReadingSize } from "@/routes/surah/ayah";

type OptionsSettingProps = {
    readingSize: ReadingSize;
    onReadingSizeChange: (size: ReadingSize) => void;
};

type ThemeMode = "light" | "dark" | "system";
type AccordionType = "appearance" | "translation" | "readingLayout" | null;

function OptionsSetting({ readingSize, onReadingSizeChange }: OptionsSettingProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [openAccordion, setOpenAccordion] = useState<AccordionType>(null);

    const [options, setOptions] = useOptions();
    const { setTheme, resolvedTheme } = useTheme();
    const isDark = resolvedTheme === "dark";

    const colors = { background: isDark ? "#101010" : "#F7F5F0", surface: isDark ? "#181818" : "#FFFFFF", section: isDark ? "#211F1A" : "#F5F1E8", text: isDark ? "#F4EFE4" : "#29251E", muted: isDark ? "#B8B0A0" : "#777064", border: isDark ? "#332D22" : "#E3D9C5", gold: isDark ? "#D6B56F" : "#8B6B35" };

    const sectionStyle = { border: `1px solid ${colors.border}`, borderRadius: "12px", background: colors.surface, overflow: "hidden" as const };
    const sectionTitleStyle = { margin: 0, color: colors.text, fontSize: "14px", fontWeight: 600 };
    const accordionHeaderStyle = { width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", flexDirection: "row" as const, direction: "ltr" as const, padding: "16px", background: colors.surface, border: "none", color: colors.text, cursor: "pointer", textAlign: "left" as const };
    const accordionContentStyle = { padding: "0 16px 16px", direction: "ltr" as const, textAlign: "left" as const };

    const readingModes: { value: ReadingSize; label: string; description: string }[] = [
        { value: "small", label: "Small", description: "Compact reading" },
        { value: "medium", label: "Medium", description: "Balanced reading" },
        { value: "large", label: "Large", description: "Comfortable reading" }
    ];

    function handleThemeChange(themeMode: ThemeMode) {
        setTheme(themeMode);
        setOptions({ ...options, themeMode });
    }

    function handleTranslationVisibility(event: ChangeEvent<HTMLInputElement>) {
        setOptions({ ...options, showTranslation: event.target.checked });
    }

    function renderAccordionIcon(isExpanded: boolean) {
        return <Material icon={isExpanded ? "keyboard_arrow_up" : "keyboard_arrow_down"} />;
    }

    function toggleAccordion(name: Exclude<AccordionType, null>) {
        setOpenAccordion(previous => previous === name ? null : name);
    }

    return (
        <>
            <Button type="button" onClick={() => setIsOpen(true)} aria-label="Open settings" style={{ width: "42px", height: "42px", padding: 0, display: "flex", alignItems: "center", justifyContent: "center", background: colors.surface, color: colors.gold, border: `1px solid ${colors.border}`, borderRadius: "10px" }}>
                <Material icon="settings" />
            </Button>

            <div className="fixed inset-0 z-50" style={{ display: isOpen ? "block" : "none", background: "rgba(0,0,0,0.65)", backdropFilter: "blur(4px)" }} onClick={() => setIsOpen(false)}>
                <aside role="dialog" aria-modal="true" aria-labelledby="settings-title" className="absolute right-0 top-0 h-full w-80 max-w-[85vw] overflow-y-auto p-5 shadow-xl" style={{ background: colors.background, color: colors.text, borderLeft: `1px solid ${colors.border}`, direction: "ltr", textAlign: "left" }} onClick={(event) => event.stopPropagation()}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexDirection: "row", paddingBottom: "18px", borderBottom: `1px solid ${colors.border}` }}>
                        <div>
                            <H2 id="settings-title" variant="body5" style={{ margin: 0, color: colors.gold, fontWeight: 700 }}>Settings</H2>
                            <Span style={{ display: "block", marginTop: "5px", fontSize: "11px", color: colors.muted }}>Customize your experience</Span>
                        </div>
                        <Button type="button" onClick={() => setIsOpen(false)} aria-label="Close settings" style={{ width: "38px", height: "38px", padding: 0, display: "flex", alignItems: "center", justifyContent: "center", background: colors.section, color: colors.gold, border: `1px solid ${colors.border}`, borderRadius: "8px" }}>
                            <Material icon="close" />
                        </Button>
                    </div>
                    <div style={{ ...sectionStyle, marginTop: "16px" }}>
                        <Button type="button" onClick={() => toggleAccordion("translation")} aria-expanded={openAccordion === "translation"} style={accordionHeaderStyle}>
                            <div>
                                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                    <Material icon="menu_book" />
                                    <P style={sectionTitleStyle}>Translation</P>
                                </div>
                                <Span style={{ display: "block", marginTop: "5px", marginLeft: "29px", fontSize: "11px", color: colors.muted }}>Manage Quran translations</Span>
                            </div>
                            <Span style={{ color: colors.gold, display: "flex", alignItems: "center" }}>
                                {renderAccordionIcon(openAccordion === "translation")}
                            </Span>
                        </Button>

                        <div style={{ ...accordionContentStyle, display: openAccordion === "translation" ? "block" : "none" }}>
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexDirection: "row", direction: "ltr", gap: "10px", padding: "12px", marginBottom: "16px", borderRadius: "9px", background: colors.section, border: `1px solid ${colors.border}` }}>
                                <div style={{ flex: 1, textAlign: "left" }}>
                                    <P style={{ margin: 0, color: colors.text, fontSize: "13px", fontWeight: 600 }}>Show Translation</P>
                                    <Span style={{ display: "block", marginTop: "4px", color: colors.muted, fontSize: "10px" }}>Display translated verses</Span>
                                </div>

                                <Input type="checkbox" checked={options.showTranslation !== false} onChange={handleTranslationVisibility} aria-label="Show translation" style={{ width: "17px", height: "17px", margin: 0, flexShrink: 0, cursor: "pointer", accentColor: colors.gold }} />
                            </div>

                            <TranslationsSelected />
                        </div>
                    </div>

                    <div style={{ ...sectionStyle, marginTop: "22px" }}>
                        <Button type="button" onClick={() => toggleAccordion("readingLayout")} aria-expanded={openAccordion === "readingLayout"} style={accordionHeaderStyle}>
                            <div>
                                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                    <Material icon="format_size" />
                                    <P style={sectionTitleStyle}>Reading Layout</P>
                                </div>
                                <Span style={{ display: "block", marginTop: "5px", marginLeft: "29px", fontSize: "11px", color: colors.muted }}>Adjust text size</Span>
                            </div>
                            <Span style={{ color: colors.gold, display: "flex", alignItems: "center" }}>
                                {renderAccordionIcon(openAccordion === "readingLayout")}
                            </Span>
                        </Button>

                        {openAccordion === "readingLayout" && (
                            <div style={accordionContentStyle}>
                                <Label style={{ color: colors.muted }}>Text Size</Label>

                                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px", marginTop: "12px", direction: "ltr" }}>
                                    {readingModes.map((mode) => {
                                        const isSelected = readingSize === mode.value;

                                        return (
                                            <Button key={mode.value} type="button" onClick={() => onReadingSizeChange(mode.value)} aria-pressed={isSelected} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "7px", padding: "13px 5px", borderRadius: "9px", border: `1px solid ${isSelected ? colors.gold : colors.border}`, background: isSelected ? colors.section : colors.surface, color: isSelected ? colors.gold : colors.text, cursor: "pointer" }}>
                                                <Span style={{ fontSize: mode.value === "small" ? "17px" : mode.value === "medium" ? "21px" : "25px", fontWeight: 600 }}>A</Span>
                                                <Span style={{ fontSize: "11px", fontWeight: 600 }}>{mode.label}</Span>
                                            </Button>
                                        );
                                    })}
                                </div>

                                <P style={{ margin: "12px 0 0", color: colors.muted, fontSize: "11px", lineHeight: 1.8 }}>
                                    {readingModes.find((mode) => mode.value === readingSize)?.description}
                                </P>
                            </div>
                        )}
                    </div>

                    <div style={{ ...sectionStyle, marginTop: "22px" }}>
                        <Button type="button" onClick={() => toggleAccordion("appearance")} aria-expanded={openAccordion === "appearance"} style={accordionHeaderStyle}>
                            <div>
                                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                    <Material icon="brightness_6" />
                                    <P style={sectionTitleStyle}>Appearance</P>
                                </div>
                                <Span style={{ display: "block", marginTop: "5px", marginLeft: "29px", fontSize: "11px", color: colors.muted }}>Choose your theme</Span>
                            </div>
                            <Span style={{ color: colors.gold, display: "flex", alignItems: "center" }}>
                                {renderAccordionIcon(openAccordion === "appearance")}
                            </Span>
                        </Button>

                        {openAccordion === "appearance" && (
                            <div style={accordionContentStyle}>
                                <Label style={{ color: colors.muted }}>Theme Mode</Label>

                                <select value={options.themeMode} onChange={(event) => handleThemeChange(event.target.value as ThemeMode)} style={{ width: "100%", marginTop: "9px", padding: "11px", borderRadius: "8px", background: colors.section, color: colors.text, border: `1px solid ${colors.border}`, outline: "none", cursor: "pointer", colorScheme: isDark ? "dark" : "light", direction: "ltr", textAlign: "left" }}>
                                    <option value="system">System Default</option>
                                    <option value="light">Light Mode</option>
                                    <option value="dark">Dark Mode</option>
                                </select>
                            </div>
                        )}
                    </div>
                </aside>
            </div>
        </>
    );
}

export default OptionsSetting;