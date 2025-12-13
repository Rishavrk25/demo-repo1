import React, { useContext } from "react";
import { useGoogleLogin } from "@react-oauth/google";
import { googleAuth } from "../api.js";
import { UserContext } from "../context/UserContext";
import { Chrome } from "lucide-react";

const GoogleLoginButton = ({ onSuccess }) => {
  const { setUser, setIsLoggedIn } = useContext(UserContext);
  const responseGoogle = async (authResult) => {
    try {
      if (authResult["code"]) {
        const result = await googleAuth(authResult["code"]);
        const { token, user } = result.data;

        // Store in localStorage
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));

        // Update UserContext
        setUser(user);
        setIsLoggedIn(true);
        // Callback for parent component
        if (onSuccess) onSuccess(user);
      }
    } catch (err) {
      console.error("Error while requesting google code", err);
    }
  };

  const googleLogin = useGoogleLogin({
    onSuccess: responseGoogle,
    onError: responseGoogle,
    flow: "auth-code",
  });

  return (
    <button
      type="button"
      onClick={googleLogin}
      className="w-full py-2.5 px-4 rounded-xl font-medium transition-all duration-300 transform active:scale-95 flex items-center justify-center gap-2 bg-white text-slate-600 border border-slate-200 hover:border-pink-200 hover:bg-pink-50/50 hover:text-pink-600"
    >
      <Chrome size={20} className="text-orange-500" />
      <span className="text-sm">Google</span>
    </button>
  );
};

export default GoogleLoginButton;
