import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { post } from "../../../services/api";
import { useAuth } from "../../../context/useAuth.js";
import { useToast } from "../../../components/common/Toast/useToast.js";

export default function LoginForm({ onSwitchToSignup, isActive = true }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const toast = useToast();

  const [data, setData] = useState({
    email: "",
    password: "",
    remember: true,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState({});
  const [loading, setLoading] = useState(false);

  // Inline Quick Recovery State
  const [showQuickRecovery, setShowQuickRecovery] = useState(false);
  const [recoveryIdentifier, setRecoveryIdentifier] = useState("");
  const [recoveryOtp, setRecoveryOtp] = useState("");
  const [recoveryPassword, setRecoveryPassword] = useState("");
  const [showRecoveryPassword, setShowRecoveryPassword] = useState(false);
  const [recoveryStep, setRecoveryStep] = useState(1);
  const [recoveryLoading, setRecoveryLoading] = useState(false);

  const from = location.state?.from?.pathname || "/dashboard";

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    if (error[name] || error.auth) {
      setError((prev) => {
        const next = { ...prev };
        delete next[name];
        delete next.auth;
        return next;
      });
    }
  };

  const validate = () => {
    const errs = {};
    const trimmedEmail = data.email.trim();

    if (!trimmedEmail) {
      errs.email = "Email or phone number is required";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail) &&
      !/^\+?[\d\s()-]{10,16}$/.test(trimmedEmail)
    ) {
      errs.email = "Please enter a valid email or phone number";
    }

    if (!data.password) {
      errs.password = "Password is required";
    } else if (data.password.length < 6) {
      errs.password = "Password must be at least 6 characters";
    }

    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isActive) return;

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setError(validationErrors);
      return;
    }

    setLoading(true);
    setError({});

    try {
      const response = await post("/auth/login", {
        email: data.email.trim(),
        password: data.password,
      });

      const authData = response?.data || response;
      if (!authData?.token || !authData?.user) {
        throw new Error("Invalid authentication response from server.");
      }

      login(authData.token, authData.user, { remember: data.remember });
      toast.success(`Welcome back, ${authData.user.name || "radiant client"}!`);

      const targetPath = authData.user.role === "admin" ? "/admin" : from;
      navigate(targetPath, { replace: true });
    } catch (err) {
      setError({
        auth: err.message || "Invalid credentials. Please verify and try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  // Quick OTP Request
  const handleRequestOtp = async (e) => {
    e.preventDefault();
    const id = (recoveryIdentifier || data.email).trim();
    if (!id) {
      toast.error("Please enter your registered email or phone number.");
      return;
    }

    setRecoveryLoading(true);
    try {
      const res = await post("/auth/password/otp", { identifier: id });
      if (res?.devOtp) {
        setRecoveryOtp(res.devOtp);
        toast.info(`Dev OTP generated: ${res.devOtp}`);
      } else {
        toast.info(res.message || "Verification code dispatched if account exists.");
      }
      setRecoveryStep(2);
    } catch (err) {
      toast.error(err.message || "Unable to send verification code.");
    } finally {
      setRecoveryLoading(false);
    }
  };

  // Quick OTP Password Reset
  const handleResetPassword = async (e) => {
    e.preventDefault();
    const id = (recoveryIdentifier || data.email).trim();
    if (!recoveryOtp.trim() || !recoveryPassword.trim()) {
      toast.error("Please provide the verification code and new password.");
      return;
    }

    if (
      recoveryPassword.length < 8 ||
      !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(recoveryPassword)
    ) {
      toast.error("Password must be at least 8 characters with uppercase, lowercase, and a number.");
      return;
    }

    setRecoveryLoading(true);
    try {
      const res = await post("/auth/password/reset", {
        identifier: id,
        otp: recoveryOtp.trim(),
        password: recoveryPassword,
      });
      toast.success(res.message || "Password successfully reset! Please sign in.");
      setShowQuickRecovery(false);
      setRecoveryStep(1);
      setRecoveryOtp("");
      setRecoveryPassword("");
      setShowRecoveryPassword(false);
      setData((prev) => ({ ...prev, password: "" }));
    } catch (err) {
      toast.error(err.message || "Unable to reset password.");
    } finally {
      setRecoveryLoading(false);
    }
  };

  return (
    <div
      className="w-full max-w-md mx-auto"
      aria-hidden={!isActive}
      inert={!isActive ? "" : undefined}
    >
      {/* Brand & Heading */}
      <div className="mb-6">
        <span className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#D9A6A0]">
          Haute Parfumerie & Beauté
        </span>
        <h2 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[#3B2926] dark:text-[#FAF7F2]">
          Welcome Back
        </h2>
        <p className="mt-1 text-xs text-[#242120]/70 dark:text-[#D6CCC2]">
          Sign in to access your vanity, saved orders & privileges.
        </p>
        {import.meta.env.DEV && (
          <button
            type="button"
            tabIndex={isActive ? 0 : -1}
            onClick={() => {
              setError({});
              setData({
                email: "tester@lumina.dev",
                password: "Tester@123",
                remember: true,
              });
              toast.info("Tester credentials autofilled. Click Sign In!");
            }}
            className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-dashed border-[#D9A6A0] bg-[#FAF7F2] dark:bg-[#1E1715] px-3.5 py-1 text-[11px] font-bold text-[#3B2926] dark:text-[#D9A6A0] hover:bg-[#EDE3D8]/50 dark:hover:bg-[#2B221F] transition cursor-pointer"
          >
            <span>⚡ Autofill Tester Login (tester@lumina.dev)</span>
          </button>
        )}
      </div>

      {/* Auth Error Banner */}
      {error.auth && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50 dark:bg-rose-950/40 p-3.5 text-xs font-medium text-rose-800 dark:text-rose-200"
        >
          {error.auth}
        </div>
      )}

      {/* Main Login Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email or Phone */}
        <div>
          <label
            htmlFor="login-email"
            className="block text-[11px] font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2]"
          >
            Email Address or Phone
          </label>
          <div className="mt-1.5 relative">
            <input
              id="login-email"
              name="email"
              type="text"
              autoComplete="username"
              tabIndex={isActive ? 0 : -1}
              value={data.email}
              onChange={handleChange}
              placeholder="name@domain.com or +91 9876543210"
              disabled={loading || !isActive}
              className={`h-11 w-full rounded-xl border bg-white dark:bg-[#120E0D] px-4 text-xs text-[#242120] dark:text-[#FAF7F2] placeholder-[#242120]/40 dark:placeholder-[#9E9188] outline-none transition focus:ring-2 disabled:opacity-50 ${
                error.email
                  ? "border-rose-400 focus:border-rose-500 focus:ring-rose-100"
                  : "border-[#EDE3D8] dark:border-[#362B27] focus:border-[#3B2926] dark:focus:border-[#D9A6A0] focus:ring-[#3B2926]/10"
              }`}
            />
          </div>
          {error.email && (
            <p className="mt-1 text-[11px] text-rose-600 dark:text-rose-400 font-medium">{error.email}</p>
          )}
        </div>

        {/* Password */}
        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="block text-[11px] font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2]"
            >
              Password
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                tabIndex={isActive ? 0 : -1}
                onClick={() => setShowQuickRecovery((prev) => !prev)}
                className="text-[11px] font-medium text-[#D9A6A0] hover:text-[#3B2926] dark:hover:text-[#FAF7F2] transition bg-transparent border-0 p-0 cursor-pointer"
              >
                {showQuickRecovery ? "Hide recovery" : "Quick OTP reset"}
              </button>
              <span className="text-[#EDE3D8] dark:text-[#362B27]">|</span>
              <Link
                to="/forgot-password"
                tabIndex={isActive ? 0 : -1}
                className="text-[11px] font-medium text-[#3B2926]/75 dark:text-[#D6CCC2] hover:text-[#3B2926] dark:hover:text-[#D9A6A0] underline transition"
              >
                Forgot?
              </Link>
            </div>
          </div>

          <div className="mt-1.5 relative">
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              tabIndex={isActive ? 0 : -1}
              value={data.password}
              onChange={handleChange}
              placeholder="••••••••"
              disabled={loading || !isActive}
              className={`h-11 w-full rounded-xl border bg-white dark:bg-[#120E0D] pl-4 pr-11 text-xs text-[#242120] dark:text-[#FAF7F2] placeholder-[#242120]/40 dark:placeholder-[#9E9188] outline-none transition focus:ring-2 disabled:opacity-50 ${
                error.password
                  ? "border-rose-400 focus:border-rose-500 focus:ring-rose-100"
                  : "border-[#EDE3D8] dark:border-[#362B27] focus:border-[#3B2926] dark:focus:border-[#D9A6A0] focus:ring-[#3B2926]/10"
              }`}
            />
            <button
              type="button"
              tabIndex={isActive ? 0 : -1}
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#242120]/40 dark:text-[#9E9188] hover:text-[#3B2926] dark:hover:text-[#FAF7F2] transition p-1 bg-transparent border-0 cursor-pointer"
            >
              {showPassword ? (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                </svg>
              ) : (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              )}
            </button>
          </div>
          {error.password && (
            <p className="mt-1 text-[11px] text-rose-600 dark:text-rose-400 font-medium">{error.password}</p>
          )}
        </div>

        {/* Remember Me */}
        <div className="flex items-center">
          <label className="flex items-center gap-2.5 cursor-pointer text-xs text-[#242120]/80 dark:text-[#D6CCC2] select-none">
            <input
              type="checkbox"
              name="remember"
              tabIndex={isActive ? 0 : -1}
              checked={data.remember}
              onChange={handleChange}
              disabled={loading || !isActive}
              className="h-4 w-4 rounded border-[#EDE3D8] dark:border-[#362B27] accent-[#3B2926] dark:accent-[#D9A6A0]"
            />
            Keep me signed in on this device
          </label>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || !isActive}
          tabIndex={isActive ? 0 : -1}
          className="relative w-full h-11 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] text-xs font-bold uppercase tracking-[0.2em] shadow-md transition-all hover:opacity-95 hover:shadow-lg disabled:opacity-50 active:scale-[0.99] flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <svg className="animate-spin h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              <span>Verifying Vanity...</span>
            </>
          ) : (
            <span>Sign In</span>
          )}
        </button>

        {/* Mobile Switch Trigger (Visible when overlay is hidden on mobile) */}
        <div className="block lg:hidden pt-2 text-center">
          <p className="text-xs text-[#242120]/70 dark:text-[#D6CCC2]">
            Don&apos;t have an account?{" "}
            <button
              type="button"
              onClick={onSwitchToSignup}
              className="font-bold text-[#3B2926] dark:text-[#D9A6A0] underline hover:opacity-80 transition bg-transparent border-0 p-0 cursor-pointer"
            >
              Create Account
            </button>
          </p>
        </div>
      </form>

      {/* Inline Quick OTP Recovery Drawer */}
      {showQuickRecovery && (
        <div className="mt-4 rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] p-4 text-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="font-bold text-[#3B2926] dark:text-[#FAF7F2] uppercase tracking-wider text-[10px]">
              Express Password Recovery
            </span>
            <button
              type="button"
              onClick={() => setShowQuickRecovery(false)}
              className="text-[#242120]/50 dark:text-[#9E9188] hover:text-[#3B2926] dark:hover:text-[#FAF7F2] text-sm leading-none bg-transparent border-0 p-1 cursor-pointer"
            >
              ✕
            </button>
          </div>

          {recoveryStep === 1 ? (
            <div className="space-y-3">
              <p className="text-[#242120]/70 dark:text-[#D6CCC2] text-[11px]">
                Receive a 6-digit OTP code to verify and reset your access instantly.
              </p>
              <input
                type="text"
                placeholder="Email or phone"
                value={recoveryIdentifier || data.email}
                onChange={(e) => setRecoveryIdentifier(e.target.value)}
                className="h-9 w-full rounded-lg border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] px-3 text-xs text-[#242120] dark:text-[#FAF7F2] outline-none focus:border-[#3B2926] dark:focus:border-[#D9A6A0]"
              />
              <button
                type="button"
                onClick={handleRequestOtp}
                disabled={recoveryLoading}
                className="w-full h-8 rounded-lg bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] text-[10px] font-bold uppercase tracking-widest hover:opacity-90"
              >
                {recoveryLoading ? "Dispatching..." : "Send Verification Code"}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <input
                type="text"
                placeholder="6-digit OTP code"
                value={recoveryOtp}
                onChange={(e) => setRecoveryOtp(e.target.value)}
                className="h-9 w-full rounded-lg border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] px-3 text-xs text-[#242120] dark:text-[#FAF7F2] outline-none focus:border-[#3B2926] dark:focus:border-[#D9A6A0]"
              />
              <div className="relative">
                <input
                  type={showRecoveryPassword ? "text" : "password"}
                  placeholder="New password (min 8 chars, 1 uppercase, 1 number)"
                  value={recoveryPassword}
                  onChange={(e) => setRecoveryPassword(e.target.value)}
                  className="h-9 w-full rounded-lg border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] pl-3 pr-9 text-xs text-[#242120] dark:text-[#FAF7F2] outline-none focus:border-[#3B2926] dark:focus:border-[#D9A6A0]"
                />
                <button
                  type="button"
                  onClick={() => setShowRecoveryPassword((prev) => !prev)}
                  aria-label={showRecoveryPassword ? "Hide new password" : "Show new password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#242120]/45 dark:text-[#9E9188] hover:text-[#3B2926] dark:hover:text-[#FAF7F2] transition p-1 bg-transparent border-0 cursor-pointer"
                >
                  {showRecoveryPassword ? (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                    </svg>
                  ) : (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setRecoveryStep(1)}
                  className="w-1/3 h-8 rounded-lg border border-[#EDE3D8] dark:border-[#362B27] text-[10px] font-bold text-[#3B2926] dark:text-[#FAF7F2]"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleResetPassword}
                  disabled={recoveryLoading}
                  className="w-2/3 h-8 rounded-lg bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] text-[10px] font-bold uppercase tracking-widest hover:opacity-90"
                >
                  {recoveryLoading ? "Resetting..." : "Confirm & Save"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SSL Footnote */}
      <div className="mt-6 flex items-center justify-center gap-2 text-[10px] text-[#242120]/50 dark:text-[#9E9188] uppercase tracking-widest">
        <svg className="h-3 w-3 text-[#D9A6A0]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
        <span>256-Bit SSL Encrypted & Certified</span>
      </div>
    </div>
  );
}

