import { useState, useRef, useEffect } from "react";
import { registerUser } from "../services/userService";
import { Link, useNavigate } from "react-router-dom";
import "./RegisterPage.css";

/* ── Icons ── */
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
const UserIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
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
const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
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
const XIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

/* ── Password Strength ── */
function getStrength(password) {
  if (!password) return { level: 0, label: "", color: "" };
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  if (score <= 1) return { level: 1, label: "Weak",   color: "#ef4444" };
  if (score === 2) return { level: 2, label: "Fair",   color: "#f59e0b" };
  if (score === 3) return { level: 3, label: "Good",   color: "#3b82f6" };
  return              { level: 4, label: "Strong", color: "#22c55e" };
}

/* ── Toast ── */
function Toast({ toasts }) {
  return (
    <div className="rp-toast-stack">
      {toasts.map((t) => (
        <div key={t.id} className={`rp-toast rp-toast--${t.type}`}>
          <span>{t.type === "success" ? "✅" : "❌"}</span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Terms Modal ── */
function TermsModal({ onClose }) {
  return (
    <div className="rp-modal-overlay" onClick={onClose}>
      <div className="rp-modal" onClick={(e) => e.stopPropagation()}>
        <div className="rp-modal-header">
          <h2 className="rp-modal-title">Terms &amp; Conditions</h2>
          <button className="rp-modal-close" onClick={onClose} aria-label="Close"><XIcon /></button>
        </div>
        <div className="rp-modal-body">
          <section>
            <h3>1. Acceptance of Terms</h3>
            <p>By creating a FoodRush account, you confirm you have read, understood, and agreed to be bound by these Terms &amp; Conditions. If you do not agree, please do not register.</p>
          </section>
          <section>
            <h3>2. Use of Service</h3>
            <p>FoodRush is a food ordering platform. You agree to use it lawfully and responsibly. Any fraudulent, abusive, or illegal activity will result in immediate account termination.</p>
          </section>
          <section>
            <h3>3. Privacy &amp; Data</h3>
            <p>We collect only what we need to deliver your orders and improve your experience. We never sell your personal data to third parties. Our data practices comply with applicable privacy laws.</p>
          </section>
          <section>
            <h3>4. Orders &amp; Payments</h3>
            <p>All orders placed are subject to restaurant availability. Payments are processed securely via our payment partners. Refunds follow our Refund Policy available on the Help page.</p>
          </section>
          <section>
            <h3>5. Account Security</h3>
            <p>You are responsible for keeping your credentials confidential. Notify us immediately if you suspect unauthorised access to your account.</p>
          </section>
        </div>
        <div className="rp-modal-footer">
          <button className="rp-modal-accept" onClick={onClose}>Got it, thanks!</button>
        </div>
      </div>
    </div>
  );
}

/* ── Main Component ── */
function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors]                       = useState({});
  const [loading, setLoading]                     = useState(false);
  const [showTerms, setShowTerms]                 = useState(false);
  const [showPassword, setShowPassword]           = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms]         = useState(false);
  const [toasts, setToasts]                       = useState([]);
  const toastId = useRef(0);
  const navigate = useNavigate();

  const pushToast = (message, type = "success") => {
    const id = ++toastId.current;
    setToasts((p) => [...p, { id, message, type }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 3500);
  };

  const strength = getStrength(form.password);

  const validate = () => {
    const e = {};
    if (!form.name.trim())  e.name = "Full name is required.";
    if (!form.email.trim()) e.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email.";
    if (!form.password)     e.password = "Password is required.";
    else if (form.password.length < 6) e.password = "Minimum 6 characters.";
    if (!form.confirmPassword) e.confirmPassword = "Please confirm your password.";
    else if (form.confirmPassword !== form.password) e.confirmPassword = "Passwords do not match.";
    if (!agreedToTerms) e.terms = "You must agree to the Terms & Conditions.";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      const res = await registerUser({ name: form.name, email: form.email, password: form.password });
      pushToast(res.data.message || "Account created! Redirecting…", "success");
      setTimeout(() => navigate("/login", { replace: true }), 1800);
    } catch (error) {
      pushToast(error.response?.data?.message || "Registration failed. Try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field) => (e) => {
    setForm({ ...form, [field]: e.target.value });
    if (errors[field]) setErrors({ ...errors, [field]: undefined });
  };

  return (
    <div className="rp-page">
      <Toast toasts={toasts} />

      <div className="rp-blob rp-blob--1" />
      <div className="rp-blob rp-blob--2" />
      <div className="rp-blob rp-blob--3" />

      <div className="rp-card">

        {/* Header */}
        <div className="rp-header">
          <div className="rp-logo">
            <span className="rp-logo__flame">🔥</span>
            <span className="rp-logo__text">FoodRush</span>
          </div>
          <h1 className="rp-title">Create your account</h1>
          <p className="rp-subtitle">Join thousands of food lovers today</p>
        </div>

        {/* Form */}
        <form className="rp-form" onSubmit={handleSubmit} noValidate>

          {/* Full Name */}
          <div className="rp-field">
            <label className="rp-label">Full Name</label>
            <div className={`rp-input-wrap ${errors.name ? "rp-input-wrap--error" : ""}`}>
              <span className="rp-input-icon"><UserIcon /></span>
              <input className="rp-input" placeholder="Your Name" value={form.name} onChange={handleChange("name")} autoComplete="name" />
            </div>
            {errors.name && <span className="rp-error-msg">{errors.name}</span>}
          </div>

          {/* Email */}
          <div className="rp-field">
            <label className="rp-label">Email Address</label>
            <div className={`rp-input-wrap ${errors.email ? "rp-input-wrap--error" : ""}`}>
              <span className="rp-input-icon"><MailIcon /></span>
              <input className="rp-input" type="email" placeholder="youmail@example.com" value={form.email} onChange={handleChange("email")} autoComplete="email" />
            </div>
            {errors.email && <span className="rp-error-msg">{errors.email}</span>}
          </div>

          {/* Password */}
          <div className="rp-field">
            <label className="rp-label">Password</label>
            <div className={`rp-input-wrap ${errors.password ? "rp-input-wrap--error" : ""}`}>
              <span className="rp-input-icon"><LockIcon /></span>
              <input type={showPassword ? "text" : "password"} className="rp-input" placeholder="••••••••" value={form.password} onChange={handleChange("password")} autoComplete="new-password" />
              <button type="button" className="rp-eye-btn" onClick={() => setShowPassword((s) => !s)} aria-label="Toggle password">
                {showPassword ? <EyeOff /> : <EyeOpen />}
              </button>
            </div>
            {errors.password && <span className="rp-error-msg">{errors.password}</span>}
            {form.password && (
              <div className="rp-strength">
                <div className="rp-strength-bars">
                  {[1, 2, 3, 4].map((n) => (
                    <div key={n} className="rp-strength-bar"
                      style={{ background: n <= strength.level ? strength.color : "var(--rp-surface-3)" }} />
                  ))}
                </div>
                <span className="rp-strength-label" style={{ color: strength.color }}>{strength.label}</span>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div className="rp-field">
            <label className="rp-label">Confirm Password</label>
            <div className={`rp-input-wrap ${errors.confirmPassword ? "rp-input-wrap--error" : ""}`}>
              <span className="rp-input-icon"><LockIcon /></span>
              <input type={showConfirmPassword ? "text" : "password"} className="rp-input" placeholder="••••••••" value={form.confirmPassword} onChange={handleChange("confirmPassword")} autoComplete="new-password" />
              <button type="button" className="rp-eye-btn" onClick={() => setShowConfirmPassword((s) => !s)} aria-label="Toggle confirm password">
                {showConfirmPassword ? <EyeOff /> : <EyeOpen />}
              </button>
            </div>
            {errors.confirmPassword && <span className="rp-error-msg">{errors.confirmPassword}</span>}
          </div>

          {/* Terms Checkbox */}
          <div className="rp-terms-row">
            <button type="button"
              className={`rp-checkbox-btn ${agreedToTerms ? "rp-checkbox-btn--checked" : ""}`}
              onClick={() => { setAgreedToTerms((v) => !v); if (errors.terms) setErrors({ ...errors, terms: undefined }); }}
              aria-label="Agree to terms">
              {agreedToTerms && <CheckIcon />}
            </button>
            <span className="rp-terms-text">
              I agree to the{" "}
              <span className="rp-terms-link" onClick={() => setShowTerms(true)}>Terms &amp; Conditions</span>
            </span>
          </div>
          {errors.terms && <span className="rp-error-msg">{errors.terms}</span>}

          {/* Submit */}
          <button type="submit" className="rp-btn" disabled={loading}>
            {loading ? <><span className="rp-spinner" /> Creating account…</> : "Create Account"}
          </button>

          {/* Divider */}
          <div className="rp-divider"><span>or sign up with</span></div>

          {/* Google */}
          <button type="button" className="rp-google-btn">
            <GoogleIcon />
            <span>Continue with Google</span>
          </button>

        </form>

        <p className="rp-footer-text">
          Already have an account?{" "}
          <Link to="/login" className="rp-footer-link">Sign in</Link>
        </p>
      </div>

      {showTerms && <TermsModal onClose={() => setShowTerms(false)} />}
    </div>
  );
}

export default RegisterPage;