export const API_CONFIG = {
  BASE_URL: "http://127.0.0.1:8080/api",
  ENDPOINTS: {
    AUTH: {
      REGISTER: "/auth/register",
      LOGIN: "/auth/login",
      LOGOUT: "/auth/logout",
      GOOGLE_URL: "/auth/google/url",
      GOOGLE_CALLBACK: "/auth/google/callback",
      GOOGLE_AUTHENTICATE: "/auth/google/authenticate",
    },
  },
  // FRONTEND_OAUTH_REDIRECT: "http://localhost:3000/auth/google/callback",
  FRONTEND_OAUTH_REDIRECT: "http://localhost:8080/api/auth/google/callback",
};
