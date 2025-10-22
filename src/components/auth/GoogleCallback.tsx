import React, { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAppDispatch } from "../../store/hooks";
import { loginWithGoogle } from "../../store/slices/authSlice";
import { API_CONFIG } from "../../config/api.config";
import { Loader2 } from "lucide-react";

export const GoogleCallback: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  // Sử dụng ref để chặn duplicate calls
  const hasProcessed = useRef(false);
  const isProcessing = useRef(false);

  useEffect(() => {
    // Nếu đã xử lý rồi thì return
    if (hasProcessed.current) {
      console.log("Google callback already processed, skipping...");
      return;
    }

    // Nếu đang xử lý thì return
    if (isProcessing.current) {
      console.log("Google callback is processing, skipping...");
      return;
    }

    const handleCallback = async () => {
      // Đánh dấu đang xử lý
      isProcessing.current = true;

      const code = searchParams.get("code");
      const state = searchParams.get("state");
      const storedState = sessionStorage.getItem("google_oauth_state");

      console.log("Processing Google callback:", {
        hasCode: !!code,
        hasState: !!state,
        stateMatch: state === storedState,
      });

      // Verify state to prevent CSRF
      if (state !== storedState) {
        console.error("State mismatch - Possible CSRF attack");
        hasProcessed.current = true;
        navigate("/login?error=invalid_state");
        return;
      }

      if (!code) {
        console.error("No authorization code received");
        hasProcessed.current = true;
        navigate("/login?error=no_code");
        return;
      }

      try {
        console.log("Dispatching Google login with code...");
        const result = await dispatch(
          loginWithGoogle({
            code: code,
            redirectUri: API_CONFIG.FRONTEND_OAUTH_REDIRECT,
          })
        );

        // Đánh dấu đã xử lý thành công
        hasProcessed.current = true;

        if (loginWithGoogle.fulfilled.match(result)) {
          console.log(
            "Google login successful, clearing state and redirecting..."
          );
          sessionStorage.removeItem("google_oauth_state");
          navigate("/dashboard", { replace: true });
        } else {
          console.error("Google login failed:", result.payload);
          navigate("/login?error=authentication_failed", { replace: true });
        }
      } catch (error) {
        console.error("Error during Google authentication:", error);
        hasProcessed.current = true;
        navigate("/login?error=authentication_failed", { replace: true });
      }
    };

    handleCallback();

    // Cleanup function
    return () => {
      isProcessing.current = false;
    };
  }, []); // Empty dependency array - chỉ chạy 1 lần

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="text-center">
        <Loader2 className="h-12 w-12 animate-spin text-blue-500 mx-auto mb-4" />
        <p className="text-gray-300 text-lg">Completing Google sign in...</p>
        <p className="text-gray-500 text-sm mt-2">Please wait...</p>
      </div>
    </div>
  );
};
