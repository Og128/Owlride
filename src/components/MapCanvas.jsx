import React, { useRef, useEffect, useCallback } from "react";

/**
 * MapCanvas — Canvas-rendered doodle/parchment style map.
 *
 * When real Mapbox / Google Maps is integrated:
 * 1. Replace this component's return with a <div ref={mapContainerRef} />
 * 2. Init the map library in a useEffect
 * 3. Draw custom doodle markers using the map's Marker/Overlay API
 */
export default function MapCanvas({ routes, selectedId, waypoints, loading }) {
  const cvRef = useRef(null);
  const progressRef = useRef(0);
  const rafRef = useRef(null);

  /* ── Responsive resize ── */
  const resize = useCallback(() => {
    const cv = cvRef.current;
    if (!cv) return;
    const parent = cv.parentElement;
    const dpr = window.devicePixelRatio || 1;
    cv.width = parent.clientWidth * dpr;
    cv.height = parent.clientHeight * dpr;
    cv.style.width = parent.clientWidth + "px";
    cv.style.height = parent.clientHeight + "px";
    const ctx = cv.getContext("2d");
    ctx.scale(dpr, dpr);
  }, []);

  useEffect(() => {
    resize();
    const ro = new ResizeObserver(resize);
    const parent = cvRef.current?.parentElement;
    if (parent) ro.observe(parent);
    return () => ro.disconnect();
  }, [resize]);

  /* ── Main draw loop ── */
  useEffect(() => {
    const cv = cvRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    progressRef.current = 0;
    let t0 = null;

    const W = () => cv.clientWidth;
    const H = () => cv.clientHeight;

    /* Background parchment + terrain */
    function drawBackground() {
      const w = W(), h = H();
      ctx.fillStyle = "#EAE0C8";
      ctx.fillRect(0, 0, w, h);

      // Grid lines
      ctx.strokeStyle = "rgba(92,61,30,0.065)";
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y < h; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

      // Terrain blobs
      [
        { x: 0.17, y: 0.27, rx: 0.15, ry: 0.11, c: "#BACFA0" },
        { x: 0.54, y: 0.17, rx: 0.17, ry: 0.12, c: "#B4C898" },
        { x: 0.40, y: 0.62, rx: 0.19, ry: 0.13, c: "#BACFA0" },
        { x: 0.80, y: 0.50, rx: 0.13, ry: 0.09, c: "#C4D8A8" },
        { x: 0.10, y: 0.70, rx: 0.11, ry: 0.09, c: "#B4C898" },
        { x: 0.70, y: 0.78, rx: 0.14, ry: 0.09, c: "#BACFA0" },
      ].forEach(({ x, y, rx, ry, c }) => {
        const g = ctx.createRadialGradient(x * w, y * h, 0, x * w, y * h, rx * w);
        g.addColorStop(0, c + "CC");
        g.addColorStop(1, c + "00");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(x * w, y * h, rx * w, ry * h, 0, 0, Math.PI * 2);
        ctx.fill();
      });

      // Lake
      ctx.fillStyle = "#A8C8DC99";
      ctx.beginPath();
      ctx.ellipse(0.74 * w, 0.23 * h, 0.08 * w, 0.05 * h, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#88A8C0"; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = "#6898B0"; ctx.font = "italic 10px Nunito";
      ctx.textAlign = "center"; ctx.fillText("Blue Lake", 0.74 * w, 0.23 * h + 2);
    }

    /* Draw a single route path */
    function drawRoute(route, w, h, pct, alpha, lw, animated, elapsed) {
      const n = Math.max(2, Math.floor(route.curve.length * pct));
      const pts = route.curve.slice(0, n).map(([px, py]) => [px * w, py * h]);
      if (pts.length < 2) return;

      ctx.save();

      // Drop shadow
      ctx.globalAlpha = alpha * 0.22;
      ctx.strokeStyle = "#1A0F00"; ctx.lineWidth = lw + 5;
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1] + 5);
      pts.slice(1).forEach(([x, y]) => ctx.lineTo(x, y + 5));
      ctx.stroke();

      // Road casing
      ctx.globalAlpha = alpha * 0.85;
      ctx.strokeStyle = "#1A0F00"; ctx.lineWidth = lw + 3.5;
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        const mx = (pts[i - 1][0] + pts[i][0]) / 2;
        const my = (pts[i - 1][1] + pts[i][1]) / 2;
        ctx.quadraticCurveTo(pts[i - 1][0], pts[i - 1][1], mx, my);
      }
      ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
      ctx.stroke();

      // Road fill
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = route.color; ctx.lineWidth = lw;
      if (animated) {
        ctx.setLineDash([14, 9]);
        ctx.lineDashOffset = -(elapsed * 16) % 23;
      }
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        const mx = (pts[i - 1][0] + pts[i][0]) / 2;
        const my = (pts[i - 1][1] + pts[i][1]) / 2;
        ctx.quadraticCurveTo(pts[i - 1][0], pts[i - 1][1], mx, my);
      }
      ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Animated head dot while drawing
      if (animated && pct < 1) {
        const [hx, hy] = pts[pts.length - 1];
        const pulse = 0.4 + 0.4 * Math.abs(Math.sin(elapsed * 4));
        ctx.globalAlpha = pulse * 0.5;
        ctx.fillStyle = route.color;
        ctx.beginPath(); ctx.arc(hx, hy, 15, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = route.color;
        ctx.beginPath(); ctx.arc(hx, hy, 9, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "white"; ctx.lineWidth = 2.5; ctx.stroke();
      }

      ctx.restore();
    }

    /* Doodle pin marker */
    function drawPin(x, y, color, label, scale) {
      const s = Math.min(1, scale);
      ctx.save();
      ctx.translate(x, y); ctx.scale(s, s);

      // Shadow
      ctx.fillStyle = "rgba(0,0,0,0.20)";
      ctx.beginPath(); ctx.ellipse(3, 6, 9, 4, 0, 0, Math.PI * 2); ctx.fill();

      // Pin body
      ctx.fillStyle = color; ctx.strokeStyle = "#1A0F00"; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, 23);
      ctx.bezierCurveTo(-15, 13, -16, -6, 0, -6);
      ctx.bezierCurveTo(16, -6, 15, 13, 0, 23);
      ctx.fill(); ctx.stroke();

      // Inner circle
      ctx.fillStyle = "rgba(255,255,255,0.92)"; ctx.strokeStyle = "#1A0F00"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 3, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Label
      ctx.fillStyle = "#1A0F00"; ctx.font = "bold 9px Nunito";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(label, 0, 3);

      ctx.restore();
    }

    /* Floating stop bubble */
    function drawStopBubble(x, y, stop, elapsed, idx) {
      const bob = Math.sin(elapsed * 1.7 + idx * 1.2) * 4;
      ctx.save(); ctx.translate(x, y + bob);

      ctx.fillStyle = "white"; ctx.strokeStyle = "#1A0F00"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-23, -36, 46, 28, 10); ctx.fill(); ctx.stroke();

      ctx.beginPath(); ctx.moveTo(-5, -8); ctx.lineTo(0, 1); ctx.lineTo(5, -8);
      ctx.fill(); ctx.strokeStyle = "#1A0F00"; ctx.stroke();

      ctx.font = "17px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(stop.emoji, 0, -22);
      ctx.restore();
    }

    /* Compass rose */
    function drawCompass(w, h) {
      const cx = w - 52, cy = 54;
      ctx.save();
      ctx.fillStyle = "rgba(250,244,232,0.94)"; ctx.strokeStyle = "#5C3D1E"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cx, cy, 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = "#C1440E";
      ctx.beginPath(); ctx.moveTo(cx, cy - 22); ctx.lineTo(cx - 5, cy); ctx.lineTo(cx, cy - 3); ctx.lineTo(cx + 5, cy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#AAA";
      ctx.beginPath(); ctx.moveTo(cx, cy + 22); ctx.lineTo(cx - 5, cy); ctx.lineTo(cx, cy + 3); ctx.lineTo(cx + 5, cy); ctx.closePath(); ctx.fill();

      ctx.fillStyle = "#1A0F00"; ctx.font = "bold 9px Nunito";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("N", cx, cy - 14);
      ctx.restore();
    }

    /* Route legend */
    function drawLegend(w, h) {
      if (!routes.length) return;
      const lx = 14, ly = h - 14 - routes.length * 22 - 10;
      ctx.save();
      ctx.fillStyle = "rgba(250,244,232,0.92)"; ctx.strokeStyle = "rgba(92,61,30,0.22)"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(lx - 8, ly - 8, 148, routes.length * 22 + 18, 10); ctx.fill(); ctx.stroke();

      routes.forEach((r, i) => {
        const y = ly + i * 22 + 2;
        ctx.strokeStyle = r.color; ctx.lineWidth = 3; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(lx, y + 6); ctx.lineTo(lx + 24, y + 6); ctx.stroke();
        ctx.fillStyle = "#1A0F00"; ctx.font = "bold 11px Nunito";
        ctx.textAlign = "left"; ctx.textBaseline = "middle";
        ctx.fillText(r.name, lx + 30, y + 6);
      });
      ctx.restore();
    }

    /* Animation frame */
    function frame(ts) {
      if (!t0) t0 = ts;
      const elapsed = (ts - t0) / 1000;
      const w = W(), h = H();
      ctx.clearRect(0, 0, w, h);
      drawBackground();

      if (!loading && routes.length > 0) {
        progressRef.current = Math.min(progressRef.current + 0.013, 1);
        const p = progressRef.current;

        const selected = routes.find((r) => r.id === selectedId);

        // Non-selected routes (muted)
        routes.forEach((r) => {
          if (r.id !== selectedId) drawRoute(r, w, h, p * 0.6, 0.26, 3, false, elapsed);
        });

        // Selected route (bold + animated)
        if (selected) {
          drawRoute(selected, w, h, p, 1, 6, true, elapsed);

          // Stop bubbles appear after path is 72% drawn
          if (p > 0.72) {
            selected.stops.forEach((stop, i) => {
              const idx = Math.floor((i + 1) * selected.curve.length / (selected.stops.length + 1));
              const pt = selected.curve[Math.min(idx, selected.curve.length - 1)];
              drawStopBubble(pt[0] * w, pt[1] * h, stop, elapsed, i);
            });
          }
        }

        // Pins
        if (p > 0.3 && waypoints.length >= 2) {
          const appear = Math.min(1, (p - 0.3) * 3.5);
          drawPin(0.05 * w, 0.22 * h, "#4A6741", "S", appear);
          drawPin(0.93 * w, 0.82 * h, "#C1440E", "E", appear);
          waypoints.slice(1, -1).forEach((_, i) => {
            const t2 = (i + 1) / (waypoints.length - 1);
            drawPin((0.05 + t2 * 0.88) * w, (0.22 + t2 * 0.60) * h, "#5C3D1E", String(i + 1), appear);
          });
        }

        drawLegend(w, h);
      }

      drawCompass(w, h);
      rafRef.current = requestAnimationFrame(frame);
    }

    progressRef.current = 0;
    t0 = null;
    rafRef.current = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafRef.current);
  }, [routes, selectedId, waypoints, loading]);

  return <canvas ref={cvRef} style={{ display: "block", width: "100%", height: "100%" }} />;
}
