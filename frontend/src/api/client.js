import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const api = axios.create({ baseURL: API, timeout: 60000 });

export const fetchFactories = () => api.get("/factories").then((r) => r.data);
export const fetchState = () => api.get("/state").then((r) => r.data);
export const fetchLogs = (limit = 20) => api.get(`/logs?limit=${limit}`).then((r) => r.data);
export const fetchActivity = (limit = 10) => api.get(`/activity?limit=${limit}`).then((r) => r.data);
export const fetchObjectives = () => api.get("/objectives").then((r) => r.data);
export const postAction = (action) => api.post("/simulation/action", { action }).then((r) => r.data);
export const getImageStatus = (id) => api.get(`/factories/${id}/image-status`).then((r) => r.data);
export const generateImage = (id) => api.post(`/factories/${id}/generate-image`).then((r) => r.data);
export const factoryImageUrl = (id) => `${API}/factories/${id}/image`;
