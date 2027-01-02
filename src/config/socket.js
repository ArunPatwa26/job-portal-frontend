import { io } from "socket.io-client";
import config from "./config";

// Derive socket URL from API base URL (strip /api if present)
const SOCKET_URL = config.API_BASE_URL.replace(/\/api\/?$/, "");

export const socket = io(SOCKET_URL, {
  autoConnect: false, // connect manually after login
  transports: ["websocket", "polling"],
});