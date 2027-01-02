import { Link, useLocation } from "react-router-dom";
import { FiCalendar, FiGrid, FiShoppingBag, FiHeart, FiUser } from "react-icons/fi";

export default function CustomerAccountNav() {
  const location = useLocation();
  const currentPath = location.pathname;

  const links = [
    { label: "Vanity Dashboard", path: "/dashboard", Icon: FiGrid },
    { label: "My Orders", path: "/orders", Icon: FiShoppingBag },
    { label: "Appointments", path: "/appointments", Icon: FiCalendar },
    { label: "Wishlist", path: "/wishlist", Icon: FiHeart },
    { label: "Profile & Security", path: "/profile", Icon: FiUser },
  ];

  return (
    <nav className="mb-8 border-b border-[#EDE3D8] dark:border-[#362B27] pb-4">
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        {links.map(({ label, path, Icon }) => {
          const isActive =
            path === "/dashboard"
              ? currentPath === "/dashboard"
              : currentPath.startsWith(path);

          return (
            <Link
              key={path}
              to={path}
              className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
                isActive
                  ? "bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] shadow-sm"
                  : "bg-white dark:bg-[#1E1715] text-[#242120]/70 dark:text-[#D6CCC2] hover:text-[#3B2926] dark:hover:text-[#FAF7F2] hover:bg-[#FAF7F2] dark:hover:bg-[#2B221F] border border-[#EDE3D8] dark:border-[#362B27]"
              }`}
            >
              <Icon className="text-sm shrink-0" />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
