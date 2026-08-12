export type MessageType =
  | "JOIN"
  | "LEAVE"
  | "CHAT"
  | "IMAGE"
  | "VIDEO"
  | "FILE"
  | "STICKER";

export interface ChatMessage {
  sender: string;
  content: string | null;
  type: MessageType;
  timestamp?: string;
  fileUrl?: string;
  fileName?: string;
  fileType?: string;
  fileSize?: number;
}
