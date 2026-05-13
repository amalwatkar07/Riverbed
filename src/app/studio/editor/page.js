"use client";
import { useState, useRef, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import styles from "./editor.module.css";

/* ── Sample sticker assets ────────────────────── */
const STICKER_LIBRARY = [
  { id: "s1", name: "Gold Star", emoji: "⭐", type: "foreground", color: "#feeac9" },
  { id: "s2", name: "Red Heart", emoji: "❤️", type: "foreground", color: "#fd7979" },
  { id: "s3", name: "Butterfly", emoji: "🦋", type: "background", color: "#ffcdc9" },
  { id: "s4", name: "Sparkles", emoji: "✨", type: "foreground", color: "#feeac9" },
  { id: "s5", name: "Flower", emoji: "🌸", type: "wrap", color: "#ffcdc9" },
  { id: "s6", name: "Ribbon", emoji: "🎀", type: "foreground", color: "#fdacac" },
  { id: "s7", name: "Moon", emoji: "🌙", type: "background", color: "#feeac9" },
  { id: "s8", name: "Cloud", emoji: "☁️", type: "background", color: "#ffcdc9" },
  { id: "s9", name: "Lightning", emoji: "⚡", type: "foreground", color: "#feeac9" },
  { id: "s10", name: "Leaf", emoji: "🍃", type: "wrap", color: "#fdacac" },
  { id: "s11", name: "Fire", emoji: "🔥", type: "foreground", color: "#fd7979" },
  { id: "s12", name: "Gem", emoji: "💎", type: "foreground", color: "#ffcdc9" },
];

const STICKER_TYPES = {
  foreground: { label: "Foreground", desc: "Sits on top — peel to reveal", icon: "fa-layer-group", color: "#fd7979" },
  background: { label: "Background", desc: "Behind text — animated or draggable", icon: "fa-image", color: "#ffcdc9" },
  wrap: { label: "Wrap-around", desc: "Text reflows when moved", icon: "fa-text-width", color: "#feeac9" },
};

export default function EditorPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const editorRef = useRef(null);
  const canvasRef = useRef(null);
  const [content, setContent] = useState("");
  const [placedStickers, setPlacedStickers] = useState([]);
  const [selectedSticker, setSelectedSticker] = useState(null);
  const [dragging, setDragging] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [sidebarTab, setSidebarTab] = useState("stickers");
  const [showPreview, setShowPreview] = useState(false);
  const [projectTitle, setProjectTitle] = useState("Untitled");
  const [saved, setSaved] = useState(true);
  const [stickerFilter, setStickerFilter] = useState("all");

  useEffect(() => {
    if (!loading && !user) router.push("/");
  }, [user, loading, router]);

  /* ── Drag & Drop stickers onto canvas ──── */
  const handleCanvasMouseMove = useCallback((e) => {
    if (!dragging) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    setPlacedStickers((prev) =>
      prev.map((s) =>
        s.instanceId === dragging
          ? { ...s, x: e.clientX - rect.left - dragOffset.x, y: e.clientY - rect.top - dragOffset.y }
          : s
      )
    );
  }, [dragging, dragOffset]);

  const handleCanvasMouseUp = useCallback(() => {
    setDragging(null);
    setSaved(false);
  }, []);

  useEffect(() => {
    if (dragging) {
      window.addEventListener("mousemove", handleCanvasMouseMove);
      window.addEventListener("mouseup", handleCanvasMouseUp);
      return () => {
        window.removeEventListener("mousemove", handleCanvasMouseMove);
        window.removeEventListener("mouseup", handleCanvasMouseUp);
      };
    }
  }, [dragging, handleCanvasMouseMove, handleCanvasMouseUp]);

  const addStickerToCanvas = (sticker) => {
    const instance = {
      ...sticker,
      instanceId: `${sticker.id}-${Date.now()}`,
      x: 200 + Math.random() * 200,
      y: 100 + Math.random() * 200,
      width: 60,
      height: 60,
      rotation: 0,
      scale: 1,
    };
    setPlacedStickers((prev) => [...prev, instance]);
    setSaved(false);
  };

  const removeSticker = (instanceId) => {
    setPlacedStickers((prev) => prev.filter((s) => s.instanceId !== instanceId));
    setSelectedSticker(null);
    setSaved(false);
  };

  const handleStickerMouseDown = (e, instanceId) => {
    e.stopPropagation();
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const sticker = placedStickers.find((s) => s.instanceId === instanceId);
    if (!sticker) return;
    setDragOffset({ x: e.clientX - rect.left - sticker.x, y: e.clientY - rect.top - sticker.y });
    setDragging(instanceId);
    setSelectedSticker(instanceId);
  };

  const filteredLibrary = stickerFilter === "all"
    ? STICKER_LIBRARY
    : STICKER_LIBRARY.filter((s) => s.type === stickerFilter);

  if (loading || !user) {
    return <div className={styles.loadingScreen}><div className={styles.loadingSpinner} /></div>;
  }

  return (
    <div className={styles.page}>
      {/* ── Top Bar ──── */}
      <header className={styles.topBar}>
        <div className={styles.topBarLeft}>
          <Link href="/home" className={styles.backBtn}>
            <i className="fas fa-arrow-left" />
          </Link>
          <input
            className={styles.titleInput}
            value={projectTitle}
            onChange={(e) => { setProjectTitle(e.target.value); setSaved(false); }}
            placeholder="Project Title..."
          />
          <span className={styles.saveStatus}>
            {saved ? (
              <><i className="fas fa-check-circle" style={{ color: "#2d9f5c" }} /> Saved</>
            ) : (
              <><i className="fas fa-circle" style={{ color: "var(--rose)" }} /> Unsaved</>
            )}
          </span>
        </div>
        <div className={styles.topBarActions}>
          <button
            className={`${styles.toolBtn} ${showPreview ? styles.toolBtnActive : ""}`}
            onClick={() => setShowPreview(!showPreview)}
            title="Preview Mode"
          >
            <i className={`fas ${showPreview ? "fa-edit" : "fa-eye"}`} />
            {showPreview ? "Edit" : "Preview"}
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => setSaved(true)}>
            <i className="fas fa-save" /> Save
          </button>
          <button className="btn btn-primary btn-sm">
            <i className="fas fa-paper-plane" /> Publish
          </button>
        </div>
      </header>

      <div className={styles.workspace}>
        {/* ── Sidebar: Sticker Library ──── */}
        <aside className={styles.sidebar}>
          <div className={styles.sidebarTabs}>
            <button
              className={`${styles.sidebarTab} ${sidebarTab === "stickers" ? styles.sidebarTabActive : ""}`}
              onClick={() => setSidebarTab("stickers")}
            >
              <i className="fas fa-sticky-note" /> Stickers
            </button>
            <button
              className={`${styles.sidebarTab} ${sidebarTab === "elements" ? styles.sidebarTabActive : ""}`}
              onClick={() => setSidebarTab("elements")}
            >
              <i className="fas fa-shapes" /> Elements
            </button>
            <button
              className={`${styles.sidebarTab} ${sidebarTab === "gallery" ? styles.sidebarTabActive : ""}`}
              onClick={() => setSidebarTab("gallery")}
            >
              <i className="fas fa-images" /> Gallery
            </button>
          </div>

          {sidebarTab === "stickers" && (
            <div className={styles.sidebarContent}>
              {/* Type filter */}
              <div className={styles.typeFilter}>
                {[{ key: "all", label: "All" }, ...Object.entries(STICKER_TYPES).map(([k, v]) => ({ key: k, label: v.label }))].map(
                  (f) => (
                    <button
                      key={f.key}
                      className={`${styles.filterChip} ${stickerFilter === f.key ? styles.filterChipActive : ""}`}
                      onClick={() => setStickerFilter(f.key)}
                    >
                      {f.label}
                    </button>
                  )
                )}
              </div>

              {/* Type legend */}
              <div className={styles.typeLegend}>
                {Object.entries(STICKER_TYPES).map(([key, val]) => (
                  <div key={key} className={styles.legendItem}>
                    <span className={styles.legendDot} style={{ background: val.color }} />
                    <span>{val.label}</span>
                    <span className={styles.legendDesc}>{val.desc}</span>
                  </div>
                ))}
              </div>

              {/* Sticker grid */}
              <div className={styles.stickerGrid}>
                {filteredLibrary.map((sticker) => (
                  <button
                    key={sticker.id}
                    className={styles.stickerItem}
                    onClick={() => addStickerToCanvas(sticker)}
                    title={`${sticker.name} (${STICKER_TYPES[sticker.type].label})`}
                    style={{ "--sticker-color": sticker.color }}
                  >
                    <span className={styles.stickerEmoji}>{sticker.emoji}</span>
                    <span className={styles.stickerName}>{sticker.name}</span>
                    <span className={styles.stickerType} style={{ background: STICKER_TYPES[sticker.type].color }}>
                      {sticker.type[0].toUpperCase()}
                    </span>
                  </button>
                ))}
              </div>

              {/* Upload button */}
              <button className={styles.uploadBtn}>
                <i className="fas fa-cloud-upload-alt" /> Upload Custom Sticker
              </button>
            </div>
          )}

          {sidebarTab === "elements" && (
            <div className={styles.sidebarContent}>
              <div className={styles.elementList}>
                <button className={styles.elementItem}>
                  <i className="fas fa-heading" /> Heading
                </button>
                <button className={styles.elementItem}>
                  <i className="fas fa-quote-right" /> Block Quote
                </button>
                <button className={styles.elementItem}>
                  <i className="fas fa-image" /> Image
                </button>
                <button className={styles.elementItem}>
                  <i className="fas fa-minus" /> Divider
                </button>
                <button className={styles.elementItem}>
                  <i className="fas fa-columns" /> Two Columns
                </button>
                <button className={styles.elementItem}>
                  <i className="fas fa-code" /> Code Block
                </button>
              </div>
            </div>
          )}

          {sidebarTab === "gallery" && (
            <div className={styles.sidebarContent}>
              <div className={styles.emptyGallery}>
                <i className="fas fa-images" />
                <p>Project gallery is empty</p>
                <button className="btn btn-secondary btn-sm">
                  <i className="fas fa-upload" /> Upload Media
                </button>
              </div>
            </div>
          )}
        </aside>

        {/* ── Main Canvas ──── */}
        <div className={styles.canvasArea}>
          <div className={styles.canvas} ref={canvasRef}>
            {/* Background stickers */}
            {placedStickers
              .filter((s) => s.type === "background")
              .map((sticker) => (
                <div
                  key={sticker.instanceId}
                  className={`${styles.placedSticker} ${styles.bgSticker} ${selectedSticker === sticker.instanceId ? styles.stickerSelected : ""}`}
                  style={{
                    left: sticker.x,
                    top: sticker.y,
                    width: sticker.width,
                    height: sticker.height,
                  }}
                  onMouseDown={(e) => handleStickerMouseDown(e, sticker.instanceId)}
                >
                  <span>{sticker.emoji}</span>
                  {selectedSticker === sticker.instanceId && (
                    <button className={styles.stickerDelete} onClick={() => removeSticker(sticker.instanceId)}>
                      <i className="fas fa-times" />
                    </button>
                  )}
                </div>
              ))}

            {/* Text area */}
            <div className={styles.editorContent}>
              {showPreview ? (
                <div className={styles.previewContent}>
                  {content || <span className={styles.placeholder}>Your story will appear here...</span>}
                </div>
              ) : (
                <textarea
                  ref={editorRef}
                  className={styles.textEditor}
                  value={content}
                  onChange={(e) => { setContent(e.target.value); setSaved(false); }}
                  placeholder="Start writing your story...&#10;&#10;Tip: Drag stickers from the sidebar onto the canvas to add interactive elements!"
                  spellCheck
                />
              )}
            </div>

            {/* Foreground & Wrap stickers */}
            {placedStickers
              .filter((s) => s.type !== "background")
              .map((sticker) => (
                <div
                  key={sticker.instanceId}
                  className={`${styles.placedSticker} ${styles.fgSticker} ${sticker.type === "wrap" ? styles.wrapSticker : ""} ${selectedSticker === sticker.instanceId ? styles.stickerSelected : ""}`}
                  style={{
                    left: sticker.x,
                    top: sticker.y,
                    width: sticker.width,
                    height: sticker.height,
                  }}
                  onMouseDown={(e) => handleStickerMouseDown(e, sticker.instanceId)}
                >
                  <span>{sticker.emoji}</span>
                  {selectedSticker === sticker.instanceId && (
                    <button className={styles.stickerDelete} onClick={() => removeSticker(sticker.instanceId)}>
                      <i className="fas fa-times" />
                    </button>
                  )}
                </div>
              ))}
          </div>

          {/* Sticker properties panel */}
          {selectedSticker && (
            <div className={styles.propsPanel}>
              <h4>Sticker Properties</h4>
              <div className={styles.propRow}>
                <label>Type</label>
                <span className={styles.propBadge} style={{ background: STICKER_TYPES[placedStickers.find((s) => s.instanceId === selectedSticker)?.type]?.color }}>
                  {STICKER_TYPES[placedStickers.find((s) => s.instanceId === selectedSticker)?.type]?.label}
                </span>
              </div>
              <div className={styles.propRow}>
                <label>Size</label>
                <input
                  type="range"
                  min="30"
                  max="150"
                  value={placedStickers.find((s) => s.instanceId === selectedSticker)?.width || 60}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setPlacedStickers((prev) =>
                      prev.map((s) =>
                        s.instanceId === selectedSticker ? { ...s, width: val, height: val } : s
                      )
                    );
                    setSaved(false);
                  }}
                  className={styles.propSlider}
                />
              </div>
              <button className="btn btn-secondary btn-sm" style={{ width: "100%" }} onClick={() => removeSticker(selectedSticker)}>
                <i className="fas fa-trash" /> Remove
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
