"use client";

import { Client, IMessage } from "@stomp/stompjs";
import SockJS from "sockjs-client";

const WS_URL =
  process.env.NEXT_PUBLIC_WS_URL || "/ws";

export type ConnectionStatus = "connecting" | "connected" | "disconnected";

/**
 * Thin wrapper around @stomp/stompjs configured the way slide 2.3 / 5.1 describe:
 *  - SockJS as the underlying transport (handshake -> Upgrade -> persistent connection,
 *    with an HTTP-based fallback if raw WebSocket is blocked)
 *  - Automatic reconnection with a fixed backoff (stompjs handles the retry loop;
 *    in a larger app you'd typically grow the delay - see slide 5.1 "reconnection
 *    strategy" for the general pattern)
 *  - heartbeatIncoming/heartbeatOutgoing implement the ping/pong keep-alive discussed
 *    on slide 5.1, so a silently-dropped connection is detected quickly
 */
export function createStompClient(
  onStatusChange: (status: ConnectionStatus) => void
): Client {
  const client = new Client({
    webSocketFactory: () => new SockJS(WS_URL) as any,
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
