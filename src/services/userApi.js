import axios from "axios";
import config from "../config/config";

const API_ROOT = config.API_BASE_URL.replace(/\/+$/, "");
const BASE = `${API_ROOT}/api/users`;

/* Auth */
export const loginUser = (email, password) =>
  axios.post(`${BASE}/login`, { email, password });

export const registerUser = (payload) =>
  axios.post(`${BASE}/register`, payload);

export const registerRecruiter = (payload) =>
  axios.post(`${BASE}/register-recruiter`, payload);

/* Profile */
export const getUserById = (id) => axios.get(`${BASE}/${id}`);

export const getPublicProfile = (id, viewerId) =>
  axios.get(`${BASE}/${id}/public`, {
    params: viewerId ? { viewerId } : {},
  });

export const getAllUsers = (params) => axios.get(`${BASE}/`, { params });

export const fillUserProfile = (id, payload) =>
  axios.put(`${BASE}/fill-profile/${id}`, payload);

export const updateProfilePicture = (id, file) => {
  const fd = new FormData();
  fd.append("profilePicture", file);
  return axios.post(`${BASE}/upload/profile-picture/${id}`, fd, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const uploadResume = (id, file) => {
  const fd = new FormData();
  fd.append("resume", file);
  return axios.post(`${BASE}/upload/resume/${id}`, fd, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const updatePrivacy = (id, payload) =>
  axios.put(`${BASE}/${id}/privacy`, payload);

export const updatePreferences = (id, payload) =>
  axios.put(`${BASE}/${id}/preferences`, payload);

/* Networking */
export const sendConnectionRequest = (userId, targetId) =>
  axios.post(`${BASE}/${userId}/connect/${targetId}`);

export const respondConnectionRequest = (userId, requestId, action) =>
  axios.post(`${BASE}/${userId}/connection-request/${requestId}`, {
    action,
  });

export const removeConnection = (userId, targetId) =>
  axios.delete(`${BASE}/${userId}/connect/${targetId}`);

export const toggleFollow = (userId, targetId) =>
  axios.post(`${BASE}/${userId}/follow/${targetId}`);

export const recordProfileView = (targetId, viewerId) =>
  axios.post(`${BASE}/${targetId}/view/${viewerId}`);

export const blockUser = (userId, targetId) =>
  axios.post(`${BASE}/${userId}/block/${targetId}`);

export const unblockUser = (userId, targetId) =>
  axios.delete(`${BASE}/${userId}/block/${targetId}`);

/* Delete */
export const deleteUserAccount = (id) =>
  axios.delete(`${BASE}/delete/${id}`);