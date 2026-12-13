import { Mountain } from "lucide-react";

export default function Footer() {
  return (
    <footer className="site-footer" id="contul">
      <div className="page-container footer-inner">
        <a className="brand footer-brand" href="#home">
          <Mountain className="brand-icon" strokeWidth={1.7} />
          <span>SCHIRO</span>
        </a>

        <p>Your winter starts here.</p>

        <span className="footer-copyright">
          © {new Date().getFullYear()} SCHIRO / ROMÂNIA
        </span>
      </div>
    </footer>
  );
}