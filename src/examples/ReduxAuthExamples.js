/**
 * Redux Authentication System - Complete Implementation Guide
 * 
 * This file demonstrates how to use the Redux authentication system
 * throughout your React application.
 */

// ===== STORE CONFIGURATION =====
// File: src/store/store.js
/*
import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { persistStore, persistReducer, FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from 'redux-persist';
import authReducer from './slices/authSlice';

const sessionStorage = {
  getItem: (key) => window.sessionStorage.getItem(key),
  setItem: (key, value) => window.sessionStorage.setItem(key, value),
  removeItem: (key) => window.sessionStorage.removeItem(key),
};

const rootReducer = combineReducers({
  auth: authReducer,
});

const persistConfig = {
  key: 'root',
  storage: sessionStorage, // Uses sessionStorage for session-based persistence
  whitelist: ['auth'],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);
*/

// ===== APP.JS INTEGRATION =====
// File: src/App.js
/*
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from './store/store';

function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={<div>Loading...</div>} persistor={persistor}>
        <Router>
          <Header />
          <Routes>
            {/* Your routes here */}
          </Routes>
          <Footer />
        </Router>
      </PersistGate>
    </Provider>
  );
}
*/

// ===== USAGE EXAMPLES =====

import React from 'react';
import { useDispatch } from 'react-redux';
import { 
  loginUser, 
  logout, 
  registerUser,
  clearError 
} from '../store/slices/authSlice';
import { 
  useIsAuthenticated, 
  useUser, 
  useCustName, 
  useUserType,
  useAuthLoading,
  useAuthError 
} from '../store/hooks';

// ===== 1. LOGIN COMPONENT EXAMPLE =====
const LoginComponentExample = () => {
  const dispatch = useDispatch();
  const [userID, setUserID] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  
  const loading = useAuthLoading();
  const error = useAuthError();

  const handleLogin = async (e) => {
    e.preventDefault();
    
    const result = await dispatch(loginUser({
      userID,
      password,
      rememberMe
    }));
    
    if (loginUser.fulfilled.match(result)) {
      console.log('Login successful!', result.payload);
      // Navigate or handle success
    }
  };

  return (
    <form onSubmit={handleLogin}>
      <input 
        value={userID}
        onChange={(e) => setUserID(e.target.value)}
        placeholder="Email"
        required 
      />
      <input 
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
        required 
      />
      <label>
        <input
          type="checkbox"
          checked={rememberMe}
          onChange={(e) => setRememberMe(e.target.checked)}
        />
        Remember Me
      </label>
      <button type="submit" disabled={loading}>
        {loading ? 'Logging in...' : 'Login'}
      </button>
      {error && <p className="error">{error}</p>}
    </form>
  );
};

// ===== 2. USER INFO DISPLAY COMPONENT =====
const UserInfoComponent = () => {
  const isAuthenticated = useIsAuthenticated();
  const user = useUser();
  const custName = useCustName();
  const userType = useUserType();
  const dispatch = useDispatch();

  if (!isAuthenticated) {
    return <div>Please log in to view this content.</div>;
  }

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <div>
      <h2>Welcome, {custName}!</h2>
      <p>User Type: {userType}</p>
      <p>Email: {user?.EmailID}</p>
      <p>Customer ID: {user?.CustID}</p>
      <button onClick={handleLogout}>Logout</button>
    </div>
  );
};

// ===== 3. PROTECTED ROUTE USAGE =====
/*
// In your App.js routes:
import ProtectedRoute, { PublicRoute } from './components/ProtectedRoute';

<Routes>
  // Public routes (redirect if already logged in)
  <Route path="/login" element={
    <PublicRoute>
      <LoginForm />
    </PublicRoute>
  } />
  
  <Route path="/register" element={
    <PublicRoute>
      <RegisterForm />
    </PublicRoute>
  } />

  // Protected routes (require authentication)
  <Route path="/profile" element={
    <ProtectedRoute>
      <ProfilePage />
    </ProtectedRoute>
  } />
  
  <Route path="/dashboard" element={
    <ProtectedRoute>
      <DashboardPage />
    </ProtectedRoute>
  } />
  
  // Role-based protected routes
  <Route path="/admin" element={
    <ProtectedRoute allowedRoles={['Admin']}>
      <AdminPage />
    </ProtectedRoute>
  } />
</Routes>
*/

