import React, { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAppDispatch } from "../../store/hooks";
import { loginWithGoogle } from "../../store/slices/authSlice";
import { API_CONFIG } from "../../config/api.config";
import { Loader2 } from "lucide-react";

export const GoogleCallback: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  useEffect(() => {
    const handleCallback = async () => {
      const code = searchParams.get("code");
      const state = searchParams.get("state");
      const storedState = sessionStorage.getItem("google_oauth_state");

      // Verify state to prevent CSRF
      if (state !== storedState) {
        console.error("State mismatch");
        navigate("/login?error=invalid_state");
        return;
      }

      if (!code) {
        navigate("/login?error=no_code");
        return;
      }

      try {
        const result = await dispatch(
          loginWithGoogle({
            code: code,
            redirectUri: API_CONFIG.FRONTEND_OAUTH_REDIRECT,
          })
        );

        if (loginWithGoogle.fulfilled.match(result)) {
          sessionStorage.removeItem("google_oauth_state");
          navigate("/dashboard");
        } else {
          navigate("/login?error=authentication_failed");
        }
      } catch (error) {
        console.error("Error during authentication:", error);
        navigate("/login?error=authentication_failed");
      }
    };

    handleCallback();
  }, [searchParams, navigate, dispatch]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="text-center">
        <Loader2 className="h-12 w-12 animate-spin text-blue-500 mx-auto mb-4" />
        <p className="text-gray-300 text-lg">Completing Google sign in...</p>
      </div>
    </div>
  );
};
