import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiAlertCircle } from "react-icons/fi";

function GoogleLoginPage() {
  const navigate = useNavigate();
  const [mobileNumber, setMobileNumber] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!mobileNumber.trim()) {
      setError("Mobile number is required");
      return;
    }

    if (!/^\d{10}$/.test(mobileNumber)) {
      setError("Please enter a valid 10-digit mobile number ");
      return;
    }

    if (!agreeTerms) {
      setError("Please agree to Terms of Use and Privacy Policy");
      return;
    }

    setLoading(true);
    setError("");

    setTimeout(() => {
      // This page is a demo OTP flow — not connected to the real backend.
      // Store under a separate key so it doesn't corrupt AuthContext state.
      const demoData = {
        id: Date.now(),
        mobile: mobileNumber,
        loginTime: new Date().toISOString(),
      };

      localStorage.setItem("google_demo_user", JSON.stringify(demoData));

      setLoading(false);
      navigate("/");
    }, 1500);
  };

  return (
    <div className="gmail-login-page [min-height:100vh] [display:flex] [align-items:center] [justify-content:center] [background:linear-gradient(135deg,_#fef5f8_0%,_#fff_100%)] [padding:20px] [font-family:'Assistant',_-apple-system,_BlinkMacSystemFont,_'Segoe_UI',_sans-serif] [@media(max-width:768px)]:[padding:16px] [[data-theme=dark]_&]:[background:linear-gradient(135deg,_#1a1a1a_0%,_#2d2d2d_100%)]">
      <div className="gmail-login-container [width:100%] [max-width:480px] [display:flex] [flex-direction:column] [gap:0] [animation:fadeInUp_0.6s_ease-out]">
        <div className="promo-banner [position:relative] [background:linear-gradient(135deg,_#ff3f6c_0%,_#ff527b_100%)] [border-radius:12px_12px_0_0] [padding:24px_28px] [display:flex] [justify-content:space-between] [align-items:center] [overflow:hidden] [box-shadow:0_4px_12px_rgba(255,_63,_108,_0.2)] [&::before]:[content:''] [&::before]:[position:absolute] [&::before]:[top:-50%] [&::before]:[right:-10%] [&::before]:[width:200px] [&::before]:[height:200px] [&::before]:[background:rgba(255,_255,_255,_0.1)] [&::before]:[border-radius:50%] [&::before]:[animation:float_6s_ease-in-out_infinite] [@media(max-width:768px)]:[padding:20px_20px] [@media(max-width:480px)]:[flex-direction:column] [@media(max-width:480px)]:[gap:16px] [@media(max-width:480px)]:[text-align:center] [[data-theme=dark]_&]:[background:linear-gradient(135deg,_#d63558_0%,_#e04567_100%)]">
          <div className="promo-content [flex:1] [z-index:1] [@media(max-width:480px)]:[order:2]">
            <div className="promo-badge [display:flex] [flex-direction:column] [gap:2px] [margin-bottom:8px]">
              <span className="flat-text [font-size:14px] [font-weight:600] [color:#fff] [letter-spacing:1px] [text-transform:uppercase]">
                FLAT
              </span>
              <span className="discount-amount [font-size:32px] [font-weight:800] [color:#fff] [line-height:1] [text-shadow:0_2px_8px_rgba(0,_0,_0,_0.15)] [@media(max-width:768px)]:[font-size:28px]">
                ₹500 OFF
              </span>
            </div>
            <p className="promo-subtitle [font-size:13px] [color:rgba(255,_255,_255,_0.95)] [margin:0_0_16px_0] [font-weight:500]">
              + EXCITING OFFERS*
            </p>
            <button className="download-btn [background:#fff] [color:#ff3f6c] [border:none] [padding:10px_20px] [border-radius:6px] [font-size:13px] [font-weight:700] [cursor:pointer] [display:inline-flex] [align-items:center] [gap:8px] [transition:all_0.3s_ease] [box-shadow:0_2px_8px_rgba(0,_0,_0,_0.15)] hover:[transform:translateY(-2px)] hover:[box-shadow:0_4px_12px_rgba(0,_0,_0,_0.2)] [&_svg]:[width:16px] [&_svg]:[height:16px]">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="7 10 12 15 17 10"></polyline>
                <line x1="12" y1="15" x2="12" y2="3"></line>
              </svg>
              MYNTRA APP
            </button>
          </div>
          <div className="promo-image [width:100px] [height:100px] [border-radius:12px] [overflow:hidden] [box-shadow:0_4px_16px_rgba(0,_0,_0,_0.2)] [z-index:1] [animation:zoomPulse_3s_ease-in-out_infinite] [&_img]:[width:100%] [&_img]:[height:100%] [&_img]:[object-fit:cover] [@media(max-width:768px)]:[width:80px] [@media(max-width:768px)]:[height:80px] [@media(max-width:480px)]:[order:1] [@media(max-width:480px)]:[width:100px] [@media(max-width:480px)]:[height:100px]">
            <img
              src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=300&h=300&fit=crop"
              alt="Shopping"
            />
          </div>
          <div className="promo-badge-corner [position:absolute] [top:12px] [right:12px] [background:rgba(255,_255,_255,_0.25)] [backdrop-filter:blur(10px)] [border:2px_solid_rgba(255,_255,_255,_0.4)] [border-radius:8px] [padding:6px_12px] [display:flex] [flex-direction:column] [align-items:center] [font-weight:800] [color:#fff] [line-height:1.2] [z-index:2] [animation:pulse_2s_ease-in-out_infinite] [&_span:first-child]:[font-size:18px] [&_span:last-child]:[font-size:11px] [&_span:last-child]:[font-weight:600] [@media(max-width:480px)]:[top:8px] [@media(max-width:480px)]:[right:8px]">
            <span>₹500</span>
            <span>OFF</span>
          </div>
        </div>

        <div className="gmail-login-card [width:100%] [background-color:#ffffff] [border-radius:0_0_12px_12px] [padding:40px_32px_32px] [box-shadow:0_8px_24px_rgba(0,_0,_0,_0.12)] [transition:all_0.3s_ease] hover:[box-shadow:0_12px_32px_rgba(0,_0,_0,_0.15)] [@media(max-width:768px)]:[padding:32px_24px_24px] [@media(max-width:480px)]:[padding:24px_20px_20px] [[data-theme=dark]_&]:[background-color:#2d2d2d] [[data-theme=dark]_&]:[box-shadow:0_8px_24px_rgba(0,_0,_0,_0.4)]">
          <div className="login-header [margin-bottom:32px]">
            <h1 className="login-title [font-size:24px] [font-weight:700] [color:#282c3f] [margin:0] [line-height:1.3] [@media(max-width:768px)]:[font-size:22px] [@media(max-width:480px)]:[font-size:20px] [[data-theme=dark]_&]:[color:#e8eaed]">
              Login{" "}
              <span className="or-text [font-weight:400] [color:#94969f] [margin:0_4px] [[data-theme=dark]_&]:[color:#9aa0a6]">
                or
              </span>{" "}
              Signup
            </h1>
          </div>

          <form
            onSubmit={handleSubmit}
            className="gmail-login-form [width:100%]"
          >
            <div className="mobile-input-group [display:flex] [align-items:center] [border:1px_solid_#d4d5d9] [border-radius:4px] [overflow:hidden] [margin-bottom:12px] [transition:all_0.3s_ease] [background:#fff] hover:[border-color:#ff3f6c] focus-within:[border-color:#ff3f6c] focus-within:[box-shadow:0_0_0_3px_rgba(255,_63,_108,_0.1)] [&_input]:[flex:1] [&_input]:[padding:14px_16px] [&_input]:[border:none] [&_input]:[font-size:15px] [&_input]:[color:#282c3f] [&_input]:[background:transparent] [&_input]:[font-family:inherit] [&_input:focus]:[outline:none] [&_input::placeholder]:[color:#94969f] [&_input.error]:[background:#fff5f5] [@media(max-width:480px)]:[&_input]:[padding:12px_14px] [[data-theme=dark]_&]:[border-color:#5f6368] [[data-theme=dark]_&]:[background:#1a1a1a]">
              <div className="country-code [padding:14px_16px] [background:#f5f5f6] [border-right:1px_solid_#d4d5d9] [font-size:15px] [font-weight:600] [color:#282c3f] [user-select:none] [@media(max-width:480px)]:[padding:12px_14px] [[data-theme=dark]_&]:[background:#3a3a3a] [[data-theme=dark]_&]:[border-color:#5f6368] [[data-theme=dark]_&]:[color:#e8eaed]">
                +91
              </div>
              <input
                type="tel"
                placeholder="Mobile Number*"
                value={mobileNumber}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "").slice(0, 10);
                  setMobileNumber(value);
                  setError("");
                }}
                maxLength="10"
                className={`error-input [flex:1] [padding:14px_16px] [border:none] [font-size:15px] [color:#282c3f] [background:transparent] [font-family:inherit] placeholder:[color:#94969f] [@media(max-width:480px)]:[padding:12px_14px] [[data-theme=dark]_&]:[color:#e8eaed] [[data-theme=dark]_&]:[background:transparent] [[data-theme=dark]_&]:placeholder:[color:#9aa0a6] ${error ? "error" : ""}`}
              />
            </div>

            {error && (
              <p className="gmail-error [color:#ff3f6c] [font-size:13px] [margin:0_0_16px_0] [display:flex] [align-items:center] [gap:6px] [animation:shake_0.4s_ease]">
                <FiAlertCircle className="shrink-0 text-sm" />
                <span>{error}</span>
              </p>
            )}

            <div className="terms-checkbox [margin-bottom:24px] [&_label]:[display:flex] [&_label]:[align-items:flex-start] [&_label]:[gap:12px] [&_label]:[cursor:pointer] [&_input[type='checkbox'\]]:[width:18px] [&_input[type='checkbox'\]]:[height:18px] [&_input[type='checkbox'\]]:[margin-top:2px] [&_input[type='checkbox'\]]:[cursor:pointer] [&_input[type='checkbox'\]]:[accent-color:#ff3f6c] [&_input[type='checkbox'\]]:[flex-shrink:0]">
              <label>
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => {
                    setAgreeTerms(e.target.checked);
                    setError("");
                  }}
                />
                <span className="checkbox-text [font-size:13px] [color:#94969f] [line-height:1.6] [[data-theme=dark]_&]:[color:#9aa0a6]">
                  By continuing, I agree to the{" "}
                  <a
                    href="#terms"
                    className="link-pink [color:#ff3f6c] [text-decoration:none] [font-weight:600] [transition:all_0.2s_ease] hover:[color:#ff527b] hover:[text-decoration:underline]"
                  >
                    Terms of Use
                  </a>{" "}
                  &{" "}
                  <a
                    href="#privacy"
                    className="link-pink [color:#ff3f6c] [text-decoration:none] [font-weight:600] [transition:all_0.2s_ease] hover:[color:#ff527b] hover:[text-decoration:underline]"
                  >
                    Privacy Policy
                  </a>{" "}
                  and I am above 18 years old.
                </span>
              </label>
            </div>

            <button
              type="submit"
              className="continue-btn [width:100%] [padding:14px_24px] [background:linear-gradient(135deg,_#ff3f6c_0%,_#ff527b_100%)] [color:#fff] [border:none] [border-radius:4px] [font-size:15px] [font-weight:700] [letter-spacing:0.5px] [cursor:pointer] [transition:all_0.3s_ease] [box-shadow:0_4px_12px_rgba(255,_63,_108,_0.3)] [margin-bottom:20px] [text-transform:uppercase] [&:hover:not(:disabled)]:[background:linear-gradient(135deg,_#ff527b_0%,_#ff3f6c_100%)] [&:hover:not(:disabled)]:[transform:translateY(-2px)] [&:hover:not(:disabled)]:[box-shadow:0_6px_16px_rgba(255,_63,_108,_0.4)] [&:active:not(:disabled)]:[transform:translateY(0)] [&:active:not(:disabled)]:[box-shadow:0_2px_8px_rgba(255,_63,_108,_0.3)] disabled:[opacity:0.6] disabled:[cursor:not-allowed] disabled:[transform:none]"
              disabled={loading}
            >
              {loading ? (
                <span className="gmail-spinner [width:20px] [height:20px] [border:3px_solid_rgba(255,_255,_255,_0.3)] [border-top:3px_solid_#ffffff] [border-radius:50%] [animation:spin_0.8s_linear_infinite]"></span>
              ) : (
                "CONTINUE"
              )}
            </button>

            <div className="help-text [text-align:center] [font-size:13px] [color:#94969f] [margin-top:16px] [[data-theme=dark]_&]:[color:#9aa0a6]">
              Have trouble logging in?{" "}
              <a
                href="#help"
                className="link-pink [color:#ff3f6c] [text-decoration:none] [font-weight:600] [transition:all_0.2s_ease] hover:[color:#ff527b] hover:[text-decoration:underline]"
              >
                Get help
              </a>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default GoogleLoginPage;
