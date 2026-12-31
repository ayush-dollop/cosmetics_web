import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../../context/useAuth.js";
import { useToast } from "../../../../components/common/Toast/useToast.js";

function ProfileDropdown() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const handleLogout = async () => {
    try {
      await logout();
      toast.info("You have been logged out.");
    } catch (error) {
      toast.error(`Logged out on this device, but server revocation failed: ${error.message}`);
    }
    navigate("/");
  };

  return (
    <div className="absolute right-0 top-[calc(100%+8px)] z-[9999] w-[280px] overflow-hidden rounded-2xl bg-white py-5 shadow-2xl border border-[#EDE3D8] max-[768px]:right-[-20px] max-[768px]:w-[240px]">
      {isAuthenticated ? (
        <>
          <div className="border-b border-[#EDE3D8] px-5 pb-5">
            <h3 className="mb-1 mt-0 font-serif text-[16px] font-bold text-[#3B2926]">Hi, {user?.name}</h3>
            <p className="mb-2 mt-0 text-xs text-[#242120]/60 truncate">{user?.email}</p>
            {user?.role && user?.role !== "user" && (
              <span className="inline-block rounded-full bg-[#3B2926] px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#FAF7F2]">{user.role}</span>
            )}
          </div>

          <ul className="m-0 list-none py-2 text-xs text-[#242120]/80">
            {user?.role === "user" && (
              <li>
                <Link to="/dashboard" className="block px-5 py-2.5 hover:bg-[#FAF7F2] hover:text-[#D9A6A0] transition">My Vanity & Dashboard</Link>
              </li>
            )}
            <li>
              <Link to="/orders" className="block px-5 py-2.5 hover:bg-[#FAF7F2] hover:text-[#D9A6A0] transition">My Orders</Link>
            </li>
            <li>
              <Link to="/wishlist" className="block px-5 py-2.5 hover:bg-[#FAF7F2] hover:text-[#D9A6A0] transition">My Wishlist</Link>
            </li>
            <li>
              <Link to="/profile" className="block px-5 py-2.5 hover:bg-[#FAF7F2] hover:text-[#D9A6A0] transition">Edit Profile</Link>
            </li>
            {["admin", "manager", "inventory", "support"].includes(user?.role) && (
              <>
                <li>
                  <Link to="/admin" className="block px-5 py-2.5 font-bold text-[#3B2926] hover:bg-[#FAF7F2] hover:text-[#D9A6A0] transition">Staff & Admin Portal</Link>
                </li>
              </>
            )}
          </ul>

          <div className="my-2 h-px bg-[#EDE3D8]"></div>

          <button className="mx-5 mb-1 mt-1 block w-[calc(100%-40px)] cursor-pointer rounded-full border border-[#3B2926]/20 bg-transparent px-4 py-2 text-center text-xs font-bold uppercase tracking-wider text-[#3B2926] transition hover:border-[#3B2926] hover:bg-[#3B2926] hover:text-white" onClick={handleLogout}>
            Sign Out
          </button>
        </>
      ) : (
        <>
          <div className="border-b border-[#EDE3D8] px-5 pb-5 text-center">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#D9A6A0]">Lumina Circle</span>
            <h3 className="mb-1 mt-1 font-serif text-[16px] font-bold text-[#3B2926]">Welcome</h3>
            <p className="mb-4 mt-0 text-xs text-[#242120]/70">
              Sign in to access your vanity, saved orders & privileges.
            </p>
            <Link to="/login" className="block w-full cursor-pointer rounded-full bg-[#3B2926] px-4 py-2.5 text-center text-xs font-bold uppercase tracking-wider text-[#FAF7F2] shadow-sm transition hover:bg-[#242120]">
              Sign In
            </Link>
            <Link to="/signup" className="mt-2 block w-full text-center text-[11px] text-[#3B2926] underline hover:text-[#D9A6A0]">
              New client? Register here
            </Link>
          </div>

          <ul className="m-0 list-none py-2 text-xs text-[#242120]/80">
            <li>
              <Link to="/orders" className="block px-5 py-2 hover:bg-[#FAF7F2] hover:text-[#D9A6A0] transition">Orders</Link>
            </li>
            <li>
              <Link to="/wishlist" className="block px-5 py-2 hover:bg-[#FAF7F2] hover:text-[#D9A6A0] transition">Wishlist</Link>
            </li>
          </ul>
        </>
      )}
    </div>
  );
}

export default ProfileDropdown;
