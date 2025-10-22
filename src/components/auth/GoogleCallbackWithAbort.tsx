import React, { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAppDispatch } from "../../store/hooks";
import { loginWithGoogle } from "../../store/slices/authSlice";
import { API_CONFIG } from "../../config/api.config";
import { Loader2 } from "lucide-react";

export const GoogleCallbackWithAbort: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const abortControllerRef = useRef<AbortController | null>(null);
  const hasProcessed = useRef(false);

  useEffect(() => {
    if (hasProcessed.current) {
      return;
    }

    // Create abort controller
    abortControllerRef.current = new AbortController();

    const handleCallback = async () => {
      const code = searchParams.get("code");
      const state = searchParams.get("state");
      const storedState = sessionStorage.getItem("google_oauth_state");

      // Check if aborted
      if (abortControllerRef.current?.signal.aborted) {
        console.log("Request aborted");
        return;
      }

      if (state !== storedState) {
        console.error("State mismatch");
        hasProcessed.current = true;
        navigate("/login?error=invalid_state", { replace: true });
        return;
      }

      if (!code) {
        console.error("No code");
        hasProcessed.current = true;
        navigate("/login?error=no_code", { replace: true });
        return;
      }

      try {
        const result = await dispatch(
          loginWithGoogle({
            code: code,
            redirectUri: API_CONFIG.FRONTEND_OAUTH_REDIRECT,
          })
        );

        hasProcessed.current = true;

        if (loginWithGoogle.fulfilled.match(result)) {
          sessionStorage.removeItem("google_oauth_state");
          navigate("/dashboard", { replace: true });
        } else {
          navigate("/login?error=authentication_failed", { replace: true });
        }
      } catch (error) {
        if (!abortControllerRef.current?.signal.aborted) {
          console.error("Error during authentication:", error);
          hasProcessed.current = true;
          navigate("/login?error=authentication_failed", { replace: true });
        }
      }
    };

    handleCallback();

    // Cleanup: abort request if component unmounts
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="text-center">
        <Loader2 className="h-12 w-12 animate-spin text-blue-500 mx-auto mb-4" />
        <p className="text-gray-300 text-lg">Completing Google sign in...</p>
      </div>
    </div>
  );
};
