"use client";
import { useState, useRef, useEffect } from "react";
import { registerUser, loginUser, resetPassword } from "@/lib/firebase";
import styles from "./AuthModal.module.css";

const MODES = { SIGN_IN: "sign_in", SIGN_UP: "sign_up", RESET: "reset" };

export default function AuthModal({ isOpen, onClose, onSuccess }) {
  const [mode, setMode] = useState(MODES.SIGN_IN);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    displayName: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const [resetSent, setResetSent] = useState(false);
  const modalRef = useRef(null);
  const emailRef = useRef(null);

  useEffect(() => {
    if (isOpen && emailRef.current) {
      setTimeout(() => emailRef.current?.focus(), 100);
    }
  }, [isOpen, mode]);

  // Close on Escape
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  // Close on backdrop click
  const handleBackdropClick = (e) => {
    if (e.target === modalRef.current) onClose();
  };

  const validate = () => {
    const errs = {};
    if (!formData.email.trim()) errs.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email)) errs.email = "Invalid email";

    if (mode !== MODES.RESET) {
      if (!formData.password) errs.password = "Password is required";
      else if (formData.password.length < 6)
        errs.password = "Must be at least 6 characters";
    }

    if (mode === MODES.SIGN_UP) {
      if (!formData.displayName.trim())
        errs.displayName = "Display name is required";
      if (formData.password !== formData.confirmPassword)
        errs.confirmPassword = "Passwords don't match";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((f) => ({ ...f, [name]: value }));
    // Clear error on change
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
    setServerError("");
  };

  const humanizeFirebaseError = (code) => {
    const map = {
      "auth/user-not-found": "No account found with this email",
      "auth/wrong-password": "Incorrect password",
      "auth/invalid-credential": "Invalid email or password",
      "auth/email-already-in-use": "An account with this email already exists",
      "auth/weak-password": "Password must be at least 6 characters",
      "auth/too-many-requests": "Too many attempts. Please try again later",
      "auth/invalid-email": "Please enter a valid email address",
      "auth/network-request-failed": "Network error. Check your connection",
    };
    return map[code] || "Something went wrong. Please try again.";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setServerError("");

    try {
      if (mode === MODES.SIGN_IN) {
        await loginUser(formData.email, formData.password);
        onSuccess?.();
      } else if (mode === MODES.SIGN_UP) {
        await registerUser(
          formData.email,
          formData.password,
          formData.displayName
        );
        onSuccess?.();
      } else {
        await resetPassword(formData.email);
        setResetSent(true);
      }
    } catch (err) {
      setServerError(humanizeFirebaseError(err.code));
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (newMode) => {
    setMode(newMode);
    setErrors({});
    setServerError("");
    setResetSent(false);
    setFormData({ email: "", password: "", confirmPassword: "", displayName: "" });
  };

  if (!isOpen) return null;

  const titles = {
    [MODES.SIGN_IN]: "Welcome back",
    [MODES.SIGN_UP]: "Join Riverbed",
    [MODES.RESET]: "Reset password",
  };

  const subtitles = {
    [MODES.SIGN_IN]: "Sign in to continue your journey",
    [MODES.SIGN_UP]: "Create your account and start writing",
    [MODES.RESET]: "We'll send you a link to reset it",
  };

  return (
    <div
      className={styles.backdrop}
      ref={modalRef}
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-title"
    >
      <div className={styles.modal}>
        {/* Close button */}
        <button
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="Close"
          id="auth-close-btn"
        >
          <i className="fas fa-times" />
        </button>

        {/* Decorative header */}
        <div className={styles.header}>
          <div className={styles.headerDecor}>
            <span className={styles.decorDot} style={{ background: "#feeac9" }} />
            <span className={styles.decorDot} style={{ background: "#ffcdc9" }} />
            <span className={styles.decorDot} style={{ background: "#fdacac" }} />
            <span className={styles.decorDot} style={{ background: "#fd7979" }} />
          </div>
          <h2 id="auth-title" className={styles.title}>
            {titles[mode]}
          </h2>
          <p className={styles.subtitle}>{subtitles[mode]}</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          {serverError && (
            <div className={styles.serverError} role="alert">
              <i className="fas fa-exclamation-circle" />
              {serverError}
            </div>
          )}

          {resetSent && (
            <div className={styles.successMsg} role="status">
              <i className="fas fa-check-circle" />
              Reset email sent! Check your inbox.
            </div>
          )}

          {mode === MODES.SIGN_UP && (
            <div className="input-group">
              <label htmlFor="auth-displayName">Display Name</label>
              <input
                id="auth-displayName"
                className={`input-field ${errors.displayName ? "error" : ""}`}
                type="text"
                name="displayName"
                placeholder="Your pen name"
                value={formData.displayName}
                onChange={handleChange}
                autoComplete="name"
              />
              {errors.displayName && (
                <span className="input-error">{errors.displayName}</span>
              )}
            </div>
          )}

          <div className="input-group">
            <label htmlFor="auth-email">Email</label>
            <input
              id="auth-email"
              ref={emailRef}
              className={`input-field ${errors.email ? "error" : ""}`}
              type="email"
              name="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
            />
            {errors.email && (
              <span className="input-error">{errors.email}</span>
            )}
          </div>

          {mode !== MODES.RESET && (
            <div className="input-group">
              <label htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
                className={`input-field ${errors.password ? "error" : ""}`}
                type="password"
                name="password"
                placeholder="At least 6 characters"
                value={formData.password}
                onChange={handleChange}
                autoComplete={
                  mode === MODES.SIGN_UP ? "new-password" : "current-password"
                }
              />
              {errors.password && (
                <span className="input-error">{errors.password}</span>
              )}
            </div>
          )}

          {mode === MODES.SIGN_UP && (
            <div className="input-group">
              <label htmlFor="auth-confirmPassword">Confirm Password</label>
              <input
                id="auth-confirmPassword"
                className={`input-field ${errors.confirmPassword ? "error" : ""}`}
                type="password"
                name="confirmPassword"
                placeholder="Type your password again"
                value={formData.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
              />
              {errors.confirmPassword && (
                <span className="input-error">{errors.confirmPassword}</span>
              )}
            </div>
          )}

          {mode === MODES.SIGN_IN && (
            <button
              type="button"
              className={styles.forgotLink}
              onClick={() => switchMode(MODES.RESET)}
              id="auth-forgot-password"
            >
              Forgot your password?
            </button>
          )}

          <button
            type="submit"
            className={`btn btn-primary btn-lg ${styles.submitBtn}`}
            disabled={loading}
            id="auth-submit-btn"
          >
            {loading ? (
              <span className={styles.spinner} />
            ) : mode === MODES.SIGN_IN ? (
              <>
                <i className="fas fa-sign-in-alt" /> Sign In
              </>
            ) : mode === MODES.SIGN_UP ? (
              <>
                <i className="fas fa-feather-alt" /> Create Account
              </>
            ) : (
              <>
                <i className="fas fa-paper-plane" /> Send Reset Link
              </>
            )}
          </button>
        </form>

        {/* Switch modes */}
        <div className={styles.footer}>
          {mode === MODES.SIGN_IN ? (
            <p>
              New to Riverbed?{" "}
              <button
                onClick={() => switchMode(MODES.SIGN_UP)}
                className={styles.switchLink}
                id="auth-switch-signup"
              >
                Create an account
              </button>
            </p>
          ) : mode === MODES.SIGN_UP ? (
            <p>
              Already have an account?{" "}
              <button
                onClick={() => switchMode(MODES.SIGN_IN)}
                className={styles.switchLink}
                id="auth-switch-signin"
              >
                Sign in
              </button>
            </p>
          ) : (
            <p>
              Remember your password?{" "}
              <button
                onClick={() => switchMode(MODES.SIGN_IN)}
                className={styles.switchLink}
                id="auth-switch-signin-reset"
              >
                Back to sign in
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
