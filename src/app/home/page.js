"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { logoutUser } from "@/lib/supabase";
import styles from "./page.module.css";

const CATEGORIES = [
  { label: "All", value: "all", icon: "fa-globe" },
  { label: "Short Stories", value: "short-story", icon: "fa-book-open" },
  { label: "Fan Fiction", value: "fan-fiction", icon: "fa-hat-wizard" },
  { label: "Original Stories", value: "original", icon: "fa-star" },
  { label: "Articles", value: "article", icon: "fa-newspaper" },
  { label: "Essays", value: "essay", icon: "fa-pen-nib" },
  { label: "Reports", value: "report", icon: "fa-chart-bar" },
  { label: "Studies", value: "study", icon: "fa-microscope" },
];

// Placeholder content to show the layout (will be replaced with Firestore data)
const SAMPLE_WORKS = [
  {
    id: "1",
    title: "The Lighthouse at the Edge of Memory",
    author: "Aria Fontaine",
    category: "Short Story",
    tags: ["Mystery", "Surreal", "Atmospheric"],
    excerpt:
      "She climbed the lighthouse stairs for the hundredth time that week, each step echoing a memory she couldn't quite hold...",
    readTime: "12 min",
    likes: 284,
    comments: 43,
    color: "#feeac9",
  },
  {
    id: "2",
    title: "On the Architecture of Silence",
    author: "Marcus Reeves",
    category: "Essay",
    tags: ["Philosophy", "Architecture", "Mindfulness"],
    excerpt:
      "We build temples to noise — concert halls, stadiums, server farms — but rarely do we design spaces that celebrate the absence of sound...",
    readTime: "8 min",
    likes: 156,
    comments: 21,
    color: "#ffcdc9",
  },
  {
    id: "3",
    title: "Descendants of the Ember Crown",
    author: "Luna Qi",
    category: "Fan Fiction",
    tags: ["Fantasy", "Adventure", "World-building"],
    excerpt:
      "The crown was never meant to be worn. It was forged as a prison — each gem containing the soul of a fallen dynasty...",
    readTime: "24 min",
    likes: 612,
    comments: 89,
    color: "#fdacac",
  },
  {
    id: "4",
    title: "The Quiet Cartographer",
    author: "Tomás Engström",
    category: "Original Story",
    tags: ["Literary Fiction", "Solitude", "Maps"],
    excerpt:
      "He mapped islands that no longer existed, coastlines eaten by rising tides, rivers that had changed course decades ago...",
    readTime: "15 min",
    likes: 198,
    comments: 34,
    color: "#fd7979",
  },
  {
    id: "5",
    title: "Why We Stopped Building Bridges",
    author: "Nadia Okafor",
    category: "Article",
    tags: ["Infrastructure", "Society", "Urban Planning"],
    excerpt:
      "In the last decade, major cities have approved fewer bridge projects than at any point since the industrial revolution...",
    readTime: "6 min",
    likes: 340,
    comments: 52,
    color: "#feeac9",
  },
  {
    id: "6",
    title: "Velvet Hours",
    author: "Sable Moreau",
    category: "Short Story",
    tags: ["Romance", "Jazz Age", "Historical"],
    excerpt:
      "The saxophone player only looked at her twice — once when she entered, and once when the rain started. Both times, he missed a note...",
    readTime: "18 min",
    likes: 445,
    comments: 67,
    color: "#ffcdc9",
  },
  {
    id: "7",
    title: "The Psychology of Collections",
    author: "Dr. Eliana Marsh",
    category: "Study",
    tags: ["Psychology", "Behavioral Science", "Culture"],
    excerpt:
      "What drives someone to accumulate 4,000 vintage typewriters? Our 18-month study reveals surprising parallels with narrative identity...",
    readTime: "22 min",
    likes: 89,
    comments: 15,
    color: "#fdacac",
  },
  {
    id: "8",
    title: "Letters from a Parallel Self",
    author: "River Chen",
    category: "Original Story",
    tags: ["Sci-Fi", "Epistolary", "Identity"],
    excerpt:
      "Dear Me, If you're reading this, the machine worked. I need you to not open the blue envelope until Tuesday. Trust me — trust us...",
    readTime: "30 min",
    likes: 723,
    comments: 112,
    color: "#fd7979",
  },
];

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button className={styles.iconBtn} onClick={toggleTheme} title="Toggle Dark Mode" id="nav-theme-toggle">
      <i className={`fas ${theme === "dark" ? "fa-sun" : "fa-moon"}`} />
    </button>
  );
}

