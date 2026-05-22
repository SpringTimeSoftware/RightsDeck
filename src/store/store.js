import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { 
  persistStore, 
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import authReducer from './slices/authSlice';

// Custom session storage for Redux Persist
// Redux-persist expects async storage methods that return Promises
const sessionStorage = {
  getItem: (key) => {
    return new Promise((resolve) => {
      resolve(window.sessionStorage.getItem(key));
    });
  },
  setItem: (key, value) => {
    return new Promise((resolve) => {
      window.sessionStorage.setItem(key, value);
      resolve(value);
    });
  },
  removeItem: (key) => {
    return new Promise((resolve) => {
      window.sessionStorage.removeItem(key);
      resolve();
    });
  },
};

// Root reducer combining all slices
const rootReducer = combineReducers({
  auth: authReducer,
  // Add more slices here as needed
  // user: userReducer,
  // books: booksReducer,
  // etc...
});

// Persist configuration
const persistConfig = {
  key: 'root',
  storage: sessionStorage, // Using sessionStorage instead of localStorage
  version: 1,
  whitelist: ['auth'], // Only persist auth state
  // blacklist: [], // Add any slices you don't want to persist
};

// Create persisted reducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

// Configure store
export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
  devTools: process.env.NODE_ENV !== 'production', // Enable Redux DevTools in development
});

// Create persistor
export const persistor = persistStore(store);

// Export default store
export default store;
