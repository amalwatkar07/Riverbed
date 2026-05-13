"use client";
import { useEffect, useRef, useCallback } from "react";
import styles from "./WhimsicalBackground.module.css";

/* ── SVG doodle paths ────────────────────────────── */
const DOODLES = {
  quill: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M52 4C38 12 26 28 20 42L18 48L22 46C34 38 48 22 54 8C54 6 54 4 52 4Z" stroke="currentColor" stroke-width="2" fill="currentColor" fill-opacity="0.15"/>
    <path d="M20 42L14 58L18 48" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <path d="M14 58L10 60L12 56" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
  </svg>`,
  book: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 12C12 10 14 8 16 8H28C30 8 32 10 32 12V52C32 50 30 48 28 48H16C14 48 12 50 12 52V12Z" stroke="currentColor" stroke-width="2" fill="currentColor" fill-opacity="0.1"/>
    <path d="M52 12C52 10 50 8 48 8H36C34 8 32 10 32 12V52C32 50 34 48 36 48H48C50 48 52 50 52 52V12Z" stroke="currentColor" stroke-width="2" fill="currentColor" fill-opacity="0.1"/>
    <line x1="18" y1="18" x2="26" y2="18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>
    <line x1="18" y1="24" x2="26" y2="24" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>
    <line x1="38" y1="18" x2="46" y2="18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>
    <line x1="38" y1="24" x2="46" y2="24" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>
  </svg>`,
  star: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M32 8L38 24H54L42 34L46 50L32 40L18 50L22 34L10 24H26L32 8Z" stroke="currentColor" stroke-width="2" fill="currentColor" fill-opacity="0.15"/>
  </svg>`,
  heart: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M32 54S8 38 8 22C8 14 14 8 22 8C27 8 31 11 32 14C33 11 37 8 42 8C50 8 56 14 56 22C56 38 32 54 32 54Z" stroke="currentColor" stroke-width="2" fill="currentColor" fill-opacity="0.15"/>
  </svg>`,
  paperPlane: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M6 32L58 8L40 56L32 36L6 32Z" stroke="currentColor" stroke-width="2" fill="currentColor" fill-opacity="0.1"/>
    <path d="M32 36L58 8" stroke="currentColor" stroke-width="1.5"/>
  </svg>`,
  inkDrop: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M32 8C32 8 16 28 16 40C16 49 23 56 32 56C41 56 48 49 48 40C48 28 32 8 32 8Z" stroke="currentColor" stroke-width="2" fill="currentColor" fill-opacity="0.15"/>
    <circle cx="26" cy="40" r="3" fill="currentColor" fill-opacity="0.1"/>
  </svg>`,
  butterfly: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M32 16V48" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <path d="M32 24C24 16 10 14 10 26C10 36 24 38 32 32" stroke="currentColor" stroke-width="2" fill="currentColor" fill-opacity="0.1"/>
    <path d="M32 24C40 16 54 14 54 26C54 36 40 38 32 32" stroke="currentColor" stroke-width="2" fill="currentColor" fill-opacity="0.1"/>
    <path d="M32 36C26 34 16 36 18 44C20 48 28 46 32 42" stroke="currentColor" stroke-width="1.5" fill="currentColor" fill-opacity="0.08"/>
    <path d="M32 36C38 34 48 36 46 44C44 48 36 46 32 42" stroke="currentColor" stroke-width="1.5" fill="currentColor" fill-opacity="0.08"/>
  </svg>`,
  flower: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="32" cy="28" r="6" stroke="currentColor" stroke-width="2" fill="currentColor" fill-opacity="0.2"/>
    <ellipse cx="32" cy="16" rx="5" ry="8" stroke="currentColor" stroke-width="1.5" fill="currentColor" fill-opacity="0.1"/>
    <ellipse cx="42" cy="22" rx="5" ry="8" transform="rotate(60 42 22)" stroke="currentColor" stroke-width="1.5" fill="currentColor" fill-opacity="0.1"/>
    <ellipse cx="42" cy="34" rx="5" ry="8" transform="rotate(120 42 34)" stroke="currentColor" stroke-width="1.5" fill="currentColor" fill-opacity="0.1"/>
    <ellipse cx="32" cy="40" rx="5" ry="8" transform="rotate(180 32 40)" stroke="currentColor" stroke-width="1.5" fill="currentColor" fill-opacity="0.1"/>
    <ellipse cx="22" cy="34" rx="5" ry="8" transform="rotate(240 22 34)" stroke="currentColor" stroke-width="1.5" fill="currentColor" fill-opacity="0.1"/>
    <ellipse cx="22" cy="22" rx="5" ry="8" transform="rotate(300 22 22)" stroke="currentColor" stroke-width="1.5" fill="currentColor" fill-opacity="0.1"/>
    <path d="M32 34V56" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
  </svg>`,
};

