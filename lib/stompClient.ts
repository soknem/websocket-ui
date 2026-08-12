"use client";

import { Client, IMessage } from "@stomp/stompjs";
import SockJS from "sockjs-client";

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || "/ws";

export type ConnectionStatus = "connecting" | "connected" | "disconnected";

export function createStompClient(
  onStatusChange: (status: ConnectionStatus) => void
): Client {
  const client = new Client({
    webSocketFactory: () =>
      new SockJS(WS_URL, null, {
        // Pass headers directly to transport options
        transportOptions: {
          "xhr-streaming": { headers: { "ngrok-skip-browser-warning": "69420" } },
          "xhr-polling": { headers: { "ngrok-skip-browser-warning": "69420" } },
          "iframe": { headers: { "ngrok-skip-browser-warning": "69420" } },
        },
      } as any) as any,
    reconnectDelay: 3000,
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