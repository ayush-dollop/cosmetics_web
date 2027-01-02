import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { post } from "../../../services/api";
import { useAuth } from "../../../context/useAuth.js";
import { useToast } from "../../../components/common/Toast/useToast.js";

export default function SignupForm({ onSwitchToLogin, isActive = true }) {
  const navigate = useNavigate();
  const { login } = useAuth();
  const toast = useToast();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    agreeTerms: true,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Compute password strength score (1 to 4)
  const getPasswordStrength = (pass) => {
    if (!pass) return { score: 0, label: "", color: "" };
    let score = 0;
    if (pass.length >= 8) score += 1;
    if (/[a-z]/.test(pass) && /[A-Z]/.test(pass)) score += 1;
    if (/\d/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;

    if (score <= 1) return { score: 1, label: "Weak", color: "bg-rose-500" };
    if (score <= 2) return { score: 2, label: "Fair", color: "bg-amber-500" };
    if (score === 3) return { score: 3, label: "Good", color: "bg-emerald-500" };
    return { score: 4, label: "Strong & Secure", color: "bg-emerald-600" };
  };

  const strength = getPasswordStrength(formData.password);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    if (errors[name] || errors.form) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        delete next.form;
        return next;
      });
    }
  };

  const validate = () => {
    const errs = {};
    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedPhone = formData.phone.trim();

    if (!trimmedName) {
      errs.name = "Full name is required";
    } else if (trimmedName.length < 3) {
      errs.name = "Name must be at least 3 characters";
    }

    if (!trimmedEmail) {
      errs.email = "Email address is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errs.email = "Please enter a valid email address";
    }

    if (
      trimmedPhone &&
      !/^(?:\+?[1-9]\d{7,14}|\d{10})$/.test(trimmedPhone.replace(/[\s()-]/g, ""))
    ) {
      errs.phone = "Please enter a valid phone number";
    }

    if (!formData.password) {
      errs.password = "Password is required";
    } else if (formData.password.length < 8) {
      errs.password = "Password must be at least 8 characters";
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      errs.password = "Must contain uppercase, lowercase and a number";
    }

    if (!formData.confirmPassword) {
      errs.confirmPassword = "Confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      errs.confirmPassword = "Passwords do not match";
    }

    if (!formData.agreeTerms) {
      errs.agreeTerms = "You must accept the terms & privacy policy";
    }

    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isActive) return;

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      const response = await post("/auth/register", {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim() || undefined,
        password: formData.password,
      });

      const authData = response?.data || response;
      if (authData?.token && authData?.user) {
        login(authData.token, authData.user);
        toast.success(`Welcome to Lumina, ${authData.user.name || "radiant client"}!`);
        navigate("/dashboard", { replace: true });
      } else {
        toast.success("Account created successfully! Please sign in.");
        if (onSwitchToLogin) {
          onSwitchToLogin();
        } else {
          navigate("/login", { replace: true });
        }
      }
    } catch (err) {
      setErrors({
        form: err.message || "Failed to create account. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="w-full max-w-md mx-auto"
      aria-hidden={!isActive}
      inert={!isActive ? "" : undefined}
    >
      {/* Brand & Heading */}
      <div className="mb-4">
        <span className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#D9A6A0]">
          Bespoke Beauty Membership
        </span>
        <h2 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[#3B2926] dark:text-[#FAF7F2]">
          Create Account
        </h2>
        <p className="mt-1 text-xs text-[#242120]/70 dark:text-[#D6CCC2]">
          Join our inner circle for complimentary samples & early access.
        </p>
        {import.meta.env.DEV && (
          <button
            type="button"
            tabIndex={isActive ? 0 : -1}
            onClick={() => {
              const suffix = Math.floor(1000 + Math.random() * 9000);
              setErrors({});
              setFormData({
                name: "Test Client",
                email: `tester.${suffix}@lumina.dev`,
                phone: `987654${suffix}`,
                password: "Tester@123",
                confirmPassword: "Tester@123",
                agreeTerms: true,
              });
              toast.info("Tester signup details autofilled!");
            }}
            className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-dashed border-[#D9A6A0] bg-[#FAF7F2] dark:bg-[#1E1715] px-3.5 py-1 text-[11px] font-bold text-[#3B2926] dark:text-[#D9A6A0] hover:bg-[#EDE3D8]/50 dark:hover:bg-[#2B221F] transition cursor-pointer"
          >
            <span>⚡ Autofill Tester Signup</span>
          </button>
        )}
      </div>

      {/* Form Error Banner */}
      {errors.form && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50 dark:bg-rose-950/40 p-3 text-xs font-medium text-rose-800 dark:text-rose-200"
        >
          {errors.form}
        </div>
      )}

      {/* Registration Form */}
      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Full Name */}
        <div>
          <label
            htmlFor="signup-name"
            className="block text-[11px] font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2]"
          >
            Full Name
          </label>
          <div className="mt-1 relative">
            <input
              id="signup-name"
              name="name"
              type="text"
              autoComplete="name"
              tabIndex={isActive ? 0 : -1}
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Charlotte Tilbury"
              disabled={loading || !isActive}
              className={`h-10 w-full rounded-xl border bg-white dark:bg-[#120E0D] px-3.5 text-xs text-[#242120] dark:text-[#FAF7F2] placeholder-[#242120]/40 dark:placeholder-[#9E9188] outline-none transition focus:ring-2 disabled:opacity-50 ${
                errors.name
                  ? "border-rose-400 focus:border-rose-500 focus:ring-rose-100"
                  : "border-[#EDE3D8] dark:border-[#362B27] focus:border-[#3B2926] dark:focus:border-[#D9A6A0] focus:ring-[#3B2926]/10"
              }`}
            />
          </div>
          {errors.name && (
            <p className="mt-0.5 text-[10px] text-rose-600 dark:text-rose-400 font-medium">{errors.name}</p>
          )}
        </div>

        {/* Email & Phone side-by-side or stacked */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="signup-email"
              className="block text-[11px] font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2]"
            >
              Email Address
            </label>
            <div className="mt-1 relative">
              <input
                id="signup-email"
                name="email"
                type="email"
                autoComplete="email"
                tabIndex={isActive ? 0 : -1}
                value={formData.email}
                onChange={handleChange}
                placeholder="name@domain.com"
                disabled={loading || !isActive}
                className={`h-10 w-full rounded-xl border bg-white dark:bg-[#120E0D] px-3.5 text-xs text-[#242120] dark:text-[#FAF7F2] placeholder-[#242120]/40 dark:placeholder-[#9E9188] outline-none transition focus:ring-2 disabled:opacity-50 ${
                  errors.email
                    ? "border-rose-400 focus:border-rose-500 focus:ring-rose-100"
                    : "border-[#EDE3D8] dark:border-[#362B27] focus:border-[#3B2926] dark:focus:border-[#D9A6A0] focus:ring-[#3B2926]/10"
                }`}
              />
            </div>
            {errors.email && (
              <p className="mt-0.5 text-[10px] text-rose-600 dark:text-rose-400 font-medium">{errors.email}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="signup-phone"
              className="block text-[11px] font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2]"
            >
              Phone <span className="font-normal text-[#242120]/50 dark:text-[#9E9188] lowercase">(optional)</span>
            </label>
            <div className="mt-1 relative">
              <input
                id="signup-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                tabIndex={isActive ? 0 : -1}
                value={formData.phone}
                onChange={handleChange}
                placeholder="+91 9876543210"
                disabled={loading || !isActive}
                className={`h-10 w-full rounded-xl border bg-white dark:bg-[#120E0D] px-3.5 text-xs text-[#242120] dark:text-[#FAF7F2] placeholder-[#242120]/40 dark:placeholder-[#9E9188] outline-none transition focus:ring-2 disabled:opacity-50 ${
                  errors.phone
                    ? "border-rose-400 focus:border-rose-500 focus:ring-rose-100"
                    : "border-[#EDE3D8] dark:border-[#362B27] focus:border-[#3B2926] dark:focus:border-[#D9A6A0] focus:ring-[#3B2926]/10"
                }`}
              />
            </div>
            {errors.phone && (
              <p className="mt-0.5 text-[10px] text-rose-600 dark:text-rose-400 font-medium">{errors.phone}</p>
            )}
          </div>
        </div>

        {/* Password */}
        <div>
          <label
            htmlFor="signup-password"
            className="block text-[11px] font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2]"
          >
            Password
          </label>
          <div className="mt-1 relative">
            <input
              id="signup-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              tabIndex={isActive ? 0 : -1}
              value={formData.password}
              onChange={handleChange}
              placeholder="At least 8 chars with upper, lower, number"
              disabled={loading || !isActive}
              className={`h-10 w-full rounded-xl border bg-white dark:bg-[#120E0D] pl-3.5 pr-10 text-xs text-[#242120] dark:text-[#FAF7F2] placeholder-[#242120]/40 dark:placeholder-[#9E9188] outline-none transition focus:ring-2 disabled:opacity-50 ${
                errors.password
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
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                </svg>
              ) : (
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              )}
            </button>
          </div>

          {/* Real-time Strength Meter */}
          {formData.password && (
            <div className="mt-1.5 space-y-1">
              <div className="flex h-1 gap-1 overflow-hidden rounded-full bg-[#EDE3D8]/50 dark:bg-[#362B27]">
                <div
                  className={`h-full transition-all duration-300 ${
                    strength.score >= 1 ? strength.color : "bg-transparent"
                  } w-1/4`}
                />
                <div
                  className={`h-full transition-all duration-300 ${
                    strength.score >= 2 ? strength.color : "bg-transparent"
                  } w-1/4`}
                />
                <div
                  className={`h-full transition-all duration-300 ${
                    strength.score >= 3 ? strength.color : "bg-transparent"
                  } w-1/4`}
                />
                <div
                  className={`h-full transition-all duration-300 ${
                    strength.score >= 4 ? strength.color : "bg-transparent"
                  } w-1/4`}
                />
              </div>
              <div className="flex justify-between text-[10px] text-[#242120]/60 dark:text-[#9E9188]">
                <span>Strength:</span>
                <span className="font-bold text-[#3B2926] dark:text-[#D9A6A0]">{strength.label}</span>
              </div>
            </div>
          )}
          {errors.password && (
            <p className="mt-0.5 text-[10px] text-rose-600 dark:text-rose-400 font-medium">{errors.password}</p>
          )}
        </div>

        {/* Confirm Password */}
        <div>
          <label
            htmlFor="signup-confirm-password"
            className="block text-[11px] font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2]"
          >
            Confirm Password
          </label>
          <div className="mt-1 relative">
            <input
              id="signup-confirm-password"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              tabIndex={isActive ? 0 : -1}
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Re-enter password"
              disabled={loading || !isActive}
              className={`h-10 w-full rounded-xl border bg-white dark:bg-[#120E0D] pl-3.5 pr-10 text-xs text-[#242120] dark:text-[#FAF7F2] placeholder-[#242120]/40 dark:placeholder-[#9E9188] outline-none transition focus:ring-2 disabled:opacity-50 ${
                errors.confirmPassword
                  ? "border-rose-400 focus:border-rose-500 focus:ring-rose-100"
                  : "border-[#EDE3D8] dark:border-[#362B27] focus:border-[#3B2926] dark:focus:border-[#D9A6A0] focus:ring-[#3B2926]/10"
              }`}
            />
            <button
              type="button"
              tabIndex={isActive ? 0 : -1}
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={showConfirmPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#242120]/40 dark:text-[#9E9188] hover:text-[#3B2926] dark:hover:text-[#FAF7F2] transition p-1 bg-transparent border-0 cursor-pointer"
            >
              {showConfirmPassword ? (
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                </svg>
              ) : (
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              )}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="mt-0.5 text-[10px] text-rose-600 dark:text-rose-400 font-medium">{errors.confirmPassword}</p>
          )}
        </div>

        {/* Terms and conditions */}
        <div className="pt-0.5">
          <label className="flex items-start gap-2.5 cursor-pointer text-[11px] text-[#242120]/75 dark:text-[#D6CCC2] select-none">
            <input
              type="checkbox"
              name="agreeTerms"
              tabIndex={isActive ? 0 : -1}
              checked={formData.agreeTerms}
              onChange={handleChange}
              disabled={loading || !isActive}
              className="mt-0.5 h-3.5 w-3.5 rounded border-[#EDE3D8] dark:border-[#362B27] accent-[#3B2926] dark:accent-[#D9A6A0]"
            />
            <span>
              I agree to the{" "}
              <Link to="/terms" tabIndex={isActive ? 0 : -1} className="underline text-[#3B2926] dark:text-[#D9A6A0] font-medium">
                Terms of Vanity
              </Link>{" "}
              &{" "}
              <Link to="/privacy" tabIndex={isActive ? 0 : -1} className="underline text-[#3B2926] dark:text-[#D9A6A0] font-medium">
                Privacy Ritual
              </Link>
            </span>
          </label>
          {errors.agreeTerms && (
            <p className="mt-0.5 text-[10px] text-rose-600 dark:text-rose-400 font-medium">{errors.agreeTerms}</p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || !isActive}
          tabIndex={isActive ? 0 : -1}
          className="relative w-full h-11 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] text-xs font-bold uppercase tracking-[0.2em] shadow-md transition-all hover:opacity-95 hover:shadow-lg disabled:opacity-50 active:scale-[0.99] flex items-center justify-center gap-2 mt-2"
        >
          {loading ? (
            <>
              <svg className="animate-spin h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              <span>Creating Membership...</span>
            </>
          ) : (
            <span>Create Account</span>
          )}
        </button>

        {/* Mobile Switch Trigger (Visible when overlay is hidden on mobile) */}
        <div className="block lg:hidden pt-2 text-center">
          <p className="text-xs text-[#242120]/70 dark:text-[#D6CCC2]">
            Already have an account?{" "}
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="font-bold text-[#3B2926] dark:text-[#D9A6A0] underline hover:opacity-80 transition bg-transparent border-0 p-0 cursor-pointer"
            >
              Sign In
            </button>
          </p>
        </div>
      </form>
    </div>
  );
}

