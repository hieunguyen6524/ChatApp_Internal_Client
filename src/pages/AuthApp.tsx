import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Sun,
  Moon,
  MessageCircle,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";
import axios from "axios";

// Types
interface RegisterRequest {
  email: string;
  password: string;
  username: string;
  displayName: string;
}

interface LoginRequest {
  email: string;
  password: string;
}

interface AuthResponse {
  success: boolean;
  message?: string;
  data?: {
    accessToken: string;
    userInfo: {
      email: string;
      username: string;
      displayName: string;
    };
  };
}

interface GoogleAuthUrlResponse {
  success: boolean;
  data?: {
    authUrl: string;
  };
}

// Simulated API calls - Replace with real axios implementation
const API_BASE_URL = "http://127.0.0.1:8080/api";

const api = {
  register: async (data: RegisterRequest): Promise<{ data: AuthResponse }> => {
    // Replace with:
    return axios.post(`${API_BASE_URL}/auth/register`, data);
  },

  login: async (data: LoginRequest): Promise<{ data: AuthResponse }> => {
    // Replace with:
    return axios.post(`${API_BASE_URL}/auth/login`, data);
  },

  googleAuthUrl: async (): Promise<{ data: GoogleAuthUrlResponse }> => {
    // Replace with:
    return axios.get(`${API_BASE_URL}/auth/google/url`);
  },
};

interface FormData {
  email: string;
  password: string;
  confirmPassword: string;
  displayName: string;
  username: string;
}

