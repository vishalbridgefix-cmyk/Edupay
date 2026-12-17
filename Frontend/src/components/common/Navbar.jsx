import { useState } from "react";
import { Search, ChevronDown, LogOut, Menu } from "lucide-react";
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
    <header className="sticky top:-1px z-40 flex w-full flex-col gap-3 bg-[#f7f7fb] py-3 sm:min-h-18 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:py-4">
      <div className="flex min-w-0 items-center gap-3 sm:pl-5">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Open sidebar"
          aria-expanded={isSidebarOpen}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-gray-700 shadow-sm sm:hidden"
        >
          <Menu size={20} strokeWidth={2} />
        </button>

        <div className="min-w-0">
          <h2
            className={`text-base font-bold leading-6 text-[#24243b] sm:text-[17px] ${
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
            className={`mt-1 text-[11px] leading-4 text-gray-400 ${
              hideSubtitleOnMobile ? "hidden sm:block" : ""
            }`}
          >
            {subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4 sm:ml-auto">
        <div
          className={`relative w-full sm:w-auto ${
            hideSearchOnMobile ? "hidden sm:block" : ""
          }`}
        >
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search workspace"
            className="h-9 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-xs outline-none focus:border-purple-300 sm:w-44 lg:w-52"
          />
        </div>

        <div className="relative shrink-0">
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
                className="h-9 w-9 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e8e1ff] text-[10px] font-semibold text-[#7556e8]">
                {initials}
              </div>
            )}

            <ChevronDown size={13} className="text-gray-500" />
          </button>

          {showProfile && (
            <div className="absolute right-0 top-12 z-50 w-48 rounded-xl border border-gray-200 bg-white p-2 shadow-lg">
              <div className="border-b border-gray-100 px-3 py-2">
                <p className="text-sm font-semibold text-gray-800">{name}</p>
                <p className="text-xs text-gray-400">{user?.email}</p>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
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
