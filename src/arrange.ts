// Arrange mode (dev only): open the dev server at /?arrange. Drag tiles to reorder them, or click one and press
// Shift+←/→; Save posts the order to the dev server, which rewrites index.html (scripts/order.ts) and the page reloads.
// Not part of the site's bundle: the dev server builds it on request at /__dev/arrange.js.
const menu = document.querySelector<HTMLOListElement>(".menu")!;
const slug = (li: HTMLLIElement) => new URL(li.querySelector("a")!.href).hostname.split(".")[0]!;
const lis = () => [...menu.querySelectorAll<HTMLLIElement>(":scope > .item")];
const saved = lis().map(slug).join();

const css = document.createElement("style");
css.textContent = `
  body.arranging .item { cursor: grab; }
  body.arranging .item a { pointer-events: none; }
  body.arranging .item.dragging { opacity: .35; }
  body.arranging .menu { outline: 1px dashed #ffffff40; outline-offset: 8px; }
  .arrange-bar { position: fixed; left: 50%; top: 8px; translate: -50% 0; z-index: 10; display: flex; gap: 10px; align-items: center;
    padding: 10px 12px 10px 16px; background: #141416f2; border: 1px solid #ffffff2a; border-radius: 6px; box-shadow: 0 20px 50px -20px #000;
    font: 700 .7rem "JetBrains Mono", monospace; letter-spacing: .08em; text-transform: uppercase; color: #f3efe6; }
  .arrange-bar span { color: #9b968c; margin-right: 6px; }
  .arrange-bar b { color: #ffc94a; }
  .arrange-bar button { font: inherit; letter-spacing: inherit; text-transform: inherit; padding: 8px 12px; border-radius: 3px; cursor: pointer;
    background: none; color: inherit; border: 1px solid #ffffff40; }
  .arrange-bar button.save { background: #7df5a6; color: #0b0b0c; border-color: #7df5a6; }
  .arrange-bar button:disabled { opacity: .4; cursor: default; }`;
document.head.append(css);
document.body.classList.add("arranging");

const bar = document.createElement("div");
bar.className = "arrange-bar";
bar.innerHTML = `<span>Arrange: drag tiles, or click one + Shift+←/→</span><b class="status"></b>
  <button class="reset" type="button">Reset</button><button class="save" type="button">Save order</button>`;
document.body.append(bar);
const status = bar.querySelector<HTMLElement>(".status")!;
const save = bar.querySelector<HTMLButtonElement>(".save")!;
const reset = bar.querySelector<HTMLButtonElement>(".reset")!;

const original = lis();
function changed() {
  // keep the numbers counting down from the top, as saving will
  lis().forEach((li, i, all) => (li.querySelector(".num")!.textContent = String(all.length - i).padStart(2, "0")));
  const dirty = lis().map(slug).join() !== saved;
  status.textContent = dirty ? "unsaved" : "";
  save.disabled = reset.disabled = !dirty;
}
changed();

let dragged: HTMLLIElement | null = null;
for (const li of original) {
  li.draggable = true;
  li.querySelectorAll("a, img").forEach((el) => ((el as HTMLElement).draggable = false));
  li.addEventListener("dragstart", (e) => {
    dragged = li;
    li.classList.add("dragging");
    e.dataTransfer!.effectAllowed = "move";
    e.dataTransfer!.setData("text/plain", slug(li));
  });
  li.addEventListener("dragend", () => {
    li.classList.remove("dragging");
    dragged = null;
    changed();
  });
  li.addEventListener("dragover", (e) => {
    if (!dragged || dragged === li) return;
    e.preventDefault();
    // before or after this tile: by the pointer's side in a row of the grid, by its half in a single column
    const r = li.getBoundingClientRect();
    const oneColumn = getComputedStyle(menu).gridTemplateColumns.split(" ").length === 1;
    const after = oneColumn ? e.clientY > r.top + r.height / 2 : e.clientX > r.left + r.width / 2;
    const ref = after ? li.nextElementSibling : li;
    if (ref !== dragged && ref !== dragged.nextElementSibling) menu.insertBefore(dragged, ref);
  });
  li.addEventListener("drop", (e) => e.preventDefault());
  // in arrange mode a click selects instead of playing, and hovering doesn't (the link takes no pointer events):
  // a tile moved by Shift+←/→ slides out from under the pointer and must stay selected
  li.addEventListener("click", () => li.querySelector("a")!.dispatchEvent(new MouseEvent("mouseenter")));
}

window.addEventListener("keydown", (e) => {
  if (!e.shiftKey || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
  const li = menu.querySelector<HTMLLIElement>(".item.on");
  if (!li) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if (e.key === "ArrowLeft" && li.previousElementSibling) menu.insertBefore(li, li.previousElementSibling);
  if (e.key === "ArrowRight" && li.nextElementSibling) menu.insertBefore(li.nextElementSibling, li);
  changed();
}, { capture: true });
// Enter would play the selection: not while arranging
window.addEventListener("keydown", (e) => e.key === "Enter" && e.stopImmediatePropagation(), { capture: true });

reset.addEventListener("click", () => {
  menu.append(...original);
  changed();
});
save.addEventListener("click", async () => {
  save.disabled = true;
  status.textContent = "saving…";
  const res = await fetch("/__dev/order", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(lis().map(slug)) })
    .catch((e: Error) => new Response(e.message, { status: 599 }));
  if (!res.ok) {
    status.textContent = `save failed: ${await res.text()}`;
    save.disabled = false;
    return;
  }
  status.textContent = "saved";
  // the dev server rewrote index.html; load the new page (still in arrange mode)
  setTimeout(() => location.reload(), 300);
});
