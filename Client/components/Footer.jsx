import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "./Footer.css";

/* ── Icons ── */
const InstagramIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
    <circle cx="12" cy="12" r="4"/>
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>
  </svg>
);
const FacebookIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/>
  </svg>
);
const TwitterIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 3a10.9 10.9 0 01-3.14 1.53A4.48 4.48 0 0012 8v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/>
  </svg>
);
const GlobeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <line x1="2" y1="12" x2="22" y2="12"/>
    <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/>
  </svg>
);
const ArrowUpIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>
  </svg>
);
const SendIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
  </svg>
);
const HomeIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z"/><path d="M9 21V12h6v9"/>
  </svg>
);
const MenuNavIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
  </svg>
);
const CartIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
    <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/>
  </svg>
);
const OrdersIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
    <line x1="9" y1="13" x2="15" y2="13"/>
    <line x1="9" y1="17" x2="15" y2="17"/>
  </svg>
);
const MailIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
    <polyline points="22,6 12,13 2,6"/>
  </svg>
);
const PhoneIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.01 1.18 2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92z"/>
  </svg>
);

function Footer() {
  const navigate = useNavigate();
  const [email, setEmail]         = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [visible, setVisible]     = useState(false);
  const footerRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.08 }
    );
    if (footerRef.current) observer.observe(footerRef.current);
    return () => observer.disconnect();
  }, []);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email || !/\S+@\S+\.\S+/.test(email)) return;
    setSubscribed(true);
    setEmail("");
    setTimeout(() => setSubscribed(false), 4000);
  };

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  const socials = [
    { icon: <GlobeIcon />,     label: "Website",   color: "#60a5fa" },
    { icon: <FacebookIcon />,  label: "Facebook",  color: "#3b82f6" },
    { icon: <InstagramIcon />, label: "Instagram", color: "#f472b6" },
    { icon: <TwitterIcon />,   label: "Twitter",   color: "#38bdf8" },
  ];

  const quickLinks = [
    { label: "Home",   icon: <HomeIcon />,    path: "/home"   },
    { label: "Menu",   icon: <MenuNavIcon />, path: "/menu"   },
    { label: "Cart",   icon: <CartIcon />,    path: "/cart"   },
    { label: "Orders", icon: <OrdersIcon />,  path: "/orders" },
  ];

  const companyLinks = ["About Us", "Careers", "Privacy Policy", "Terms & Conditions"];

  return (
    <footer ref={footerRef} className={`ft-footer ${visible ? "ft-footer--visible" : ""}`}>

      {/* Back to top */}
      <button className="ft-top-btn" onClick={scrollToTop} aria-label="Back to top">
        <ArrowUpIcon />
      </button>

      <div className="ft-inner">
        <div className="ft-grid">

          {/* ── Brand ── */}
          <div className="ft-col ft-col--brand">
            <div className="ft-logo" onClick={() => navigate("/home")} role="button" tabIndex={0}>
              <span className="ft-logo__flame">🔥</span>
              <span className="ft-logo__text">FoodRush</span>
            </div>
            <p className="ft-tagline">
              Delicious food delivered to your doorstep. Fast, fresh, and always reliable.
            </p>

            {/* Newsletter */}
            <div className="ft-newsletter">
              <p className="ft-newsletter__label">Get exclusive deals in your inbox</p>
              {subscribed ? (
                <div className="ft-newsletter__success">✅ You're subscribed!</div>
              ) : (
                <form className="ft-newsletter__form" onSubmit={handleSubscribe}>
                  <input
                    type="email"
                    className="ft-newsletter__input"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-label="Newsletter email"
                  />
                  <button type="submit" className="ft-newsletter__btn" aria-label="Subscribe">
                    <SendIcon />
                  </button>
                </form>
              )}
            </div>

            {/* Socials */}
            <div className="ft-socials">
              {socials.map((s) => (
                <button
                  key={s.label}
                  className="ft-social-btn"
                  aria-label={s.label}
                  style={{ "--social-color": s.color }}
                >
                  {s.icon}
                </button>
              ))}
            </div>
          </div>

          {/* ── Quick Links ── */}
          <div className="ft-col">
            <h3 className="ft-col-title">Quick Links</h3>
            <ul className="ft-list">
              {quickLinks.map((l) => (
                <li key={l.label}
                  className="ft-list__item"
                  onClick={() => navigate(l.path)}
                  role="button" tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && navigate(l.path)}
                >
                  <span className="ft-list__icon">{l.icon}</span>
                  {l.label}
                </li>
              ))}
            </ul>
          </div>

          {/* ── Company ── */}
          <div className="ft-col">
            <h3 className="ft-col-title">Company</h3>
            <ul className="ft-list">
              {companyLinks.map((l) => (
                <li key={l} className="ft-list__item" role="button" tabIndex={0}>
                  <span className="ft-list__dot" />
                  {l}
                </li>
              ))}
            </ul>
          </div>

          {/* ── Contact ── */}
          <div className="ft-col">
            <h3 className="ft-col-title">Contact</h3>
            <ul className="ft-list ft-list--contact">
              <li className="ft-list__item ft-list__item--contact">
                <span className="ft-list__icon"><MailIcon /></span>
                <span>support@foodrush.com</span>
              </li>
              <li className="ft-list__item ft-list__item--contact">
                <span className="ft-list__icon"><PhoneIcon /></span>
                <span>+91 98765 43210</span>
              </li>
            </ul>
            <div className="ft-badge">
              <span className="ft-badge__dot" />
              Available 24 / 7
            </div>
          </div>

        </div>

        {/* Divider */}
        <div className="ft-divider" />

        {/* Bottom bar */}
        <div className="ft-bottom">
          <p className="ft-copy">© {new Date().getFullYear()} FoodRush. All rights reserved.</p>
          <div className="ft-bottom-links">
            <span>Privacy</span>
            <span className="ft-bottom-sep">·</span>
            <span>Terms</span>
            <span className="ft-bottom-sep">·</span>
            <span>Cookies</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;