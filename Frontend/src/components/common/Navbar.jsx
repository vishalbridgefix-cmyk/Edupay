import { useState } from "react";
import { Search, ChevronDown, LogOut, Menu, X } from "lucide-react";
import { toast } from "react-toastify";

function Navbar({
  user,
  title,
  subtitle,
  onLogout,
  hideTitleOnMobile = false,
  hideSubtitleOnMobile = false,
  keepTitleOnOneLineOnMobile = false,
  hideSearchOnMobile = false,
  hideSearch = false,
  isSidebarOpen,
  onToggleSidebar,
}) {
  const [search, setSearch] = useState("");
  const [showProfile, setShowProfile] = useState(false);
  const [imageError, setImageError] = useState(false);

  const name = user?.fullName || user?.name || "User";
  const profileImage = user?.profileImage || user?.ProfileImage;

  const initials = name
    .split(" ")
    .filter(Boolean)
    .map((word) => word.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    try {
      await onLogout?.();
      setShowProfile(false);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Logout failed. Please try again.",
      );
    }
  };

  return (
    <header className="sticky top-[-1px] z-40 flex min-h-18 w-full items-center justify-between gap-4 bg-[#f7f7fb] pb-6 py-4">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={isSidebarOpen ? "Close sidebar" : "Open sidebar"}
          aria-expanded={isSidebarOpen}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-gray-700 shadow-sm sm:hidden"
        >
          {isSidebarOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
        <div className="min-w-0">
          <h2
            className={`text-[17px] font-bold text-[#24243b] ${
              hideTitleOnMobile ? "hidden sm:block" : ""
            } ${
              keepTitleOnOneLineOnMobile
                ? "whitespace-nowrap sm:whitespace-normal"
                : ""
            }`}
          >
            {title}
          </h2>
          <p
            className={`mt-1 text-[11px] text-gray-400 ${
              hideSubtitleOnMobile ? "hidden sm:block" : ""
            }`}
          >
            {subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div
          className={`relative ${
            hideSearch ? "hidden" : "hidden sm:block"
          }`}
        >
          <Search
            size={13}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search workspace"
            className="w-full lg:w-52 h-9 bg-white border border-gray-200 rounded-lg pl-8 pr-3 text-[10px] outline-none focus:border-purple-300"
          />
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setShowProfile(!showProfile)}
            aria-label="Profile menu"
            aria-expanded={showProfile}
            className="flex items-center gap-1"
          >
            {profileImage && !imageError ? (
              <img
                src={profileImage}
                alt={name}
                onError={() => setImageError(true)}
                className="w-9 h-9 rounded-full object-cover"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-[#e8e1ff] text-[#7556e8] flex items-center justify-center text-[10px] font-semibold">
                {initials}
              </div>
            )}

            <ChevronDown size={13} className="text-gray-500" />
          </button>

          {showProfile && (
            <div className="absolute right-0 top-12 z-50 w-48 bg-white border border-gray-200 rounded-xl shadow-lg p-2">
              <div className="px-3 py-2 border-b border-gray-100">
                <p className="text-sm font-semibold text-gray-800">{name}</p>

                <p className="text-xs text-gray-400">{user?.email}</p>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2 mt-1 text-sm text-red-600 rounded-lg hover:bg-red-50"
              >
                <LogOut size={15} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
