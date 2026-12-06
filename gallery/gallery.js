import { dateLabels, safeSource, validEntry } from "./data.js";
// Public display only: this module NEVER accepts a submission or uploads browsing data.
const output = document.querySelector("#gallery");
const status = document.querySelector("#status");
const count = document.querySelector("#count");
function element(tag, cls, content) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (content !== undefined) node.textContent = content;
  return node;
}
function draw(row) {
  const article = element("article", "poem-card");
  article.id = row.id;
  const label = element("a", "tiny-label", "Permalink ↗");
  label.href = "#" + row.id;
  const rights = element("details");
  rights.append(
    element("summary", null, "Source and rights"),
    element("p", null, row.rightsNote),
  );
  const quote = element("blockquote");
  row.lines.forEach((line, index) => {
    if (index) quote.append(document.createElement("br"));
    quote.append(document.createTextNode(line));
  });
  const src = element("p", "source", row.sourceTitle);
  const dates = dateLabels(row);
  const metadata = dates.length ? element("div", "date-metadata") : null;
  if (metadata) {
    for (const [label, date] of dates) {
      const detail = element("span", "date-item");
      detail.append(document.createTextNode(label + " "));
      const time = element(
        "time",
        null,
        new Intl.DateTimeFormat("en", {
          dateStyle: "medium",
          timeZone: "UTC",
        }).format(new Date(date + "T00:00:00Z")),
      );
      time.dateTime = date;
      detail.append(time);
      metadata.append(detail);
    }
  }
  const footer = element("div", "card-footer");
  const source = element("a", null, "View original source");
  source.href = safeSource(row.sourceUrl).href;
  source.rel = "noopener noreferrer";
  source.target = "_blank";
  const share = element("button", "share", "Share");
  share.type = "button";
  share.addEventListener("click", async () => {
    const url = new URL(location.href);
    url.search = "";
    url.hash = row.id;
    const text = row.lines.join("\n") + "\n\n" + row.sourceTitle + "\n" +
      url.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Accidental Haiku", text });
        return;
      } catch (e) {
        if (e && e.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      share.textContent = "Copied";
    } catch {
      share.textContent = "Copy unavailable";
    }
  });
  footer.append(source, share);
  article.append(label, quote, src);
  if (metadata) article.append(metadata);
  article.append(footer, rights);
  return article;
}
async function load() {
  try {
    const response = await fetch("./approved.json", { cache: "no-store" });
    if (!response.ok) throw Error("Unable to load entries");
    const rows = await response.json();
    if (!Array.isArray(rows) || !rows.every(validEntry)) {
      throw Error("Invalid curated entries");
    }
    const seen = new Set();
    const unique = rows.filter((row) => {
      if (seen.has(row.id)) return false;
      seen.add(row.id);
      return true;
    });
    const search = document.querySelector("#search");
    function render() {
      const term = search.value.trim().toLowerCase();
      const shown = unique.filter((row) =>
        [...row.lines, row.sourceTitle].join(" ").toLowerCase().includes(term)
      );
      output.replaceChildren(...shown.map(draw));
      count.textContent = shown.length + " of " + unique.length +
        " discoveries";
      status.hidden = shown.length > 0;
      status.textContent = unique.length
        ? "No matching discoveries."
        : "The collection is being prepared.";
    }
    search.disabled = !unique.length;
    search.addEventListener("input", render);
    render();
    function followLink() {
      const id = location.hash.slice(1);
      if (!unique.some((row) => row.id === id)) return;
      if (!document.getElementById(id)) {
        search.value = "";
        render();
      }
      const entry = document.getElementById(id);
      entry?.scrollIntoView();
    }
    window.addEventListener("hashchange", followLink);
    followLink();
  } catch {
    count.textContent = "Unavailable";
    status.hidden = false;
    status.textContent = "The collection is temporarily unavailable.";
  } finally {
    output.setAttribute("aria-busy", "false");
  }
}
load();
