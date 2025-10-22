import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { register, clearError } from "../../store/slices/authSlice";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  MessageCircle,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";
import {
  validateEmail,
  validatePassword,
  validateUsername,
} from "../../utils/validation";

interface RegisterFormProps {
  darkMode: boolean;
}

export const RegisterForm: React.FC<RegisterFormProps> = ({ darkMode }) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    username: "",
    displayName: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState("");
  const [success, setSuccess] = useState("");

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
    setSuccess("");

    // Validation
    if (
      !formData.email ||
      !formData.password ||
      !formData.username ||
      !formData.displayName
    ) {
      setLocalError("Please fill in all required fields");
      return;
    }

    if (!validateEmail(formData.email)) {
      setLocalError("Please enter a valid email address");
      return;
    }

    const usernameError = validateUsername(formData.username);
    if (usernameError) {
      setLocalError(usernameError);
      return;
    }

    const passwordError = validatePassword(formData.password);
    if (passwordError) {
      setLocalError(passwordError);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setLocalError("Passwords do not match");
      return;
    }

    const result = await dispatch(
      register({
        email: formData.email,
        password: formData.password,
        username: formData.username,
        displayName: formData.displayName,
      })
    );

    if (register.fulfilled.match(result)) {
      setSuccess("Account created successfully! Redirecting to login...");
      setTimeout(() => {
        navigate("/login");
      }, 1500);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === "Enter") {
      const button = document.getElementById("register-button");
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
          Create account
        </h1>
        <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
          Sign up to get started
        </p>
      </div>

      {displayError && (
        <Alert className="mb-4 border-red-500 bg-red-50 dark:bg-red-900/20">
          <AlertDescription className="text-red-600 dark:text-red-400">
            {displayError}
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

        <Button
          id="register-button"
          onClick={handleSubmit}
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 text-base font-medium"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Creating account...
            </>
          ) : (
            "Create account"
          )}
        </Button>
      </div>

      <div className="mt-6 text-center">
        <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
          Already have an account?{" "}
          <button
            type="button"
            onClick={() => navigate("/login")}
            className={`font-medium hover:underline ${
              darkMode ? "text-blue-400" : "text-blue-600"
            }`}
          >
            Sign in
          </button>
        </p>
      </div>
    </Card>
  );
};
