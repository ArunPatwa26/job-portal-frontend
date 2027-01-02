import { useEffect } from "react";
import { socket } from "../config/socket";

export default function useSocket(userId) {
  useEffect(() => {
    if (!userId) return;
    if (!socket.connected) socket.connect();
    socket.emit("register", userId);
    return () => {
      // keep connection alive across pages; only disconnect on logout
    };
  }, [userId]);
}