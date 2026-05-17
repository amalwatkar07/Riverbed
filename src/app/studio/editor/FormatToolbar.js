"use client";
import { FONT_OPTIONS, FONT_SIZES } from "./constants";
import styles from "./editor.module.css";

export default function FormatToolbar({ onCommand, currentFont, currentSize, currentColor, onFontChange, onSizeChange, onColorChange }) {
  const exec = (cmd, val) => { onCommand(cmd, val); };

  return (
    <div className={styles.formatBar}>
      {/* Font Family */}
      <select
        className={styles.fontSelect}
        value={currentFont}
        onChange={(e) => onFontChange(e.target.value)}
        title="Font Family"
      >
        {FONT_OPTIONS.map((f) => (
          <option key={f.value} value={f.value} style={{ fontFamily: f.value }}>{f.label}</option>
        ))}
      </select>

      <div className={styles.formatDivider} />

      {/* Font Size */}
      <select
        className={styles.sizeSelect}
        value={currentSize}
        onChange={(e) => onSizeChange(e.target.value)}
        title="Font Size"
      >
        {FONT_SIZES.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>

      <div className={styles.formatDivider} />

      {/* Bold / Italic / Underline / Strike */}
      <button className={styles.fmtBtn} onClick={() => exec("bold")} title="Bold"><i className="fas fa-bold" /></button>
      <button className={styles.fmtBtn} onClick={() => exec("italic")} title="Italic"><i className="fas fa-italic" /></button>
      <button className={styles.fmtBtn} onClick={() => exec("underline")} title="Underline"><i className="fas fa-underline" /></button>
      <button className={styles.fmtBtn} onClick={() => exec("strikeThrough")} title="Strikethrough"><i className="fas fa-strikethrough" /></button>

      <div className={styles.formatDivider} />

      {/* Text Color */}
      <input type="color" className={styles.colorPicker} value={currentColor} onChange={(e) => onColorChange(e.target.value)} title="Text Color" />

      <div className={styles.formatDivider} />

      {/* Alignment */}
      <button className={styles.fmtBtn} onClick={() => exec("justifyLeft")} title="Align Left"><i className="fas fa-align-left" /></button>
      <button className={styles.fmtBtn} onClick={() => exec("justifyCenter")} title="Center"><i className="fas fa-align-center" /></button>
      <button className={styles.fmtBtn} onClick={() => exec("justifyRight")} title="Align Right"><i className="fas fa-align-right" /></button>
      <button className={styles.fmtBtn} onClick={() => exec("justifyFull")} title="Justify"><i className="fas fa-align-justify" /></button>

      <div className={styles.formatDivider} />

      {/* Lists */}
      <button className={styles.fmtBtn} onClick={() => exec("insertUnorderedList")} title="Bullet List"><i className="fas fa-list-ul" /></button>
      <button className={styles.fmtBtn} onClick={() => exec("insertOrderedList")} title="Numbered List"><i className="fas fa-list-ol" /></button>

      <div className={styles.formatDivider} />

      {/* Clear formatting */}
      <button className={styles.fmtBtn} onClick={() => exec("removeFormat")} title="Clear Formatting"><i className="fas fa-eraser" /></button>
    </div>
  );
}
