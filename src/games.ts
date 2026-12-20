// The game list for the /mocks reimaginings (the live index.html is still hand-written HTML).
// Order is the display order.
import breach from "../assets/covers/breach.webp";
import dig from "../assets/covers/dig.webp";
import down from "../assets/covers/down.webp";
import echoes from "../assets/covers/echoes.webp";
import quest from "../assets/covers/quest.webp";
import terraform from "../assets/covers/terraform.webp";
import thrust from "../assets/covers/thrust.webp";
import twelve from "../assets/covers/twelve.webp";

export type Game = {
  slug: string;
  name: string;
  genre: string;
  blurb: string;
  /** plays well on a phone, not just a desktop */
  mobile: boolean;
  cover: string;
  accent: string;
  surface: string;
};

const g = (slug: string, name: string, genre: string, blurb: string, cover: string, accent: string, surface: string, mobile = false): Game =>
  ({ slug, name, genre, blurb, cover, accent, surface, mobile });

export const games: Game[] = [
  g("breach", "Breach.exe", "Deckbuilder", "A 1v1 cyberpunk deckbuilder. Solo against the AI, LAN, or online.", breach, "#7df5a6", "#16241d", true),
  g("echoes", "Echoes", "Action RPG", "Sword, bow, and sorcery in a ruined, hand-inked world.", echoes, "#f0ca95", "#251e19"),
  g("thrust", "Thrust", "Action Shooter", "Pilot a jet-mech through an alien jungle and bring the shards home.", thrust, "#a5e9f5", "#1b232b"),
  g("down", "Down", "Dungeon Crawler", "One hero, a hundred floors. A turn-based crawl in pen and wash.", down, "#f2ce9f", "#25211d"),
  g("twelve", "Twelve", "Metroidvania", "Forge 144 powers and restart the clock that stopped at midnight.", twelve, "#bdc9ff", "#202131"),
  g("terraform", "Terraform", "Survival Craft", "Mine, craft, and heal a shattered planet one chunk at a time.", terraform, "#f5acf2", "#261f2a"),
  g("dig", "Dig", "2D Sandbox", "Mine, craft, and build in a forest with something lurking beneath it.", dig, "#ffbc7b", "#252018"),
  g("quest", "Quest", "Fantasy RTS", "Build a base, channel crystals, and take the quests before your rival.", quest, "#cbdf91", "#20251a"),
];

export const url = (game: Game) => `https://${game.slug}.codybarr.dev/`;
export const platform = (game: Game) => (game.mobile ? "Desktop + mobile" : "Desktop only");
export const pad = (n: number) => String(n).padStart(2, "0");

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
/** tiny tagged template: interpolations are escaped unless they are already `html` results */
export class Html { constructor(readonly s: string) {} toString() { return this.s; } }
export const html = (parts: TemplateStringsArray, ...vals: unknown[]) =>
  new Html(parts.reduce((out, p, i) => out + p + (i < vals.length ? fmt(vals[i]) : ""), ""));
const fmt = (v: unknown): string => (v instanceof Html ? v.s : Array.isArray(v) ? v.map(fmt).join("") : v == null || v === false ? "" : esc(String(v)));

export const ICON = {
  desktop: html`<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="1.5" y="2.5" width="13" height="8.5" rx="1"/><path d="M5.5 13.5h5M8 11v2.5"/></svg>`,
  phone: html`<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="4.5" y="1.5" width="7" height="13" rx="1.2"/><path d="M7 12.2h2"/></svg>`,
};
export const platformIcons = (game: Game) => html`${ICON.desktop}${game.mobile ? ICON.phone : ""}`;
