import axiosInstance from "./axios.instance";
import { API_CONFIG } from "../config/api.config";
import type {
  RegisterRequest,
  LoginRequest,
  GoogleAuthRequest,
  AuthResponse,
  ApiResponse,
  GoogleAuthUrlResponse,
} from "../types/auth.types";

export const authService = {
  register: async (
    data: RegisterRequest
  ): Promise<ApiResponse<AuthResponse>> => {
    const response = await axiosInstance.post<ApiResponse<AuthResponse>>(
      API_CONFIG.ENDPOINTS.AUTH.REGISTER,
      data
    );
    return response.data;
  },

  login: async (data: LoginRequest): Promise<ApiResponse<AuthResponse>> => {
    const response = await axiosInstance.post<ApiResponse<AuthResponse>>(
      API_CONFIG.ENDPOINTS.AUTH.LOGIN,
      data
    );
    return response.data;
  },

  logout: async (): Promise<void> => {
    await axiosInstance.post(API_CONFIG.ENDPOINTS.AUTH.LOGOUT);
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");
  },

  getGoogleAuthUrl: async (): Promise<ApiResponse<GoogleAuthUrlResponse>> => {
    const response = await axiosInstance.get<
      ApiResponse<GoogleAuthUrlResponse>
    >(API_CONFIG.ENDPOINTS.AUTH.GOOGLE_URL);
    return response.data;
  },

  authenticateWithGoogle: async (
    data: GoogleAuthRequest
  ): Promise<ApiResponse<AuthResponse>> => {
    const response = await axiosInstance.post<ApiResponse<AuthResponse>>(
      API_CONFIG.ENDPOINTS.AUTH.GOOGLE_AUTHENTICATE,
      data
    );
    return response.data;
  },
};
