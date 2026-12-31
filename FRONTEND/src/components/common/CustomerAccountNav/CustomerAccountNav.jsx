import { Link, useLocation } from "react-router-dom";
import { FiGrid, FiShoppingBag, FiHeart, FiUser } from "react-icons/fi";

export default function CustomerAccountNav() {
  const location = useLocation();
  const currentPath = location.pathname;

  const links = [
    { label: "Vanity Dashboard", path: "/dashboard", Icon: FiGrid },
    { label: "My Orders", path: "/orders", Icon: FiShoppingBag },
    { label: "Wishlist", path: "/wishlist", Icon: FiHeart },
    { label: "Profile & Security", path: "/profile", Icon: FiUser },
  ];

  return (
    <nav className="mb-8 border-b border-[#EDE3D8] pb-4">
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
                  ? "bg-[#3B2926] text-[#FAF7F2] shadow-sm"
                  : "bg-white text-[#242120]/70 hover:text-[#3B2926] hover:bg-[#FAF7F2] border border-[#EDE3D8]"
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