const AuthApp: React.FC = () => {
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [isLogin, setIsLogin] = useState<boolean>(true);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");

  const [formData, setFormData] = useState<FormData>({
    email: "",
    password: "",
    confirmPassword: "",
    displayName: "",
    username: "",
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async (
    e: React.MouseEvent<HTMLButtonElement>
  ): Promise<void> => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Validation
    if (!formData.email || !formData.password) {
      setError("Please fill in all required fields");
      return;
    }

    if (!validateEmail(formData.email)) {
      setError("Please enter a valid email address");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    if (!isLogin) {
      if (!formData.username || !formData.displayName) {
        setError("Please fill in all required fields");
        return;
      }

      if (formData.password !== formData.confirmPassword) {
        setError("Passwords do not match");
        return;
      }

      if (formData.username.length < 3) {
        setError("Username must be at least 3 characters");
        return;
      }
    }

    setLoading(true);

    try {
      if (isLogin) {
        const response = await api.login({
          email: formData.email,
          password: formData.password,
        });

        if (response.data.success && response.data.data) {
          localStorage.setItem("accessToken", response.data.data.accessToken);
          localStorage.setItem(
            "user",
            JSON.stringify(response.data.data.userInfo)
          );
          setSuccess("Login successful! Redirecting...");

          setTimeout(() => {
            // window.location.href = '/dashboard';
            console.log("Redirect to /dashboard");
          }, 1000);
        } else {
          setError(response.data.message || "Login failed");
        }
      } else {
        const response = await api.register({
          email: formData.email,
          password: formData.password,
          username: formData.username,
          displayName: formData.displayName,
        });

        if (response.data.success) {
          setSuccess("Account created successfully! Please login.");
          setTimeout(() => {
            setIsLogin(true);
            setFormData({
              email: formData.email,
              password: "",
              confirmPassword: "",
              displayName: "",
              username: "",
            });
            setSuccess("");
          }, 1500);
        } else {
          setError(response.data.message || "Registration failed");
        }
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "An error occurred. Please try again.";
      setError(errorMessage);
      console.error("Auth error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async (): Promise<void> => {
    try {
      const response = await api.googleAuthUrl();
      if (response.data.success && response.data.data) {
        window.location.href = response.data.data.authUrl;
      }
    } catch (err) {
      setError("Failed to initiate Google login");
      console.error("Google auth error:", err);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === "Enter") {
      const buttonElement = document.getElementById("submit-button");
      if (buttonElement) {
        buttonElement.click();
      }
    }
  };

  const toggleAuthMode = (): void => {
    setIsLogin(!isLogin);
    setError("");
    setSuccess("");
    setFormData({
      email: "",
      password: "",
      confirmPassword: "",
      displayName: "",
      username: "",
    });
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        darkMode
          ? "bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900"
          : "bg-gradient-to-br from-blue-50 via-white to-blue-50"
      }`}
    >
      <div className="absolute top-6 right-6">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setDarkMode(!darkMode)}
          className={`rounded-full ${
            darkMode
              ? "bg-gray-800 border-gray-700 hover:bg-gray-700"
              : "bg-white border-gray-200 hover:bg-gray-50"
          }`}
        >
          {darkMode ? (
            <Sun className="h-5 w-5 text-yellow-400" />
          ) : (
            <Moon className="h-5 w-5 text-gray-600" />
          )}
        </Button>
      </div>

      <div className="flex items-center justify-center min-h-screen p-4">
        <Card
          className={`w-full max-w-md p-8 ${
            darkMode
              ? "bg-gray-800 border-gray-700"
              : "bg-white border-gray-200 shadow-2xl"
          }`}
        >
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div
                className={`p-4 rounded-full ${
                  darkMode ? "bg-blue-600" : "bg-blue-500"
                }`}
              >
                <MessageCircle className="h-12 w-12 text-white" />
              </div>
            </div>
            <h1
              className={`text-3xl font-bold mb-2 ${
                darkMode ? "text-white" : "text-gray-900"
              }`}
            >
              {isLogin ? "Welcome back" : "Create account"}
            </h1>
            <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
              {isLogin ? "Sign in to continue" : "Sign up to get started"}
            </p>
          </div>

          {error && (
            <Alert className="mb-4 border-red-500 bg-red-50 dark:bg-red-900/20">
              <AlertDescription className="text-red-600 dark:text-red-400">
                {error}
              </AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className="mb-4 border-green-500 bg-green-50 dark:bg-green-900/20">
              <AlertDescription className="text-green-600 dark:text-green-400">
                {success}
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-4">
            {!isLogin && (
              <>
                <div>
                  <Label
                    htmlFor="username"
                    className={darkMode ? "text-gray-300" : "text-gray-700"}
                  >
                    Username *
                  </Label>
                  <div className="relative mt-1">
                    <User
                      className={`absolute left-3 top-3 h-5 w-5 ${
                        darkMode ? "text-gray-500" : "text-gray-400"
                      }`}
                    />
                    <Input
                      id="username"
                      name="username"
                      type="text"
                      placeholder="johndoe"
                      value={formData.username}
                      onChange={handleInputChange}
                      onKeyPress={handleKeyPress}
                      className={`pl-10 ${
                        darkMode
                          ? "bg-gray-700 border-gray-600 text-white placeholder:text-gray-400"
                          : "bg-white border-gray-300"
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <Label
                    htmlFor="displayName"
                    className={darkMode ? "text-gray-300" : "text-gray-700"}
                  >
                    Display Name *
                  </Label>
                  <div className="relative mt-1">
                    <User
                      className={`absolute left-3 top-3 h-5 w-5 ${
                        darkMode ? "text-gray-500" : "text-gray-400"
                      }`}
                    />
                    <Input
                      id="displayName"
                      name="displayName"
                      type="text"
                      placeholder="John Doe"
                      value={formData.displayName}
                      onChange={handleInputChange}
                      onKeyPress={handleKeyPress}
                      className={`pl-10 ${
                        darkMode
                          ? "bg-gray-700 border-gray-600 text-white placeholder:text-gray-400"
                          : "bg-white border-gray-300"
                      }`}
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <Label
                htmlFor="email"
                className={darkMode ? "text-gray-300" : "text-gray-700"}
              >
                Email *
              </Label>
              <div className="relative mt-1">
                <Mail
                  className={`absolute left-3 top-3 h-5 w-5 ${
                    darkMode ? "text-gray-500" : "text-gray-400"
                  }`}
                />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="your@email.com"
                  value={formData.email}
                  onChange={handleInputChange}
                  onKeyPress={handleKeyPress}
                  className={`pl-10 ${
                    darkMode
                      ? "bg-gray-700 border-gray-600 text-white placeholder:text-gray-400"
                      : "bg-white border-gray-300"
                  }`}
                />
              </div>
            </div>

            <div>
              <Label
                htmlFor="password"
                className={darkMode ? "text-gray-300" : "text-gray-700"}
              >
                Password *
              </Label>
              <div className="relative mt-1">
                <Lock
                  className={`absolute left-3 top-3 h-5 w-5 ${
                    darkMode ? "text-gray-500" : "text-gray-400"
                  }`}
                />
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleInputChange}
                  onKeyPress={handleKeyPress}
                  className={`pl-10 pr-10 ${
                    darkMode
                      ? "bg-gray-700 border-gray-600 text-white placeholder:text-gray-400"
                      : "bg-white border-gray-300"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3"
                >
                  {showPassword ? (
                    <EyeOff
                      className={`h-5 w-5 ${
                        darkMode ? "text-gray-500" : "text-gray-400"
                      }`}
                    />
                  ) : (
                    <Eye
                      className={`h-5 w-5 ${
                        darkMode ? "text-gray-500" : "text-gray-400"
                      }`}
                    />
                  )}
                </button>
              </div>
            </div>

            {!isLogin && (
              <div>
                <Label
                  htmlFor="confirmPassword"
                  className={darkMode ? "text-gray-300" : "text-gray-700"}
                >
                  Confirm Password *
                </Label>
                <div className="relative mt-1">
                  <Lock
                    className={`absolute left-3 top-3 h-5 w-5 ${
                      darkMode ? "text-gray-500" : "text-gray-400"
                    }`}
                  />
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    onKeyPress={handleKeyPress}
                    className={`pl-10 ${
                      darkMode
                        ? "bg-gray-700 border-gray-600 text-white placeholder:text-gray-400"
                        : "bg-white border-gray-300"
                    }`}
                  />
                </div>
              </div>
            )}

            {isLogin && (
              <div className="flex justify-end">
                <button
                  type="button"
                  className={`text-sm hover:underline ${
                    darkMode ? "text-blue-400" : "text-blue-600"
                  }`}
                >
                  Forgot password?
                </button>
              </div>
            )}

            <Button
              id="submit-button"
              onClick={handleSubmit}
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 text-base font-medium"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  {isLogin ? "Signing in..." : "Creating account..."}
                </>
              ) : isLogin ? (
                "Sign in"
              ) : (
                "Create account"
              )}
            </Button>
          </div>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div
                className={`w-full border-t ${
                  darkMode ? "border-gray-700" : "border-gray-300"
                }`}
              ></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span
                className={`px-2 ${
                  darkMode
                    ? "bg-gray-800 text-gray-400"
                    : "bg-white text-gray-500"
                }`}
              >
                Or continue with
              </span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={handleGoogleLogin}
            className={`w-full py-6 ${
              darkMode
                ? "bg-gray-700 border-gray-600 text-white hover:bg-gray-600"
                : "bg-white border-gray-300 hover:bg-gray-50"
            }`}
          >
            <svg className="mr-2 h-5 w-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Continue with Google
          </Button>

          <div className="mt-6 text-center">
            <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
              {isLogin
                ? "Don't have an account? "
                : "Already have an account? "}
              <button
                type="button"
                onClick={toggleAuthMode}
                className={`font-medium hover:underline ${
                  darkMode ? "text-blue-400" : "text-blue-600"
                }`}
              >
                {isLogin ? "Sign up" : "Sign in"}
              </button>
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AuthApp;
