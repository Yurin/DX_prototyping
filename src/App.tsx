import { Link, Route, Routes, useLocation } from "react-router-dom";
import { BarChart3, Heart, Home, MapPinned, Search } from "lucide-react";
import HomePage from "./pages/HomePage";
import SearchPage from "./pages/SearchPage";
import ResultsPage from "./pages/ResultsPage";
import FacilityDetailPage from "./pages/FacilityDetailPage";
import FavoritesPage from "./pages/FavoritesPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import AdminMapPage from "./pages/AdminMapPage";

const navItems = [
  { to: "/", label: "ホーム", icon: Home },
  { to: "/search", label: "探す", icon: Search },
  { to: "/favorites", label: "お気に入り", icon: Heart },
  { to: "/admin", label: "行政", icon: BarChart3 }
];

export default function App() {
  const location = useLocation();
  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="sticky top-0 z-40 border-b border-leaf bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="font-bold text-moss">
            こそだてアクセス武蔵野
          </Link>
          <nav className="hidden gap-2 sm:flex" aria-label="主要メニュー">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`rounded px-3 py-2 text-sm font-semibold ${
                  location.pathname === item.to ? "bg-leaf text-moss" : "hover:bg-skysoft"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-5 pb-24">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/results" element={<ResultsPage />} />
          <Route path="/facilities/:facilityId" element={<FacilityDetailPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/map" element={<AdminMapPage />} />
        </Routes>
      </main>
      <nav
        className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-4 border-t border-leaf bg-paper sm:hidden"
        aria-label="下部メニュー"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = location.pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold ${
                active ? "text-moss" : "text-ink"
              }`}
            >
              <Icon size={20} aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
