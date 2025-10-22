import React from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { logout } from "../store/slices/authSlice";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ThemeToggle } from "../components/common/ThemeToggle";
import { useDarkMode } from "../hooks/useDarkMode";
import { MessageCircle, LogOut, User, Mail, Hash } from "lucide-react";

export const DashboardPage: React.FC = () => {
  const { darkMode, setDarkMode } = useDarkMode();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);

  const handleLogout = async () => {
    await dispatch(logout());
    navigate("/login");
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        darkMode
          ? "bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900"
          : "bg-gradient-to-br from-blue-50 via-white to-blue-50"
      }`}
    >
      {/* Header */}
      <header
        className={`border-b ${
          darkMode
            ? "border-gray-800 bg-gray-900/50"
            : "border-gray-200 bg-white/50"
        } backdrop-blur-sm`}
      >
        <nav className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div
              className={`p-2 rounded-lg ${
                darkMode ? "bg-blue-600" : "bg-blue-500"
              }`}
            >
              <MessageCircle className="h-6 w-6 text-white" />
            </div>
            <span
              className={`text-xl font-bold ${
                darkMode ? "text-white" : "text-gray-900"
              }`}
            >
              ChatApp
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <ThemeToggle
              darkMode={darkMode}
              onToggle={() => setDarkMode(!darkMode)}
            />
            <Button
              variant="outline"
              onClick={handleLogout}
              className={
                darkMode
                  ? "bg-gray-800 border-gray-700 text-white hover:bg-gray-700"
                  : ""
              }
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-12">
        <div className="max-w-4xl mx-auto">
          <h1
            className={`text-4xl font-bold mb-8 ${
              darkMode ? "text-white" : "text-gray-900"
            }`}
          >
            Welcome to Dashboard
          </h1>

          {/* User Info Card */}
          <Card
            className={`p-8 mb-8 ${
              darkMode
                ? "bg-gray-800 border-gray-700"
                : "bg-white border-gray-200"
            }`}
          >
            <div className="flex items-center space-x-4 mb-6">
              <div
                className={`p-4 rounded-full ${
                  darkMode ? "bg-blue-600" : "bg-blue-500"
                }`}
              >
                <User className="h-12 w-12 text-white" />
              </div>
              <div>
                <h2
                  className={`text-2xl font-bold ${
                    darkMode ? "text-white" : "text-gray-900"
                  }`}
                >
                  {user?.displayName}
                </h2>
                <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
                  @{user?.username}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <Mail
                  className={`h-5 w-5 ${
                    darkMode ? "text-gray-400" : "text-gray-600"
                  }`}
                />
                <span className={darkMode ? "text-gray-300" : "text-gray-700"}>
                  {user?.email}
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <Hash
                  className={`h-5 w-5 ${
                    darkMode ? "text-gray-400" : "text-gray-600"
                  }`}
                />
                <span className={darkMode ? "text-gray-300" : "text-gray-700"}>
                  Username: {user?.username}
                </span>
              </div>
            </div>
          </Card>

          {/* Quick Actions */}
          <div className="grid md:grid-cols-2 gap-6">
            <Card
              className={`p-6 cursor-pointer hover:scale-105 transition-transform ${
                darkMode
                  ? "bg-gray-800 border-gray-700"
                  : "bg-white border-gray-200"
              }`}
            >
              <h3
                className={`text-xl font-bold mb-2 ${
                  darkMode ? "text-white" : "text-gray-900"
                }`}
              >
                Messages
              </h3>
              <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
                View and send messages
              </p>
            </Card>

            <Card
              className={`p-6 cursor-pointer hover:scale-105 transition-transform ${
                darkMode
                  ? "bg-gray-800 border-gray-700"
                  : "bg-white border-gray-200"
              }`}
            >
              <h3
                className={`text-xl font-bold mb-2 ${
                  darkMode ? "text-white" : "text-gray-900"
                }`}
              >
                Channels
              </h3>
              <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
                Browse and join channels
              </p>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};
