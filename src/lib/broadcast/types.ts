export type Dialect = "cantonese" | "hokkien";
export type Channel = "news" | "stories" | "family";

export interface SourceItem {
  title: string;
  summary?: string;
  /** advisory items (weather/health/scam) must not be embellished */
  advisory?: boolean;
  /** "message" = a private family note to one listener; otherwise a public
   *  broadcast. Changes how the script addresses the listener. */
  kind?: "news" | "message";
  /** For a family message: who it's from and who it's for (the listener). */
  fromName?: string;
  toName?: string;
}

export interface DialectScript {
  title: string;
  scriptChinese: string;
  scriptEnglish: string;
}

export interface Broadcast extends DialectScript {
  id: string;
  channel: Channel;
  dialect: Dialect;
  audioUrl?: string;
  createdAt: string; // ISO
}

/** ~60s spoken ≈ 150 Chinese characters. Prompts must enforce this cap. */
export const MAX_SCRIPT_CHARS = 150;

export const DIALECT_LABEL: Record<Dialect, string> = {
  cantonese: "Cantonese 广东话",
  hokkien: "Hokkien 福建话",
};
