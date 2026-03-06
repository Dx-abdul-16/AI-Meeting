import axios from "axios";

const defaultApiBase = (() => {
  if (typeof window === "undefined") {
    return "http://127.0.0.1:8081/api";
  }
  return `http://${window.location.hostname}:8081/api`;
})();

const normalizeApiBase = (rawValue) => {
  const value = (rawValue || "").trim();
  if (!value) return defaultApiBase;
  try {
    const parsed = new URL(value);
    return parsed.toString().replace(/\/$/, "");
  } catch {
    return defaultApiBase;
  }
};

const API_BASE = normalizeApiBase(import.meta.env.VITE_API_BASE_URL);

const api = axios.create({
  baseURL: API_BASE
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("auth_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      localStorage.removeItem("auth_token");
      localStorage.removeItem("auth_role");
      localStorage.removeItem("auth_name");
      localStorage.removeItem("auth_email");
      if (typeof window !== "undefined" && window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export const loginUser = (payload) => api.post("/auth/login", payload).then((res) => res.data);
export const registerUser = (payload) => api.post("/auth/register", payload).then((res) => res.data);

export const uploadMeeting = (payload) => {
  if (payload instanceof FormData) {
    return api
      .post("/meetings/upload-media", payload, {
        headers: { "Content-Type": "multipart/form-data" }
      })
      .then((res) => res.data);
  }
  return api.post("/meetings/upload", payload).then((res) => res.data);
};
export const fetchMeetings = () => api.get("/meetings").then((res) => res.data);
export const fetchMeeting = (id) => api.get(`/meetings/${id}`).then((res) => res.data);
export const searchMeetings = (q) => api.get(`/meetings/search?q=${encodeURIComponent(q)}`).then((res) => res.data);
export const fetchDashboard = () => api.get("/meetings/dashboard/analytics").then((res) => res.data);
export const askMeeting = (meetingId, question, aiProvider = "openai") =>
  api.post(`/meetings/${meetingId}/chat`, { question, aiProvider }).then((res) => res.data);
export const generateLiveSummary = (payload) =>
  api.post("/meetings/live-summary", payload).then((res) => res.data);
export const generateVoiceOver = (payload) =>
  api.post("/meetings/voice-over", payload).then((res) => res.data);
