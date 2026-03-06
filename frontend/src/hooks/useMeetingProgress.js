import { useEffect, useState } from "react";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";

export function useMeetingProgress() {
  const [progress, setProgress] = useState("idle");
  const [liveSummary, setLiveSummary] = useState("");

  useEffect(() => {
    const defaultSocketUrl =
      typeof window === "undefined"
        ? "http://127.0.0.1:8081/ws-progress"
        : `http://${window.location.hostname}:8081/ws-progress`;

    const rawWsUrl = (import.meta.env.VITE_WS_URL || "").trim();
    let socketUrl = defaultSocketUrl;
    if (rawWsUrl) {
      try {
        socketUrl = new URL(rawWsUrl).toString().replace(/\/$/, "");
      } catch {
        socketUrl = defaultSocketUrl;
      }
    }

    const client = new Client({
      webSocketFactory: () => new SockJS(socketUrl),
      reconnectDelay: 3000,
      onConnect: () => {
        client.subscribe("/topic/meeting-progress", (message) => {
          setProgress(message.body);
        });
        client.subscribe("/topic/live-summary", (message) => {
          setLiveSummary(message.body);
        });
      }
    });

    client.activate();

    return () => {
      client.deactivate();
    };
  }, []);

  return { progress, liveSummary };
}
