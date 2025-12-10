import React, { useContext } from "react";
import { useGoogleLogin } from "@react-oauth/google";
import { googleAuth } from "../api.js";
import { UserContext } from "../context/UserContext";
import { Chrome } from "lucide-react";
import { useNavigate } from "react-router-dom";

const GoogleLoginButton = ({ onSuccess }) => {
  const { setUser, setIsLoggedIn } = useContext(UserContext);
  const navigate = useNavigate();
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
        navigate("/");
        // Callback for parent component
        if (onSuccess) onSuccess();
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
  const Button = ({
    children,
    onClick,
    variant = "primary",
    className = "",
    type = "button",
    icon: Icon,
  }) => {
    // Reduced py-3 to py-2.5 for tighter height
    const baseStyle =
      "w-full py-2.5 px-4 rounded-xl font-medium transition-all duration-300 transform active:scale-95 flex items-center justify-center gap-2 relative overflow-hidden group";

    const variants = {
      primary:
        "bg-gradient-to-r from-pink-500 to-violet-600 text-white shadow-lg shadow-pink-500/30 hover:shadow-pink-500/50 hover:-translate-y-0.5",
      secondary:
        "bg-white text-slate-600 border border-slate-200 hover:border-pink-200 hover:bg-pink-50/50 hover:text-pink-600",
      ghost: "bg-transparent text-pink-500 hover:bg-pink-50",
    };

    return (
      <button
        type={type}
        onClick={onClick}
        className={`${baseStyle} ${variants[variant]} ${className}`}
      >
        {/* Shine effect for primary button */}
        {variant === "primary" && (
          <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent z-10" />
        )}
        {children}
        {Icon && (
          <Icon
            size={18}
            className={
              variant === "primary"
                ? "group-hover:translate-x-1 transition-transform"
                : ""
            }
          />
        )}
      </button>
    );
  };

  return (
    <Button variant="secondary" onClick={googleLogin}>
      <Chrome size={20} className="text-orange-500" />
      <span className="text-sm" >
        Google
      </span>
    </Button>
  );
};

export default GoogleLoginButton;