// ===== 4. CONDITIONAL RENDERING BASED ON AUTH STATUS =====
const ConditionalRenderingExample = () => {
  const isAuthenticated = useIsAuthenticated();
  const userType = useUserType();

  return (
    <div>
      {isAuthenticated ? (
        <div>
          <h1>Welcome back!</h1>
          {userType === 'Publisher' && (
            <button>Manage Publications</button>
          )}
          {userType === 'Admin' && (
            <button>Admin Panel</button>
          )}
        </div>
      ) : (
        <div>
          <h1>Please log in</h1>
          <Link to="/login">Login</Link>
        </div>
      )}
    </div>
  );
};

// ===== 5. USING REDUX STATE IN CLASS COMPONENTS =====
/*
import { connect } from 'react-redux';
import { logout } from '../store/slices/authSlice';

class ClassComponentExample extends Component {
  handleLogout = () => {
    this.props.logout();
  };

  render() {
    const { isAuthenticated, user } = this.props;
    
    return (
      <div>
        {isAuthenticated ? (
          <div>
            <p>Hello {user.CustName}</p>
            <button onClick={this.handleLogout}>Logout</button>
          </div>
        ) : (
          <p>Not logged in</p>
        )}
      </div>
    );
  }
}

const mapStateToProps = (state) => ({
  isAuthenticated: state.auth.isAuthenticated,
  user: state.auth.user,
});

const mapDispatchToProps = {
  logout,
};

export default connect(mapStateToProps, mapDispatchToProps)(ClassComponentExample);
*/

// ===== 6. REGISTRATION COMPONENT EXAMPLE =====
const RegisterComponentExample = () => {
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  
  const loading = useAuthLoading();
  const error = useAuthError();

  const handleRegister = async (e) => {
    e.preventDefault();
    
    const result = await dispatch(registerUser(formData));
    
    if (registerUser.fulfilled.match(result)) {
      console.log('Registration successful!', result.payload);
      // Handle success (maybe auto-login or redirect to login)
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <form onSubmit={handleRegister}>
      <input 
        name="name"
        value={formData.name}
        onChange={handleInputChange}
        placeholder="Full Name"
        required 
      />
      <input 
        name="email"
        type="email"
        value={formData.email}
        onChange={handleInputChange}
        placeholder="Email"
        required 
      />
      <input 
        name="password"
        type="password"
        value={formData.password}
        onChange={handleInputChange}
        placeholder="Password"
        required 
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Registering...' : 'Register'}
      </button>
      {error && <p className="error">{error}</p>}
    </form>
  );
};

// ===== AVAILABLE REDUX STATE SELECTORS =====
/*
From useAppSelector or direct import:

- selectIsAuthenticated: Boolean indicating if user is logged in
- selectUser: Complete user object from API
- selectUserType: User type (Publisher, Admin, etc.)
- selectCustID: Customer ID
- selectEmailID: User's email
- selectCustName: User's display name
- selectAuthLoading: Boolean indicating if auth request is in progress
- selectAuthError: Error message if auth request failed

Custom hooks available:
- useIsAuthenticated()
- useUser()
- useUserType()
- useCustID()
- useEmailID()
- useCustName()
- useAuthLoading()
- useAuthError()
*/

// ===== AVAILABLE REDUX ACTIONS =====
/*
Actions you can dispatch:

1. loginUser(credentials) - Async thunk for login
   - credentials: { userID, password, rememberMe }
   
2. registerUser(userData) - Async thunk for registration
   - userData: { name, email, password, ... }
   
3. logout() - Clear auth state and storage
   
4. clearError() - Clear error messages
   
5. loginSuccess(userData) - Manual login (for backward compatibility)
   
6. restoreSession(userData) - Restore session from storage
*/

export {
  LoginComponentExample,
  UserInfoComponent,
  ConditionalRenderingExample,
  RegisterComponentExample
};
