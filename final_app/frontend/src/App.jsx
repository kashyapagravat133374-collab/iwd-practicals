import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import { HealthProvider } from "./hooks/useApiHealth";
import { ThemeContext, useTheme } from "./hooks/useTheme";
import VoiceInput from "./components/VoiceInput";
import DashboardPage from "./pages/DashboardPage";
import HistoryPage from "./pages/HistoryPage";
import ImagePage from "./pages/ImagePage";
import PerformancePage from "./pages/PerformancePage";
import SentimentPage from "./pages/SentimentPage";

const LINKS = [
  { to: "/", label: "Dashboard" },
  { to: "/sentiment", label: "Sentiment" },
  { to: "/image", label: "Image" },
  { to: "/performance", label: "Performance" },
  { to: "/history", label: "History" },
];

export default function App() {
  const { theme, toggle } = useTheme();
  return (
    <ThemeContext.Provider value={theme}>
    <HealthProvider>
      <a className="skip-link" href="#main">Skip to main content</a>
      <Navbar links={LINKS} theme={theme} onToggleTheme={toggle} />
      <main id="main" className="container">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/sentiment" element={<SentimentPage speech={(props) => <VoiceInput {...props} />} />} />
          <Route path="/image" element={<ImagePage />} />
          <Route path="/performance" element={<PerformancePage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="*" element={<p className="result-empty">Page not found.</p>} />
        </Routes>
      </main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <span>Kashyap Agravat (92400193036) · Intelligent Web Designing, 01AL0501 · Marwadi University</span>
          <span>React · Flask · MongoDB</span>
        </div>
      </footer>
    </HealthProvider>
    </ThemeContext.Provider>
  );
}
