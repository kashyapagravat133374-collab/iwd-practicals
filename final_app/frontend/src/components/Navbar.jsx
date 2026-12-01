import { NavLink } from "react-router-dom";
import { useApiHealth } from "../hooks/useApiHealth";

export default function Navbar({ links, theme, onToggleTheme }) {
  const { state, info } = useApiHealth();
  const text = state === "online" ? `API online · ${info.storage}` : state === "offline" ? "API offline" : "Checking API…";
  return (
    <header className="site-header">
      <div className="container header-inner">
        <NavLink to="/" className="logo" end>
          <span className="logo-mark" aria-hidden="true">KA</span>
          <span>Intelligent Web App <small>01AL0501</small></span>
        </NavLink>
        <nav className="nav" aria-label="Main">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === "/"}>{l.label}</NavLink>
          ))}
        </nav>
        <div className="header-actions">
          <span className="api-pill" role="status" title={text}>
            <span className={`dot ${state === "online" ? "ok" : state === "offline" ? "bad" : ""}`} aria-hidden="true" />
            <span className="api-text">{text}</span>
          </span>
          <button type="button" className="icon-btn" onClick={onToggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>
            {theme === "dark" ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" /><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M18 14.5A7.5 7.5 0 1 1 11 4.5 6 6 0 0 0 18 14.5z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
