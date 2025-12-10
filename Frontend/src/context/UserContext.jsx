import { createContext, useState, useEffect } from "react";
import { googleLogout } from "@react-oauth/google";
import { useNavigate } from "react-router-dom";

export const UserContext = createContext();

export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const [userPreferences, setUserPreferences] = useState({
    currency: "INR",
    language: "en",
    theme: "light",
  });

  // Database-fetched data
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [orderHistory, setOrderHistory] = useState([]);

  // Loading states
  const [isLoadingUserData, setIsLoadingUserData] = useState(false);

  // Initialize user from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (storedToken && storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        setUser(userData);
        setIsLoggedIn(true);
      } catch (error) {
        console.error("Error parsing stored user:", error);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }
    }
  }, []);

  // Fetch user data from database when user logs in
  useEffect(() => {
    if (isLoggedIn && user?.email) {
      fetchUserData(user.email);
    }
  }, [isLoggedIn, user?.email]);

  const fetchUserData = async (userEmail) => {
    setIsLoadingUserData(true);
    try {
      // Use query parameter instead of path parameter to avoid URL encoding issues
      const response = await fetch(
        `http://localhost:8080/users/data?email=${encodeURIComponent(
          userEmail
        )}`
      );
      if (!response.ok) {
        console.warn(`Failed to fetch user data: ${response.status}`);
        throw new Error("Failed to fetch user data");
      }

      const data = await response.json();
      setSavedAddresses(data.savedAddresses || []);
      setWishlist(data.wishlist || []);
      setOrderHistory(data.orderHistory || []);
    } catch (error) {
      console.error("Error fetching user data:", error);
      // Initialize with empty arrays if fetch fails
      setSavedAddresses([]);
      setWishlist([]);
      setOrderHistory([]);
    } finally {
      setIsLoadingUserData(false);
    }
  };

  const logout = () => {
    googleLogout();
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setIsLoggedIn(false);
    setSavedAddresses([]);
    setWishlist([]);
    setOrderHistory([]);
  };

  return (
    <UserContext.Provider
      value={{
        user,
        setUser,
        isLoggedIn,
        setIsLoggedIn,
        userPreferences,
        setUserPreferences,
        savedAddresses,
        setSavedAddresses,
        wishlist,
        setWishlist,
        orderHistory,
        setOrderHistory,
        isLoadingUserData,
        logout,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}
