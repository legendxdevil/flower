import { useEffect, useRef } from "react";
import "./motion.css";

export function petals(el) {
  if (!el.animate || matchMedia("(prefers-reduced-motion: reduce)").matches)
    return;
  const r = el.getBoundingClientRect();
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5,
      radius = 42 + 20 * (i % 3);
    scatter(
      r.left + r.width / 2,
      r.top + r.height / 2,
      Math.cos(angle) * radius,
      Math.sin(angle) * radius - 15,
      700,
      i,
    );
  }
}
function scatter(x, y, dx, dy, duration, i) {
  const p = document.createElement("i");
  p.className = "petal fleck";
  p.setAttribute("aria-hidden", "true");
  p.style.left = x + "px";
  p.style.top = y + "px";
  p.style.setProperty("--tone", i % 2 ? "#d95070" : "#ee95a1");
  document.body.append(p);
  const anim = p.animate(
    [
      { transform: "scale(.3)", opacity: 0.1 },
      {
        transform:
          "translate(" +
          dx * 0.8 +
          "px," +
          dy * 0.65 +
          "px) rotate(" +
          i * 54 +
          "deg)",
        opacity: 0.95,
        offset: 0.36,
      },
      {
        transform:
          "translate(" +
          dx +
          "px," +
          (dy + 19) +
          "px) rotate(" +
          (i * 54 + 110) +
          "deg) scale(.45)",
        opacity: 0,
      },
    ],
    { duration, easing: "ease-out" },
  );
  anim.onfinish = anim.oncancel = () => p.remove();
}
export function GardenMotion() {
  useEffect(() => {
    const fine = matchMedia(
      "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
    );
    let last = 0,
      x = 0,
      y = 0,
      n = 0;
    function move(e) {
      if (
        !fine.matches ||
        e.pointerType !== "mouse" ||
        !document.body.animate ||
        e.target.closest("dialog,input,video,textarea,select")
      )
        return;
      if (
        e.timeStamp - last < 68 ||
        Math.hypot(x - e.clientX, y - e.clientY) < 30
      )
        return;
      last = e.timeStamp;
      x = e.clientX;
      y = e.clientY;
      scatter(x + 10, y + 14, Math.sin(n * 2) * 13, 14, 530, n++);
    }
    document.addEventListener("pointermove", move, { passive: true });
    return () => document.removeEventListener("pointermove", move);
  }, []);
  return (
    <div aria-hidden="true" className="breeze">
      {[3, 8, 36, 48, 56, 65, 79, 90, 95, 99].map((left, i) => (
        <i
          key={left}
          className="petal"
          style={{
            left: left + "%",
            animationDuration: 12 + (i % 5) * 2 + "s",
            animationDelay: -i * 3.78 + "s",
            width: 10 + (i % 4) * 4 + "px",
          }}
        />
      ))}
    </div>
  );
}
export function useSwipe(onSwipe) {
  const touch = useRef(null);
  return {
    onTouchStart: (e) => {
      touch.current = e.touches.length === 1 ? e.touches[0] : null;
    },
    onTouchEnd: (e) => {
      const a = touch.current,
        b = e.changedTouches[0];
      touch.current = null;
      if (!a || !b) return;
      const dx = b.clientX - a.clientX;
      if (
        Math.abs(dx) > 46 &&
        Math.abs(dx) > 1.7 * Math.abs(b.clientY - a.clientY)
      ) {
        if (e.cancelable) e.preventDefault();
        onSwipe(dx < 0 ? 1 : -1);
      }
    },
  };
}
