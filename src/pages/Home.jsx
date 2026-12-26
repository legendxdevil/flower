import { GardenMotion, petals, useSwipe } from "../Motion";
import { useMemo, useState, useEffect, useRef } from "react";
import {
  Heart,
  ArrowRight,
  ArrowUpRight,
  ArrowLeft,
  ArrowUp,
  Menu,
  X,
  Search,
  Download,
  Share2,
  Plus,
  ChevronDown,
  Flower2,
  Images,
} from "lucide-react";
import { flowers } from "../lib/flowers";
import { generateCollageCard, generateShareCard } from "../lib/shareUtils";

const email = "nandkishorsoni098765@gmail.com";
const featured = [5, 10, 2, 11, 0];
const categories = ["All", ...new Set(flowers.map((f) => f.categoryLabel))];
const links = [
  ["home", "Home"],
  ["collection", "Bouquets"],
  ["garden", "Garden notes"],
  ["contact", "Contact"],
];
const tips = [
  [
    "How do I start a small flower garden?",
    "Start with a sunny windowsill or balcony. Pick a pot with drainage holes, add potting mix and choose seeds that suit your light. Follow the spacing on the packet so each seedling has room to grow.",
  ],
  [
    "When should I water my flowers?",
    "Check the soil before watering. For most potted flowers, wait until the top inch feels dry, then water at the base until a little drains out. Empty the saucer so roots are never sitting in water.",
  ],
  [
    "How do I keep a bouquet fresh?",
    "Use a clean vase, trim the stems at an angle and remove leaves below the waterline. Change the water every day or two. A cool spot away from direct sun and ripening fruit helps blooms last longer.",
  ],
];
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem("florin-favorites")).state
      .favorites;
    return [...new Set(saved)].filter((id) => flowers.some((f) => f.id === id));
  } catch {
    return [];
  }
}
function Brand() {
  return (
    <a className="brand" href="#home">
      <svg
        viewBox="0 0 50 58"
        width="41"
        height="49"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="M19 55Q35 35 25 18M25 44Q8 42 5 28Q21 29 25 44M27 38Q45 34 45 22Q32 23 27 38" />
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse
            key={a}
            cx="24"
            cy="10"
            rx="5"
            ry="8"
            transform={"rotate(" + a + " 24 18)"}
            fill="#f7d0ca"
          />
        ))}
        <circle cx="24" cy="18" r="4" fill="currentColor" />
      </svg>
      Florin
    </a>
  );
}
function Dialog({ close, children, label }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="inside">
        <button className="close circle" aria-label="Close" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
function Studio({ items, remove, pick, note, setNote }) {
  const [output, set] = useState(null),
    [msg, say] = useState("");
  useEffect(() => {
    let alive = true;
    if (items.length && items.length <= 7)
      generateCollageCard(items, note)
        .then((url) => {
          if (alive) set({ url, note });
        })
        .catch(() => {
          if (alive)
            say("Could not load your flowers. Please reopen the frame.");
        });
    return () => {
      alive = false;
    };
  }, [items, note]);
  const src = output?.note === note ? output.url : "";
  async function share() {
    try {
      const blob = await (await fetch(src)).blob(),
        file = new File([blob], "Florin.jpg", { type: blob.type });
      if (navigator.canShare?.({ files: [file] }))
        await navigator.share({
          files: [file],
          title: "A little garden for you",
        });
      else if (navigator.clipboard?.write) {
        const bmp = await createImageBitmap(blob),
          c = document.createElement("canvas");
        c.width = bmp.width;
        c.height = bmp.height;
        c.getContext("2d").drawImage(bmp, 0, 0);
        await navigator.clipboard.write([
          new ClipboardItem({ "image/png": new Promise((r) => c.toBlob(r)) }),
        ]);
        say("Frame copied. Paste it into your chat.");
      } else say("Download the image to share it from your gallery.");
    } catch (e) {
      if (e.name !== "AbortError")
        say("Download your frame to share it from your gallery.");
    }
  }
  return (
    <>
      <div className="preview">
        {output ? (
          <img src={output.url} alt="Your flower collage" />
        ) : (
          <span>
            {items.length > 7
              ? "Keep up to 7 bouquets"
              : msg || "Arranging your flowers…"}
          </span>
        )}
      </div>
      <section>
        <small>FRAME STUDIO</small>
        <h2>Your frame</h2>
        <p>{items.length} of 7 bouquets · Tap a flower to remove it.</p>
        <div className="thumbs">
          {items.map((f) => (
            <button
              key={f.id}
              aria-label={"Remove " + f.name}
              onClick={() => remove(f.id)}
            >
              <img src={f.imageUrl} alt="" />
              <X size={15} />
            </button>
          ))}
        </div>
        <button className="text" onClick={pick}>
          <Plus size={17} /> Edit selection
        </button>
        <a
          className="text"
          download="Florin-bouquets.txt"
          href={
            "data:text/plain;charset=utf-8," +
            encodeURIComponent(
              items.map((f) => f.name + " — " + f.season).join("\n"),
            )
          }
        >
          <Download /> Save list
        </a>
        <label className="note">
          A note for them (optional)
          <input
            placeholder="Thinking of you"
            maxLength={48}
            value={note}
            onChange={(e) => {
              say("");
              setNote(e.target.value);
            }}
          />
        </label>
        {output && (
          <div className="actions">
            <a
              className="primary"
              href={src || undefined}
              download="Florin.jpg"
            >
              <Download /> Download
            </a>
            <button className="outline" disabled={!src} onClick={share}>
              <Share2 /> Share
            </button>
          </div>
        )}
        <p role="status">{msg}</p>
      </section>
    </>
  );
}
export default function Home() {
  const [note, setNote] = useState("");
  const swipe = useSwipe((dir) =>
    show((i) => (i + dir + featured.length) % featured.length),
  );
  const [ids, save] = useState(load),
    [slide, show] = useState(0),
    [category, filter] = useState("All"),
    [query, search] = useState(""),
    [menu, toggleMenu] = useState(false),
    [detail, open] = useState(null),
    [studio, edit] = useState(false),
    [making, start] = useState(false),
    [active, mark] = useState("home"),
    [notice, tell] = useState("");
  const star = flowers[featured[slide]],
    items = useMemo(
      () => ids.map((id) => flowers.find((f) => f.id === id)),
      [ids],
    );
  const visible = flowers.filter(
    (f) =>
      (category === "All" || category === f.categoryLabel) &&
      [f.name, f.meaning, f.designerTitle, f.season]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  useEffect(() => {
    try {
      localStorage.setItem(
        "florin-favorites",
        JSON.stringify({ state: { favorites: ids }, version: 0 }),
      );
    } catch {}
  }, [ids]);
  useEffect(() => {
    const scroll = () => {
      const id = links
        .filter(
          ([key]) =>
            document.getElementById(key).getBoundingClientRect().top <
            innerHeight * 0.36,
        )
        .at(-1)?.[0];
      mark(
        window.scrollY + innerHeight >= document.body.scrollHeight - 4
          ? "contact"
          : id || "home",
      );
    };
    const key = (e) => {
      if (e.key === "Escape") toggleMenu(false);
    };
    scroll();
    window.addEventListener("scroll", scroll);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("keydown", key);
    };
  }, []);
  useEffect(() => {
    const timer = setTimeout(() => tell(""), 3000);
    return () => clearTimeout(timer);
  }, [notice]);
  function pick() {
    edit(false);
    open(null);
    toggleMenu(false);
    start(true);
    requestAnimationFrame(() =>
      document.getElementById("collection").scrollIntoView(),
    );
  }
  function frame() {
    toggleMenu(false);
    if (ids.length) edit(true);
    else pick();
  }
  function toggle(id) {
    const has = ids.includes(id);
    if (!has && ids.length >= 7) {
      tell("Frame full. Remove a flower to add another.");
      return;
    }
    const next = has ? ids.filter((i) => i !== id) : [...ids, id];
    save(next);
    start(true);
    if (!next.length) edit(false);
  }
  function heart(f) {
    const saved = ids.includes(f.id);
    return (
      <button
        className="heart circle"
        aria-label={(saved ? "Remove " : "Add ") + f.designerTitle}
        aria-pressed={saved}
        onClick={(e) => {
          if (!saved && ids.length < 7) petals(e.currentTarget);
          toggle(f.id);
        }}
      >
        <Heart fill={saved ? "currentColor" : "none"} />
      </button>
    );
  }
  return (
    <div
      onClick={(e) => {
        if (!e.target.closest("header")) toggleMenu(false);
      }}
    >
      <header>
        <div className="wrap top">
          <Brand />
          <nav className={menu ? "opened" : ""}>
            {links.map(([id, name]) => (
              <a
                key={id}
                className={active === id ? "active" : ""}
                href={"#" + id}
                onClick={() => toggleMenu(false)}
              >
                {name}
              </a>
            ))}
          </nav>
          <button className="outline" onClick={frame}>
            <Heart fill={ids.length ? "currentColor" : "none"} />{" "}
            {ids.length ? "My frame (" + ids.length + ")" : "Create a frame"}
          </button>
          <button
            aria-label="Menu"
            aria-expanded={menu}
            className="hamb"
            onClick={() => toggleMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main>
        <section id="home">
          <GardenMotion />
          <div className="wrap hero">
            <div className="intro">
              <small>
                <i /> THE FLOWER STUDIO
              </small>
              <h1>
                Flowers for
                <br />
                <em>every feeling.</em>
              </h1>
              <p>
                Explore the meaning behind each bouquet and turn your favourites
                into a flower frame to share.
              </p>
              <div className="actions">
                <a className="primary" href="#collection">
                  Explore bouquets <ArrowRight />
                </a>
                <button className="text" onClick={pick}>
                  <Images /> Make a frame
                </button>
              </div>
            </div>
            <div className="showcase">
              <div className="halo" />
              <button
                key={star.id}
                className="heroPic"
                {...swipe}
                onPointerMove={(e) => {
                  if (e.pointerType !== "mouse") return;
                  const el = e.currentTarget,
                    r = el.getBoundingClientRect();
                  el.style.setProperty(
                    "--mx",
                    ((e.clientX - r.left) / r.width - 0.5) * 28 + "px",
                  );
                  el.style.setProperty(
                    "--my",
                    ((e.clientY - r.top) / r.height - 0.5) * 20 + "px",
                  );
                }}
                onPointerLeave={(e) => {
                  e.currentTarget.style.removeProperty("--mx");
                  e.currentTarget.style.removeProperty("--my");
                }}
                onClick={() => open(star)}
              >
                <img fetchPriority="high" src={star.imageUrl} alt={star.name} />
              </button>
              <svg
                className="spark"
                viewBox="0 0 100 100"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M48 5Q47 45 20 46Q47 48 48 87Q49 48 76 46Q49 45 48 5ZM80 4Q79 21 68 22Q79 24 80 39Q81 24 92 22Q81 21 80 4Z" />
              </svg>
              <div className="picker">
                <button
                  className="circle"
                  aria-label="Previous bouquet"
                  onClick={() => show((slide + 4) % 5)}
                >
                  <ArrowLeft />
                </button>
                <button onClick={() => open(star)} aria-live="polite">
                  {star.designerTitle}
                </button>
                <button
                  className="circle"
                  aria-label="Next bouquet"
                  onClick={() => show((slide + 1) % 5)}
                >
                  <ArrowRight />
                </button>
              </div>
            </div>
          </div>
        </section>
        <section id="collection" className="wrap block">
          <div className="row">
            <div>
              <small>
                <Flower2 /> THE COLLECTION
              </small>
              <h2>
                Find your <em>bouquet</em>
              </h2>
            </div>
            <label>
              <Search size={19} />
              <input
                type="search"
                aria-label="Search flowers"
                placeholder="Search flowers"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
            </label>
          </div>
          <div className="filters">
            {categories.map((c) => (
              <button
                aria-pressed={category === c}
                key={c}
                onClick={() => filter(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="hint">
            <Heart size={18} /> Tap the hearts to frame 1–7 bouquets for free.
          </div>
          <div className="grid">
            {visible.map((f) => (
              <article key={f.id}>
                <button onClick={() => open(f)}>
                  <div className="pic">
                    <img loading="lazy" src={f.imageUrl} alt={f.name} />
                  </div>
                  <h3>{f.designerTitle}</h3>
                  <span>{f.season}</span>
                </button>
                {heart(f)}
              </article>
            ))}
          </div>
          {!visible.length && (
            <p>
              No bouquets found.{" "}
              <button
                className="text"
                onClick={() => {
                  search("");
                  filter("All");
                }}
              >
                Clear filters
              </button>
            </p>
          )}
        </section>
        <section id="garden">
          <div className="wrap garden block">
            <video
              muted
              loop
              playsInline
              controls
              preload="none"
              poster="/flowers/bouquet_1.webp"
              src="/hero_bg.mp4"
              aria-label="Flowers opening"
            />
            <div>
              <small>GARDEN NOTES</small>
              <h2>
                Growing <em>together</em>
              </h2>
              {tips.map(([title, answer]) => (
                <details key={title}>
                  <summary>
                    {title}
                    <ChevronDown size={19} />
                  </summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <footer id="contact">
        <div className="wrap">
          <div className="row">
            <Brand />
            <a className="mail" href={"mailto:" + email}>
              {email} <ArrowUpRight size={18} />
            </a>
            <a className="repo" href="https://github.com/legendxdevil/flower" target="_blank" rel="noopener noreferrer">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 .7a11.6 11.6 0 0 0-3.66 22.61c.58.11.79-.25.79-.56v-2.17c-3.23.7-3.91-1.36-3.91-1.36-.52-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.17.08 1.79 1.2 1.79 1.2 1.04 1.78 2.72 1.27 3.38.97.1-.75.41-1.27.74-1.56-2.58-.29-5.29-1.29-5.29-5.73 0-1.27.46-2.3 1.2-3.11-.12-.3-.52-1.48.12-3.08 0 0 .98-.31 3.19 1.19a11 11 0 0 1 5.82 0c2.21-1.5 3.18-1.19 3.18-1.19.65 1.6.25 2.78.13 3.08.75.81 1.2 1.84 1.2 3.11 0 4.46-2.72 5.44-5.3 5.73.42.36.79 1.06.79 2.15v3.18c0 .31.21.68.8.56A11.6 11.6 0 0 0 12 .7Z"/>
              </svg>
              GitHub <ArrowUpRight size={16} />
            </a>
            <a className="circle" href="#home" aria-label="Back to top">
              <ArrowUp />
            </a>
          </div>
          <div className="row">
            <span>
              Designed & developed by <b>Nandkishor Soni</b>
            </span>
            <span>© 2026 Florin · 2.1</span>
          </div>
        </div>
      </footer>
      {making && active === "collection" && (
        <aside>
          <button aria-label="Dismiss frame bar" onClick={() => start(false)}>
            <X size={18} />
          </button>
          <span key={ids.length} className="count" aria-live="polite">
            {ids.length ? ids.length + " / 7 selected" : "Pick 1–7 bouquets"}
          </span>
          <button className="primary" disabled={!ids.length} onClick={frame}>
            View frame <ArrowRight />
          </button>
        </aside>
      )}
      {detail && (
        <Dialog label={detail.name} close={() => open(null)}>
          <div className="preview">
            <img src={detail.imageUrl} alt={detail.name} />
          </div>
          <section>
            <small>{detail.categoryLabel}</small>
            <h2>{detail.designerTitle}</h2>
            <p>{detail.name}</p>
            <strong>Bloom · {detail.season}</strong>
            <p>{detail.symbolism}</p>
            <blockquote>{detail.romanticMessage}</blockquote>
            <button
              className="primary"
              onClick={() => {
                toggle(detail.id);
                if (ids.includes(detail.id) || ids.length < 7) open(null);
              }}
            >
              <Heart />
              {ids.includes(detail.id) ? "Remove from frame" : "Add to frame"}
            </button>
            <button
              className="text"
              onClick={async () => {
                const href = await generateShareCard(detail);
                if (!href) return tell("Could not load image");
                const a = document.createElement("a");
                a.href = href;
                a.download = detail.id + ".jpg";
                a.click();
              }}
            >
              <Download /> Download story
            </button>
            <div role="status">{notice}</div>
          </section>
        </Dialog>
      )}
      {studio && (
        <Dialog label="Frame studio" close={() => edit(false)}>
          <Studio
            note={note}
            setNote={setNote}
            key={ids.join()}
            items={items}
            remove={toggle}
            pick={pick}
          />
        </Dialog>
      )}
      {notice && !detail && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </div>
  );
}
