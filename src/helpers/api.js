import axios from "axios";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URI || 'http://localhost:3001',
});

const handleLogout = () => {
  localStorage.removeItem("user_data");
  localStorage.removeItem("accessToken");
  window.location.replace("/");
};

// Add authorization header to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error?.response?.data?.message;

    if (message === "Invalid or expired token.") {
      handleLogout();
    }

    return Promise.reject(error);
  }
);

export default api;
