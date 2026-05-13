"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import WhimsicalBackground from "@/components/landing/WhimsicalBackground";
import AuthModal from "@/components/landing/AuthModal";
import AboutSection from "@/components/landing/AboutSection";
import styles from "./page.module.css";

export default function LandingPage() {
  const { user, loading, loginAsGuest } = useAuth();
  const router = useRouter();
  const [authOpen, setAuthOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const handleGuestLogin = () => {
    loginAsGuest();
    router.push("/home");
  };

  // Redirect authenticated users to home
  useEffect(() => {
    if (!loading && user) {
      router.push("/home");
    }
  }, [user, loading, router]);

  // Track scroll for navbar transparency
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (loading) {
    return (
      <div className={styles.loadingScreen}>
        <div className={styles.loadingLogo}>
          <i className="fas fa-water" />
          <span>Riverbed</span>
        </div>
        <div className={styles.loadingBar}>
          <div className={styles.loadingBarFill} />
        </div>
      </div>
    );
  }

  if (user) return null; // will redirect

  return (
    <div className={styles.page}>
      {/* ── Navbar ─────────────────────────── */}
      <nav className={`${styles.nav} ${scrolled ? styles.navScrolled : ""}`}>
        <div className={styles.navInner}>
          <a href="#" className={styles.logo} id="nav-logo">
            <i className="fas fa-water" />
            <span>Riverbed</span>
          </a>
          <div className={styles.navLinks}>
            <a href="#about" className={styles.navLink} id="nav-about">
              About
            </a>
            <button
              className={`btn btn-secondary btn-sm ${styles.navBtn}`}
              onClick={() => setAuthOpen(true)}
              id="nav-signin-btn"
            >
              Sign In
            </button>
            <button
              className={`btn btn-primary btn-sm ${styles.navBtn}`}
              onClick={() => setAuthOpen(true)}
              id="nav-signup-btn"
            >
              Get Started
            </button>
            <button
              className={`btn btn-ghost btn-sm ${styles.navBtn}`}
              onClick={handleGuestLogin}
              id="nav-guest-btn"
            >
              <i className="fas fa-user-secret" /> Guest
            </button>
          </div>
        </div>
      </nav>

      {/* ── Hero Section ───────────────────── */}
      <section className={styles.hero}>
        <WhimsicalBackground />
        <div className={styles.heroContent}>
          <div className={styles.heroBadge}>
            <span className={styles.heroBadgeDot} />
            A new kind of reading experience
          </div>
          <h1 className={styles.heroTitle}>
            Where Stories <br />
            <span className={styles.heroAccent}>Come Alive</span>
          </h1>
          <p className={styles.heroSubtitle}>
            Write with stickers, read with wonder. Riverbed transforms
            storytelling into an immersive, tactile experience — where every
            page is a playground.
          </p>
          <div className={styles.heroCTAs}>
            <button
              className="btn btn-primary btn-lg"
              onClick={() => setAuthOpen(true)}
              id="hero-start-btn"
            >
              <i className="fas fa-feather-alt" />
              Start Writing
            </button>
            <a href="#about" className="btn btn-secondary btn-lg" id="hero-learn-btn">
              <i className="fas fa-arrow-down" />
              Learn More
            </a>
            <button
              className="btn btn-ghost btn-lg"
              onClick={handleGuestLogin}
              id="hero-guest-btn"
              style={{ opacity: 0.8 }}
            >
              <i className="fas fa-user-secret" />
              Skip — Continue as Guest
            </button>
          </div>
          <div className={styles.heroStats}>
            <div className={styles.stat}>
              <span className={styles.statNum}>∞</span>
              <span className={styles.statLabel}>Stories to tell</span>
            </div>
            <div className={styles.statDivider} />
            <div className={styles.stat}>
              <span className={styles.statNum}>
                <i className="fas fa-heart" style={{ fontSize: "0.7em", color: "var(--rose)" }} />
              </span>
              <span className={styles.statLabel}>Made with love</span>
            </div>
            <div className={styles.statDivider} />
            <div className={styles.stat}>
              <span className={styles.statNum}>v1</span>
              <span className={styles.statLabel}>Fresh launch</span>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className={styles.scrollIndicator}>
          <div className={styles.scrollMouse}>
            <div className={styles.scrollDot} />
          </div>
          <span>Scroll to explore</span>
        </div>
      </section>

      {/* ── About Section ──────────────────── */}
      <AboutSection />

      {/* ── Footer ─────────────────────────── */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerLogo}>
            <i className="fas fa-water" />
            <span>Riverbed</span>
          </div>
          <p className={styles.footerText}>
            Built with <i className="fas fa-heart" style={{ color: "var(--rose)" }} /> for
            storytellers everywhere.
          </p>
          <p className={styles.footerCopy}>
            &copy; {new Date().getFullYear()} Riverbed. All rights reserved.
          </p>
        </div>
      </footer>

      {/* ── Auth Modal ─────────────────────── */}
      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={() => {
          setAuthOpen(false);
          router.push("/home");
        }}
      />
    </div>
  );
}
