"use client";
import { useState, useRef } from "react";
import { STICKER_LIBRARY, STICKER_TYPES } from "./constants";
import styles from "./editor.module.css";

export default function EditorSidebar({ onAddSticker, onInsertElement, onUploadMedia, gallery }) {
  const [tab, setTab] = useState("stickers");
  const [filter, setFilter] = useState("all");
  const fileRef = useRef(null);
  const galleryFileRef = useRef(null);

  const filtered = filter === "all" ? STICKER_LIBRARY : STICKER_LIBRARY.filter((s) => s.type === filter);

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    for (const f of files) { await onUploadMedia(f); }
    e.target.value = "";
  };

  return (
    <aside className={styles.sidebar}>
      <div className={styles.sidebarTabs}>
        <button className={`${styles.sidebarTab} ${tab === "stickers" ? styles.sidebarTabActive : ""}`} onClick={() => setTab("stickers")}>
          <i className="fas fa-wand-magic-sparkles" /> Stickers
        </button>
        <button className={`${styles.sidebarTab} ${tab === "elements" ? styles.sidebarTabActive : ""}`} onClick={() => setTab("elements")}>
          <i className="fas fa-shapes" /> Elements
        </button>
        <button className={`${styles.sidebarTab} ${tab === "gallery" ? styles.sidebarTabActive : ""}`} onClick={() => setTab("gallery")}>
          <i className="fas fa-images" /> Gallery
        </button>
      </div>

      {tab === "stickers" && (
        <div className={styles.sidebarContent}>
          <div className={styles.typeFilter}>
            {[{ key: "all", label: "All" }, ...Object.entries(STICKER_TYPES).map(([k, v]) => ({ key: k, label: v.label }))].map((f) => (
              <button key={f.key} className={`${styles.filterChip} ${filter === f.key ? styles.filterChipActive : ""}`} onClick={() => setFilter(f.key)}>
                {f.label}
              </button>
            ))}
          </div>
          <div className={styles.typeLegend}>
            {Object.entries(STICKER_TYPES).map(([key, val]) => (
              <div key={key} className={styles.legendItem}>
                <span className={styles.legendDot} style={{ background: val.color }} />
                <span>{val.label}</span>
                <span className={styles.legendDesc}>{val.desc}</span>
              </div>
            ))}
          </div>
          <div className={styles.stickerGrid}>
            {filtered.map((sticker) => (
              <button key={sticker.id} className={styles.stickerItem} onClick={() => onAddSticker(sticker)} title={`${sticker.name} (${STICKER_TYPES[sticker.type].label})`} style={{ "--sticker-color": sticker.color }}>
                <i className={`fas ${sticker.icon} ${styles.stickerIcon}`} />
                <span className={styles.stickerName}>{sticker.name}</span>
                <span className={styles.stickerType} style={{ background: STICKER_TYPES[sticker.type].color }}>{sticker.type[0].toUpperCase()}</span>
              </button>
            ))}
          </div>
          <label className={styles.uploadBtn}>
            <i className="fas fa-cloud-upload-alt" /> Upload Custom Sticker
            <input type="file" ref={fileRef} accept="image/*" onChange={handleFileUpload} style={{ display: "none" }} />
          </label>
        </div>
      )}

      {tab === "elements" && (
        <div className={styles.sidebarContent}>
          <div className={styles.elementList}>
            <button className={styles.elementItem} onClick={() => onInsertElement("heading")}><i className="fas fa-heading" /> Heading</button>
            <button className={styles.elementItem} onClick={() => onInsertElement("subheading")}><i className="fas fa-h" /> Subheading</button>
            <button className={styles.elementItem} onClick={() => onInsertElement("quote")}><i className="fas fa-quote-right" /> Block Quote</button>
            <button className={styles.elementItem} onClick={() => onInsertElement("image")}><i className="fas fa-image" /> Image</button>
            <button className={styles.elementItem} onClick={() => onInsertElement("divider")}><i className="fas fa-minus" /> Divider</button>
            <button className={styles.elementItem} onClick={() => onInsertElement("columns")}><i className="fas fa-columns" /> Two Columns</button>
            <button className={styles.elementItem} onClick={() => onInsertElement("code")}><i className="fas fa-code" /> Code Block</button>
            <button className={styles.elementItem} onClick={() => onInsertElement("list")}><i className="fas fa-list" /> Bullet List</button>
          </div>
        </div>
      )}

      {tab === "gallery" && (
        <div className={styles.sidebarContent}>
          {(!gallery || gallery.length === 0) ? (
            <div className={styles.emptyGallery}>
              <i className="fas fa-images" />
              <p>Project gallery is empty</p>
              <label className="btn btn-secondary btn-sm" style={{ cursor: "pointer" }}>
                <i className="fas fa-upload" /> Upload Media
                <input type="file" ref={galleryFileRef} accept="image/*,video/*" multiple onChange={handleFileUpload} style={{ display: "none" }} />
              </label>
            </div>
          ) : (
            <>
              <div className={styles.galleryGrid}>
                {gallery.map((item) => (
                  <div key={item.id} className={styles.galleryItem} onClick={() => onInsertElement("galleryImage", item.url)}>
                    <img src={item.url} alt={item.name || "Media"} />
                    <div className={styles.galleryItemOverlay}><i className="fas fa-plus" style={{ color: "white", fontSize: 20 }} /></div>
                  </div>
                ))}
              </div>
              <label className={styles.uploadBtn} style={{ marginTop: 12 }}>
                <i className="fas fa-cloud-upload-alt" /> Upload More
                <input type="file" accept="image/*,video/*" multiple onChange={handleFileUpload} style={{ display: "none" }} />
              </label>
            </>
          )}
        </div>
      )}
    </aside>
  );
}
