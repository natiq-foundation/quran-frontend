import { Link } from "react-router-dom";
import { Footer } from "@yakad/ui";

type FooterSearchProps = {
    borderColor?: string;
};

export const FooterSearch = ({ borderColor = "rgba(128, 128, 128, 0.2)" }: FooterSearchProps) => {
    return (
        <Footer
            className="search-footer"style={{display: "flex",flexDirection: "row",direction: "ltr",alignItems: "center",justifyContent: "space-between",width: "100%",marginTop: "40px",padding: "22px 0",borderTop: `1px solid ${borderColor}`,boxSizing: "border-box",}}>
            <Link to="/privacy-policy" className="footer-link" style={{ fontSize: "13px" }}>
                Privacy Policy
            </Link>

            <div
                className="footer-links"
                style={{
                    display: "flex",
                    flexDirection: "row",
                    direction: "ltr",
                    alignItems: "center",
                    gap: "24px",
                }}
            >
                <Link to="/blog" className="footer-link" style={{ fontSize: "13px" }}>
                    Blog
                </Link>

                <a href="mailto:sponsor@example.com" className="footer-link" style={{ fontSize: "13px" }}>
                    Sponsor
                </a>

                <a
                    href="https://github.com/natiq-foundation"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer-link"
                    style={{ fontSize: "13px" }}
                >
                    GitHub
                </a>
            </div>
        </Footer>
    );
};