const COLORS = ["#feeac9", "#ffcdc9", "#fdacac", "#fd7979"];

function randomBetween(a, b) {
  return Math.random() * (b - a) + a;
}

export default function WhimsicalBackground() {
  const canvasRef = useRef(null);
  const doodlesRef = useRef([]);
  const sparklesRef = useRef([]);
  const mouseRef = useRef({ x: -1000, y: -1000 });
  const rafRef = useRef(null);

  const createDoodle = useCallback((w, h) => {
    const keys = Object.keys(DOODLES);
    const type = keys[Math.floor(Math.random() * keys.length)];
    const size = randomBetween(28, 56);
    return {
      type,
      x: randomBetween(0, w),
      y: randomBetween(0, h),
      originX: 0,
      originY: 0,
      size,
      rotation: randomBetween(0, 360),
      rotSpeed: randomBetween(-0.3, 0.3),
      vx: randomBetween(-0.15, 0.15),
      vy: randomBetween(-0.2, -0.05),
      floatOffset: randomBetween(0, Math.PI * 2),
      floatSpeed: randomBetween(0.005, 0.015),
      floatAmplitude: randomBetween(8, 20),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      opacity: randomBetween(0.35, 0.7),
      baseOpacity: 0,
      glowing: false,
      glowTimer: 0,
      pushed: false,
      pushVx: 0,
      pushVy: 0,
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    // Initialize doodles
    const count = Math.min(Math.floor((window.innerWidth * window.innerHeight) / 28000), 35);
    doodlesRef.current = Array.from({ length: count }, () =>
      createDoodle(canvas.width, canvas.height)
    );
    doodlesRef.current.forEach((d) => {
      d.originX = d.x;
      d.originY = d.y;
      d.baseOpacity = d.opacity;
    });

    // Prerender SVGs to offscreen canvases, keyed by (type, color)
    const imageCache = {};
    const getImage = (type, color, size) => {
      const key = `${type}_${color}_${Math.round(size)}`;
      if (imageCache[key]) return imageCache[key];
      const svg = DOODLES[type].replace(/currentColor/g, color);
      const blob = new Blob([svg], { type: "image/svg+xml" });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.src = url;
      imageCache[key] = img;
      return img;
    };

    // Star particles (tiny dots twinkling)
    const stars = Array.from({ length: 60 }, () => ({
      x: randomBetween(0, canvas.width),
      y: randomBetween(0, canvas.height),
      radius: randomBetween(1, 2.5),
      opacity: randomBetween(0.2, 0.6),
      twinkleSpeed: randomBetween(0.01, 0.03),
      twinkleOffset: randomBetween(0, Math.PI * 2),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    }));

    let frame = 0;

    const animate = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;

      // Draw star particles
      stars.forEach((s) => {
        const twinkle = Math.sin(frame * s.twinkleSpeed + s.twinkleOffset) * 0.5 + 0.5;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius * (0.6 + twinkle * 0.4), 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.globalAlpha = s.opacity * twinkle;
        ctx.fill();
      });

      // Draw sparkles (from clicks)
      sparklesRef.current = sparklesRef.current.filter((sp) => {
        sp.life -= 1;
        if (sp.life <= 0) return false;
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.05; // gravity
        sp.size *= 0.97;
        const alpha = sp.life / sp.maxLife;
        ctx.save();
        ctx.translate(sp.x, sp.y);
        ctx.rotate((sp.rotation += sp.rotSpeed));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = sp.color;
        // Draw a 4-point star sparkle
        ctx.beginPath();
        const s = sp.size;
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.3, -s * 0.3);
        ctx.lineTo(s, 0);
        ctx.lineTo(s * 0.3, s * 0.3);
        ctx.lineTo(0, s);
        ctx.lineTo(-s * 0.3, s * 0.3);
        ctx.lineTo(-s, 0);
        ctx.lineTo(-s * 0.3, -s * 0.3);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        return true;
      });

      // Draw & update doodles
      doodlesRef.current.forEach((d) => {
        // Float animation
        const floatY = Math.sin(frame * d.floatSpeed + d.floatOffset) * d.floatAmplitude;
        const floatX = Math.cos(frame * d.floatSpeed * 0.7 + d.floatOffset) * d.floatAmplitude * 0.4;

        // Mouse repulsion
        const dx = d.x - mx;
        const dy = d.y - my;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const repelRadius = 160;

        if (dist < repelRadius && dist > 0) {
          const force = (1 - dist / repelRadius) * 3;
          d.pushVx += (dx / dist) * force;
          d.pushVy += (dy / dist) * force;
          d.pushed = true;
        }

        // Apply push velocity with damping
        d.x += d.pushVx;
        d.y += d.pushVy;
        d.pushVx *= 0.94;
        d.pushVy *= 0.94;

        // Return to origin slowly
        if (d.pushed && Math.abs(d.pushVx) < 0.1 && Math.abs(d.pushVy) < 0.1) {
          d.x += (d.originX - d.x) * 0.008;
          d.y += (d.originY - d.y) * 0.008;
          if (Math.abs(d.x - d.originX) < 1 && Math.abs(d.y - d.originY) < 1) {
            d.pushed = false;
          }
        }

        // Gentle drift
        d.x += d.vx;
        d.y += d.vy;

        // Wrap around edges
        if (d.x < -d.size) d.x = canvas.width + d.size;
        if (d.x > canvas.width + d.size) d.x = -d.size;
        if (d.y < -d.size) d.y = canvas.height + d.size;
        if (d.y > canvas.height + d.size) { d.y = -d.size; d.originY = d.y; }

        d.rotation += d.rotSpeed;

        // Glow effect
        let alpha = d.baseOpacity;
        if (d.glowing) {
          d.glowTimer--;
          alpha = Math.min(1, d.baseOpacity + 0.5 * (d.glowTimer / 30));
          if (d.glowTimer <= 0) d.glowing = false;
        }

        // Proximity glow
        if (dist < repelRadius * 1.5) {
          alpha = Math.min(1, alpha + (1 - dist / (repelRadius * 1.5)) * 0.3);
        }

        ctx.save();
        ctx.translate(d.x + floatX, d.y + floatY);
        ctx.rotate((d.rotation * Math.PI) / 180);
        ctx.globalAlpha = alpha;

        // Draw glow halo if glowing
        if (d.glowing) {
          ctx.shadowColor = d.color;
          ctx.shadowBlur = 20;
        }

        const img = getImage(d.type, d.color, d.size);
        if (img.complete) {
          ctx.drawImage(img, -d.size / 2, -d.size / 2, d.size, d.size);
        }

        ctx.restore();
      });

      ctx.globalAlpha = 1;
      rafRef.current = requestAnimationFrame(animate);
    };

    // Wait for images to load, then start
    setTimeout(() => {
      rafRef.current = requestAnimationFrame(animate);
    }, 100);

    return () => {
      window.removeEventListener("resize", resize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      // Clean up blob URLs
      Object.values(imageCache).forEach((img) => {
        if (img.src.startsWith("blob:")) URL.revokeObjectURL(img.src);
      });
    };
  }, [createDoodle]);

  const handleMouseMove = useCallback((e) => {
    mouseRef.current = { x: e.clientX, y: e.clientY };
  }, []);

  const handleClick = useCallback((e) => {
    // Spawn sparkles
    const count = 12;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + randomBetween(-0.3, 0.3);
      const speed = randomBetween(2, 6);
      sparklesRef.current.push({
        x: e.clientX,
        y: e.clientY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: randomBetween(4, 10),
        rotation: randomBetween(0, Math.PI * 2),
        rotSpeed: randomBetween(-0.1, 0.1),
        life: randomBetween(30, 50),
        maxLife: 50,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      });
    }

    // Glow nearest doodle
    let closest = null;
    let closestDist = Infinity;
    doodlesRef.current.forEach((d) => {
      const dist = Math.sqrt((d.x - e.clientX) ** 2 + (d.y - e.clientY) ** 2);
      if (dist < closestDist) {
        closestDist = dist;
        closest = d;
      }
    });
    if (closest && closestDist < 200) {
      closest.glowing = true;
      closest.glowTimer = 30;
    }
  }, []);

  const handleMouseLeave = useCallback(() => {
    mouseRef.current = { x: -1000, y: -1000 };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={styles.canvas}
      onMouseMove={handleMouseMove}
      onClick={handleClick}
      onMouseLeave={handleMouseLeave}
      aria-hidden="true"
    />
  );
}
