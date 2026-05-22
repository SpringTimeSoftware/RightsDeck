import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { userLogin } from '../../services/api';

// Async thunk for login
export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (loginData, { rejectWithValue }) => {
    try {
      const { userID, password, rememberMe } = loginData;
      
      const params = {
        strUserID: userID,
        strPWD: password,
        striCompanyID: "1",
        striBranchID: "1",
      };

      const response = await userLogin(params);
      const result = Array.isArray(response) ? response[0] : response;

      if (result?.Result?.toLowerCase() === "success") {
        // Add session duration and remember me preference
        const sessionDuration = rememberMe ? 24 * 60 * 60 * 1000 : 60 * 60 * 1000; // 24 hours or 1 hour
        const expireTime = Date.now() + sessionDuration;
        
        return {
          ...result,
          expireTime,
          rememberMe
        };
      } else {
        return rejectWithValue('Invalid credentials');
      }
    } catch (error) {
      console.error('Login error:', error);
      return rejectWithValue('Error connecting to server');
    }
  }
);

// Async thunk for registration
export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async (registerData, { rejectWithValue }) => {
    try {
      const { userRegister } = await import('../../services/api');
      
      const params = {
        strCustomerName: registerData.name,
        strMobileNo: registerData.number,
        strEmailID: registerData.email,
        strPassword: registerData.password,
        strOTPNUMBER: 0,
        isSendSMS: false,
        CustType: registerData.userType,
        strStatus: "",
        iCompanyID: 1,
        iBranchID: 1,
      };

      const response = await userRegister(params);
      const result = Array.isArray(response) ? response[0] : response;

      if (result?.Result === "Successfully registered your Account") {
        return {
          CustID: result.CustID || "new_user_id",
          CustName: registerData.name,
          EmailID: registerData.email,
          userType: registerData.userType,
          Result: result.Result,
          success: true
        };
      } else {
        return rejectWithValue(result?.Result || 'Registration failed');
      }
    } catch (error) {
      console.error('Registration error:', error);
      return rejectWithValue(error.message || 'Registration failed');
    }
  }
);

// Initial state
const initialState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  error: null,
  // User details for easy access
  userType: null,
  CustID: null,
  EmailID: null,
  CustName: null,
  expireTime: null,
};

// Auth slice
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Manual login success (for backward compatibility)
    loginSuccess: (state, action) => {
      const userData = action.payload;
      state.user = userData;
      state.isAuthenticated = true;
      state.userType = userData.userType;
      state.CustID = userData.CustID;
      state.EmailID = userData.EmailID;
      state.CustName = userData.CustName;
      state.expireTime = userData.expireTime;
      state.error = null;
      state.loading = false;
    },

    // Logout action
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.userType = null;
      state.CustID = null;
      state.EmailID = null;
      state.CustName = null;
      state.expireTime = null;
      state.error = null;
      state.loading = false;
      
      // Redux Persist will handle clearing the persisted state
    },

    // Clear error
    clearError: (state) => {
      state.error = null;
    },

    // Restore session (used by persist)
    restoreSession: (state, action) => {
      const userData = action.payload;
      if (userData && userData.expireTime && Date.now() < userData.expireTime) {
        state.user = userData;
        state.isAuthenticated = true;
        state.userType = userData.userType;
        state.CustID = userData.CustID;
        state.EmailID = userData.EmailID;
        state.CustName = userData.CustName;
        state.expireTime = userData.expireTime;
      } else {
        // Session expired, clear everything
        authSlice.caseReducers.logout(state);
      }
    }
  },
  extraReducers: (builder) => {
    // Login user cases
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        const userData = action.payload;
        state.user = userData;
        state.isAuthenticated = true;
        state.userType = userData.userType;
        state.CustID = userData.CustID;
        state.EmailID = userData.EmailID;
        state.CustName = userData.CustName;
        state.expireTime = userData.expireTime;
        state.loading = false;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.isAuthenticated = false;
        state.user = null;
      });

    // Register user cases
    builder
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        // Registration successful - don't auto-login, just clear loading and error
        state.loading = false;
        state.error = null;
        // You could optionally store a registration success message
        // state.registrationSuccess = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

// Export actions
export const { loginSuccess, logout, clearError, restoreSession } = authSlice.actions;

// Selectors
export const selectAuth = (state) => state.auth;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectUser = (state) => state.auth.user;
export const selectUserType = (state) => state.auth.userType;
export const selectCustID = (state) => state.auth.CustID;
export const selectEmailID = (state) => state.auth.EmailID;
export const selectCustName = (state) => state.auth.CustName;
export const selectAuthLoading = (state) => state.auth.loading;
export const selectAuthError = (state) => state.auth.error;

// Export reducer
export default authSlice.reducer;
