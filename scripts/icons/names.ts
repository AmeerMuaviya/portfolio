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

/** One solid in one tone. Every icon is a few of these. */
export type Part = {
  tone: number;
  /** x, y, z and how open the spot is to the air, as 16 bit numbers. */
  points: Int16Array<ArrayBuffer>;
  /** Direction the surface faces, and how much of the light reaches it. */
  facing: Int8Array<ArrayBuffer>;
  faces: Uint16Array<ArrayBuffer> | Uint32Array<ArrayBuffer>;
};
