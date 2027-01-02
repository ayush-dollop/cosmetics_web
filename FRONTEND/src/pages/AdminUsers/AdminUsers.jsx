import { useEffect, useState, useMemo } from "react";
import { FiSearch, FiRefreshCw, FiCheck, FiX } from "react-icons/fi";
import { useAuth } from "../../context/useAuth.js";
import { get, patch } from "../../services/api";
import CustomSelect from "../../components/common/CustomSelect/CustomSelect";
import Pagination from "../../components/common/Pagination/Pagination";
import { useConfirm } from "../../components/common/ConfirmModal/useConfirm";

const ITEMS_PER_PAGE = 10;

const AdminUsers = () => {
  const { user, isAuthenticated } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [toastMessage, setToastMessage] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const confirm = useConfirm();

  const isAdmin = ["admin", "super_admin"].includes(user?.role);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await get("/admin/users");
      const userList = response?.data || [];
      setUsers(userList);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load user directory.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && isAdmin) {
      fetchUsers();
    }
  }, [isAuthenticated, isAdmin]);

  const handleAssignRole = async (member, newRole) => {
    if (!member || member.role === newRole) return;
    const confirmed = await confirm({
      title: "Update Staff / User Role?",
      message: `Change ${member.name || member.email}'s access role from ${(member.role || "user").toUpperCase()} to ${newRole.toUpperCase()}?`,
      confirmText: "Update Role",
      variant: newRole === "user" ? "danger" : "default",
    });
    if (!confirmed) return;

    setActionLoadingId(member._id);
    setError("");

    try {
      await patch(`/admin/users/${member._id}/role`, { role: newRole });
      showToast(`User role updated to ${newRole.toUpperCase()}.`);
      await fetchUsers();
    } catch (err) {
      setError(err.message || "Failed to alter account authority.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 4000);
  };

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const name = (u.name || "").toLowerCase();
      const email = (u.email || "").toLowerCase();
      const phone = (u.phone || "").toLowerCase();
      const q = search.toLowerCase();
      return name.includes(q) || email.includes(q) || phone.includes(q);
    });
  }, [users, search]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / ITEMS_PER_PAGE));
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredUsers.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredUsers, currentPage]);

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-medium text-xs rounded-lg shadow-lg">
          <FiCheck className="text-emerald-500 text-base" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            User Directory & Access Control
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage customer accounts, verify identities, and assign store administrator roles.
          </p>
        </div>

        <button
          onClick={fetchUsers}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition disabled:opacity-50"
        >
          <FiRefreshCw className={`text-xs ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs">
          {error}
        </div>
      )}

      {/* Filter and Metrics Summary */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#242120]/45 dark:text-[#9E9188] text-xs" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search by full name, email address, or phone..."
            className="w-full h-10 bg-[#FAF7F2] dark:bg-[#120E0D] border border-[#EDE3D8] dark:border-[#362B27] rounded-xl pl-9 pr-8 text-xs text-[#242120] dark:text-[#FAF7F2] placeholder-[#242120]/45 dark:placeholder-[#9E9188] focus:outline-hidden focus:border-[#D9A6A0] transition"
          />
          {search && (
            <button
              onClick={() => {
                setSearch("");
                setCurrentPage(1);
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#242120]/45 hover:text-[#3B2926] dark:hover:text-white text-xs cursor-pointer"
            >
              <FiX />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-[#242120]/70 dark:text-[#D6CCC2] shrink-0">
          <span className="px-3 py-1.5 rounded-xl bg-[#FAF7F2] dark:bg-[#120E0D] border border-[#EDE3D8] dark:border-[#362B27] text-[#3B2926] dark:text-[#FAF7F2]">
            Total Users: {users.length}
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200 dark:border-rose-900">
            Administrators: {users.filter((u) => ["admin", "super_admin"].includes(u.role)).length}
          </span>
        </div>
      </div>

      {/* Users Table */}
      <div className="rounded-2xl bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] shadow-xs overflow-visible">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Account Member</th>
                <th className="py-3 px-4">Phone Contact</th>
                <th className="py-3 px-4">Access Role</th>
                <th className="py-3 px-4">Registration</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-slate-400">
                    <div className="w-6 h-6 border-2 border-slate-300 dark:border-slate-700 border-t-rose-600 rounded-full animate-spin mx-auto mb-2" />
                    Loading directory...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-slate-400">
                    No matching users found in directory.
                  </td>
                </tr>
              ) : (
                paginatedUsers.map((member) => {
                  const isCurrentUser = member._id === (user?.id || user?._id);
                  const isActionLoading = actionLoadingId === member._id;

                  return (
                    <tr
                      key={member._id || member.email}
                      className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold flex items-center justify-center text-xs shrink-0 border border-slate-300 dark:border-slate-700">
                            {member.name?.charAt(0)?.toUpperCase() || "U"}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900 dark:text-slate-100">
                              {member.name}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                              {member.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                        {member.phone ? (
                          <div className="flex items-center gap-1.5">
                            <span>{member.phone}</span>
                            {member.phoneVerified && (
                              <span className="text-[9px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-1 rounded border border-emerald-200 dark:border-emerald-800">
                                Verified
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">None</span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        {(() => {
                          const roleConfig = {
                            admin: {
                              label: "Administrator",
                              badge: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900",
                              dot: "bg-rose-500",
                            },
                            manager: {
                              label: "Store Manager",
                              badge: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-900",
                              dot: "bg-indigo-500",
                            },
                            inventory: {
                              label: "Inventory Staff",
                              badge: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900",
                              dot: "bg-amber-500",
                            },
                            support: {
                              label: "Support Agent",
                              badge: "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-900",
                              dot: "bg-teal-500",
                            },
                            user: {
                              label: "Customer",
                              badge: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
                              dot: "bg-slate-400",
                            },
                          };
                          const conf = roleConfig[member.role] || roleConfig.user;
                          return (
                            <span
                              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${conf.badge}`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${conf.dot}`} />
                              {conf.label}
                            </span>
                          );
                        })()}
                      </td>

                      <td className="py-3 px-4 text-slate-500 dark:text-slate-400 text-[11px]">
                        {member.createdAt
                          ? new Date(member.createdAt).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })
                          : "—"}
                      </td>

                      <td className="py-3 px-4 text-right">
                        {isCurrentUser ? (
                          <span className="text-[11px] font-medium text-slate-400 italic">
                            Your Active Session
                          </span>
                        ) : (
                          <CustomSelect
                            ariaLabel={`Assign role for ${member.name}`}
                            value={member.role || "user"}
                            onChange={(val) => !isActionLoading && handleAssignRole(member, val)}
                            className="w-40 ml-auto text-left"
                            buttonClassName="h-8 text-[11px]"
                            options={[
                              { value: "user", label: "Customer" },
                              { value: "artist", label: "Makeup Artist" },
                              { value: "support", label: "Support Agent" },
                              { value: "inventory", label: "Inventory Staff" },
                              { value: "order_manager", label: "Order Manager" },
                              { value: "manager", label: "Store Manager" },
                              { value: "admin", label: "Administrator" },
                              { value: "super_admin", label: "Super Admin" },
                            ]}
                          />
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {!loading && totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          itemsPerPage={ITEMS_PER_PAGE}
          totalItems={filteredUsers.length}
        />
      )}
    </div>
  );
};

export default AdminUsers;
