"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Client } from "@stomp/stompjs";
import { createStompClient, ConnectionStatus } from "@/lib/stompClient";
import { uploadFile } from "@/lib/api";
import type { ChatMessage } from "@/lib/types";
import EmojiPicker from "@/components/EmojiPicker";
import StickerTray from "@/components/StickerTray";
import InviteModal from "@/components/InviteModal";
import MessageContent from "@/components/MessageContent";

const AVATAR_COLORS = [
  "bg-setec",
  "bg-emerald-600",
  "bg-teal-600",
  "bg-green-700",
  "bg-lime-700",
];

function colorForName(name: string) {
  const idx = name
    .split("")
    .reduce((acc, c) => acc + c.charCodeAt(0), 0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx];
}

export default function ChatRoom() {
  const [username, setUsername] = useState("");
  const [joined, setJoined] = useState(false);
  const [status, setStatus] = useState<ConnectionStatus>("connecting");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [showEmoji, setShowEmoji] = useState(false);
  const [showStickers, setShowStickers] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [uploading, setUploading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const clientRef = useRef<Client | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const client = createStompClient(setStatus);
    client.onConnect = () => {
      setStatus("connected");
      client.subscribe("/topic/public", (message) => {
        const body: ChatMessage = JSON.parse(message.body);
        setMessages((prev) => [...prev, body]);
      });
    };
    client.activate();
    clientRef.current = client;

    return () => {
      client.deactivate();
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleJoin = useCallback(() => {
    const name = username.trim();
    if (!name || !clientRef.current) return;
    clientRef.current.publish({
      destination: "/app/chat.join",
      body: JSON.stringify({ sender: name, type: "JOIN" }),
    });
    setJoined(true);
  }, [username]);

  const handleSend = useCallback(() => {
    const text = draft.trim();
    if (!text || !clientRef.current) return;
    clientRef.current.publish({
      destination: "/app/chat.send",
      body: JSON.stringify({ sender: username, content: text, type: "CHAT" }),
    });
    setDraft("");
  }, [draft, username]);

  const handleSendSticker = useCallback(
    (sticker: string) => {
      if (!clientRef.current) return;
      clientRef.current.publish({
        destination: "/app/chat.send",
        body: JSON.stringify({ sender: username, content: sticker, type: "STICKER" }),
      });
      setShowStickers(false);
    },
    [username]
  );

  const handleFilePicked = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file || !clientRef.current) return;

      setUploading(true);
      try {
        const uploaded = await uploadFile(file);
        const type = uploaded.fileType?.startsWith("image/")
          ? "IMAGE"
          : uploaded.fileType?.startsWith("video/")
          ? "VIDEO"
          : "FILE";

        clientRef.current.publish({
          destination: "/app/chat.send",
          body: JSON.stringify({
            sender: username,
            type,
            fileUrl: uploaded.url,
            fileName: uploaded.fileName,
            fileType: uploaded.fileType,
            fileSize: uploaded.fileSize,
          }),
        });
      } catch (err) {
        console.error(err);
        alert("Upload failed. Is the backend running?");
      } finally {
        setUploading(false);
      }
    },
    [username]
  );

  if (!joined) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-4">
        <div className="w-full max-w-sm rounded-2xl border border-setec-light bg-white p-6 sm:p-8 shadow-sm">
          <h2 className="mb-1 text-xl font-bold text-neutral-900">
            Join the room
          </h2>
          <p className="mb-6 text-sm text-neutral-500">
            Open this page in another tab to see messages arrive live.
          </p>
          <input
            className="mb-4 w-full rounded-lg border border-neutral-200 px-4 py-2.5 text-sm outline-none focus:border-setec focus:ring-2 focus:ring-setec-light"
            placeholder="Your name"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleJoin()}
            autoFocus
          />
          <button
            onClick={handleJoin}
            disabled={!username.trim() || status !== "connected"}
            className="w-full rounded-lg bg-setec px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-setec-dark disabled:cursor-not-allowed disabled:opacity-40"
          >
            {status === "connected" ? "Join Chat" : "Connecting..."}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex h-[80vh] sm:h-[75vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-setec-light bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-setec-light bg-setec-light px-3 sm:px-5 py-3">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <span
            className={`h-2.5 w-2.5 flex-shrink-0 rounded-full ${
              status === "connected"
                ? "bg-green-500"
                : status === "connecting"
                ? "bg-amber-400"
                : "bg-red-500"
            }`}
          />
          <span className="truncate text-xs sm:text-sm font-medium text-neutral-700">
            {status === "connected"
              ? "Live"
              : status === "connecting"
              ? "Connecting..."
              : "Disconnected"}
          </span>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <span className="hidden sm:inline text-sm text-neutral-500 truncate max-w-[150px]">
            Signed in as <span className="font-semibold text-setec-dark">{username}</span>
          </span>
          <button
            onClick={() => setShowInvite(true)}
            title="Invite via QR code"
            className="flex items-center gap-1.5 rounded-full border border-setec bg-white px-2.5 sm:px-3 py-1 sm:py-1.5 text-xs font-semibold text-setec-dark transition hover:bg-setec-light"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <path d="M14 14h3v3h-3zM19 14h2v2h-2zM14 19h2v2h-2zM19 19h2v2h-2z" />
            </svg>
            <span className="hidden sm:inline">Invite</span>
          </button>
        </div>
      </div>

      {showInvite && <InviteModal onClose={() => setShowInvite(false)} />}

      {/* Message list */}
      <div className="flex-1 space-y-3 overflow-y-auto px-3 sm:px-5 py-4">
        {messages.map((m, i) => {
          if (m.type === "JOIN" || m.type === "LEAVE") {
            return (
              <div key={i} className="text-center text-xs text-neutral-400">
                {m.sender} {m.type === "JOIN" ? "joined the chat" : "left the chat"}
              </div>
            );
          }

          const isOwn = m.sender === username;
          const isSticker = m.type === "STICKER";

          return (
            <div key={i} className={`flex gap-2 ${isOwn ? "flex-row-reverse" : ""}`}>
              <div
                className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${colorForName(
                  m.sender
                )}`}
              >
                {m.sender.slice(0, 1).toUpperCase()}
              </div>

              {isSticker ? (
                <div className="max-w-[85%] sm:max-w-[70%]">
                  {!isOwn && (
                    <div className="mb-0.5 text-xs font-semibold text-setec-dark">{m.sender}</div>
                  )}
                  <MessageContent message={m} isOwn={isOwn} />
                </div>
              ) : (
                <div
                  className={`max-w-[85%] sm:max-w-[70%] rounded-2xl px-3.5 sm:px-4 py-2 text-sm ${
                    isOwn ? "bg-setec text-white" : "bg-neutral-100 text-neutral-800"
                  }`}
                >
                  {!isOwn && (
                    <div className="mb-0.5 text-xs font-semibold text-setec-dark">{m.sender}</div>
                  )}
                  <MessageContent message={m} isOwn={isOwn} />
                </div>
              )}
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      <div className="relative border-t border-setec-light px-2 sm:px-4 py-2 sm:py-3">
        {showEmoji && (
          <EmojiPicker
            onSelect={(e) => setDraft((d) => d + e)}
            onClose={() => setShowEmoji(false)}
          />
        )}
        {showStickers && (
          <StickerTray onSelect={handleSendSticker} onClose={() => setShowStickers(false)} />
        )}

        <div className="flex items-center gap-1 sm:gap-1.5">
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleFilePicked}
            accept="image/*,video/*,.pdf,.doc,.docx,.zip,.txt,.csv,.xlsx"
          />

          <button
            type="button"
            title="Attach a file"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="flex h-8 w-8 sm:h-9 sm:w-9 flex-shrink-0 items-center justify-center rounded-full text-neutral-500 transition hover:bg-setec-light hover:text-setec-dark disabled:opacity-40"
          >
            {uploading ? (
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21.44 11.05l-9.19 9.19a5 5 0 01-7.07-7.07l9.19-9.19a3.5 3.5 0 014.95 4.95l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>

          <button
            type="button"
            title="Stickers"
            onClick={() => { setShowStickers((v) => !v); setShowEmoji(false); }}
            className="flex h-8 w-8 sm:h-9 sm:w-9 flex-shrink-0 items-center justify-center rounded-full text-base sm:text-lg transition hover:bg-setec-light"
          >
            🎉
          </button>

          <button
            type="button"
            title="Emoji"
            onClick={() => { setShowEmoji((v) => !v); setShowStickers(false); }}
            className="flex h-8 w-8 sm:h-9 sm:w-9 flex-shrink-0 items-center justify-center rounded-full text-base sm:text-lg transition hover:bg-setec-light"
          >
            😊
          </button>

          <input
            className="min-w-0 flex-1 rounded-full border border-neutral-200 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm outline-none focus:border-setec focus:ring-2 focus:ring-setec-light"
            placeholder="Type a message..."
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
          />

          <button
            onClick={handleSend}
            disabled={!draft.trim() || status !== "connected"}
            className="flex h-8 sm:h-auto min-w-[36px] sm:min-w-0 flex-shrink-0 items-center justify-center rounded-full bg-setec px-2.5 sm:px-5 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold text-white transition hover:bg-setec-dark disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span className="hidden sm:inline">Send</span>
            <svg viewBox="0 0 24 24" className="h-4 w-4 sm:hidden" fill="currentColor">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}