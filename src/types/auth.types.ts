export interface User {
  email: string;
  username: string;
  displayName: string;
  avatar?: string;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface RegisterRequest {
  email: string;
  password: string;
  username: string;
  displayName: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface GoogleAuthRequest {
  code: string;
  redirectUri: string;
}

export interface AuthResponse {
  accessToken: string;
  userInfo: User;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

export interface GoogleAuthUrlResponse {
  authUrl: string;
  state: string;
}
