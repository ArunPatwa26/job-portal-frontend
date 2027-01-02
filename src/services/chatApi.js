import axios from "axios";
import config from "../config/config";

const API_ROOT = config.API_BASE_URL.replace(/\/+$/, "");
const BASE = `${API_ROOT}/api/chat`;

export const getOrCreateConversation = (userId, recipientId) =>
  axios.post(`${BASE}/conversations`, { userId, recipientId });

export const getConversations = (userId) =>
  axios.get(`${BASE}/conversations/${userId}`);

export const getMessages = (conversationId) =>
  axios.get(`${BASE}/messages/${conversationId}`);

export const sendMessage = (conversationId, senderId, text, attachment = null) =>
  axios.post(`${BASE}/messages`, { conversationId, senderId, text, attachment });

export const markAsRead = (conversationId, userId) =>
  axios.post(`${BASE}/read`, { conversationId, userId });

export const getUnreadCount = (userId) =>
  axios.get(`${BASE}/unread/${userId}`);

export const searchUsers = (q, exclude) => {
  const params = { q: (q || "").trim() };
  if (exclude && /^[0-9a-fA-F]{24}$/.test(exclude)) {
    params.exclude = exclude;
  }
  return axios.get(`${BASE}/users/search`, { params });
};

// ✅ NEW: dedicated chat file upload
export const uploadChatFile = (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return axios.post(`${BASE}/upload`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};