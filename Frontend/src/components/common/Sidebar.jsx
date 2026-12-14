import { useState } from "react";
import { NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";

function Sidebar({ navigation, user }) {
  const [isOpen, setIsOpen] = useState(false);

  const name = user?.fullName || user?.name || "User";

  const role = user?.role || navigation?.roleLabel || "User";
  const roleLabel =
    String(role).charAt(0).toUpperCase() + String(role).slice(1).toLowerCase();

  const initials = name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const closeSidebar = () => setIsOpen(false);

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open sidebar"
          aria-expanded={false}
          className="fixed top-4 left-4 z-[60] lg:hidden flex items-center justify-center w-10 h-10 rounded-lg bg-white text-gray-700 shadow-sm"
        >
          <Menu size={22} />
        </button>
      )}

      {isOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={closeSidebar}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 h-screen w-64 lg:w-65 bg-[#f5f5f5] p-1.5 lg:p-3 transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="h-full bg-white rounded-xl sm:rounded-2xl flex flex-col px-3 sm:px-5">
          <div className="flex items-center justify-between gap-2 py-6 sm:py-7 border-b border-gray-100">
            <h1 className="text-2xl font-bold">
              <span className="text-violet-600">edu</span>
              <span className="text-gray-900">pay</span>
            </h1>

            <div className="flex items-center gap-2">
              <span className="text-[10px] font-semibold text-violet-600 bg-violet-50 rounded-full px-3 py-2">
                {roleLabel}
              </span>

              <button
                type="button"
                onClick={closeSidebar}
                aria-label="Close sidebar"
                className="sm:hidden flex items-center justify-center w-9 h-9 rounded-lg text-gray-600 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          <div className="pt-8 pb-3">
            <p className="text-[10px] font-semibold tracking-wider text-gray-400">
              {navigation?.sectionLabel}
            </p>
          </div>

          <nav className="flex-1 space-y-1">
            {navigation?.menu?.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  title={item.label}
                  onClick={closeSidebar}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-3 rounded-xl text-[13px] font-medium transition ${
                      isActive
                        ? "bg-[#f0edff] text-[#7556e8]"
                        : "text-gray-700 hover:bg-gray-50"
                    }`
                  }
                >
                  <Icon size={17} strokeWidth={1.8} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="border-t border-gray-100 py-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 shrink-0 rounded-full bg-[#e9e2ff] text-violet-600 flex items-center justify-center text-xs font-semibold">
                {initials}
              </div>

              <div className="min-w-0">
                <p className="text-xs font-semibold text-gray-800 truncate">
                  {name}
                </p>

                <p className="text-[10px] text-gray-400 truncate">
                  {user?.email || `${roleLabel} Account`}
                </p>

                <p className="text-[10px] text-violet-600">{roleLabel}</p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
