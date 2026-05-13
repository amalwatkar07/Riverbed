"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import styles from "./new.module.css";

const CATEGORIES = {
  "Non-Fiction": [
    { value: "article", label: "Article", icon: "fa-newspaper", desc: "Informative, journalistic pieces" },
    { value: "essay", label: "Essay", icon: "fa-pen-nib", desc: "Personal reflections and arguments" },
    { value: "report", label: "Report", icon: "fa-chart-bar", desc: "Data-driven analysis" },
    { value: "study", label: "Study", icon: "fa-microscope", desc: "In-depth research findings" },
  ],
  Fiction: [
    { value: "short-story", label: "Short Story", icon: "fa-book-open", desc: "Complete narratives, compact form" },
    { value: "original", label: "Original Story", icon: "fa-star", desc: "Your own worlds and characters" },
    { value: "fan-fiction", label: "Fan Fiction", icon: "fa-hat-wizard", desc: "Stories set in existing universes" },
    { value: "poetry", label: "Poetry", icon: "fa-feather", desc: "Verse, prose poetry, spoken word" },
  ],
};

const TEMPLATES = [
  { id: "blank", name: "Blank Canvas", desc: "Start from scratch", icon: "fa-file", color: "#feeac9" },
  { id: "classic", name: "Classic Layout", desc: "Clean, traditional structure", icon: "fa-align-left", color: "#ffcdc9" },
  { id: "magazine", name: "Magazine Spread", desc: "Visual, editorial style", icon: "fa-columns", color: "#fdacac" },
  { id: "journal", name: "Journal Entry", desc: "Personal, intimate format", icon: "fa-book", color: "#fd7979" },
  { id: "storyboard", name: "Storyboard", desc: "Visual story planning", icon: "fa-film", color: "#feeac9" },
  { id: "immersive", name: "Immersive Read", desc: "Full-screen, rich media", icon: "fa-expand", color: "#ffcdc9" },
];

const POPULAR_TAGS = [
  "Mystery", "Romance", "Sci-Fi", "Fantasy", "Horror", "Historical",
  "Literary Fiction", "Thriller", "Adventure", "Drama", "Comedy", "Satire",
  "Philosophy", "Technology", "Science", "Culture", "Psychology", "Nature",
];

