import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import { authService } from "../../services/auth.service";
import type {
  AuthState,
  RegisterRequest,
  LoginRequest,
  GoogleAuthRequest,
  User,
} from "../../types/auth.types";

const initialState: AuthState = {
  user: localStorage.getItem("user")
    ? JSON.parse(localStorage.getItem("user")!)
    : null,
  accessToken: localStorage.getItem("accessToken"),
  isAuthenticated: !!localStorage.getItem("accessToken"),
  loading: false,
  error: null,
};

// Thêm một Map để track pending requests
const pendingGoogleLogins = new Map<string, Promise<any>>();

export const loginWithGoogle = createAsyncThunk(
  "auth/loginWithGoogle",
  async (data: GoogleAuthRequest, { rejectWithValue }) => {
    // Tạo unique key cho request này
    const requestKey = `${data.code}-${data.redirectUri}`;

    // Kiểm tra xem có request nào đang pending không
    if (pendingGoogleLogins.has(requestKey)) {
      console.log(
        "Duplicate Google login request detected, reusing existing promise"
      );
      return pendingGoogleLogins.get(requestKey);
    }

    // Tạo promise mới
    const loginPromise = (async () => {
      try {
        console.log("Processing Google authentication...");
        const response = await authService.authenticateWithGoogle(data);

        if (response.data) {
          console.log("Google authentication successful");
          localStorage.setItem("accessToken", response.data.accessToken);
          localStorage.setItem("user", JSON.stringify(response.data.userInfo));
          return response.data;
        } else {
          throw new Error("No data received from authentication");
        }
      } catch (error: unknown) {
        console.error("Google authentication error:", error);
        if (error instanceof Error) {
          throw error;
        }
        throw new Error("Google authentication failed");
      } finally {
        // Xóa khỏi pending map sau khi hoàn thành
        pendingGoogleLogins.delete(requestKey);
      }
    })();

    // Lưu promise vào map
    pendingGoogleLogins.set(requestKey, loginPromise);

    try {
      return await loginPromise;
    } catch (error: unknown) {
      if (error instanceof Error) {
        return rejectWithValue(error.message);
      }
      return rejectWithValue("Google authentication failed");
    }
  }
);

// Register và Login thunks giữ nguyên
export const register = createAsyncThunk(
  "auth/register",
  async (data: RegisterRequest, { rejectWithValue }) => {
    try {
      const response = await authService.register(data);
      return response.data;
    } catch (error: unknown) {
      if (error instanceof Error) {
        return rejectWithValue(error.message);
      }
      return rejectWithValue("Registration failed");
    }
  }
);

export const login = createAsyncThunk(
  "auth/login",
  async (data: LoginRequest, { rejectWithValue }) => {
    try {
      const response = await authService.login(data);
      if (response.data) {
        localStorage.setItem("accessToken", response.data.accessToken);
        localStorage.setItem("user", JSON.stringify(response.data.userInfo));
      }
      return response.data;
    } catch (error: unknown) {
      if (error instanceof Error) {
        return rejectWithValue(error.message);
      }
      return rejectWithValue("Login failed");
    }
  }
);

export const logout = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      await authService.logout();
    } catch (error: unknown) {
      if (error instanceof Error) {
        return rejectWithValue(error.message);
      }
      return rejectWithValue("Logout failed");
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCredentials: (
      state,
      action: PayloadAction<{ user: User; accessToken: string }>
    ) => {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.isAuthenticated = true;
    },
  },
  extraReducers: (builder) => {
    builder
      // Register
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Login
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          state.user = action.payload.userInfo;
          state.accessToken = action.payload.accessToken;
          state.isAuthenticated = true;
        }
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
      })

      // Google Login
      .addCase(loginWithGoogle.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginWithGoogle.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          state.user = action.payload.userInfo;
          state.accessToken = action.payload.accessToken;
          state.isAuthenticated = true;
        }
      })
      .addCase(loginWithGoogle.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Logout
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.accessToken = null;
        state.isAuthenticated = false;
        state.loading = false;
      });
  },
});

export const { clearError, setCredentials } = authSlice.actions;
export default authSlice.reducer;
