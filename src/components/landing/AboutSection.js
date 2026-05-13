"use client";
import { useEffect, useRef } from "react";
import styles from "./AboutSection.module.css";

const FEATURES = [
  {
    icon: "fa-feather-alt",
    title: "Writers' Studio",
    desc: "Craft stories with interactive stickers, dynamic templates, and a rich canvas that makes your words come alive.",
    color: "#feeac9",
  },
  {
    icon: "fa-book-reader",
    title: "Readers' Sandbox",
    desc: "Read like never before — move stickers, reveal hidden text, comment on specific lines, or flip on Torch Mode for a cozy read.",
    color: "#ffcdc9",
  },
  {
    icon: "fa-palette",
    title: "Interactive Elements",
    desc: "Add foreground, background, and wrap-around stickers. Let readers peel, drag, and discover — every piece is a playground.",
    color: "#fdacac",
  },
  {
    icon: "fa-comments",
    title: "Paper-Slip Comments",
    desc: "Comments appear as tiny paper slips tucked in the margin, anchored to the line. Click to unfold and read — it's delightful.",
    color: "#fd7979",
  },
  {
    icon: "fa-lightbulb",
    title: "Torch Mode",
    desc: "Turn the lights off and read by torchlight. A warm glow follows your cursor — perfect for late-night reading sessions.",
    color: "#feeac9",
  },
  {
    icon: "fa-volume-up",
    title: "Atmospheric TTS",
    desc: "Listen to stories with text-to-speech that sets the mood. Ambient sounds, smooth narration, and auto-scroll.",
    color: "#ffcdc9",
  },
];

export default function AboutSection() {
  const sectionRef = useRef(null);
  const cardsRef = useRef([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add(styles.visible);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -50px 0px" }
    );

    // Observe heading
    const heading = sectionRef.current?.querySelector(`.${styles.heading}`);
    if (heading) observer.observe(heading);

    // Observe cards
    cardsRef.current.forEach((card) => {
      if (card) observer.observe(card);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <section className={styles.section} ref={sectionRef} id="about">
      <div className={styles.container}>
        {/* Heading */}
        <div className={`${styles.heading} ${styles.reveal}`}>
          <span className={styles.badge}>
            <i className="fas fa-water" /> About Riverbed
          </span>
          <h2 className={styles.title}>
            Where words flow and stories breathe
          </h2>
          <p className={styles.subtitle}>
            Riverbed was born from a simple frustration: why does reading online
            still feel like staring at a static wall of text? Stories deserve
            texture, surprise, and warmth. So I built a platform where writers
            can embed playful, interactive elements into their work — and
            readers can actually <em>touch</em> the story.
          </p>
        </div>

        {/* How it works */}
        <div className={styles.howItWorks}>
          <div className={`${styles.step} ${styles.reveal}`}
            ref={(el) => (cardsRef.current[0] = el)}>
            <div className={styles.stepNumber}>1</div>
            <h3>Write</h3>
            <p>Open the Writers' Studio. Type your story, pick a template, or start from a blank canvas.</p>
          </div>
          <div className={styles.stepArrow}>
            <i className="fas fa-arrow-right" />
          </div>
          <div className={`${styles.step} ${styles.reveal}`}
            ref={(el) => (cardsRef.current[1] = el)}>
            <div className={styles.stepNumber}>2</div>
            <h3>Decorate</h3>
            <p>Add stickers — foreground, background, wrap-around. Upload your own or pick from the gallery.</p>
          </div>
          <div className={styles.stepArrow}>
            <i className="fas fa-arrow-right" />
          </div>
          <div className={`${styles.step} ${styles.reveal}`}
            ref={(el) => (cardsRef.current[2] = el)}>
            <div className={styles.stepNumber}>3</div>
            <h3>Share</h3>
            <p>Publish it. Readers explore your work — dragging stickers, leaving paper-slip comments, reading by torchlight.</p>
          </div>
        </div>

        {/* Feature grid */}
        <div className={styles.featureGrid}>
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              className={`${styles.featureCard} ${styles.reveal}`}
              ref={(el) => (cardsRef.current[i + 3] = el)}
              style={{ "--accent": f.color }}
            >
              <div className={styles.featureIcon}>
                <i className={`fas ${f.icon}`} />
              </div>
              <h3 className={styles.featureTitle}>{f.title}</h3>
              <p className={styles.featureDesc}>{f.desc}</p>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className={`${styles.bottomCTA} ${styles.reveal}`}
          ref={(el) => (cardsRef.current[9] = el)}>
          <p className={styles.ctaText}>
            Ready to make your stories unforgettable?
          </p>
        </div>
      </div>
    </section>
  );
}
