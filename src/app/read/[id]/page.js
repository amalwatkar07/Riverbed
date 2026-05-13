"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import styles from "./reader.module.css";

/* ── Sample work data ──── */
const SAMPLE_WORK = {
  title: "The Lighthouse at the Edge of Memory",
  author: "Aria Fontaine",
  category: "Short Story",
  content: `She climbed the lighthouse stairs for the hundredth time that week, each step echoing a memory she couldn't quite hold.

The keeper had warned her about the light — how it pulled things from you, gently, like a tide drawing sand from shore. "It doesn't take what you need," he'd said, squinting through salt-crusted glasses. "Only what you've been carrying too long."

But Maren wasn't sure she agreed. The first thing it took was the sound of her mother's laugh. Not the memory of it — she could still picture the way her mother's eyes crinkled, the way she'd throw her head back — but the sound itself. Gone. Replaced by a humming silence that felt like cotton in her ears.

The second thing was the taste of the sea on a July morning. She'd grown up swimming in these waters, and now when she licked salt from her lips, it tasted like nothing at all.

"You're spending too much time up there," her brother said over the phone. His voice crackled, distant. "Come home."

But home was the problem. Home was a house full of echoes — her mother's chair still dented with her shape, the kitchen timer still set to 45 minutes for her rosemary bread, the garden still growing flowers nobody picked.

So Maren climbed. Step after step, spiral after spiral, until she reached the lamp room where the great Fresnel lens turned its slow, patient rotation. Each facet caught light and broke it into rainbows that slid across the curved glass walls.

She pressed her forehead to the cool pane and looked out at the sea. Somewhere beneath those waves, her memories were settling like sediment — soft, quiet, finding their place among the shells and stones.

"Take what you need to take," she whispered.

The light pulsed once, warm as a hand on her cheek.

And for the first time in months, Maren breathed.`,
  stickers: [
    { id: "st1", emoji: "🌊", x: 30, y: 120, type: "background", width: 50, height: 50 },
    { id: "st2", emoji: "🔦", x: 500, y: 60, type: "foreground", width: 45, height: 45 },
    { id: "st3", emoji: "🐚", x: 420, y: 350, type: "foreground", width: 40, height: 40 },
    { id: "st4", emoji: "🌅", x: 50, y: 500, type: "background", width: 60, height: 60 },
    { id: "st5", emoji: "✨", x: 550, y: 250, type: "foreground", width: 35, height: 35 },
  ],
};

const SAMPLE_COMMENTS = [
  { id: "c1", line: 3, author: "LunaReader", text: "This metaphor is incredible — the light as a gentle thief. Beautiful.", time: "2h ago", replies: 3 },
  { id: "c2", line: 7, author: "BookishTom", text: "The sound of a laugh being taken but not the memory... haunting.", time: "5h ago", replies: 1 },
  { id: "c3", line: 14, author: "InkAndStars", text: "\"Home was a house full of echoes\" — I felt this in my chest.", time: "1d ago", replies: 8 },
];

