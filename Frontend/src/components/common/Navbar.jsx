import { useState } from "react";
import { Search, Bell, ChevronDown, LogOut } from "lucide-react";
import { toast } from "react-toastify";

function Navbar({ user, title, subtitle, onLogout }) {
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
    <header className="w-full min-w-0 bg-[#f7f7fb] px-3 sm:px-6 py-4 rounded-2xl flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 lg:gap-4">
      <div className="min-w-0 pl-12 lg:pl-0">
        <h2 className="text-[15px] sm:text-[17px] font-bold text-[#24243b]">
          {title}
        </h2>

        <p className="text-[10px] sm:text-[11px] text-gray-400 mt-1">
          {subtitle}
        </p>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 w-full lg:w-auto min-w-0">
        <div className="relative flex-1 min-w-0 lg:flex-none">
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

        <button
          type="button"
          aria-label="Notifications"
          className="w-9 h-9 shrink-0 bg-white border border-gray-200 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-50"
        >
          <Bell size={14} />
        </button>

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
