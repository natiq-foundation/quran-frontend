import { useState } from "react";

import { Button, H2, Label, Input, useTheme } from "@yakad/ui";

import { Material } from "@yakad/symbols";

import { useOptions } from "@/context/optionsContext";

import TranslationsSelected from "../SelectTranslator/TranslationsSelected";

function OptionsSetting() {
    const [isOpen, setIsOpen] = useState<boolean>(false);

    const [openAppearance, setOpenAppearance] = useState<boolean>(false);
    const [openTranslation, setOpenTranslation] = useState<boolean>(false);

    const [options, setOptions] = useOptions();

    const { setTheme, resolvedTheme } = useTheme();

    const isDark = resolvedTheme === "dark";

    const colors = { background: isDark ? "#101010" : "#F7F5F0", surface: isDark ? "#181818" : "#FFFFFF", section: isDark ? "#211F1A" : "#F5F1E8", text: isDark ? "#F4EFE4" : "#29251E", muted: isDark ? "#B8B0A0" : "#777064", border: isDark ? "#332D22" : "#E3D9C5", gold: isDark ? "#D6B56F" : "#8B6B35", };

    const sectionStyle = { border: `1px solid ${colors.border}`, borderRadius: "12px", background: colors.surface, overflow: "hidden" as const, };

    const sectionTitleStyle = { margin: 0, color: colors.text, fontSize: "14px", fontWeight: 600, };

    const accordionHeaderStyle = { width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px", background: colors.surface, border: "none", color: colors.text, cursor: "pointer", textAlign: "left" as const, };

    const accordionContentStyle = { padding: "0 16px 16px", };

    function handleThemeChange(themeMode: "light" | "dark" | "system") {
        setTheme(themeMode);

        setOptions({
            ...options,
            themeMode,
        });
    }

    return (
        <>
            <Button onClick={() => setIsOpen(true)} style={{ background: colors.surface, color: colors.gold, border: `1px solid ${colors.border}`, borderRadius: "10px", }} >
                <Material icon="settings" />
            </Button>

            <div className="fixed inset-0 z-50" style={{ display: isOpen ? "block" : "none", background: "rgba(0,0,0,0.65)", backdropFilter: "blur(4px)", }} onClick={() => setIsOpen(false)} >
                <div className="absolute right-0 top-0 h-full w-80 max-w-[85vw] overflow-y-auto p-5 shadow-xl" style={{ background: colors.background, color: colors.text, borderLeft: `1px solid ${colors.border}`, }} onClick={(event) => event.stopPropagation()} >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: "18px", borderBottom: `1px solid ${colors.border}`, }} >
                        <div>
                            <H2 variant="body5" style={{ margin: 0, color: colors.gold, fontWeight: 700, }} >
                                Settings
                            </H2>

                            <span style={{ display: "block", marginTop: "5px", fontSize: "11px", color: colors.muted, }} >
                                Customize your experience
                            </span>
                        </div>

                        <Button onClick={() => setIsOpen(false)} style={{ background: colors.section, color: colors.gold, border: `1px solid ${colors.border}`, borderRadius: "8px", }} >
                            <Material icon="close" />
                        </Button>
                    </div>

                    <div style={{ ...sectionStyle, marginTop: "16px" }}>
                        <Button
                            type="button"
                            onClick={() => setOpenTranslation(!openTranslation)}
                            style={accordionHeaderStyle}
                        >
                            <div>
                                <div style={{ display: "flex", alignItems: "center", gap: "10px", }} >
                                    <Material icon="menu_book" />

                                    <p style={sectionTitleStyle}>
                                        Translation
                                    </p>
                                </div>

                                <span style={{ display: "block", marginTop: "5px", marginLeft: "29px", fontSize: "11px", color: colors.muted, }} >
                                    Manage Quran translations
                                </span>
                            </div>

                            <span style={{ color: colors.gold, fontSize: "18px", transform: openTranslation ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s ease", }} >
                                ⌄
                            </span>
                        </Button>

                        <div
                            style={{
                                ...accordionContentStyle,
                                display: openTranslation ? "block" : "none",
                            }}
                        >
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", padding: "12px", marginBottom: "16px", borderRadius: "9px", background: colors.section, border: `1px solid ${colors.border}`, }} >
                                <div>
                                    <p style={{ margin: 0, color: colors.text, fontSize: "13px", fontWeight: 600, }} >
                                        Show Translation
                                    </p>

                                    <span style={{ display: "block", marginTop: "4px", color: colors.muted, fontSize: "10px", }} >
                                        Display translated verses
                                    </span>
                                </div>

                                <Input
                                    type="checkbox"
                                    checked={options.showTranslation !== false}
                                    onChange={(event) =>
                                        setOptions({
                                            ...options,
                                            showTranslation: event.target.checked,
                                        })
                                    }
                                    style={{ width: "17px", height: "17px", cursor: "pointer", accentColor: colors.gold, }}
                                />
                            </div>

                            <div>
                                <TranslationsSelected />
                            </div>
                        </div>
                    </div>
                    
                     <div style={{ ...sectionStyle, marginTop: "22px" }}>
                        <Button type="button" onClick={() => setOpenAppearance(!openAppearance)} style={accordionHeaderStyle} >
                            <div>
                                <div style={{ display: "flex", alignItems: "center", gap: "10px", }} >
                                    <Material icon="brightness_6" />

                                    <p style={sectionTitleStyle}>
                                        Appearance
                                    </p>
                                </div>

                                <span style={{ display: "block", marginTop: "5px", marginLeft: "29px", fontSize: "11px", color: colors.muted, }} >
                                    Choose your theme
                                </span>
                            </div>

                            <span style={{ color: colors.gold, fontSize: "18px", transform: openAppearance ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s ease", }} >
                                ⌄
                            </span>
                        </Button>

                        {openAppearance && (
                            <div style={accordionContentStyle}>
                                <Label style={{ color: colors.muted }}>
                                    Theme Mode
                                </Label>

                                <select
                                    value={options.themeMode}
                                    onChange={(event) =>
                                        handleThemeChange(
                                            event.target.value as
                                                | "light"
                                                | "dark"
                                                | "system"
                                        )
                                    }
                                    style={{ width: "100%", marginTop: "9px", padding: "11px", borderRadius: "8px", background: colors.section, color: colors.text, border: `1px solid ${colors.border}`, outline: "none", cursor: "pointer", colorScheme: isDark ? "dark" : "light", }}
                                >
                                    <option value="system">System Default</option>
                                    <option value="light">Light Mode</option>
                                    <option value="dark">Dark Mode</option>
                                </select>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

export default OptionsSetting;