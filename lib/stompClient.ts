"use client";

import { Client, IMessage } from "@stomp/stompjs";
import SockJS from "sockjs-client";

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || "/ws";

export type ConnectionStatus = "connecting" | "connected" | "disconnected";

/**
 * Thin wrapper around @stomp/stompjs:
 *  - SockJS transport with ngrok header bypass options
 *  - Automatic reconnection with fixed backoff
 *  - Incoming/Outgoing heartbeats for keep-alive monitoring
 */
export function createStompClient(
  onStatusChange: (status: ConnectionStatus) => void
): Client {
  const client = new Client({
    webSocketFactory: () =>
      new SockJS(WS_URL, null, {
        transportOptions: {
          "xhr-post": { headers: { "ngrok-skip-browser-warning": "true" } },
          "xhr-polling": { headers: { "ngrok-skip-browser-warning": "true" } },
        },
      } as any) as any,
    reconnectDelay: 3000, // retry every 3s if the connection drops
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