export default function ReaderPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const contentRef = useRef(null);
  const torchRef = useRef(null);

  const [stickers, setStickers] = useState(SAMPLE_WORK.stickers);
  const [dragging, setDragging] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [noNonsense, setNoNonsense] = useState(false);
  const [torchMode, setTorchMode] = useState(false);
  const [torchPos, setTorchPos] = useState({ x: 0, y: 0 });
  const [ttsActive, setTtsActive] = useState(false);
  const [expandedComment, setExpandedComment] = useState(null);
  const [newComment, setNewComment] = useState("");
  const [commentLine, setCommentLine] = useState(null);
  const [fontSize, setFontSize] = useState(18);

  useEffect(() => {
    if (!loading && !user) router.push("/");
  }, [user, loading, router]);

  /* ── Torch Mode ──── */
  const handleMouseMove = useCallback((e) => {
    if (!torchMode) return;
    setTorchPos({ x: e.clientX, y: e.clientY });
  }, [torchMode]);

  useEffect(() => {
    if (torchMode) {
      document.addEventListener("mousemove", handleMouseMove);
    }
    return () => document.removeEventListener("mousemove", handleMouseMove);
  }, [torchMode, handleMouseMove]);

  /* ── TTS ──── */
  const toggleTTS = () => {
    if (ttsActive) {
      window.speechSynthesis.cancel();
      setTtsActive(false);
    } else {
      const utterance = new SpeechSynthesisUtterance(SAMPLE_WORK.content);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.onend = () => setTtsActive(false);
      window.speechSynthesis.speak(utterance);
      setTtsActive(true);
    }
  };

  /* ── Sticker dragging ──── */
  const handleStickerMouseDown = (e, stickerId) => {
    if (noNonsense) return;
    e.preventDefault();
    const sticker = stickers.find((s) => s.id === stickerId);
    if (!sticker) return;
    const rect = contentRef.current.getBoundingClientRect();
    setDragOffset({ x: e.clientX - rect.left - sticker.x, y: e.clientY - rect.top - sticker.y });
    setDragging(stickerId);
  };

  const handleContentMouseMove = useCallback((e) => {
    if (!dragging) return;
    const rect = contentRef.current.getBoundingClientRect();
    setStickers((prev) =>
      prev.map((s) =>
        s.id === dragging
          ? { ...s, x: e.clientX - rect.left - dragOffset.x, y: e.clientY - rect.top - dragOffset.y }
          : s
      )
    );
  }, [dragging, dragOffset]);

  const handleContentMouseUp = useCallback(() => {
    setDragging(null);
  }, []);

  useEffect(() => {
    if (dragging) {
      window.addEventListener("mousemove", handleContentMouseMove);
      window.addEventListener("mouseup", handleContentMouseUp);
      return () => {
        window.removeEventListener("mousemove", handleContentMouseMove);
        window.removeEventListener("mouseup", handleContentMouseUp);
      };
    }
  }, [dragging, handleContentMouseMove, handleContentMouseUp]);

  if (loading || !user) {
    return <div className={styles.loadingScreen}><div className={styles.loadingSpinner} /></div>;
  }

  const contentLines = SAMPLE_WORK.content.split("\n");

  return (
    <div
      className={`${styles.page} ${torchMode ? styles.torchActive : ""}`}
      style={torchMode ? {
        "--torch-x": `${torchPos.x}px`,
        "--torch-y": `${torchPos.y}px`,
      } : {}}
    >
      {/* Torch overlay */}
      {torchMode && <div className={styles.torchOverlay} />}

      {/* ── Top Bar ──── */}
      <header className={styles.topBar}>
        <div className={styles.topBarLeft}>
          <Link href="/home" className={styles.backBtn}>
            <i className="fas fa-arrow-left" />
          </Link>
          <div className={styles.workInfo}>
            <h1 className={styles.workTitle}>{SAMPLE_WORK.title}</h1>
            <span className={styles.workMeta}>by {SAMPLE_WORK.author} · {SAMPLE_WORK.category}</span>
          </div>
        </div>
        <div className={styles.readerTools}>
          {/* Font size */}
          <div className={styles.fontSizeControl}>
            <button onClick={() => setFontSize((s) => Math.max(14, s - 2))} className={styles.fontBtn}>A-</button>
            <span className={styles.fontLabel}>{fontSize}</span>
            <button onClick={() => setFontSize((s) => Math.min(28, s + 2))} className={styles.fontBtn}>A+</button>
          </div>

          <div className={styles.toolDivider} />

          {/* No-Nonsense toggle */}
          <button
            className={`${styles.toolToggle} ${noNonsense ? styles.toolActive : ""}`}
            onClick={() => setNoNonsense(!noNonsense)}
            title="No-Nonsense Mode: Strip all interactive elements"
          >
            <i className="fas fa-align-left" />
            <span>Clean</span>
          </button>

          {/* Torch toggle */}
          <button
            className={`${styles.toolToggle} ${torchMode ? styles.toolActive : ""}`}
            onClick={() => setTorchMode(!torchMode)}
            title="Torch Mode: Read by torchlight"
          >
            <i className="fas fa-flashlight" style={{ display: 'none' }} />
            <i className="fas fa-fire" />
            <span>Torch</span>
          </button>

          {/* TTS */}
          <button
            className={`${styles.toolToggle} ${ttsActive ? styles.toolActive : ""}`}
            onClick={toggleTTS}
            title="Atmospheric TTS"
          >
            <i className={`fas ${ttsActive ? "fa-pause" : "fa-headphones"}`} />
            <span>{ttsActive ? "Stop" : "Listen"}</span>
          </button>
        </div>
      </header>

      {/* ── Reading Area ──── */}
      <div className={styles.readingArea}>
        <div className={styles.readingContent} ref={contentRef}>
          {/* Background stickers */}
          {!noNonsense && stickers.filter((s) => s.type === "background").map((sticker) => (
            <div
              key={sticker.id}
              className={styles.readerSticker}
              style={{ left: sticker.x, top: sticker.y, width: sticker.width, height: sticker.height, zIndex: 1, opacity: 0.5 }}
              onMouseDown={(e) => handleStickerMouseDown(e, sticker.id)}
            >
              {sticker.emoji}
            </div>
          ))}

          {/* Text content with line comments */}
          <div className={styles.textContent} style={{ fontSize }}>
            {contentLines.map((line, i) => {
              const lineComment = SAMPLE_COMMENTS.find((c) => c.line === i);
              return (
                <div key={i} className={styles.textLine}>
                  <p className={line.trim() === "" ? styles.emptyLine : ""}>
                    {line || "\u00A0"}
                  </p>

                  {/* Comment slip in margin */}
                  {!noNonsense && lineComment && (
                    <div className={styles.commentSlip}>
                      <button
                        className={`${styles.commentTab} ${expandedComment === lineComment.id ? styles.commentTabOpen : ""}`}
                        onClick={() => setExpandedComment(expandedComment === lineComment.id ? null : lineComment.id)}
                        title={`${lineComment.author}: ${lineComment.text}`}
                      >
                        <i className="fas fa-comment" />
                        <span className={styles.commentCount}>{lineComment.replies}</span>
                      </button>
                      {expandedComment === lineComment.id && (
                        <div className={styles.commentExpanded}>
                          <div className={styles.commentHeader}>
                            <strong>{lineComment.author}</strong>
                            <span>{lineComment.time}</span>
                          </div>
                          <p>{lineComment.text}</p>
                          <div className={styles.commentActions}>
                            <button className={styles.commentAction}><i className="fas fa-heart" /> Like</button>
                            <button className={styles.commentAction}><i className="fas fa-reply" /> Reply ({lineComment.replies})</button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Foreground stickers */}
          {!noNonsense && stickers.filter((s) => s.type === "foreground").map((sticker) => (
            <div
              key={sticker.id}
              className={`${styles.readerSticker} ${styles.fgSticker}`}
              style={{ left: sticker.x, top: sticker.y, width: sticker.width, height: sticker.height }}
              onMouseDown={(e) => handleStickerMouseDown(e, sticker.id)}
            >
              {sticker.emoji}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
