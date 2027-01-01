import { useEffect, useState } from "react";
import {
  FiCamera,
  FiCheckCircle,
  FiAlertCircle,
  FiEye,
  FiEyeOff,
  FiLock,
  FiMail,
  FiPhone,
  FiShield,
  FiUser,
  FiX,
} from "react-icons/fi";
import { getAssetUrl, patch, post, postForm } from "../../services/api";
import { useAuth } from "../../context/useAuth.js";
import { useToast } from "../../components/common/Toast/useToast.js";
import CustomerAccountNav from "../../components/common/CustomerAccountNav/CustomerAccountNav.jsx";

const inputClass =
  "h-11 w-full rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] px-4 text-sm text-[#242120] dark:text-[#FAF7F2] placeholder-[#242120]/40 dark:placeholder-[#9E9188] outline-none transition focus:border-[#3B2926] dark:focus:border-[#D9A6A0] focus:bg-white dark:focus:bg-[#181210] focus:ring-2 focus:ring-[#3B2926]/10 disabled:cursor-not-allowed disabled:opacity-60";

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    currentPassword: "",
    newPassword: "",
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarLoadFailed, setAvatarLoadFailed] = useState(false);
  const [phoneOtp, setPhoneOtp] = useState("");
  const [phoneOtpSent, setPhoneOtpSent] = useState(false);
  const [phoneLoading, setPhoneLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        name: prev.name || user.name || "",
        phone: prev.phone || user.phone || "",
      }));
    }
  }, [user]);

  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreview("");
      return undefined;
    }

    const previewUrl = URL.createObjectURL(avatarFile);
    setAvatarPreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [avatarFile]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {};
    if (form.name.trim() && form.name.trim() !== user?.name) {
      payload.name = form.name.trim();
    }
    if (form.phone.trim() !== (user?.phone || "")) {
      payload.phone = form.phone.trim();
    }
    if (form.currentPassword || form.newPassword) {
      payload.currentPassword = form.currentPassword;
      payload.newPassword = form.newPassword;
    }

    if (Object.keys(payload).length === 0 && !avatarFile) {
      toast.info("No changes to save.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      let updatedProfile = null;
      if (Object.keys(payload).length > 0) {
        const response = await patch("/auth/me", payload);
        updatedProfile = response?.data;
        if (updatedProfile) {
          const { token, ...updatedUser } = updatedProfile;
          updateUser(updatedUser, token);
        }
      }

      if (avatarFile) {
        const avatarData = new FormData();
        avatarData.append("avatar", avatarFile);
        const avatarResponse = await postForm("/auth/me/avatar", avatarData);
        if (avatarResponse?.data) updateUser(avatarResponse.data);
        setAvatarFile(null);
      }

      toast.success("Profile updated successfully.");
      setForm((prev) => ({
        ...prev,
        name: updatedProfile?.name ?? prev.name,
        phone: updatedProfile?.phone ?? prev.phone,
        currentPassword: "",
        newPassword: "",
      }));
    } catch (err) {
      setError(err.message || "Unable to update profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const sendPhoneOtp = async () => {
    setPhoneLoading(true);
    setError("");
    try {
      const response = await post("/auth/phone/otp", { phone: form.phone });
      setPhoneOtpSent(true);
      toast.success(response?.message || "Verification code sent.");
    } catch (requestError) {
      setError(requestError.message || "Unable to send phone verification code.");
    } finally {
      setPhoneLoading(false);
    }
  };

  const verifyPhoneOtp = async () => {
    setPhoneLoading(true);
    setError("");
    try {
      const response = await post("/auth/phone/verify", {
        phone: form.phone,
        otp: phoneOtp,
      });
      if (response?.data) updateUser(response.data);
      setPhoneOtp("");
      setPhoneOtpSent(false);
      toast.success("Phone number verified.");
    } catch (requestError) {
      setError(requestError.message || "Unable to verify phone number.");
    } finally {
      setPhoneLoading(false);
    }
  };

  const handleAvatarSelection = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setAvatarFile(null);
      setError("Profile photo must be 2 MB or smaller.");
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setAvatarFile(null);
      setError("Choose a JPG, PNG or WebP image.");
      return;
    }

    setError("");
    setAvatarLoadFailed(false);
    setAvatarFile(file);
    setAvatarUploading(true);

    try {
      const avatarData = new FormData();
      avatarData.append("avatar", file);
      const avatarResponse = await postForm("/auth/me/avatar", avatarData);
      if (avatarResponse?.data) {
        updateUser({ ...(user || {}), ...avatarResponse.data });
      }
      setAvatarFile(null);
      toast.success("Profile photo updated.");
    } catch (err) {
      setAvatarFile(null);
      const message = err.message || "Unable to upload profile photo.";
      setError(message);
      toast.error(message);
    } finally {
      setAvatarUploading(false);
    }
  };

  const profileImage =
    avatarPreview || (user?.avatar ? getAssetUrl(user.avatar) : "");

  useEffect(() => {
    setAvatarLoadFailed(false);
  }, [profileImage]);

  return (
    <main className="min-h-screen bg-[#FAF7F2] dark:bg-[#120E0D] px-4 pb-20 pt-8 text-[#242120] dark:text-[#FAF7F2] sm:px-6 transition-colors">
      <div className="mx-auto max-w-5xl">
        <CustomerAccountNav />

        {/* Page Title */}
        <div className="mb-8 pb-6 border-b border-[#EDE3D8] dark:border-[#362B27]">
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.26em] text-[#D9A6A0]">
            Personal Credentials
          </p>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#3B2926] dark:text-[#FAF7F2] sm:text-4xl">
            Profile &amp; Security Settings
          </h1>
          <p className="mt-1 text-xs text-[#242120]/70 dark:text-[#D6CCC2]">
            Keep your personal details up to date and your vanity account secure.
          </p>
        </div>

        {/* Main Luxury Settings Card */}
        <div className="overflow-hidden rounded-3xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] shadow-xs">
          <div className="h-1 bg-gradient-to-r from-[#3B2926] via-[#D9A6A0] to-[#EDE3D8] dark:from-[#D9A6A0] dark:via-[#3B2926] dark:to-[#D9A6A0]" />

          <div className="p-5 sm:p-8 lg:p-10 space-y-8">
            {/* Avatar Section */}
            <div className="flex flex-col items-center gap-5 rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] p-5 sm:flex-row sm:justify-between">
              <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left min-w-0">
                <div className="grid size-20 sm:size-22 shrink-0 place-items-center overflow-hidden rounded-2xl border-2 border-white dark:border-[#362B27] bg-gradient-to-br from-[#3B2926] to-[#D9A6A0] text-2xl font-serif font-bold text-[#FAF7F2] shadow-md">
                  {profileImage && !avatarLoadFailed ? (
                    <img
                      src={profileImage}
                      alt={`${user?.name || "Your"} profile`}
                      onError={() => setAvatarLoadFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    user?.name?.charAt(0)?.toUpperCase() || "U"
                  )}
                </div>

                <div className="min-w-0">
                  <p className="font-serif text-base font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                    Profile Portrait
                  </p>
                  <p className="mt-0.5 text-xs text-[#242120]/65 dark:text-[#D6CCC2]">
                    {avatarUploading
                      ? "Uploading & saving portrait..."
                      : "JPG, PNG or WebP up to 2 MB. Saves automatically."}
                  </p>
                  {avatarFile && (
                    <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] px-3 py-1 text-[11px]">
                      <span className="max-w-[180px] truncate font-medium text-[#3B2926] dark:text-[#D9A6A0]">
                        {avatarFile.name}
                      </span>
                      {!avatarUploading && (
                        <button
                          type="button"
                          onClick={() => setAvatarFile(null)}
                          aria-label="Remove selected photo"
                          className="text-rose-600 dark:text-rose-400 hover:opacity-80 flex items-center"
                        >
                          <FiX className="text-xs" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <label
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2] shadow-2xs transition ${
                  loading || avatarUploading
                    ? "cursor-not-allowed opacity-60"
                    : "cursor-pointer hover:border-[#D9A6A0] hover:bg-[#EDE3D8]/40 dark:hover:bg-[#2B221F]"
                }`}
              >
                <FiCamera className="text-sm text-[#D9A6A0]" />
                <span>{avatarUploading ? "Uploading..." : "Choose Photo"}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={handleAvatarSelection}
                  disabled={loading || avatarUploading}
                />
              </label>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-2xl border border-rose-200 dark:border-rose-900/50 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-xs font-medium text-rose-800 dark:text-rose-200"
              >
                <FiAlertCircle className="mt-0.5 text-base shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form className="space-y-8" onSubmit={handleSubmit} noValidate>
              {/* Identity Fields */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="name"
                    className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2]"
                  >
                    <FiUser className="text-[#D9A6A0]" />
                    <span>Full Name</span>
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Your full name"
                    disabled={loading}
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="email"
                    className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2]"
                  >
                    <FiMail className="text-[#D9A6A0]" />
                    <span>Email Address</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={user?.email || ""}
                    disabled
                    placeholder="Email cannot be changed"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Phone & Verification Box */}
              <div className="rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="phone"
                    className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2]"
                  >
                    <FiPhone className="text-[#D9A6A0]" />
                    <span>Phone Number</span>
                  </label>
                  {user?.phoneVerified ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                      <FiCheckCircle className="text-xs" />
                      Verified
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                      Not Verified
                    </span>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+91 98765 43210"
                    disabled={loading || user?.phoneVerified}
                    className="h-11 flex-1 rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] px-4 text-sm text-[#242120] dark:text-[#FAF7F2] placeholder-[#242120]/40 dark:placeholder-[#9E9188] outline-none transition focus:border-[#3B2926] dark:focus:border-[#D9A6A0] disabled:opacity-60"
                  />
                  {!user?.phoneVerified && (
                    <button
                      type="button"
                      onClick={sendPhoneOtp}
                      disabled={phoneLoading || !form.phone.trim()}
                      className="h-11 shrink-0 rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] px-5 text-xs font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2] transition hover:border-[#D9A6A0] hover:bg-[#EDE3D8]/40 dark:hover:bg-[#2B221F] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {phoneLoading
                        ? "Sending..."
                        : phoneOtpSent
                          ? "Resend Code"
                          : "Verify Phone"}
                    </button>
                  )}
                </div>

                {phoneOtpSent && !user?.phoneVerified && (
                  <div className="flex flex-col sm:flex-row sm:items-end gap-3 rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-4">
                    <div className="flex-1 space-y-1.5">
                      <label
                        htmlFor="phoneOtp"
                        className="block text-[11px] font-bold uppercase tracking-wider text-[#242120]/70 dark:text-[#D6CCC2]"
                      >
                        Enter 6-Digit Verification Code
                      </label>
                      <input
                        id="phoneOtp"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        value={phoneOtp}
                        onChange={(event) =>
                          setPhoneOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                        }
                        placeholder="••••••"
                        className="h-11 w-full sm:max-w-[220px] rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] px-4 text-center text-base font-bold tracking-[0.4em] text-[#3B2926] dark:text-[#FAF7F2] outline-none focus:border-[#3B2926] dark:focus:border-[#D9A6A0]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={verifyPhoneOtp}
                      disabled={phoneLoading || phoneOtp.length !== 6}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <FiCheckCircle className="text-sm" />
                      <span>{phoneLoading ? "Verifying..." : "Confirm OTP"}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Password Change Section */}
              <div className="pt-6 border-t border-[#EDE3D8] dark:border-[#362B27] space-y-5">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-[#FAF7F2] dark:bg-[#2B221F] border border-[#EDE3D8] dark:border-[#362B27] flex items-center justify-center text-[#D9A6A0]">
                    <FiShield className="text-sm" />
                  </span>
                  <div>
                    <h2 className="font-serif text-lg font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                      Change Password
                    </h2>
                    <p className="text-[11px] text-[#242120]/60 dark:text-[#9E9188]">
                      Optional — leave blank if you want to keep your current password.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="currentPassword"
                      className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2]"
                    >
                      <FiLock className="text-[#D9A6A0]" />
                      <span>Current Password</span>
                    </label>
                    <div className="relative">
                      <input
                        id="currentPassword"
                        name="currentPassword"
                        type={showCurrentPassword ? "text" : "password"}
                        value={form.currentPassword}
                        onChange={handleChange}
                        placeholder="Enter current password"
                        disabled={loading}
                        className={`${inputClass} pr-11`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPassword((v) => !v)}
                        aria-label={showCurrentPassword ? "Hide current password" : "Show current password"}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#242120]/50 dark:text-[#9E9188] hover:text-[#3B2926] dark:hover:text-[#FAF7F2] transition"
                      >
                        {showCurrentPassword ? <FiEyeOff className="text-base" /> : <FiEye className="text-base" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="newPassword"
                      className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2]"
                    >
                      <FiLock className="text-[#D9A6A0]" />
                      <span>New Password</span>
                    </label>
                    <div className="relative">
                      <input
                        id="newPassword"
                        name="newPassword"
                        type={showNewPassword ? "text" : "password"}
                        value={form.newPassword}
                        onChange={handleChange}
                        placeholder="8+ chars: upper, lower & number"
                        disabled={loading}
                        className={`${inputClass} pr-11`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword((v) => !v)}
                        aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#242120]/50 dark:text-[#9E9188] hover:text-[#3B2926] dark:hover:text-[#FAF7F2] transition"
                      >
                        {showNewPassword ? <FiEyeOff className="text-base" /> : <FiEye className="text-base" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Save Footer Action */}
              <div className="pt-4 border-t border-[#EDE3D8] dark:border-[#362B27] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-[11px] text-[#242120]/60 dark:text-[#9E9188]">
                  Password changes automatically refresh your secure session token.
                </p>
                <button
                  type="submit"
                  className="w-full sm:w-auto sm:px-10 h-11 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] hover:opacity-95 text-[#FAF7F2] dark:text-[#120E0D] text-xs font-bold uppercase tracking-[0.2em] shadow-md hover:shadow-lg transition-all active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={loading}
                >
                  {loading ? "Saving Changes..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
};

export default ProfilePage;
