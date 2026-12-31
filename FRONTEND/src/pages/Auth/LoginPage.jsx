import SlidingAuth from "./SlidingAuth.jsx";

/**
 * LoginPage:
 * Premium 3D Sliding Authentication Page defaulting to Login view.
 * Enables fluid, zero-reload transition to Signup and vice-versa.
 */
export default function LoginPage() {
  return <SlidingAuth initialMode="login" />;
}
