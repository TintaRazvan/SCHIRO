
import { useEffect, useState } from "react";
import { Client } from "@stomp/stompjs";

export interface StatusUpdateMessage {
  type: "SLOPE" | "LIFT";
  itemId: number;
  status: string;
  description: string | null;
  timestamp: string;
}

export function useStatusUpdates() {
  const [lastUpdate, setLastUpdate] =
    useState<StatusUpdateMessage | null>(null);

  useEffect(() => {
    const client = new Client({
      brokerURL: "ws://localhost:8080/ws",
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,

      onConnect: () => {
        console.log("Conectat la WebSocket");

        client.subscribe("/topic/status-updates", (message) => {
          try {
            const update: StatusUpdateMessage = JSON.parse(message.body);
            setLastUpdate(update);
          } catch (error) {
            console.error("Eroare la citirea mesajului WebSocket:", error);
          }
        });
      },

      onStompError: (frame) => {
        console.error("Eroare STOMP:", frame.headers["message"]);
      },

      onWebSocketError: (error) => {
        console.error("Eroare WebSocket:", error);
      },
    });

    client.activate();

    return () => {
      client.deactivate();
    };
  }, []);

  return lastUpdate;
}
