type FooterSearchProps = {
    borderColor?: string;
    isDark?: boolean;
};

export const FooterSearch = ({
    borderColor = "rgba(128, 128, 128, 0.2)",
    isDark = false,
}: FooterSearchProps) => {
    const gold = isDark ? "#E2CC9B" : "#80602D";

    return (
        <footer className="natiq-footer" style={{ width: "100%", marginTop: "40px", padding: "22px 0", borderTop: `1px solid ${borderColor}`, boxSizing: "border-box", direction: "ltr", background: "transparent", }} >
            <style>{`
                .natiq-footer a {
                    color: ${gold} !important;
                    text-decoration: none;
                    font-size: 13px;
                    font-weight: 500;
                    transition: opacity 0.2s ease;
                }

                .natiq-footer a:hover {
                    color: ${gold} !important;
                    opacity: 0.75;
                }

                .natiq-footer a:focus-visible {
                    outline: 2px solid ${gold};
                    outline-offset: 4px;
                    border-radius: 4px;
                }

                .natiq-footer-layout {
                    display: flex;
                    flex-direction: row;
                    align-items: center;
                    justify-content: space-between;
                    width: 100%;
                    gap: 18px;
                }

                .natiq-footer-links {
                    display: flex;
                    flex-direction: row;
                    align-items: center;
                    gap: 24px;
                }

                @media (max-width: 480px) {
                    .natiq-footer-layout {
                        flex-direction: column;
                        gap: 18px;
                    }

                    .natiq-footer-links {
                        gap: 18px;
                        flex-wrap: wrap;
                        justify-content: center;
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    .natiq-footer a {
                        transition: none;
                    }
                }
            `}</style>

            <div className="natiq-footer-layout">
                <a href="https://natiq.org/Privacy-Policy/">
                    Privacy Policy
                </a>

                <nav
                    className="natiq-footer-links"
                    aria-label="Footer navigation"
                >
                    <a href="https://natiq.org/">
                        Blog
                    </a>

                    <a href="https://natiq.org/sponsor/">
                        Sponsor
                    </a>

                    <a
                        href="https://github.com/natiq-foundation"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        GitHub
                    </a>
                </nav>
            </div>
        </footer>
    );
};