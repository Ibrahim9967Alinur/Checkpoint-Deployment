// src/api.js

// Base URL of your backend API (update this to your backend server URL or localhost)
const API_BASE_URL = "http://localhost:8000/api"; 

// A helper function to handle API requests
async function request(endpoint, method = "GET", data = null, token = null) {
  const config = {
    method,
    headers: {
      "Content-Type": "application/json",
    },
  };

  // Add token for authentication if available
  if (token) {
    config.headers["Authorization"] = `Bearer ${token}`;
  }

  // Add body data for POST/PUT requests
  if (data) {
    config.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Something went wrong");
    }

    return result;
  } catch (error) {
    console.error("API error:", error.message);
    throw error;
  }
}

/* =====================
   AUTH APIs
===================== */

// Register a new user
export function registerUser(userData) {
  return request("/auth/register", "POST", userData);
}

// Login user
export function loginUser(credentials) {
  return request("/auth/login", "POST", credentials);
}

// Get logged-in user profile
export function getUserProfile(token) {
  return request("/auth/profile", "GET", null, token);
}

/* =====================
   TRANSACTION APIs
===================== */

// Get all transactions
export function getTransactions(token) {
  return request("/transactions", "GET", null, token);
}

// Add a new transaction
export function addTransaction(data, token) {
  return request("/transactions", "POST", data, token);
}

// Delete a transaction
export function deleteTransaction(id, token) {
  return request(`/transactions/${id}`, "DELETE", null, token);
}

// Update a transaction
export function updateTransaction(id, data, token) {
  return request(`/transactions/${id}`, "PUT", data, token);
}

