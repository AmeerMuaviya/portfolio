import styles from "./Icon.module.css";

export type IconName =
  | "bag"
  | "briefcase"
  | "browser"
  | "bubbles"
  | "cap"
  | "check"
  | "clock"
  | "cloud"
  | "copy"
  | "database"
  | "document"
  | "download"
  | "envelope"
  | "eraser"
  | "gear"
  | "github"
  | "glasses"
  | "globe"
  | "house"
  | "key"
  | "laptop"
  | "linkedin"
  | "padlock"
  | "pages"
  | "pen"
  | "pencil"
  | "phone"
  | "pie"
  | "pin"
  | "plane"
  | "plug"
  | "server"
  | "whatsapp";

export type IconSize = "sm" | "md" | "term" | "card" | "lg";

type Tone = "paper" | "ink";

type Props = {
  name: IconName;
  /** "ink" for white buttons, where a paper icon would not show. */
  tone?: Tone;
  /** Display size bucket so the browser picks the right image width. */
  size?: IconSize;
  /** Eagerly load icons visible on first paint (nav and hero). */
  eager?: boolean;
  /** Hidden preload copy (e.g. tick behind Copy email) so state swaps have no blank frame. */
  preload?: boolean;
  className?: string;
};

const WIDTHS: Record<IconName, readonly number[]> = {
  briefcase: [96, 192, 384],
  glasses: [96, 192, 384],
  bubbles: [96, 192, 384],
  laptop: [96, 192, 384],
  server: [96, 192, 384],
  browser: [96, 192, 384],
  database: [96, 192, 384],
  cloud: [96, 192, 384],
  plug: [96, 192, 384],
  padlock: [96, 192, 384],
  cap: [96, 192, 384],
  pen: [192, 384],
  key: [192, 384],
  globe: [192, 384],
  pages: [192, 384],
  house: [192, 384],
  gear: [192, 384],
  bag: [192, 384],
  pie: [192, 384],
  clock: [96, 192],
  pin: [96, 192],
  phone: [96, 192],
  check: [96],
  copy: [96],
  document: [96],
  download: [96],
  envelope: [96],
  eraser: [96],
  github: [96],
  linkedin: [96],
  pencil: [96],
  plane: [96],
  whatsapp: [96],
};

const INK_ONLY_96 = new Set<IconName>(["briefcase", "copy", "check", "plane"]);

const SIZES: Record<IconSize, string> = {
  sm: "39px",
  md: "60px",
  term: "(max-width: 860px) 66px, 8vw",
  card: "(max-width: 860px) 110px, (min-width: 1750px) 182px, 10.5vw",
  lg: "(max-width: 640px) 80px, (min-width: 1700px) 208px, 12vw",
};

/** A pre-rendered 3D solid. Decoration only: the words beside it say what it is. */
export function Icon({ name, tone = "paper", size = "sm", eager = false, preload = false, className }: Props) {
  const actualTone: Tone = tone === "ink" && INK_ONLY_96.has(name) ? "ink" : "paper";
  const widths = actualTone === "ink" ? [96] : WIDTHS[name];
  const baseWidth = widths[0];
  const src = `/icons/${name}-${actualTone}-${baseWidth}.webp`;
  const srcSet = widths.map((w) => `/icons/${name}-${actualTone}-${w}.webp ${w}w`).join(", ");
  const classes = [styles.icon, preload && styles.preload, className].filter(Boolean).join(" ");

  return (
    <img
      src={src}
      srcSet={srcSet}
      sizes={SIZES[size]}
      width={baseWidth}
      height={baseWidth}
      alt=""
      aria-hidden="true"
      decoding="async"
      loading={eager ? undefined : "lazy"}
      className={classes}
    />
  );
}
