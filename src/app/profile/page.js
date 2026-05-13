"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { logoutUser } from "@/lib/firebase";
import styles from "./profile.module.css";

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("overview");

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

  const TABS = [
    { id: "overview", label: "Overview", icon: "fa-chart-line" },
    { id: "works", label: "Published Works", icon: "fa-book" },
    { id: "drafts", label: "Drafts", icon: "fa-file-alt" },
    { id: "comments", label: "Comments", icon: "fa-comments" },
    { id: "settings", label: "Settings", icon: "fa-cog" },
  ];

  // Sample stats
  const stats = [
    { label: "Published", value: "12", icon: "fa-book", color: "#feeac9" },
    { label: "Drafts", value: "5", icon: "fa-file-alt", color: "#ffcdc9" },
    { label: "Total Reads", value: "3.2K", icon: "fa-eye", color: "#fdacac" },
    { label: "Likes", value: "847", icon: "fa-heart", color: "#fd7979" },
  ];

  const sampleWorks = [
    { id: 1, title: "The Quiet Cartographer", category: "Original Story", status: "Published", reads: 198, date: "Apr 28, 2026" },
    { id: 2, title: "Velvet Hours", category: "Short Story", status: "Published", reads: 445, date: "Apr 15, 2026" },
    { id: 3, title: "Letters from a Parallel Self", category: "Original Story", status: "Published", reads: 723, date: "Mar 30, 2026" },
  ];

  const sampleDrafts = [
    { id: 1, title: "Untitled Mystery", category: "Short Story", lastEdited: "2 hours ago", progress: 65 },
    { id: 2, title: "The Theory of Everything Bagels", category: "Essay", lastEdited: "Yesterday", progress: 30 },
    { id: 3, title: "Starling Migrations", category: "Article", lastEdited: "3 days ago", progress: 85 },
  ];

  return (
    <div className={styles.page}>
      {/* ── Nav ─────────────────────── */}
      <nav className={styles.nav}>
        <div className={styles.navInner}>
          <Link href="/home" className={styles.logo}>
            <i className="fas fa-water" />
            <span>Riverbed</span>
          </Link>
          <div className={styles.navActions}>
            <Link href="/studio/new" className="btn btn-primary btn-sm">
              <i className="fas fa-feather-alt" /> New Project
            </Link>
          </div>
        </div>
      </nav>

      <main className={styles.main}>
        {/* ── Profile Header ────────── */}
        <div className={styles.profileHeader}>
          <div className={styles.profileBanner}>
            <div className={styles.bannerGradient} />
          </div>
          <div className={styles.profileInfo}>
            <div className={styles.profileAvatar}>
              {user.displayName?.[0]?.toUpperCase() || "?"}
            </div>
            <div className={styles.profileMeta}>
              <h1 className={styles.profileName}>{user.displayName || "Writer"}</h1>
              <p className={styles.profileEmail}>{user.email}</p>
              <p className={styles.profileBio}>
                <i className="fas fa-quote-left" style={{ opacity: 0.3, marginRight: 8 }} />
                No bio yet. Tell the world about yourself!
              </p>
            </div>
            <button className="btn btn-secondary btn-sm" id="profile-edit-btn">
              <i className="fas fa-pen" /> Edit Profile
            </button>
          </div>
        </div>

        {/* ── Stats ─────────────────── */}
        <div className={styles.statsGrid}>
          {stats.map((s) => (
            <div key={s.label} className={styles.statCard} style={{ "--accent": s.color }}>
              <div className={styles.statIcon}>
                <i className={`fas ${s.icon}`} />
              </div>
              <div className={styles.statInfo}>
                <span className={styles.statValue}>{s.value}</span>
                <span className={styles.statLabel}>{s.label}</span>
              </div>
            </div>
          ))}
        </div>

        {/* ── Tabs ──────────────────── */}
        <div className={styles.tabBar}>
          {TABS.map((tab) => (
            <button
              key={tab.id}
              className={`${styles.tab} ${activeTab === tab.id ? styles.tabActive : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <i className={`fas ${tab.icon}`} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── Tab Content ───────────── */}
        <div className={styles.tabContent}>
          {activeTab === "overview" && (
            <div className={styles.overviewGrid}>
              <div className={styles.overviewCard}>
                <h3><i className="fas fa-book" /> Recent Works</h3>
                <div className={styles.listItems}>
                  {sampleWorks.map((w) => (
                    <div key={w.id} className={styles.listItem}>
                      <div>
                        <strong>{w.title}</strong>
                        <span className={styles.listMeta}>{w.category} · {w.date}</span>
                      </div>
                      <span className={styles.listStat}><i className="fas fa-eye" /> {w.reads}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className={styles.overviewCard}>
                <h3><i className="fas fa-file-alt" /> Active Drafts</h3>
                <div className={styles.listItems}>
                  {sampleDrafts.map((d) => (
                    <div key={d.id} className={styles.listItem}>
                      <div>
                        <strong>{d.title}</strong>
                        <span className={styles.listMeta}>{d.category} · {d.lastEdited}</span>
                      </div>
                      <div className={styles.progressBar}>
                        <div className={styles.progressFill} style={{ width: `${d.progress}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
                <Link href="/studio/new" className={styles.cardAction}>
                  <i className="fas fa-plus" /> Start new draft
                </Link>
              </div>
            </div>
          )}

          {activeTab === "works" && (
            <div className={styles.worksTable}>
              <div className={styles.tableHeader}>
                <span>Title</span>
                <span>Category</span>
                <span>Reads</span>
                <span>Date</span>
                <span></span>
              </div>
              {sampleWorks.map((w) => (
                <div key={w.id} className={styles.tableRow}>
                  <span className={styles.tableTitle}>{w.title}</span>
                  <span className={styles.tableBadge}>{w.category}</span>
                  <span>{w.reads}</span>
                  <span className={styles.tableMeta}>{w.date}</span>
                  <span>
                    <button className={styles.tableAction}><i className="fas fa-eye" /></button>
                    <button className={styles.tableAction}><i className="fas fa-pen" /></button>
                  </span>
                </div>
              ))}
            </div>
          )}

          {activeTab === "drafts" && (
            <div className={styles.draftsGrid}>
              {sampleDrafts.map((d) => (
                <div key={d.id} className={styles.draftCard}>
                  <div className={styles.draftProgress}>
                    <svg viewBox="0 0 36 36" className={styles.draftRing}>
                      <path
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="var(--cream)"
                        strokeWidth="3"
                      />
                      <path
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="var(--rose)"
                        strokeWidth="3"
                        strokeDasharray={`${d.progress}, 100`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className={styles.draftPercent}>{d.progress}%</span>
                  </div>
                  <h3 className={styles.draftTitle}>{d.title}</h3>
                  <p className={styles.draftMeta}>{d.category}</p>
                  <p className={styles.draftTime}>Last edited {d.lastEdited}</p>
                  <button className="btn btn-secondary btn-sm" style={{ width: "100%" }}>
                    <i className="fas fa-pen" /> Continue Writing
                  </button>
                </div>
              ))}
              <Link href="/studio/new" className={styles.newDraftCard}>
                <i className="fas fa-plus" />
                <span>New Draft</span>
              </Link>
            </div>
          )}

          {activeTab === "comments" && (
            <div className={styles.emptyState}>
              <i className="fas fa-comments" />
              <h3>No comments yet</h3>
              <p>Comments you make on other works will appear here.</p>
            </div>
          )}

          {activeTab === "settings" && (
            <div className={styles.settingsGrid}>
              <div className={styles.settingsCard}>
                <h3>Account</h3>
                <div className="input-group">
                  <label>Display Name</label>
                  <input className="input-field" defaultValue={user.displayName || ""} />
                </div>
                <div className="input-group">
                  <label>Email</label>
                  <input className="input-field" defaultValue={user.email} disabled />
                </div>
                <div className="input-group">
                  <label>Bio</label>
                  <textarea className="input-field" rows={3} placeholder="Tell us about yourself..." style={{ resize: "vertical" }} />
                </div>
                <button className="btn btn-primary btn-sm" style={{ marginTop: 8 }}>Save Changes</button>
              </div>
              <div className={styles.settingsCard}>
                <h3>Preferences</h3>
                <div className={styles.settingRow}>
                  <div>
                    <strong>Dark Mode</strong>
                    <p>Use dark theme across the app</p>
                  </div>
                  <label className={styles.toggle}>
                    <input type="checkbox" />
                    <span className={styles.toggleSlider} />
                  </label>
                </div>
                <div className={styles.settingRow}>
                  <div>
                    <strong>Email Notifications</strong>
                    <p>Get notified about comments and replies</p>
                  </div>
                  <label className={styles.toggle}>
                    <input type="checkbox" defaultChecked />
                    <span className={styles.toggleSlider} />
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
