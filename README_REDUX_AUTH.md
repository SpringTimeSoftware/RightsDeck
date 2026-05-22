# Redux Authentication System Documentation

This document explains the complete Redux-based authentication system implemented for your React application using Redux Toolkit and session-based persistence.

## 📁 File Structure

```
src/
├── store/
│   ├── store.js              # Main store configuration with persistence
│   ├── hooks.js              # Custom Redux hooks for easy usage
│   └── slices/
│       └── authSlice.js      # Authentication slice with async thunks
├── components/
│   ├── ProtectedRoute.jsx    # Route protection component
│   ├── HeaderRedux.jsx       # Updated header with Redux integration
│   └── AuthExample.jsx       # Example component showing Redux usage
├── pages/
│   ├── login.jsx            # Updated login page using Redux
│   └── LoginFormRedux.jsx   # Alternative Redux-based login component
└── examples/
    └── ReduxAuthExamples.js # Complete usage examples and documentation
```

## 🚀 Quick Start

### 1. Install Dependencies (Already Done)
```bash
npm install @reduxjs/toolkit react-redux redux-persist
```

### 2. Update Your App.js
Your App.js has been updated to include the Redux Provider and PersistGate:

```jsx
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from './store/store';

function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={<div>Loading...</div>} persistor={persistor}>
        {/* Your app content */}
      </PersistGate>
    </Provider>
  );
}
```

### 3. Use Redux in Components

#### Basic Login Component:
```jsx
import { useDispatch } from 'react-redux';
import { loginUser } from '../store/slices/authSlice';
import { useAuthLoading, useAuthError } from '../store/hooks';

const LoginForm = () => {
  const dispatch = useDispatch();
  const loading = useAuthLoading();
  const error = useAuthError();

  const handleLogin = async (e) => {
    e.preventDefault();
    const result = await dispatch(loginUser({
      userID: 'user@example.com',
      password: 'password123',
      rememberMe: false
    }));
    
    if (loginUser.fulfilled.match(result)) {
      // Login successful
      navigate('/dashboard');
    }
  };

  return (
    <form onSubmit={handleLogin}>
      {/* Your form fields */}
      <button disabled={loading}>
        {loading ? 'Logging in...' : 'Login'}
      </button>
      {error && <p>{error}</p>}
    </form>
  );
};
```

#### Display User Information:
```jsx
import { useIsAuthenticated, useCustName, useUserType } from '../store/hooks';

const UserProfile = () => {
  const isAuthenticated = useIsAuthenticated();
  const custName = useCustName();
  const userType = useUserType();

  if (!isAuthenticated) {
    return <div>Please log in</div>;
  }

  return (
    <div>
      <h2>Welcome, {custName}!</h2>
      <p>Account Type: {userType}</p>
    </div>
  );
};
```

## 🔐 Authentication Features

### Available Actions:
- `loginUser(credentials)` - Async login with API call
- `registerUser(userData)` - Async registration with API call
- `logout()` - Clear authentication state
- `clearError()` - Clear error messages

### Available Selectors/Hooks:
- `useIsAuthenticated()` - Check if user is logged in
- `useUser()` - Get complete user object
- `useCustName()` - Get user's display name
- `useUserType()` - Get user type (Publisher, Admin, etc.)
- `useEmailID()` - Get user's email
- `useCustID()` - Get customer ID
- `useAuthLoading()` - Check if auth request is in progress
- `useAuthError()` - Get authentication errors

### User Data Structure:
The system expects user data in this format from your API:
```json
{
  "CustID": "9953480936",
  "CustName": "Himanshu STS",
  "EmailID": "himanshuSTS@gmail.com",
  "userType": "Publisher",
  "pwd": "123456",
  "Mobile": "9953480936",
  "Address": null,
  "PostalCode": null,
  "isMailVeryfied": 0,
  "SchoolCode": "",
  "SchoolName": null,
  "SessionID": null,
  "EmailVerification": false,
  "Result": "success"
}
```

## 🛡️ Route Protection

### Protected Routes (Require Authentication):
```jsx
import ProtectedRoute from '../components/ProtectedRoute';

<Route path="/dashboard" element={
  <ProtectedRoute>
    <DashboardPage />
  </ProtectedRoute>
} />
```

### Public Routes (Redirect if Already Logged In):
```jsx
import { PublicRoute } from '../components/ProtectedRoute';

<Route path="/login" element={
  <PublicRoute>
    <LoginForm />
  </PublicRoute>
} />
```

## 💾 Session Persistence

- **Storage**: Uses `sessionStorage` instead of `localStorage`
- **Behavior**: Data persists during browser session but clears when browser is closed
- **Auto-cleanup**: Expired sessions are automatically cleared
- **Remember Me**: Extends session duration when enabled

## 🔄 Session Management

### Session Duration:
- **Default**: 1 hour
- **Remember Me**: 24 hours
- **Configurable** in `authSlice.js`

### Automatic Cleanup:
- Sessions are validated on app load
- Expired sessions are automatically cleared
- Storage is cleaned up on logout

## 🎯 Integration with Existing Code

### Your Original Login Component:
Your `src/pages/login.jsx` has been updated to use Redux while maintaining the same UI and functionality.

### Header Integration:
A new `HeaderRedux.jsx` component shows how to integrate authentication state with your header component.

### API Integration:
The system uses your existing `userLogin` API function from `src/services/api.js`.

## 🐛 Error Handling

### Automatic Error Management:
- API errors are caught and stored in Redux state
- Errors are automatically cleared on new attempts
- Loading states are managed automatically

### Error Display:
```jsx
const error = useAuthError();
if (error) {
  return <div className="error">{error}</div>;
}
```

## 🔧 Customization

### Add New User Fields:
1. Update the `authSlice.js` initial state
2. Add new selectors
3. Create custom hooks in `hooks.js`

### Add Role-Based Access:
```jsx
<ProtectedRoute allowedRoles={['Admin', 'Publisher']}>
  <AdminPanel />
</ProtectedRoute>
```

### Extend Session Duration:
Modify the `sessionDuration` calculation in `authSlice.js`:
```javascript
const sessionDuration = rememberMe ? 7 * 24 * 60 * 60 * 1000 : 2 * 60 * 60 * 1000; // 7 days or 2 hours
```

## 📝 Usage Examples

See `src/examples/ReduxAuthExamples.js` for comprehensive usage examples including:
- Login forms
- User information display
- Conditional rendering
- Class component integration
- Registration forms

## 🚨 Important Notes

1. **Session Storage**: Data is cleared when browser is closed
2. **API Integration**: Update `registerUser` thunk with your actual registration API
3. **Error Handling**: All async operations include proper error handling
4. **TypeScript**: Remove type definitions if not using TypeScript
5. **Development**: Redux DevTools are enabled in development mode

## 🎉 Benefits

- **Session-based persistence** (clears on browser close)
- **Automatic session validation**
- **Built-in loading and error states**
- **Easy to use custom hooks**
- **Route protection out of the box**
- **Backward compatible** with existing code
- **Scalable architecture** for future features