export default function HomePage() {
  const { user, loading, logoutGuest } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.push("/");
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className={styles.loadingScreen}>
        <div className={styles.loadingSpinner} />
      </div>
    );
  }

  const handleLogout = async () => {
    if (user.isGuest) {
      logoutGuest();
    } else {
      await logoutUser();
    }
    router.push("/");
  };

  return (
    <div className={styles.page}>
      {/* ── Top Navigation ────────────────── */}
      <nav className={styles.nav}>
        <div className={styles.navInner}>
          <Link href="/home" className={styles.logo} id="home-logo">
            <i className="fas fa-water" />
            <span>Riverbed</span>
          </Link>

          {/* Search bar */}
          <div className={styles.searchWrap}>
            <i className="fas fa-search" />
            <input
              type="text"
              placeholder="Search by title or author..."
              className={styles.searchInput}
              id="home-search"
            />
          </div>

          {/* User actions */}
          <div className={styles.navActions}>
            <ThemeToggle />
            <Link href="/studio/new" className={styles.iconBtn} title="New Draft" id="nav-new-draft">
              <i className="fas fa-plus" />
            </Link>
            <button className={styles.iconBtn} title="Notifications" id="nav-notifications">
              <i className="fas fa-bell" />
              <span className={styles.notifDot} />
            </button>
            <div className={styles.avatarWrap} id="nav-avatar">
              <div className={styles.avatar}>
                {user.displayName?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || "?"}
              </div>
              {/* Dropdown */}
              <div className={styles.dropdown}>
                <div className={styles.dropdownHeader}>
                  <strong>{user.displayName || "Writer"}</strong>
                  <span>{user.email}</span>
                </div>
                <div className={styles.dropdownDivider} />
                <Link href="/profile" className={styles.dropdownItem}>
                  <i className="fas fa-user" /> My Profile
                </Link>
                <Link href="/profile/works" className={styles.dropdownItem}>
                  <i className="fas fa-book" /> Published Works
                </Link>
                <Link href="/profile/drafts" className={styles.dropdownItem}>
                  <i className="fas fa-file-alt" /> My Drafts
                </Link>
                <Link href="/profile/settings" className={styles.dropdownItem}>
                  <i className="fas fa-cog" /> Settings
                </Link>
                <div className={styles.dropdownDivider} />
                <button className={styles.dropdownItem} onClick={handleLogout}>
                  <i className="fas fa-sign-out-alt" /> Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* ── Main Content ──────────────────── */}
      <main className={styles.main}>
        {/* Welcome banner */}
        <div className={styles.welcomeBanner}>
          <div className={styles.welcomeText}>
            <h1 className={styles.welcomeTitle}>
              Welcome back, {user.displayName?.split(" ")[0] || "Writer"}{" "}
              <span className={styles.wave}>👋</span>
            </h1>
            <p className={styles.welcomeSub}>
              Discover fresh stories, continue reading, or start something new.
            </p>
          </div>
          <Link href="/studio/new" className="btn btn-primary" id="home-new-project">
            <i className="fas fa-feather-alt" /> New Project
          </Link>
        </div>

        {/* Category filters */}
        <div className={styles.filterBar}>
          <div className={styles.categories}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                className={`${styles.catBtn} ${cat.value === "all" ? styles.catBtnActive : ""}`}
                id={`filter-${cat.value}`}
              >
                <i className={`fas ${cat.icon}`} />
                {cat.label}
              </button>
            ))}
          </div>
          <div className={styles.sortWrap}>
            <select className={styles.sortSelect} id="home-sort">
              <option value="newest">Newest</option>
              <option value="popular">Most Popular</option>
              <option value="discussed">Most Discussed</option>
              <option value="reading-time">Reading Time</option>
            </select>
          </div>
        </div>

        {/* Works grid */}
        <div className={styles.worksGrid}>
          {SAMPLE_WORKS.map((work, i) => (
            <Link
              href={`/read/${work.id}`}
              key={work.id}
              className={styles.workCard}
              style={{
                animationDelay: `${i * 0.06}s`,
                "--card-accent": work.color,
                textDecoration: "none",
                color: "inherit",
              }}
              id={`work-card-${work.id}`}
            >
              {/* Card top band */}
              <div
                className={styles.cardBand}
                style={{ background: work.color }}
              />
              <div className={styles.cardContent}>
                <div className={styles.cardMeta}>
                  <span
                    className={styles.categoryBadge}
                    style={{ background: work.color }}
                  >
                    {work.category}
                  </span>
                  <span className={styles.readTime}>
                    <i className="far fa-clock" /> {work.readTime}
                  </span>
                </div>
                <h3 className={styles.cardTitle}>{work.title}</h3>
                <p className={styles.cardExcerpt}>{work.excerpt}</p>
                <div className={styles.cardTags}>
                  {work.tags.map((tag) => (
                    <span key={tag} className={styles.tag}>
                      {tag}
                    </span>
                  ))}
                </div>
                <div className={styles.cardFooter}>
                  <div className={styles.authorInfo}>
                    <div
                      className={styles.authorAvatar}
                      style={{ background: work.color }}
                    >
                      {work.author[0]}
                    </div>
                    <span className={styles.authorName}>{work.author}</span>
                  </div>
                  <div className={styles.cardStats}>
                    <span>
                      <i className="fas fa-heart" /> {work.likes}
                    </span>
                    <span>
                      <i className="fas fa-comment" /> {work.comments}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
