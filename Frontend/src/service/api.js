
import axios from "axios";
import { STATUS_CODES } from "../enums/statusCode";
import secureLocalStorage from "react-secure-storage";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
  
});

api.interceptors.request.use(
  (config) => {
    const token =secureLocalStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,

  (error) => {
    const status = error.response?.status;

    if (status === STATUS_CODES.UNAUTHORIZED) {
      secureLocalStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/";
    } else if (status === STATUS_CODES.FORBIDDEN) {
      console.error("Access denied. You don't have permission.");
    } else if (status === STATUS_CODES.NOT_FOUND) {
      console.error("Requested resource not found.");
    } else if (status === STATUS_CODES.INTERNAL_SERVER_ERROR) {
      console.error("Internal server error. Please try again later.");
    } else if (!error.response) {
      console.error("Network error. Please check your connection.");
    }

    return Promise.reject(error);
  },
);

export default api;
