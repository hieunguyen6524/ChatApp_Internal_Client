import React from "react";
import { RegisterForm } from "../components/auth/RegisterForm";
import { ThemeToggle } from "../components/common/ThemeToggle";
import { useDarkMode } from "../hooks/useDarkMode";

export const RegisterPage: React.FC = () => {
  const { darkMode, setDarkMode } = useDarkMode();

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        darkMode
          ? "bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900"
          : "bg-gradient-to-br from-blue-50 via-white to-blue-50"
      }`}
    >
      <div className="absolute top-6 right-6">
        <ThemeToggle
          darkMode={darkMode}
          onToggle={() => setDarkMode(!darkMode)}
        />
      </div>
      <div className="flex items-center justify-center min-h-screen p-4">
        <RegisterForm darkMode={darkMode} />
      </div>
    </div>
  );
};
