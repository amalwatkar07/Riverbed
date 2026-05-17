"use client";
import { useEffect, useState, useRef } from "react";
import styles from "./editor.module.css";

let _pt = null;
async function getPt() {
  if (!_pt) _pt = await import("@chenglou/pretext");
  return _pt;
}

const PAD = 24;

/**
 * For a line band [y, y+lh], subtract all overlapping obstacle x-ranges
 * from the full container width. Returns sorted segments left-to-right.
 */
function getAvailableSegments(y, lh, obstacles, totalW) {
  let segs = [{ left: PAD, right: totalW - PAD }];

  for (const o of obstacles) {
    const p = o.pad || 12;
    const oTop = o.y - p;
    const oBot = o.y + o.h + p;
    if (y + lh <= oTop || y >= oBot) continue;

    const oL = o.x - p;
    const oR = o.x + o.w + p;

    const next = [];
    for (const s of segs) {
      if (oR <= s.left || oL >= s.right) { next.push(s); continue; }
      if (oL > s.left) next.push({ left: s.left, right: oL });
      if (oR < s.right) next.push({ left: oR, right: s.right });
    }
    segs = next;
  }

  // Filter out segments too narrow to hold any text and sort left-to-right
  return segs.filter((s) => s.right - s.left > 4).sort((a, b) => a.left - b.left);
}

export default function DynamicTextLayout({
  text, font, fontSize, color, canvasWidth, canvasHeight,
  obstacles, editable, onTextChange,
}) {
  const [lines, setLines] = useState([]);
  const inputRef = useRef(null);
  const prepRef = useRef(null);
  const keyRef = useRef("");

  const lineHeight = Math.round(fontSize * 1.8);

  useEffect(() => {
    if (!text || canvasWidth < 100) { setLines([]); return; }
    let cancelled = false;

    (async () => {
      const pt = await getPt();

      // Expensive prepare — memoized on text+font+size
      const key = `${text}|${fontSize}|${font}`;
      if (keyRef.current !== key || !prepRef.current) {
        keyRef.current = key;
        prepRef.current = pt.prepareWithSegments(text, `${fontSize}px ${font}`);
      }
      const prepared = prepRef.current;
      const result = [];
      let cursor = { segmentIndex: 0, graphemeIndex: 0 };
      let y = PAD;
      const maxY = Math.max(canvasHeight, 2000);
      let emptyRows = 0;
      let done = false;

      while (y < maxY && emptyRows < 5 && !done) {
        const segs = getAvailableSegments(y, lineHeight, obstacles, canvasWidth);

        if (segs.length === 0) {
          y += lineHeight;
          emptyRows++;
          continue;
        }
        emptyRows = 0;

        // Fill EVERY segment on this line left-to-right before moving down
        for (const seg of segs) {
          const w = seg.right - seg.left;
          if (w < fontSize) continue; // too narrow

          const range = pt.layoutNextLineRange(prepared, cursor, w);
          if (range === null) { done = true; break; }

          const line = pt.materializeLineRange(prepared, range);
          result.push({ text: line.text, x: seg.left, y, width: line.width });
          cursor = range.end;
        }

        y += lineHeight;
      }

      if (!cancelled) setLines(result);
    })();

    return () => { cancelled = true; };
  }, [text, font, fontSize, canvasWidth, canvasHeight, obstacles, lineHeight]);

  const focusInput = () => { if (editable && inputRef.current) inputRef.current.focus(); };

  return (
    <div className={styles.dynamicTextWrap} style={{ pointerEvents: editable ? 'auto' : 'none' }} onClick={focusInput}>
      {lines.map((ln, i) => (
        <div key={i} className={styles.dynamicLine} style={{
          position: "absolute", left: ln.x, top: ln.y,
          fontSize, fontFamily: font, color,
          lineHeight: `${lineHeight}px`, whiteSpace: "pre",
          userSelect: "text", WebkitUserSelect: "text",
        }}>
          {ln.text}
        </div>
      ))}

      {editable && lines.length > 0 && (
        <span className={styles.textCursor} style={{
          position: "absolute",
          left: lines[lines.length - 1].x + lines[lines.length - 1].width + 1,
          top: lines[lines.length - 1].y,
          height: lineHeight,
        }} />
      )}

      {(!text || text.length === 0) && editable && (
        <div className={styles.dynamicPlaceholder} style={{
          position: "absolute", left: PAD, top: PAD, fontSize, fontFamily: font,
        }}>
          Click here and start typing your story...
        </div>
      )}

      {editable && (
        <textarea
          ref={inputRef}
          className={styles.hiddenTextarea}
          value={text || ""}
          onChange={(e) => onTextChange?.(e.target.value)}
          spellCheck
          autoFocus
        />
      )}
    </div>
  );
}
