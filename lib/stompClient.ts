"use client";

import { Client, IMessage } from "@stomp/stompjs";
import SockJS from "sockjs-client";

// Get base URL from env or fallback to local rewrite path
const BASE_WS_URL = process.env.NEXT_PUBLIC_WS_URL || "/ws";

// Append ngrok bypass query parameter if connecting directly to an ngrok URL
const getWsUrl = (url: string) => {
  if (url.includes("ngrok-free.app") || url.includes("ngrok.io")) {
    const separator = url.includes("?") ? "&" : "?";
    return `${url}${separator}ngrok-skip-browser-warning=true`;
  }
  return url;
};

export type ConnectionStatus = "connecting" | "connected" | "disconnected";

/**
 * Thin wrapper around @stomp/stompjs:
 *  - SockJS transport with automatic ngrok warning bypass via query parameter
 *  - Automatic reconnection with fixed backoff
 *  - Incoming/Outgoing heartbeats for keep-alive monitoring
 */
export function createStompClient(
  onStatusChange: (status: ConnectionStatus) => void
): Client {
  const targetUrl = getWsUrl(BASE_WS_URL);

  const client = new Client({
    webSocketFactory: () =>
      new SockJS(targetUrl, null, {
        transportOptions: {
          "xhr-post": { headers: { "ngrok-skip-browser-warning": "true" } },
          "xhr-polling": { headers: { "ngrok-skip-browser-warning": "true" } },
        },
      } as any) as any,
    reconnectDelay: 3000, // retry every 3s if connection drops
    heartbeatIncoming: 4000,
    heartbeatOutgoing: 4000,
    onConnect: () => onStatusChange("connected"),
    onDisconnect: () => onStatusChange("disconnected"),
    onWebSocketClose: () => onStatusChange("disconnected"),
    onStompError: (frame) => {
      console.error("STOMP error:", frame.headers["message"], frame.body);
    },
  });

  return client;
}

export type { IMessage };