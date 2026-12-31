import SlidingAuth from "./SlidingAuth.jsx";

/**
 * SignupPage:
 * Premium 3D Sliding Authentication Page defaulting to Signup view.
 * Enables fluid, zero-reload transition to Login and vice-versa.
 */
export default function SignupPage() {
  return <SlidingAuth initialMode="signup" />;
}
