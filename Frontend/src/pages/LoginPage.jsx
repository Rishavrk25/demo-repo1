import React, { useState, useContext } from "react";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  Heart,
  ArrowRight,
  ArrowLeft,
  Github,
  User,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import GoogleLoginButton from "../components/GoogleLoginButton";
import { UserContext } from "../context/UserContext";
import { API_BASE_URL } from "../config/api.config";

// Simple implementation of a "Button" component for consistency
const Button = ({
  children,
  onClick,
  variant = "primary",
  className = "",
  type = "button",
  icon,
  disabled = false,
}) => {
  // Reduced py-3 to py-2.5 for tighter height
  const baseStyle =
    "w-full py-2.5 px-4 rounded-xl font-medium transition-all duration-300 transform active:scale-95 flex items-center justify-center gap-2 relative overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed";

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
      disabled={disabled}
      className={`${baseStyle} ${variants[variant]} ${className}`}
    >
      {/* Shine effect for primary button */}
      {variant === "primary" && (
        <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent z-10" />
      )}
      {children}
      {icon
        ? React.createElement(icon, {
            size: 18,
            className:
              variant === "primary"
                ? "group-hover:translate-x-1 transition-transform"
                : "",
          })
        : null}
    </button>
  );
};

// Input Field Component with floating icon and focus effects
const InputField = ({
  label,
  type,
  placeholder,
  icon,
  value,
  onChange,
  isPassword = false,
  onTogglePassword,
  showPassword,
  error,
}) => (
  <div className="space-y-1">
    <label className="text-xs font-medium text-slate-600 ml-1">{label}</label>
    <div className="relative group">
      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-pink-500 transition-colors duration-300">
        {icon ? React.createElement(icon, { size: 18 }) : null}
      </div>
      {/* Reduced padding py-3 -> py-2.5 */}
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full bg-slate-50 border ${
          error ? "border-red-500" : "border-slate-200"
        } text-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-sm outline-none focus:border-pink-500 focus:ring-4 focus:ring-pink-500/10 transition-all duration-300 placeholder:text-slate-400`}
      />
      {isPassword && (
        <button
          type="button"
          onClick={onTogglePassword}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-pink-500 transition-colors"
        >
          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      )}
    </div>
    {error && <p className="text-xs text-red-500 ml-1">{error}</p>}
  </div>
);

export default function LoginPage() {
  const navigate = useNavigate();
  const { setUser, setIsLoggedIn } = useContext(UserContext);

  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isAdminLogin, setIsAdminLogin] = useState(false);

  const [shapes] = useState(() =>
    Array.from({ length: 6 }).map((_, i) => ({
      id: i,
      size: Math.random() * 100 + 50,
      left: Math.random() * 100,
      top: Math.random() * 100,
      animationDuration: Math.random() * 20 + 10,
      delay: Math.random() * 5,
    }))
  );

  const validateForm = () => {
    const newErrors = {};

    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Invalid email format";
    }

    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (!isLogin && !name.trim()) {
      newErrors.name = "Name is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");
    setSuccessMessage("");

    if (!validateForm()) return;

    setIsLoading(true);

    try {
      const endpoint = isAdminLogin ? "/admin/login" : isLogin ? "/auth/login" : "/auth/signup";
      const payload = isAdminLogin ? { email, password } : isLogin ? { email, password } : { name, email, password };

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        setApiError(data.message || "Authentication failed");
        setIsLoading(false);
        return;
      }

      // Store token and user data
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      // Debug log
      // console.log("Auth response user:", data.user);
      // console.log("Picture URL:", data.user?.picture);

      // Update UserContext
      setUser(data.user);
      setIsLoggedIn(true);

      // If signup, toggle to login mode. If login, redirect to home
      if (!isLogin) {
        // After signup, toggle to login form
        setIsLogin(true);
        setApiError("");
        setErrors({});
        setName("");
        setEmail("");
        setPassword("");
        setIsLoading(false);
        setSuccessMessage("Account created successfully. Please log in.");
      } else {
        setSuccessMessage("Logged in successfully.");
        const dest =
          isAdminLogin && data.user?.role === "admin" ? "/admin" : "/";
        if (isAdminLogin && data.user?.role !== "admin") {
          setApiError("This account is not an admin.");
        }
        setTimeout(() => navigate(dest), 500);
      }
    } catch (error) {
      console.error("Auth error:", error);
      setApiError("Network error. Please try again.");
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setApiError("");
    setErrors({});
    setName("");
    setEmail("");
    setPassword("");
    setSuccessMessage("");
  };

  return (
    <div className="min-h-screen bg-slate-50 relative overflow-hidden flex items-center justify-center p-4 font-sans">
      {/* Dynamic Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 animate-gradient-xy"></div>

      {/* Animated Floating Blobs */}
      {shapes.map((shape) => (
        <div
          key={shape.id}
          className="absolute rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"
          style={{
            backgroundColor: ["#F9A8D4", "#C4B5FD", "#A5B4FC"][shape.id % 3],
            width: shape.size,
            height: shape.size,
            left: `${shape.left}%`,
            top: `${shape.top}%`,
            animationDuration: `${shape.animationDuration}s`,
            animationDelay: `${shape.delay}s`,
          }}
        />
      ))}

      {/* Main Card - Reduced max-w-md to max-w-sm and p-8 to p-6 */}
      <div className="w-full max-w-sm bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 p-6 relative z-10 transition-all duration-500 hover:shadow-pink-500/10">
        {/* Back to Home Button */}
        <button
          onClick={() => navigate("/")}
          className="group flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-pink-600 transition-all duration-300 mb-4 hover:gap-3"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span>Back to Home</span>
        </button>

        {/* Header Section - Reduced margins and icon size */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-tr from-pink-400 to-violet-500 text-white mb-3 shadow-lg shadow-pink-500/30 animate-bounce-slow">
            <Heart size={24} fill="currentColor" className="animate-pulse" />
          </div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent mb-1">
            {isAdminLogin
              ? "Admin Login"
              : isLogin
              ? "Welcome Back!"
              : "Create Account"}
          </h1>
          <p className="text-slate-500 text-sm">
            {isAdminLogin
              ? "Login with an admin account to manage the store."
              : isLogin
              ? "We missed you! Please enter your details."
              : "Join us to start your journey."}
          </p>
          <div className="mt-3">
            <button
              type="button"
              onClick={() => setIsAdminLogin((v) => !v)}
              className={`text-xs font-medium ${
                isAdminLogin ? "text-pink-600" : "text-slate-500"
              } hover:underline`}
            >
              {isAdminLogin ? "Switch to Customer Login" : "Admin Login"}
            </button>
          </div>
        </div>

        {/* API Error Message */}
        {apiError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700">{apiError}</p>
          </div>
        )}
        {successMessage && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-sm text-green-700">{successMessage}</p>
          </div>
        )}

        {/* Login Form - Reduced gap space-y-6 to space-y-4 */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && !isAdminLogin && (
            <InputField
              label="Full Name"
              type="text"
              placeholder="John Doe"
              icon={User}
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={errors.name}
            />
          )}

          <InputField
            label="Email"
            type="email"
            placeholder="hello@example.com"
            icon={Mail}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
          />

          <div className="space-y-1">
            <InputField
              label="Password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              icon={Lock}
              isPassword
              showPassword={showPassword}
              onTogglePassword={() => setShowPassword(!showPassword)}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
            />
            {isLogin && !isAdminLogin && (
              <div className="flex justify-end">
                <button
                  type="button"
                  className="text-xs font-medium text-pink-500 hover:text-pink-600 transition-colors"
                >
                  Forgot Password?
                </button>
              </div>
            )}
          </div>

          <Button
            type="submit"
            variant="primary"
            icon={!isLoading ? ArrowRight : null}
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <svg
                  className="animate-spin h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                {isLogin ? "Logging in..." : "Signing up..."}
              </span>
            ) : (
              <>{isLogin ? "Sign In" : "Create Account"}</>
            )}
          </Button>
        </form>

        {!isAdminLogin && (
          <>
            {/* Divider - Reduced vertical margin */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white/50 backdrop-blur px-2 text-slate-400">
                  Or continue with
                </span>
              </div>
            </div>

            {/* Social Buttons */}
            <div className="grid grid-cols-1 gap-4">
              <GoogleLoginButton
                onSuccess={(user) => {
                  const dest =
                    isAdminLogin && user?.role === "admin" ? "/admin" : "/";
                  if (isAdminLogin && user?.role !== "admin") {
                    setApiError("This account is not an admin.");
                  }
                  navigate(dest);
                }}
              />
              
            </div>
          </>
        )}

        {/* Footer */}
        {!isAdminLogin && (
          <div className="mt-6 text-center">
            <p className="text-slate-500 text-sm">
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button
                onClick={toggleMode}
                className="text-pink-600 font-bold hover:underline decoration-2 underline-offset-2"
              >
                {isLogin ? "Sign up" : "Log in"}
              </button>
            </p>
          </div>
        )}
      </div>

      {/* Styles for custom animations not in standard Tailwind */}
      <style>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob infinite;
        }
        @keyframes shimmer {
          100% { transform: translateX(100%); }
        }
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(-5%); }
          50% { transform: translateY(5%); }
        }
        .animate-bounce-slow {
          animation: bounce-slow 3s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
}
