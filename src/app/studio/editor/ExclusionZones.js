"use client";
import { useEffect, useRef } from "react";
import styles from "./editor.module.css";

/**
 * ExclusionZones — injects invisible CSS float elements inside a
 * contentEditable to make text wrap around placed obstacles.
 *
 * For each obstacle, we create TWO floats:
 *   • A LEFT float that pushes text right at the obstacle's vertical band
 *   • A RIGHT float that pushes text left at the obstacle's vertical band
 *
 * Together they create a rectangular exclusion zone matching the obstacle.
 * CSS shape-outside handles the per-line wrapping.
 */
export default function ExclusionZones({ editorRef, obstacles, containerWidth }) {
  const prevKey = useRef("");

  useEffect(() => {
    const el = editorRef?.current;
    if (!el || !containerWidth) return;

    // Build a key to avoid unnecessary DOM thrashing
    const key = JSON.stringify(obstacles) + containerWidth;
    if (key === prevKey.current) return;
    prevKey.current = key;

    // Remove old exclusion zones
    el.querySelectorAll("[data-exclusion]").forEach((n) => n.remove());

    if (!obstacles || obstacles.length === 0) return;

    // Sort obstacles top-to-bottom
    const sorted = [...obstacles].sort((a, b) => a.y - b.y);

    for (const obs of sorted) {
      const pad = obs.pad || 12;
      const oLeft = Math.max(0, obs.x - pad);
      const oRight = Math.min(containerWidth, obs.x + obs.w + pad);
      const oTop = Math.max(0, obs.y - pad);
      const oHeight = obs.h + pad * 2;

      // LEFT float — extends from left edge to obstacle's right edge
      // shape-outside makes it only "wide" at the obstacle's vertical band
      const leftFloat = document.createElement("div");
      leftFloat.setAttribute("data-exclusion", "left");
      leftFloat.contentEditable = "false";
      Object.assign(leftFloat.style, {
        float: "left",
        clear: "left",
        width: `${oRight}px`,
        height: `${oTop + oHeight}px`,
        shapeOutside: `polygon(
          0px 0px,
          0px ${oTop}px,
          ${oRight}px ${oTop}px,
          ${oRight}px ${oTop + oHeight}px,
          0px ${oTop + oHeight}px,
          0px 100%
        )`,
        pointerEvents: "none",
        margin: "0",
        padding: "0",
        background: "transparent",
        border: "none",
        outline: "none",
      });

      // RIGHT float — extends from obstacle's left edge to right edge
      const rightFloat = document.createElement("div");
      rightFloat.setAttribute("data-exclusion", "right");
      rightFloat.contentEditable = "false";
      const rWidth = containerWidth - oLeft;
      Object.assign(rightFloat.style, {
        float: "right",
        clear: "right",
        width: `${rWidth}px`,
        height: `${oTop + oHeight}px`,
        shapeOutside: `polygon(
          ${rWidth}px 0px,
          ${rWidth}px ${oTop}px,
          0px ${oTop}px,
          0px ${oTop + oHeight}px,
          ${rWidth}px ${oTop + oHeight}px,
          ${rWidth}px 100%
        )`,
        pointerEvents: "none",
        margin: "0",
        padding: "0",
        background: "transparent",
        border: "none",
        outline: "none",
      });

      // Insert at the very beginning of the editor
      el.insertBefore(rightFloat, el.firstChild);
      el.insertBefore(leftFloat, el.firstChild);
    }
  }, [editorRef, obstacles, containerWidth]);

  return null; // Pure side-effect component
}
