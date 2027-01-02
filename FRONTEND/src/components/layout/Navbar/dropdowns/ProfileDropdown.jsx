import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../../context/useAuth.js";
import { getAssetUrl } from "../../../../services/api.js";
import { useToast } from "../../../../components/common/Toast/useToast.js";
import { useConfirm } from "../../../../components/common/ConfirmModal/useConfirm.js";

function ProfileDropdown({ onClose }) {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const confirm = useConfirm();
  const [avatarFailed, setAvatarFailed] = useState(false);

  const avatarUrl = user?.avatar ? getAssetUrl(user.avatar) : "";

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.avatar]);

  const handleLogout = async () => {
    const confirmed = await confirm({
      title: "Sign Out of Lumina Beauté?",
      message: "You will need to sign in again to access your orders, studio appointments, and saved vanity.",
      confirmText: "Sign Out",
      cancelText: "Stay Signed In",
      variant: "logout",
    });
    if (!confirmed) return;

    try {
      await logout();
      toast.info("You have been logged out.");
    } catch (error) {
      toast.error(`Logged out on this device, but server revocation failed: ${error.message}`);
    }
    onClose?.();
    navigate("/");
  };

  return (
    <div className="absolute right-0 top-[calc(100%+8px)] z-[9999] w-[280px] overflow-hidden rounded-2xl bg-white dark:bg-[#1E1715] py-5 shadow-2xl border border-[#EDE3D8] dark:border-[#362B27] max-[768px]:right-[-40px] max-[768px]:w-[250px] animate-[slideDown_0.2s_ease-out]">
      {isAuthenticated ? (
        <>
          <div className="flex items-center gap-3 border-b border-[#EDE3D8] dark:border-[#362B27] px-5 pb-5">
            {avatarUrl && !avatarFailed ? (
              <img
                src={avatarUrl}
                alt={user?.name ? `${user.name} profile` : "User profile"}
                onError={() => setAvatarFailed(true)}
                className="h-10 w-10 shrink-0 rounded-full object-cover border border-[#D9A6A0]/60 shadow-2xs"
              />
            ) : (
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#3B2926] to-[#D9A6A0] font-serif text-sm font-bold text-[#FAF7F2]">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <h3 className="mb-0.5 mt-0 truncate font-serif text-[16px] font-bold text-[#3B2926] dark:text-[#FAF7F2]">Hi, {user?.name}</h3>
              <p className="mb-1 mt-0 text-xs text-[#242120]/60 dark:text-[#D6CCC2]/70 truncate">{user?.email}</p>
              {user?.role && user?.role !== "user" && (
                <span className="inline-block rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#FAF7F2] dark:text-[#120E0D]">{user.role}</span>
              )}
            </div>
          </div>

          <ul className="m-0 list-none py-2 text-xs text-[#242120]/80 dark:text-[#D6CCC2]">
            {user?.role === "user" && (
              <li>
                <Link to="/dashboard" onClick={onClose} className="block px-5 py-2.5 hover:bg-[#FAF7F2] dark:hover:bg-[#2B221F] hover:text-[#D9A6A0] transition">My Vanity & Dashboard</Link>
              </li>
            )}
            <li>
              <Link to="/orders" onClick={onClose} className="block px-5 py-2.5 hover:bg-[#FAF7F2] dark:hover:bg-[#2B221F] hover:text-[#D9A6A0] transition">My Orders</Link>
            </li>
            <li>
              <Link to="/appointments" onClick={onClose} className="block px-5 py-2.5 hover:bg-[#FAF7F2] dark:hover:bg-[#2B221F] hover:text-[#D9A6A0] transition">My Appointments</Link>
            </li>
            <li>
              <Link to="/wishlist" onClick={onClose} className="block px-5 py-2.5 hover:bg-[#FAF7F2] dark:hover:bg-[#2B221F] hover:text-[#D9A6A0] transition">My Wishlist</Link>
            </li>
            <li>
              <Link to="/profile" onClick={onClose} className="block px-5 py-2.5 hover:bg-[#FAF7F2] dark:hover:bg-[#2B221F] hover:text-[#D9A6A0] transition">Edit Profile</Link>
            </li>
            {user?.role === "artist" && (
              <li>
                <Link to="/artist" onClick={onClose} className="block px-5 py-2.5 font-bold text-[#3B2926] dark:text-[#D9A6A0] hover:bg-[#FAF7F2] dark:hover:bg-[#2B221F] transition">Artist Portal</Link>
              </li>
            )}
            {["super_admin", "admin", "manager", "order_manager", "inventory", "support"].includes(user?.role) && (
              <li>
                <Link to="/admin" onClick={onClose} className="block px-5 py-2.5 font-bold text-[#3B2926] dark:text-[#D9A6A0] hover:bg-[#FAF7F2] dark:hover:bg-[#2B221F] transition">Staff & Admin Portal</Link>
              </li>
            )}
          </ul>

          <div className="my-2 h-px bg-[#EDE3D8] dark:bg-[#362B27]"></div>

          <button className="mx-5 mb-1 mt-1 block w-[calc(100%-40px)] cursor-pointer rounded-full border border-[#3B2926]/20 dark:border-[#D9A6A0]/40 bg-transparent px-4 py-2 text-center text-xs font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2] transition hover:border-[#3B2926] hover:bg-[#3B2926] hover:text-white dark:hover:bg-[#D9A6A0] dark:hover:text-[#120E0D]" onClick={handleLogout}>
            Sign Out
          </button>
        </>
      ) : (
        <>
          <div className="border-b border-[#EDE3D8] dark:border-[#362B27] px-5 pb-5 text-center">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#D9A6A0]">Lumina Circle</span>
            <h3 className="mb-1 mt-1 font-serif text-[16px] font-bold text-[#3B2926] dark:text-[#FAF7F2]">Welcome</h3>
            <p className="mb-4 mt-0 text-xs text-[#242120]/70 dark:text-[#D6CCC2]">
              Sign in to access your vanity, saved orders & privileges.
            </p>
            <Link to="/login" onClick={onClose} className="block w-full cursor-pointer rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] px-4 py-2.5 text-center text-xs font-bold uppercase tracking-wider text-[#FAF7F2] dark:text-[#120E0D] shadow-sm transition hover:bg-[#242120] dark:hover:bg-[#EDE3D8]">
              Sign In
            </Link>
            <Link to="/signup" onClick={onClose} className="mt-2 block w-full text-center text-[11px] text-[#3B2926] dark:text-[#D9A6A0] underline hover:opacity-80">
              New client? Register here
            </Link>
          </div>

          <ul className="m-0 list-none py-2 text-xs text-[#242120]/80 dark:text-[#D6CCC2]">
            <li>
              <Link to="/orders" onClick={onClose} className="block px-5 py-2 hover:bg-[#FAF7F2] dark:hover:bg-[#2B221F] hover:text-[#D9A6A0] transition">Orders</Link>
            </li>
            <li>
              <Link to="/wishlist" onClick={onClose} className="block px-5 py-2 hover:bg-[#FAF7F2] dark:hover:bg-[#2B221F] hover:text-[#D9A6A0] transition">Wishlist</Link>
            </li>
          </ul>
        </>
      )}
    </div>
  );
}

export default ProfileDropdown;
