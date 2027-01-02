import { useState, useEffect } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  FiLayout,
  FiShoppingBag,
  FiPackage,
  FiMessageSquare,
  FiUsers,
  FiExternalLink,
  FiLogOut,
  FiMenu,
  FiX,
  FiChevronRight,
  FiBell,
  FiSun,
  FiMoon,
  FiTag,
  FiLayers,
  FiTrendingUp,
  FiImage,
  FiShield,
} from "react-icons/fi";
import { useAuth } from "../../context/useAuth";
import { useTheme } from "../../context/useTheme";
import { get } from "../../services/api";
import { useConfirm } from "../../components/common/ConfirmModal/useConfirm";

const navigationSections = [
  {
    title: "OVERVIEW",
    items: [{ name: "Dashboard", to: "/admin", icon: FiLayout, end: true }],
  },
  {
    title: "COMMERCE & CATALOG",
    items: [
      { name: "Products Catalog", to: "/admin/products", icon: FiShoppingBag },
      { name: "Orders & Returns", to: "/admin/orders", icon: FiPackage },
      { name: "Inventory Control", to: "/admin/inventory", icon: FiLayers },
      { name: "Coupons & Discounts", to: "/admin/coupons", icon: FiTag },
    ],
  },
  {
    title: "MARKETING & ANALYTICS",
    items: [
      { name: "Studio & Bookings", to: "/admin/studio", icon: FiLayers },
      { name: "Sales Reports", to: "/admin/reports", icon: FiTrendingUp },
      { name: "Homepage CMS", to: "/admin/banners", icon: FiImage },
    ],
  },
  {
    title: "OPERATIONS & SECURITY",
    items: [
      {
        name: "Support Desk",
        to: "/admin/chat",
        icon: FiMessageSquare,
        badgeKey: "chat",
      },
      { name: "Staff & Users", to: "/admin/users", icon: FiUsers },
      { name: "Audit Trail", to: "/admin/audit-logs", icon: FiShield },
    ],
  },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadChatCount, setUnreadChatCount] = useState(0);
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const confirm = useConfirm();
  const location = useLocation();
  const navigate = useNavigate();

  // Poll for customer chat messages
  useEffect(() => {
    let isMounted = true;
    const fetchUnread = async () => {
      try {
        const res = await get("/chat/admin/conversations");
        if (res?.success && isMounted) {
          const totalUnread = (res.data || []).reduce(
            (acc, curr) => acc + (curr.unreadCount || 0),
            0
          );
          setUnreadChatCount(totalUnread);
        }
      } catch {
        // Silently ignore background polling failures
      }
    };

    fetchUnread();
    const interval = setInterval(fetchUnread, 15000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [location.pathname]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    const confirmed = await confirm({
      title: "Sign Out of Admin Portal?",
      message: "Your active staff session will be closed on this device.",
      confirmText: "Sign Out",
      cancelText: "Stay",
      variant: "logout",
    });
    if (!confirmed) return;

    await logout();
    navigate("/login");
  };

  const getPageTitle = () => {
    const segment = location.pathname.split("/")[2];
    const titles = {
      products: "Products Catalog",
      orders: "Orders & Returns",
      inventory: "Inventory Control",
      coupons: "Coupons & Discounts",
      reports: "Sales Reports",
      banners: "Homepage CMS",
      studio: "Studio & Bookings",
      chat: "Support Desk",
      users: "Staff & Users",
      "audit-logs": "Audit Trail",
    };
    return titles[segment] || "Executive Overview";
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] dark:bg-[#120E0D] text-[#242120] dark:text-[#FAF7F2] flex font-sans antialiased transition-colors duration-200">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs z-40 md:hidden transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Enterprise Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 h-screen w-64 bg-white dark:bg-[#1E1715] border-r border-[#EDE3D8] dark:border-[#362B27] flex flex-col z-50 transition-transform duration-300 ease-in-out ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-[#EDE3D8] dark:border-[#362B27]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#3B2926] text-[#FAF7F2] flex items-center justify-center font-bold font-serif shadow-xs border border-[#D9A6A0]/30">
              <span className="text-xs tracking-wider">LB</span>
            </div>
            <div className="leading-tight">
              <div className="font-serif font-bold text-sm tracking-[0.18em] text-[#3B2926] dark:text-[#FAF7F2] uppercase">
                Lumina Beauté
              </div>
              <div className="text-[10px] font-medium text-[#D9A6A0] tracking-wider uppercase">
                Atelier Operations HQ
              </div>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden text-[#242120]/60 hover:text-[#3B2926] dark:text-[#D6CCC2] dark:hover:text-white p-1 rounded-md bg-transparent border-none cursor-pointer"
          >
            <FiX className="text-xl" />
          </button>
        </div>

        {/* Navigation Sections (hidden scrollbar) */}
        <nav className="flex-1 px-3 py-5 space-y-6 overflow-y-auto no-scrollbar">
          {navigationSections.map((section, idx) => (
            <div key={idx} className="space-y-1">
              <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-[#242120]/55 dark:text-[#9E9188]">
                {section.title}
              </p>
              {section.items.map((item) => {
                const Icon = item.icon;
                const hasBadge = item.badgeKey === "chat" && unreadChatCount > 0;

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `group flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-150 ${
                        isActive
                          ? "bg-[#FAF7F2] text-[#3B2926] dark:bg-[#2B221F] dark:text-[#FAF7F2] font-bold border-l-3 border-[#3B2926] dark:border-[#D9A6A0]"
                          : "text-[#242120]/70 dark:text-[#D6CCC2] hover:bg-[#FAF7F2]/70 dark:hover:bg-[#2B221F]/60 hover:text-[#3B2926] dark:hover:text-white"
                      }`
                    }
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="text-base shrink-0 opacity-80 group-hover:opacity-100" />
                      <span>{item.name}</span>
                    </div>
                    {hasBadge && (
                      <span className="bg-[#D9A6A0] text-[#3B2926] text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                        {unreadChatCount}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          ))}

          <div className="pt-2 border-t border-[#EDE3D8] dark:border-[#362B27]">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-[#242120]/70 dark:text-[#D6CCC2] hover:bg-[#FAF7F2] dark:hover:bg-[#2B221F] hover:text-[#3B2926] dark:hover:text-white transition"
            >
              <div className="flex items-center gap-3">
                <FiExternalLink className="text-base shrink-0" />
                <span>Visit Storefront</span>
              </div>
              <FiChevronRight className="text-xs opacity-60" />
            </a>
          </div>
        </nav>

        {/* User Card & Logout */}
        <div className="p-3.5 border-t border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2]/70 dark:bg-[#120E0D]/70">
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] flex items-center justify-center font-bold text-xs shrink-0">
                {user?.name ? user.name[0].toUpperCase() : "A"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#3B2926] dark:text-[#FAF7F2] truncate">
                  {user?.name || "Administrator"}
                </p>
                <p className="text-[10px] text-[#242120]/60 dark:text-[#9E9188] truncate">
                  {user?.email || "admin@example.com"}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              title="Sign out of Admin Portal"
              className="p-1.5 rounded-md text-[#242120]/60 dark:text-[#D6CCC2] hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition cursor-pointer"
            >
              <FiLogOut className="text-sm" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-clip">
        {/* Top Header */}
        <header className="h-16 bg-white/95 dark:bg-[#1E1715]/95 backdrop-blur-md border-b border-[#EDE3D8] dark:border-[#362B27] sticky top-0 z-30 px-4 sm:px-8 flex items-center justify-between transition-colors">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-2 rounded-lg text-[#3B2926] dark:text-[#FAF7F2] hover:bg-[#FAF7F2] dark:hover:bg-[#2B221F] cursor-pointer"
            >
              <FiMenu className="text-xl" />
            </button>
            <div className="flex items-center gap-2 text-xs font-medium text-[#242120]/60 dark:text-[#9E9188]">
              <span>Admin</span>
              <FiChevronRight className="text-[10px]" />
              <span className="font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                {getPageTitle()}
              </span>
            </div>
          </div>

          {/* Action Center: Theme Switcher & Notifications */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
              className="p-2 rounded-xl text-[#3B2926] dark:text-[#D6CCC2] hover:bg-[#FAF7F2] dark:hover:bg-[#2B221F] transition-colors border border-[#EDE3D8] dark:border-[#362B27] cursor-pointer"
            >
              {isDark ? (
                <FiSun className="text-base text-[#D9A6A0]" />
              ) : (
                <FiMoon className="text-base text-[#3B2926]" />
              )}
            </button>

            {/* Support Desk Shortcut with Live Badge */}
            <NavLink
              to="/admin/chat"
              title="Customer Support Desk"
              className="relative p-2 rounded-xl text-[#3B2926] dark:text-[#D6CCC2] hover:bg-[#FAF7F2] dark:hover:bg-[#2B221F] transition-colors border border-[#EDE3D8] dark:border-[#362B27]"
            >
              <FiBell className="text-base" />
              {unreadChatCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#D9A6A0] text-[#3B2926] text-[9px] font-bold rounded-full flex items-center justify-center">
                  {unreadChatCount}
                </span>
              )}
            </NavLink>

            {/* Storefront Link Button */}
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#FAF7F2] dark:text-[#120E0D] bg-[#3B2926] dark:bg-[#D9A6A0] hover:opacity-90 transition"
            >
              <FiExternalLink className="text-xs" />
              Live Store
            </a>
          </div>
        </header>

        {/* Dynamic Route Body */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
