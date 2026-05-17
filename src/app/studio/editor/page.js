"use client";
import { useState, useRef, useCallback, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { saveProject, loadProject, uploadMedia } from "@/lib/supabase";
import FormatToolbar from "./FormatToolbar";
import EditorSidebar from "./EditorSidebar";
import DynamicTextLayout from "./DynamicTextLayout";
import { STICKER_TYPES } from "./constants";
import styles from "./editor.module.css";

function genId() { return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`; }

export default function EditorPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const editorRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const autoSaveTimer = useRef(null);

  const [projectId] = useState(() => searchParams?.get("id") || genId());
  const [projectTitle, setProjectTitle] = useState("Untitled");
  const [placedStickers, setPlacedStickers] = useState([]);
  const [placedImages, setPlacedImages] = useState([]);
  const [selectedSticker, setSelectedSticker] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [dragging, setDragging] = useState(null);
  const [dragType, setDragType] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [resizing, setResizing] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [saved, setSaved] = useState(true);
  const [toast, setToast] = useState(null);
  const [gallery, setGallery] = useState([]);
  const [currentFont, setCurrentFont] = useState("'Crimson Pro', serif");
  const [currentSize, setCurrentSize] = useState("18");
  const [currentColor, setCurrentColor] = useState("#1a1a1a");
  const [canvasWidth, setCanvasWidth] = useState(900);
  const [canvasHeight, setCanvasHeight] = useState(800);
  const [plainText, setPlainText] = useState("");

  // Obstacles for exclusion zones
  const obstacles = [
    ...placedStickers.map((s) => ({ x: s.x, y: s.y, w: s.width, h: s.height, pad: 14 })),
    ...placedImages.map((img) => ({ x: img.x, y: img.y, w: img.width, h: img.height, pad: 16 })),
  ];

  // ── Auth guard ──
  useEffect(() => {
    if (!loading && !user) router.push("/");
  }, [user, loading, router]);

  // ── Load project ──
  useEffect(() => {
    if (!user) return;
    loadProject(projectId).then((proj) => {
      if (proj) {
        setProjectTitle(proj.title || "Untitled");
        setPlacedStickers(proj.stickers || []);
        setPlacedImages(proj.images || []);
        setGallery(proj.gallery || []);
        if (proj.currentFont) setCurrentFont(proj.currentFont);
        if (proj.currentSize) setCurrentSize(proj.currentSize);
        if (proj.currentColor) setCurrentColor(proj.currentColor);
        // Restore content into contentEditable
        setTimeout(() => {
          if (editorRef.current && proj.content) {
            editorRef.current.innerHTML = proj.content;
          }
        }, 100);
      }
    }).catch(() => {});
  }, [projectId, user]);

  // ── Track canvas width ──
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setCanvasWidth(entry.contentRect.width);
      setCanvasHeight(entry.contentRect.height);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // ── Toast ──
  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }, []);

  // ── Save (uses ref to avoid stale closures) ──
  const saveDataRef = useRef({});
  saveDataRef.current = { projectTitle, placedStickers, placedImages, gallery, currentFont, currentSize, currentColor };

  const doSave = useCallback(async () => {
    if (!user) return;
    const d = saveDataRef.current;
    const content = editorRef.current?.innerHTML || "";
    try {
      await saveProject({
        id: projectId,
        user_id: user.uid,
        title: d.projectTitle,
        content,
        stickers: d.placedStickers,
        images: d.placedImages,
        gallery: d.gallery,
        currentFont: d.currentFont,
        currentSize: d.currentSize,
        currentColor: d.currentColor,
        updated_at: new Date().toISOString(),
      });
      setSaved(true);
      showToast("Project saved!");
    } catch (err) {
      console.error("Save error:", err);
      showToast("Save failed");
    }
  }, [user, projectId, showToast]);

  const markUnsaved = useCallback(() => {
    setSaved(false);
    // Sync plain text for pretext overlay
    if (editorRef.current) setPlainText(editorRef.current.innerText || "");
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(() => doSave(), 5000);
  }, [doSave]);

  // ── Formatting commands (work with contentEditable) ──
  const execCommand = useCallback((cmd, val) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, val || null);
    markUnsaved();
  }, [markUnsaved]);

  const handleFontChange = useCallback((font) => {
    setCurrentFont(font);
    editorRef.current?.focus();
    document.execCommand("fontName", false, font);
    markUnsaved();
  }, [markUnsaved]);

  const handleSizeChange = useCallback((size) => {
    setCurrentSize(size);
    editorRef.current?.focus();
    const sel = window.getSelection();
    if (sel.rangeCount > 0 && !sel.isCollapsed) {
      const range = sel.getRangeAt(0);
      const span = document.createElement("span");
      span.style.fontSize = size + "px";
      range.surroundContents(span);
      markUnsaved();
    }
  }, [markUnsaved]);

  const handleColorChange = useCallback((color) => {
    setCurrentColor(color);
    editorRef.current?.focus();
    document.execCommand("foreColor", false, color);
    markUnsaved();
  }, [markUnsaved]);

  // ── Insert elements (use execCommand → works with contentEditable) ──
  const insertElement = useCallback((type, data) => {
    editorRef.current?.focus();
    switch (type) {
      case "heading":
        document.execCommand("formatBlock", false, "h1");
        break;
      case "subheading":
        document.execCommand("formatBlock", false, "h2");
        break;
      case "quote":
        document.execCommand("formatBlock", false, "blockquote");
        break;
      case "divider":
        document.execCommand("insertHTML", false, "<hr/><p><br></p>");
        break;
      case "code":
        document.execCommand("insertHTML", false, "<pre>// code here</pre><p><br></p>");
        break;
      case "columns":
        document.execCommand("insertHTML", false,
          '<div style="display:flex;gap:1.5em;margin:1em 0"><div style="flex:1;min-width:0"><p>Column 1</p></div><div style="flex:1;min-width:0"><p>Column 2</p></div></div><p><br></p>');
        break;
      case "list":
        document.execCommand("insertUnorderedList");
        break;
      case "image":
        if (fileInputRef.current) fileInputRef.current.click();
        break;
      case "galleryImage":
        if (data) {
          setPlacedImages((prev) => [...prev, {
            id: genId(), url: data, x: 100 + Math.random() * 200,
            y: 80 + Math.random() * 150, width: 200, height: 150,
          }]);
          markUnsaved();
        }
        break;
      default: break;
    }
    markUnsaved();
  }, [markUnsaved]);

  // ── Upload media ──
  const handleUploadMedia = useCallback(async (file) => {
    try {
      const result = await uploadMedia(file, user?.uid || "guest");
      setGallery((prev) => [...prev, result]);
      markUnsaved();
      showToast("Media uploaded!");
      return result;
    } catch (err) {
      console.error("Upload error:", err);
      showToast("Upload failed");
      return null;
    }
  }, [user, markUnsaved, showToast]);

  const handleImageFileSelect = useCallback(async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const result = await handleUploadMedia(file);
    if (result) {
      setPlacedImages((prev) => [...prev, {
        id: genId(), url: result.url, x: 100 + Math.random() * 200,
        y: 80 + Math.random() * 150, width: 200, height: 150,
      }]);
      markUnsaved();
    }
    e.target.value = "";
  }, [handleUploadMedia, markUnsaved]);

  // ── Sticker add ──
  const addSticker = useCallback((sticker) => {
    setPlacedStickers((prev) => [...prev, {
      ...sticker, instanceId: genId(),
      x: 200 + Math.random() * 200, y: 100 + Math.random() * 200,
      width: 60, height: 60,
    }]);
    markUnsaved();
  }, [markUnsaved]);

  const removeSticker = (id) => {
    setPlacedStickers((p) => p.filter((s) => s.instanceId !== id));
    setSelectedSticker(null); markUnsaved();
  };

  const removeImage = (id) => {
    setPlacedImages((p) => p.filter((img) => img.id !== id));
    setSelectedImage(null); markUnsaved();
  };

  // ── Drag logic ──
  const startDragSticker = (e, id) => {
    e.stopPropagation();
    const rect = canvasRef.current.getBoundingClientRect();
    const s = placedStickers.find((x) => x.instanceId === id);
    if (!s) return;
    setDragOffset({ x: e.clientX - rect.left - s.x, y: e.clientY - rect.top - s.y });
    setDragging(id); setDragType("sticker"); setSelectedSticker(id); setSelectedImage(null);
  };

  const startDragImage = (e, id) => {
    e.stopPropagation();
    const rect = canvasRef.current.getBoundingClientRect();
    const img = placedImages.find((x) => x.id === id);
    if (!img) return;
    setDragOffset({ x: e.clientX - rect.left - img.x, y: e.clientY - rect.top - img.y });
    setDragging(id); setDragType("image"); setSelectedImage(id); setSelectedSticker(null);
  };

  const startResize = (e, id) => {
    e.stopPropagation(); e.preventDefault();
    setResizing(id);
  };

  const handleMouseMove = useCallback((e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (dragging && dragType === "sticker") {
      setPlacedStickers((prev) => prev.map((s) =>
        s.instanceId === dragging ? { ...s, x: e.clientX - rect.left - dragOffset.x, y: e.clientY - rect.top - dragOffset.y } : s
      ));
    } else if (dragging && dragType === "image") {
      setPlacedImages((prev) => prev.map((img) =>
        img.id === dragging ? { ...img, x: e.clientX - rect.left - dragOffset.x, y: e.clientY - rect.top - dragOffset.y } : img
      ));
    } else if (resizing) {
      setPlacedImages((prev) => prev.map((img) => {
        if (img.id !== resizing) return img;
        const w = Math.max(60, e.clientX - rect.left - img.x);
        const h = Math.max(40, e.clientY - rect.top - img.y);
        return { ...img, width: w, height: h };
      }));
    }
  }, [dragging, dragType, dragOffset, resizing]);

  const handleMouseUp = useCallback(() => {
    if (dragging || resizing) markUnsaved();
    setDragging(null); setDragType(null); setResizing(null);
  }, [dragging, resizing, markUnsaved]);

  useEffect(() => {
    if (dragging || resizing) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
      return () => { window.removeEventListener("mousemove", handleMouseMove); window.removeEventListener("mouseup", handleMouseUp); };
    }
  }, [dragging, resizing, handleMouseMove, handleMouseUp]);

  const handleCanvasClick = (e) => {
    if (e.target === canvasRef.current) { setSelectedSticker(null); setSelectedImage(null); }
  };

  if (loading || !user) return <div className={styles.loadingScreen}><div className={styles.loadingSpinner} /></div>;

  const selSticker = placedStickers.find((s) => s.instanceId === selectedSticker);

  return (
    <div className={styles.page}>
      <input type="file" ref={fileInputRef} accept="image/*" style={{ display: "none" }} onChange={handleImageFileSelect} />

      {/* ── Top Bar ── */}
      <header className={styles.topBar}>
        <div className={styles.topBarLeft}>
          <Link href="/home" className={styles.backBtn}><i className="fas fa-arrow-left" /></Link>
          <input className={styles.titleInput} value={projectTitle} onChange={(e) => { setProjectTitle(e.target.value); markUnsaved(); }} placeholder="Project Title..." />
          <span className={styles.saveStatus}>
            {saved ? <><i className="fas fa-check-circle" style={{ color: "#2d9f5c" }} /> Saved</> : <><i className="fas fa-circle" style={{ color: "var(--rose)" }} /> Unsaved</>}
          </span>
        </div>
        <div className={styles.topBarActions}>
          <button className={`${styles.toolBtn} ${showPreview ? styles.toolBtnActive : ""}`} onClick={() => setShowPreview(!showPreview)} title="Preview">
            <i className={`fas ${showPreview ? "fa-edit" : "fa-eye"}`} /> {showPreview ? "Edit" : "Preview"}
          </button>
          <button className="btn btn-secondary btn-sm" onClick={doSave}><i className="fas fa-save" /> Save</button>
          <button className="btn btn-primary btn-sm" onClick={() => showToast("Published!")}><i className="fas fa-paper-plane" /> Publish</button>
        </div>
      </header>

      <div className={styles.workspace}>
        <EditorSidebar onAddSticker={addSticker} onInsertElement={insertElement} onUploadMedia={handleUploadMedia} gallery={gallery} />

        <div className={styles.canvasArea}>
          {!showPreview && <FormatToolbar onCommand={execCommand} currentFont={currentFont} currentSize={currentSize} currentColor={currentColor} onFontChange={handleFontChange} onSizeChange={handleSizeChange} onColorChange={handleColorChange} />}

          <div className={styles.canvas} ref={canvasRef} onClick={handleCanvasClick}>
            {/* Background stickers */}
            {placedStickers.filter((s) => s.type === "background").map((s) => (
              <div key={s.instanceId} className={`${styles.placedSticker} ${styles.bgSticker} ${selectedSticker === s.instanceId ? styles.stickerSelected : ""}`}
                style={{ left: s.x, top: s.y, width: s.width, height: s.height }} onMouseDown={(e) => startDragSticker(e, s.instanceId)}>
                <i className={`fas ${s.icon}`} />
                {selectedSticker === s.instanceId && <button className={styles.stickerDelete} onClick={() => removeSticker(s.instanceId)}><i className="fas fa-times" /></button>}
              </div>
            ))}

            {/* Placed images */}
            {placedImages.map((img) => (
              <div key={img.id} className={`${styles.placedImage} ${selectedImage === img.id ? styles.imageSelected : ""}`}
                style={{ left: img.x, top: img.y, width: img.width, height: img.height }} onMouseDown={(e) => startDragImage(e, img.id)}>
                <img src={img.url} alt="Media" draggable={false} />
                {selectedImage === img.id && <>
                  <button className={styles.imageDelete} onClick={() => removeImage(img.id)}><i className="fas fa-times" /></button>
                  <div className={styles.imageResizeHandle} onMouseDown={(e) => startResize(e, img.id)} />
                </>}
              </div>
            ))}

            {/* Editor content — contentEditable for input */}
            <div className={styles.editorContent}>
              {showPreview ? (
                <div className={styles.previewContent} dangerouslySetInnerHTML={{ __html: editorRef.current?.innerHTML || "" }} />
              ) : (
                <div ref={editorRef}
                  className={`${styles.richEditor} ${obstacles.length > 0 ? styles.richEditorHidden : ''}`}
                  contentEditable suppressContentEditableWarning
                  spellCheck={obstacles.length === 0}
                  style={{ fontFamily: currentFont, fontSize: `${currentSize}px`, color: currentColor }}
                  onInput={markUnsaved}
                  onPaste={(e) => {
                    e.preventDefault();
                    const text = e.clipboardData.getData("text/html") || e.clipboardData.getData("text/plain");
                    document.execCommand("insertHTML", false, text);
                  }}
                />
              )}
            </div>

            {/* Pretext overlay — both-side text wrapping around obstacles */}
            {obstacles.length > 0 && !showPreview && (
              <DynamicTextLayout
                text={plainText}
                font={currentFont}
                fontSize={Number(currentSize)}
                color={currentColor}
                canvasWidth={canvasWidth}
                canvasHeight={canvasHeight}
                obstacles={obstacles}
                editable={false}
                onTextChange={() => {}}
              />
            )}

            {/* Foreground & wrap stickers */}
            {placedStickers.filter((s) => s.type !== "background").map((s) => (
              <div key={s.instanceId} className={`${styles.placedSticker} ${styles.fgSticker} ${s.type === "wrap" ? styles.wrapSticker : ""} ${selectedSticker === s.instanceId ? styles.stickerSelected : ""}`}
                style={{ left: s.x, top: s.y, width: s.width, height: s.height }} onMouseDown={(e) => startDragSticker(e, s.instanceId)}>
                <i className={`fas ${s.icon}`} />
                {selectedSticker === s.instanceId && <button className={styles.stickerDelete} onClick={() => removeSticker(s.instanceId)}><i className="fas fa-times" /></button>}
              </div>
            ))}
          </div>

          {/* Sticker properties panel */}
          {selSticker && (
            <div className={styles.propsPanel}>
              <h4>Sticker Properties</h4>
              <div className={styles.propRow}>
                <label>Type</label>
                <span className={styles.propBadge} style={{ background: STICKER_TYPES[selSticker.type]?.color }}>{STICKER_TYPES[selSticker.type]?.label}</span>
              </div>
              <div className={styles.propRow}>
                <label>Size</label>
                <input type="range" min="30" max="150" value={selSticker.width || 60} onChange={(e) => {
                  const v = Number(e.target.value);
                  setPlacedStickers((p) => p.map((s) => s.instanceId === selectedSticker ? { ...s, width: v, height: v } : s));
                  markUnsaved();
                }} className={styles.propSlider} />
              </div>
              <button className="btn btn-secondary btn-sm" style={{ width: "100%" }} onClick={() => removeSticker(selectedSticker)}>
                <i className="fas fa-trash" /> Remove
              </button>
            </div>
          )}
        </div>
      </div>

      {toast && <div className={styles.toast}><i className="fas fa-check-circle" /> {toast}</div>}
    </div>
  );
}
