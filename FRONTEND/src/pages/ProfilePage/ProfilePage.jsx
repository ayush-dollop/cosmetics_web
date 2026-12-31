import { useEffect, useState } from "react";
import {
  FaCamera,
  FaCheckCircle,
  FaEnvelope,
  FaExclamationCircle,
  FaEye,
  FaEyeSlash,
  FaShieldAlt,
} from "react-icons/fa";
import { getAssetUrl, patch, post, postForm } from "../../services/api";
import { useAuth } from "../../context/useAuth.js";
import { useToast } from "../../components/common/Toast/useToast.js";
import CustomerAccountNav from "../../components/common/CustomerAccountNav/CustomerAccountNav.jsx";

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
  const [phoneOtp, setPhoneOtp] = useState("");
  const [phoneOtpSent, setPhoneOtpSent] = useState(false);
  const [phoneLoading, setPhoneLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);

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

    // Build only the fields the user actually touched
    const payload = {};
    if (form.name.trim() && form.name.trim() !== user?.name)
      payload.name = form.name.trim();
    if (form.phone.trim() !== (user?.phone || ""))
      payload.phone = form.phone.trim();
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
      const response = await patch("/auth/me", payload);
      const updatedProfile = response?.data;
      if (updatedProfile) {
        const { token, ...updatedUser } = updatedProfile;
        updateUser(updatedUser, token);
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

  const profileImage =
    avatarPreview || (user?.avatar ? getAssetUrl(user.avatar) : "");

  return (
    <main className="min-h-screen bg-[#FAF7F2] px-4 pb-16 pt-28 text-[#242120] sm:px-6">
      <div className="mx-auto max-w-5xl">
        <CustomerAccountNav />

        <div className="mb-8">
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.24em] text-[#D9A6A0]">
            Personal Credentials
          </p>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#3B2926] sm:text-4xl">
            Profile & Security Settings
          </h1>
          <p className="mt-1 text-xs text-[#242120]/70">
            Keep your personal details up to date and your vanity account secure.
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] shadow-[var(--shadow-lg)]">
          <div className="h-2 bg-gradient-to-r from-[var(--primary-color)] via-rose-400 to-[var(--secondary-color)]" />
          <div className="p-5 sm:p-8">
          <div className="mb-8 flex flex-col items-center gap-4 rounded-2xl bg-[var(--bg-secondary)] p-5 text-center sm:flex-row sm:text-left">
            <div className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-3xl bg-gradient-to-br from-[var(--primary-color)] to-[var(--secondary-color)] text-3xl font-extrabold text-white shadow-lg ring-4 ring-[var(--bg-card)]">
              {profileImage ? (
                <img
                  src={profileImage}
                  alt={`${user?.name || "Your"} profile`}
                  className="h-full w-full object-cover"
                />
              ) : (
                user?.name?.charAt(0)?.toUpperCase() || "U"
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-bold">Your profile photo</p>
              <p className="mt-1 text-sm leading-5 text-[var(--text-secondary)]">
                Make your account feel like yours. JPG, PNG or WebP, up to 2 MB.
              </p>
              {avatarFile && (
                <div className="mt-2 flex items-center gap-3">
                  <p className="min-w-0 truncate text-xs font-semibold text-[var(--primary-color)]">
                    Previewing: {avatarFile.name}
                  </p>
                  <button
                    type="button"
                    onClick={() => setAvatarFile(null)}
                    className="shrink-0 rounded-lg px-2 py-1 text-xs font-bold text-[var(--text-secondary)] hover:bg-[var(--bg-card)]"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
            <label className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-3 text-sm font-bold text-[var(--text-primary)] transition hover:border-[var(--primary-color)] hover:text-[var(--primary-color)] focus-within:ring-2 focus-within:ring-[var(--primary-glow)]">
              <FaCamera aria-hidden="true" />
              Choose photo
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  if (file.size > 2 * 1024 * 1024) {
                    setAvatarFile(null);
                    setError("Profile photo must be 2 MB or smaller.");
                    event.target.value = "";
                    return;
                  }
                  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
                    setAvatarFile(null);
                    setError("Choose a JPG, PNG or WebP image.");
                    event.target.value = "";
                    return;
                  }
                  setError("");
                  setAvatarFile(file);
                }}
                disabled={loading}
              />
            </label>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-5 text-rose-700"
            >
              <FaExclamationCircle aria-hidden="true" className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form className="grid grid-cols-1 gap-6 sm:grid-cols-2" onSubmit={handleSubmit} noValidate>
            {/* Name */}
            <div className="profile-form-group [display:flex] [flex-direction:column] [gap:6px] [&_label]:[font-size:13px] [&_label]:[font-weight:600] [&_label]:[color:var(--text-secondary,_#535766)] [&_input]:[width:100%] [&_input]:[padding:12px_14px] [&_input]:[border:1px_solid_var(--border-color,_#d4d5d9)] [&_input]:[border-radius:6px] [&_input]:[font-size:15px] [&_input]:[color:var(--text-primary,_#282c3f)] [&_input]:[background:var(--bg-primary,_#fff)] [&_input]:[transition:border-color_0.2s_ease] [&_input]:[box-sizing:border-box] [&_input]:[font-family:inherit] [&_input:focus]:[outline:none] [&_input:focus]:[border-color:#3B2926] [&_input:focus]:[box-shadow:0_0_0_3px_rgba(59,_41,_38,_0.1)] [&_input:disabled]:[background:var(--bg-secondary,_#f5f5f6)] [&_input:disabled]:[color:var(--text-secondary,_#94969f)] [&_input:disabled]:[cursor:not-allowed]">
              <label htmlFor="name">Full Name</label>
              <input
                id="name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                placeholder="Your name"
                disabled={loading}
              />
            </div>

            {/* Email — read-only */}
            <div className="profile-form-group [display:flex] [flex-direction:column] [gap:6px] [&_label]:[font-size:13px] [&_label]:[font-weight:600] [&_label]:[color:var(--text-secondary,_#535766)] [&_input]:[width:100%] [&_input]:[padding:12px_14px] [&_input]:[border:1px_solid_var(--border-color,_#d4d5d9)] [&_input]:[border-radius:6px] [&_input]:[font-size:15px] [&_input]:[color:var(--text-primary,_#282c3f)] [&_input]:[background:var(--bg-primary,_#fff)] [&_input]:[transition:border-color_0.2s_ease] [&_input]:[box-sizing:border-box] [&_input]:[font-family:inherit] [&_input:focus]:[outline:none] [&_input:focus]:[border-color:#3B2926] [&_input:focus]:[box-shadow:0_0_0_3px_rgba(59,_41,_38,_0.1)] [&_input:disabled]:[background:var(--bg-secondary,_#f5f5f6)] [&_input:disabled]:[color:var(--text-secondary,_#94969f)] [&_input:disabled]:[cursor:not-allowed]">
              <label htmlFor="email" className="flex items-center gap-2">
                <FaEnvelope aria-hidden="true" /> Email address
              </label>
              <input
                id="email"
                type="email"
                value={user?.email || ""}
                disabled
                placeholder="Email cannot be changed"
              />
            </div>

            <div className="profile-form-group col-span-full flex flex-col gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 sm:p-5">
              <label htmlFor="phone" className="text-sm font-semibold text-[var(--text-secondary)]">
                Phone Number{" "}
                {user?.phoneVerified ? (
                  <span className="ml-2 rounded-full bg-emerald-100 px-2.5 py-1 text-xs text-emerald-700">Verified</span>
                ) : (
                  <span className="ml-2 rounded-full bg-amber-100 px-2.5 py-1 text-xs text-amber-700">Not verified</span>
                )}
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="+91 98765 43210"
                disabled={loading || user?.phoneVerified}
                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition focus:border-[var(--primary-color)] focus:ring-4 focus:ring-[var(--primary-glow)] disabled:opacity-60"
              />
              {!user?.phoneVerified && (
                <button
                  type="button"
                  onClick={sendPhoneOtp}
                  disabled={phoneLoading || !form.phone.trim()}
                  className="self-start rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-2.5 text-sm font-bold text-[var(--text-primary)] transition hover:border-[var(--primary-color)] hover:text-[var(--primary-color)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {phoneLoading ? "Sending code..." : phoneOtpSent ? "Send code again" : "Send verification code"}
                </button>
              )}
              {phoneOtpSent && !user?.phoneVerified && (
                <div className="grid gap-3 rounded-xl bg-[var(--bg-card)] p-4 sm:grid-cols-[minmax(0,200px)_auto] sm:items-end">
                  <div className="grid gap-2">
                    <label htmlFor="phoneOtp" className="text-xs font-semibold text-[var(--text-secondary)]">
                      Enter the 6-digit code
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
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-3 text-center text-lg font-bold tracking-[0.4em] text-[var(--text-primary)] outline-none focus:border-[var(--primary-color)] focus:ring-4 focus:ring-[var(--primary-glow)]"
                  />
                  </div>
                  <button
                    type="button"
                    onClick={verifyPhoneOtp}
                    disabled={phoneLoading || phoneOtp.length !== 6}
                    className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <FaCheckCircle aria-hidden="true" />
                    {phoneLoading ? "Verifying..." : "Verify phone number"}
                  </button>
                </div>
              )}
            </div>

            <hr className="profile-section-divider col-span-full my-1 w-full border-0 border-t border-[var(--border-color)]" />
            <p className="profile-section-title col-span-full flex items-center gap-2 text-sm font-bold text-[var(--text-secondary)]">
              <FaShieldAlt aria-hidden="true" className="text-[var(--primary-color)]" />
              Change password <span className="font-normal">(optional)</span>
            </p>

            <div className="profile-form-group [display:flex] [flex-direction:column] [gap:6px] [&_label]:[font-size:13px] [&_label]:[font-weight:600] [&_label]:[color:var(--text-secondary,_#535766)] [&_input]:[width:100%] [&_input]:[padding:12px_14px] [&_input]:[border:1px_solid_var(--border-color,_#d4d5d9)] [&_input]:[border-radius:6px] [&_input]:[font-size:15px] [&_input]:[color:var(--text-primary,_#282c3f)] [&_input]:[background:var(--bg-primary,_#fff)] [&_input]:[transition:border-color_0.2s_ease] [&_input]:[box-sizing:border-box] [&_input]:[font-family:inherit] [&_input:focus]:[outline:none] [&_input:focus]:[border-color:#3B2926] [&_input:focus]:[box-shadow:0_0_0_3px_rgba(59,_41,_38,_0.1)] [&_input:disabled]:[background:var(--bg-secondary,_#f5f5f6)] [&_input:disabled]:[color:var(--text-secondary,_#94969f)] [&_input:disabled]:[cursor:not-allowed]">
              <label htmlFor="currentPassword">Current Password</label>
              <input
                id="currentPassword"
                name="currentPassword"
                type="password"
                value={form.currentPassword}
                onChange={handleChange}
                placeholder="Enter current password"
                disabled={loading}
              />
            </div>

            <div className="profile-form-group [display:flex] [flex-direction:column] [gap:6px] [&_label]:[font-size:13px] [&_label]:[font-weight:600] [&_label]:[color:var(--text-secondary,_#535766)] [&_input]:[width:100%] [&_input]:[padding:12px_14px] [&_input]:[border:1px_solid_var(--border-color,_#d4d5d9)] [&_input]:[border-radius:6px] [&_input]:[font-size:15px] [&_input]:[color:var(--text-primary,_#282c3f)] [&_input]:[background:var(--bg-primary,_#fff)] [&_input]:[transition:border-color_0.2s_ease] [&_input]:[box-sizing:border-box] [&_input]:[font-family:inherit] [&_input:focus]:[outline:none] [&_input:focus]:[border-color:#3B2926] [&_input:focus]:[box-shadow:0_0_0_3px_rgba(59,_41,_38,_0.1)] [&_input:disabled]:[background:var(--bg-secondary,_#f5f5f6)] [&_input:disabled]:[color:var(--text-secondary,_#94969f)] [&_input:disabled]:[cursor:not-allowed]">
              <label htmlFor="newPassword">New Password</label>
              <input
                id="newPassword"
                name="newPassword"
                type={showNewPassword ? "text" : "password"}
                value={form.newPassword}
                onChange={handleChange}
                placeholder="8+ chars: uppercase, lowercase & number"
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((visible) => !visible)}
                aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                className="self-start rounded-lg px-2 py-1 text-xs font-bold text-[var(--primary-color)] hover:bg-[var(--primary-light)]"
              >
                {showNewPassword ? <><FaEyeSlash aria-hidden="true" /> Hide password</> : <><FaEye aria-hidden="true" /> Show password</>}
              </button>
            </div>

            <button
              type="submit"
              className="col-span-full w-full h-12 rounded-full bg-[#3B2926] hover:bg-[#242120] text-[#FAF7F2] text-xs font-bold uppercase tracking-[0.2em] shadow-md hover:shadow-lg transition-all disabled:cursor-not-allowed disabled:opacity-50"
              disabled={loading}
            >
              {loading ? "Saving changes..." : "Save changes"}
            </button>
          </form>
        </div>
      </div>
      </div>
    </main>
  );
};

export default ProfilePage;
