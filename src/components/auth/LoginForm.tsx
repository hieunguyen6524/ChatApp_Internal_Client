import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { login, clearError } from "../../store/slices/authSlice";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { MessageCircle, Mail, Lock, Eye, EyeOff, Loader2 } from "lucide-react";
import { authService } from "../../services/auth.service";
import { validateEmail } from "../../utils/validation";

interface LoginFormProps {
  darkMode: boolean;
}

export const LoginForm: React.FC<LoginFormProps> = ({ darkMode }) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState("");

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setLocalError("");
    dispatch(clearError());
  };

  const handleSubmit = async (
    e: React.MouseEvent<HTMLButtonElement>
  ): Promise<void> => {
    e.preventDefault();
    setLocalError("");

    if (!formData.email || !formData.password) {
      setLocalError("Please fill in all fields");
      return;
    }

    if (!validateEmail(formData.email)) {
      setLocalError("Please enter a valid email address");
      return;
    }

    const result = await dispatch(login(formData));
    if (login.fulfilled.match(result)) {
      navigate("/dashboard");
    }
  };

  const handleGoogleLogin = async (): Promise<void> => {
    try {
      const response = await authService.getGoogleAuthUrl();
      if (response.data) {
        sessionStorage.setItem("google_oauth_state", response.data.state);
        window.location.href = response.data.authUrl;
      }
    } catch (err) {
      console.log(err);
      setLocalError("Failed to initiate Google login");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === "Enter") {
      const button = document.getElementById("login-button");
      button?.click();
    }
  };

  const displayError = error || localError;

  return (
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
          Welcome back
        </h1>
        <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
          Sign in to continue
        </p>
      </div>

      {displayError && (
        <Alert className="mb-4 border-red-500 bg-red-50 dark:bg-red-900/20">
          <AlertDescription className="text-red-600 dark:text-red-400">
            {displayError}
          </AlertDescription>
        </Alert>
      )}

      <div className="space-y-4">
        <div>
          <Label
            htmlFor="email"
            className={darkMode ? "text-gray-300" : "text-gray-700"}
          >
            Email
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
            Password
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

        <Button
          id="login-button"
          onClick={handleSubmit}
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 text-base font-medium"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Signing in...
            </>
          ) : (
            "Sign in"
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
              darkMode ? "bg-gray-800 text-gray-400" : "bg-white text-gray-500"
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
          Don't have an account?{" "}
          <button
            type="button"
            onClick={() => navigate("/register")}
            className={`font-medium hover:underline ${
              darkMode ? "text-blue-400" : "text-blue-600"
            }`}
          >
            Sign up
          </button>
        </p>
      </div>
    </Card>
  );
};
