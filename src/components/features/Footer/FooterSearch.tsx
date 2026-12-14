import { Link } from "react-router-dom";
import { Footer } from "@yakad/ui";

type FooterSearchProps = {
    borderColor?: string;
};

export const FooterSearch = ({ borderColor = "rgba(128, 128, 128, 0.2)" }: FooterSearchProps) => {
    return (
        <Footer
            className="search-footer"
            style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "12px",
                padding: "20px 16px",
                borderTop: `1px solid ${borderColor}`,
                width: "100%",
                boxSizing: "border-box",
            }}
        >
            <Link to="/privacy-policy" className="footer-link">
                Privacy Policy
            </Link>

            <div className="footer-links">
                <Link to="/blog" className="footer-link">
                    Blog
                </Link>

                <a
                    href="https://github.com/natiq-foundation"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer-link"
                >
                    GitHub
                </a>
            </div>
        </Footer>
    );
};