export default function NewProjectPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [project, setProject] = useState({
    title: "",
    category: "",
    template: "blank",
    tags: [],
    customTag: "",
    description: "",
  });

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

  const toggleTag = (tag) => {
    setProject((p) => ({
      ...p,
      tags: p.tags.includes(tag)
        ? p.tags.filter((t) => t !== tag)
        : p.tags.length < 8
        ? [...p.tags, tag]
        : p.tags,
    }));
  };

  const addCustomTag = () => {
    const tag = project.customTag.trim();
    if (tag && !project.tags.includes(tag) && project.tags.length < 8) {
      setProject((p) => ({ ...p, tags: [...p.tags, tag], customTag: "" }));
    }
  };

  const canProceed = () => {
    if (step === 1) return !!project.category;
    if (step === 2) return !!project.template;
    if (step === 3) return project.title.trim().length > 0;
    return false;
  };

  const handleCreate = () => {
    // In production, this would save to Firestore and redirect to the editor
    router.push("/studio/editor");
  };

  return (
    <div className={styles.page}>
      {/* ── Nav ──── */}
      <nav className={styles.nav}>
        <div className={styles.navInner}>
          <Link href="/home" className={styles.logo}>
            <i className="fas fa-water" />
            <span>Riverbed</span>
          </Link>
          <div className={styles.navCenter}>
            <span className={styles.navTitle}>
              <i className="fas fa-feather-alt" /> New Project
            </span>
          </div>
          <Link href="/home" className="btn btn-ghost btn-sm">
            <i className="fas fa-times" /> Cancel
          </Link>
        </div>
      </nav>

      <main className={styles.main}>
        {/* ── Progress Steps ──── */}
        <div className={styles.progressBar}>
          {[
            { num: 1, label: "Category" },
            { num: 2, label: "Template" },
            { num: 3, label: "Details" },
          ].map((s) => (
            <div
              key={s.num}
              className={`${styles.progressStep} ${step >= s.num ? styles.progressActive : ""} ${step > s.num ? styles.progressDone : ""}`}
            >
              <div className={styles.progressDot}>
                {step > s.num ? <i className="fas fa-check" /> : s.num}
              </div>
              <span>{s.label}</span>
            </div>
          ))}
          <div className={styles.progressLine}>
            <div className={styles.progressLineFill} style={{ width: `${((step - 1) / 2) * 100}%` }} />
          </div>
        </div>

        {/* ── Step 1: Category ──── */}
        {step === 1 && (
          <div className={styles.stepContent}>
            <div className={styles.stepHeader}>
              <h2>What are you writing?</h2>
              <p>Choose a category that best fits your work.</p>
            </div>
            {Object.entries(CATEGORIES).map(([group, cats]) => (
              <div key={group} className={styles.catGroup}>
                <h3 className={styles.catGroupTitle}>
                  <i className={`fas ${group === "Fiction" ? "fa-wand-magic-sparkles" : "fa-globe"}`} />
                  {group}
                </h3>
                <div className={styles.catGrid}>
                  {cats.map((cat) => (
                    <button
                      key={cat.value}
                      className={`${styles.catCard} ${project.category === cat.value ? styles.catCardActive : ""}`}
                      onClick={() => setProject((p) => ({ ...p, category: cat.value }))}
                    >
                      <i className={`fas ${cat.icon}`} />
                      <strong>{cat.label}</strong>
                      <span>{cat.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Step 2: Template ──── */}
        {step === 2 && (
          <div className={styles.stepContent}>
            <div className={styles.stepHeader}>
              <h2>Pick a template</h2>
              <p>Choose how you want your piece to look. You can always customize later.</p>
            </div>
            <div className={styles.templateGrid}>
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  className={`${styles.templateCard} ${project.template === t.id ? styles.templateActive : ""}`}
                  onClick={() => setProject((p) => ({ ...p, template: t.id }))}
                  style={{ "--tmpl-color": t.color }}
                >
                  <div className={styles.templatePreview}>
                    <i className={`fas ${t.icon}`} />
                  </div>
                  <strong>{t.name}</strong>
                  <span>{t.desc}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── Step 3: Details ──── */}
        {step === 3 && (
          <div className={styles.stepContent}>
            <div className={styles.stepHeader}>
              <h2>Almost there!</h2>
              <p>Give your project a title and some tags to help readers find it.</p>
            </div>
            <div className={styles.detailsForm}>
              <div className="input-group">
                <label htmlFor="project-title">Title</label>
                <input
                  id="project-title"
                  className="input-field"
                  type="text"
                  placeholder="Give your work a name..."
                  value={project.title}
                  onChange={(e) => setProject((p) => ({ ...p, title: e.target.value }))}
                  autoFocus
                />
              </div>
              <div className="input-group">
                <label htmlFor="project-desc">Description (optional)</label>
                <textarea
                  id="project-desc"
                  className="input-field"
                  rows={3}
                  placeholder="A brief synopsis or hook..."
                  value={project.description}
                  onChange={(e) => setProject((p) => ({ ...p, description: e.target.value }))}
                  style={{ resize: "vertical" }}
                />
              </div>
              <div className="input-group">
                <label>Tags ({project.tags.length}/8)</label>
                <div className={styles.tagInput}>
                  <input
                    className="input-field"
                    type="text"
                    placeholder="Add a custom tag..."
                    value={project.customTag}
                    onChange={(e) => setProject((p) => ({ ...p, customTag: e.target.value }))}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCustomTag())}
                  />
                  <button className="btn btn-secondary btn-sm" onClick={addCustomTag}>Add</button>
                </div>
                {project.tags.length > 0 && (
                  <div className={styles.selectedTags}>
                    {project.tags.map((tag) => (
                      <span key={tag} className={styles.selectedTag}>
                        {tag}
                        <button onClick={() => toggleTag(tag)}><i className="fas fa-times" /></button>
                      </span>
                    ))}
                  </div>
                )}
                <div className={styles.popularTags}>
                  <span className={styles.popularLabel}>Popular:</span>
                  {POPULAR_TAGS.map((tag) => (
                    <button
                      key={tag}
                      className={`${styles.popularTag} ${project.tags.includes(tag) ? styles.popularTagActive : ""}`}
                      onClick={() => toggleTag(tag)}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Navigation Buttons ──── */}
        <div className={styles.stepNav}>
          {step > 1 && (
            <button className="btn btn-secondary" onClick={() => setStep((s) => s - 1)}>
              <i className="fas fa-arrow-left" /> Back
            </button>
          )}
          <div style={{ flex: 1 }} />
          {step < 3 ? (
            <button
              className="btn btn-primary"
              disabled={!canProceed()}
              onClick={() => setStep((s) => s + 1)}
            >
              Continue <i className="fas fa-arrow-right" />
            </button>
          ) : (
            <button
              className="btn btn-primary btn-lg"
              disabled={!canProceed()}
              onClick={handleCreate}
            >
              <i className="fas fa-rocket" /> Create & Start Writing
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
