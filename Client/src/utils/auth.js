// src/utils/auth.js

// Save token + user info in localStorage
export const saveAuth = ({ token, user }) => {
  localStorage.setItem("token", token);
  localStorage.setItem("role", user.role);
  localStorage.setItem("approved", user.approved ? "true" : "false");
  localStorage.setItem("user", JSON.stringify(user));
};

// Getters
export const getToken = () => localStorage.getItem("token");
export const getRole = () => localStorage.getItem("role");
export const isApproved = () => localStorage.getItem("approved") === "true";
export const getUser = () => {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

// Clear auth data
export const clearAuth = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  localStorage.removeItem("approved");
  localStorage.removeItem("user");
};
