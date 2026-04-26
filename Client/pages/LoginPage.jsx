import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../services/userService";
import "./LoginPage.css";

/* ── Eye Icons ── */
const EyeOpen = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
  </svg>
);
const EyeOff = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>
  </svg>
);
const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 48 48">
    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34.5 6.5 29.5 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z"/>
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.5 16 19 13 24 13c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34.5 6.5 29.5 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-1.9 13.5-5.1l-6.2-5.2C29.5 35.5 26.9 36 24 36c-5.2 0-9.6-3.3-11.3-8H6.3C9.7 35.6 16.3 44 24 44z"/>
    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.2-4.3 5.6l6.2 5.2C43 35.5 44 30 44 24c0-1.2-.1-2.3-.4-3.5z"/>
  </svg>
);
const MailIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
  </svg>
);
const LockIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
  </svg>
);

/* ── Toast ── */
function Toast({ toasts }) {
  return (
    <div className="lp-toast-stack">
      {toasts.map((t) => (
        <div key={t.id} className={`lp-toast lp-toast--${t.type}`}>
          <span>{t.type === "success" ? "✅" : "❌"}</span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Main Component ── */
function LoginPage() {
  const [form,          setForm]          = useState({ email: "", password: "" });
  const [emailError,    setEmailError]    = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [showPassword,  setShowPassword]  = useState(false);
  const [loading,       setLoading]       = useState(false);
  const [remember,      setRemember]      = useState(false);
  const [toasts,        setToasts]        = useState([]);
  const toastId = useRef(0);
  const navigate = useNavigate();

  /* pre-fill if remembered */
  useEffect(() => {
    const saved = localStorage.getItem("rememberedEmail");
    if (saved) { setForm(f => ({ ...f, email: saved })); setRemember(true); }
  }, []);

  const pushToast = (message, type = "success") => {
    const id = ++toastId.current;
    setToasts(p => [...p, { id, message, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3000);
  };

  const validate = () => {
    let ok = true;
    if (!form.email) { setEmailError("Email is required"); ok = false; }
    else if (!/\S+@\S+\.\S+/.test(form.email)) { setEmailError("Enter a valid email"); ok = false; }
    else setEmailError("");

    if (!form.password) { setPasswordError("Password is required"); ok = false; }
    else if (form.password.length < 6) { setPasswordError("Minimum 6 characters"); ok = false; }
    else setPasswordError("");

    return ok;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || loading) return;

    if (remember) localStorage.setItem("rememberedEmail", form.email);
    else localStorage.removeItem("rememberedEmail");

    setLoading(true);
    try {
      const res = await loginUser(form);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      pushToast("Welcome back! Redirecting…", "success");
      setTimeout(() => navigate("/home", { replace: true }), 1000);
    } catch (error) {
      pushToast(error.response?.data?.message || "Login failed. Try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lp-page">
      <Toast toasts={toasts} />

      {/* Background blobs */}
      <div className="lp-blob lp-blob--1" />
      <div className="lp-blob lp-blob--2" />

      <div className="lp-card">

        {/* ── Header ── */}
        <div className="lp-header">
          <div className="lp-logo">
            <span className="lp-logo__flame">🔥</span>
            <span className="lp-logo__text">FoodRush</span>
          </div>
          <h1 className="lp-title">Welcome back</h1>
          <p className="lp-subtitle">Sign in to your account to continue</p>
        </div>

        {/* ── Form ── */}
        <form onSubmit={handleSubmit} className="lp-form" noValidate>

          {/* Email */}
          <div className="lp-field">
            <label className="lp-label">Email address</label>
            <div className={`lp-input-wrap ${emailError ? "lp-input-wrap--error" : ""}`}>
              <span className="lp-input-icon"><MailIcon /></span>
              <input
                type="email"
                placeholder="youmail@example.com"
                value={form.email}
                onChange={(e) => { setForm({ ...form, email: e.target.value }); setEmailError(""); }}
                className="lp-input"
                autoComplete="email"
              />
            </div>
            {emailError && <span className="lp-error-msg">{emailError}</span>}
          </div>

          {/* Password */}
          <div className="lp-field">
            <label className="lp-label">Password</label>
            <div className={`lp-input-wrap ${passwordError ? "lp-input-wrap--error" : ""}`}>
              <span className="lp-input-icon"><LockIcon /></span>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => { setForm({ ...form, password: e.target.value }); setPasswordError(""); }}
                className="lp-input"
                autoComplete="current-password"
              />
              <button
                type="button"
                className="lp-eye-btn"
                onClick={() => setShowPassword(s => !s)}
                aria-label="Toggle password"
              >
                {showPassword ? <EyeOff /> : <EyeOpen />}
              </button>
            </div>
            {passwordError && <span className="lp-error-msg">{passwordError}</span>}
          </div>

          {/* Remember + Forgot */}
          <div className="lp-row">
            <label className="lp-remember">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="lp-checkbox"
              />
              <span>Remember me</span>
            </label>
            <a href="#" className="lp-forgot">Forgot password?</a>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="lp-btn"
            disabled={loading}
          >
            {loading ? (
              <><span className="lp-spinner" /> Signing in…</>
            ) : (
              "Sign In"
            )}
          </button>

          {/* Divider */}
          <div className="lp-divider"><span>or continue with</span></div>

          {/* Google */}
          <button type="button" className="lp-google-btn">
            <GoogleIcon />
            <span>Continue with Google</span>
          </button>

        </form>

        {/* ── Footer ── */}
        <p className="lp-footer-text">
          Don't have an account?{" "}
          <a href="/register" className="lp-footer-link">Create one free</a>
        </p>

      </div>
    </div>
  );
}

export default LoginPage;