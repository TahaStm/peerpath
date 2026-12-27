import axios from "axios";

// Also used for the chat socket and uploaded files
export const SERVER_URL = "http://localhost:5000";

const api = axios.create({
    baseURL: `${SERVER_URL}/api`,
    headers: {
        "Content-Type": "application/json",
    },
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("peerpath_token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem("peerpath_token");
            localStorage.removeItem("peerpath_user");
        }
        return Promise.reject(error);
    }
);

export default api;
