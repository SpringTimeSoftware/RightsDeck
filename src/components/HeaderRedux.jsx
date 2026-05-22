import React, { useState, useEffect, useRef } from "react";
import { Search, X, Menu, User } from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useDispatch } from 'react-redux';
import { logout, loginUser, clearError } from '../store/slices/authSlice';
import { 
  useIsAuthenticated, 
  useCustName, 
  useUserType, 
  useAuthLoading, 
  useAuthError 
} from '../store/hooks';
import booklogo from "../../src/assets/newlogo.png";
import userimg from "../../src/assets/userimg.png";
import loginimg from "../../src/assets/loginicon.png";
import { IoEyeOutline, IoEyeOffOutline, IoMailOutline } from "react-icons/io5";
import { useTranslation } from "react-i18next";

const HeaderRedux = () => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [showLoginCard, setShowLoginCard] = useState(false);
  const [userID, setUserID] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [books, setBooks] = useState([]);
  const [booksLoading, setBooksLoading] = useState(false);
  const [booksError, setBooksError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const userMenuRef = useRef(null);
  const loginRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { t, i18n } = useTranslation();

  // Redux state
  const isAuthenticated = useIsAuthenticated();
  const custName = useCustName();
  const userType = useUserType();
  const authLoading = useAuthLoading();
  const authError = useAuthError();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target) &&
        !event.target.closest("#user-menu-trigger")
      ) {
        setUserMenuOpen(false);
      }

      if (
        loginRef.current &&
        !loginRef.current.contains(event.target) &&
        !event.target.closest("#login-trigger")
      ) {
        setShowLoginCard(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/searchheaderbook?query=${encodeURIComponent(query)}`);
      setIsSearchOpen(false);
      setQuery("");
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    setUserMenuOpen(false);
    navigate("/");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    
    const result = await dispatch(loginUser({
      userID,
      password,
      rememberMe
    }));
    
    if (loginUser.fulfilled.match(result)) {
      setShowLoginCard(false);
      setUserID("");
      setPassword("");
      setRememberMe(false);
      // Optionally navigate or reload
    }
  };

  const toggleUserMenu = () => {
    setUserMenuOpen(!userMenuOpen);
  };

  const toggleLoginCard = () => {
    setShowLoginCard(!showLoginCard);
    if (!showLoginCard) {
      dispatch(clearError()); // Clear any previous errors
    }
  };

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
  };

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <img src={booklogo} alt="BookBank" className="h-10 w-auto" />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            <Link to="/" className="text-gray-700 hover:text-blue-600 font-medium">
              {t('home')}
            </Link>
            <Link to="/about-us" className="text-gray-700 hover:text-blue-600 font-medium">
              {t('about')}
            </Link>
            <Link to="/publisherpage" className="text-gray-700 hover:text-blue-600 font-medium">
              {t('publishers')}
            </Link>
            <Link to="/newarrivals" className="text-gray-700 hover:text-blue-600 font-medium">
              {t('new_arrivals')}
            </Link>
          </nav>

          {/* Search and User Actions */}
          <div className="flex items-center space-x-4">
            {/* Language Selector */}
            <div className="hidden md:flex space-x-2">
              <button
                onClick={() => changeLanguage('en')}
                className={`px-2 py-1 text-sm rounded ${i18n.language === 'en' ? 'bg-blue-500 text-white' : 'text-gray-600'}`}
              >
                EN
              </button>
              <button
                onClick={() => changeLanguage('ja')}
                className={`px-2 py-1 text-sm rounded ${i18n.language === 'ja' ? 'bg-blue-500 text-white' : 'text-gray-600'}`}
              >
                JP
              </button>
            </div>

            {/* Search */}
            <div className="relative">
              {isSearchOpen ? (
                <form onSubmit={handleSearch} className="flex items-center">
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t('search_placeholder')}
                    className="w-64 px-4 py-2 border rounded-full focus:outline-none focus:border-blue-500"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setIsSearchOpen(false)}
                    className="ml-2 p-2 text-gray-500 hover:text-gray-700"
                  >
                    <X size={20} />
                  </button>
                </form>
              ) : (
                <button
                  onClick={() => setIsSearchOpen(true)}
                  className="p-2 text-gray-600 hover:text-blue-600"
                >
                  <Search size={20} />
                </button>
              )}
            </div>

            {/* User Authentication */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  id="user-menu-trigger"
                  onClick={toggleUserMenu}
                  className="flex items-center space-x-2 p-2 text-gray-600 hover:text-blue-600"
                >
                  <img src={userimg} alt="User" className="h-8 w-8 rounded-full" />
                  <span className="hidden md:block text-sm font-medium">
                    {custName || 'User'}
                  </span>
                </button>

                {userMenuOpen && (
                  <div
                    ref={userMenuRef}
                    className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50"
                  >
                    <div className="px-4 py-2 text-sm text-gray-500 border-b">
                      {custName}
                      <br />
                      <span className="text-xs">{userType}</span>
                    </div>
                    <Link
                      to="/profile"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      Profile
                    </Link>
                    <Link
                      to="/settings"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      Settings
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="relative">
                <button
                  id="login-trigger"
                  onClick={toggleLoginCard}
                  className="flex items-center space-x-2 p-2 text-gray-600 hover:text-blue-600"
                >
                  <img src={loginimg} alt="Login" className="h-6 w-6" />
                  <span className="hidden md:block text-sm font-medium">Login</span>
                </button>

                {showLoginCard && (
                  <div
                    ref={loginRef}
                    className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg p-6 z-50"
                  >
                    <h3 className="text-lg font-semibold mb-4">Quick Login</h3>
                    
                    <form onSubmit={handleLogin} className="space-y-4">
                      <div className="relative">
                        <input
                          type="text"
                          value={userID}
                          onChange={(e) => setUserID(e.target.value)}
                          required
                          placeholder="Enter Your Email"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
                        />
                        <IoMailOutline className="absolute right-3 top-3 text-gray-400" size={16} />
                      </div>

                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          placeholder="Password"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-3 text-gray-400"
                        >
                          {showPassword ? <IoEyeOffOutline size={16} /> : <IoEyeOutline size={16} />}
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={rememberMe}
                            onChange={() => setRememberMe(!rememberMe)}
                            className="mr-2"
                          />
                          <span className="text-sm text-gray-600">Remember me</span>
                        </label>
                      </div>

                      <button
                        type="submit"
                        disabled={authLoading}
                        className={`w-full py-2 rounded-md font-medium ${
                          authLoading 
                            ? "bg-gray-300 text-gray-500" 
                            : "bg-blue-600 hover:bg-blue-700 text-white"
                        }`}
                      >
                        {authLoading ? "Logging in..." : "Login"}
                      </button>
                    </form>

                    {authError && (
                      <p className="mt-2 text-sm text-red-600">{authError}</p>
                    )}

                    <div className="mt-4 text-center">
                      <p className="text-sm text-gray-600">
                        Don't have an account?{" "}
                        <Link 
                          to="/Registration" 
                          className="text-blue-600 hover:underline"
                          onClick={() => setShowLoginCard(false)}
                        >
                          Register
                        </Link>
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="lg:hidden p-2 text-gray-600 hover:text-blue-600"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {menuOpen && (
          <div className="lg:hidden border-t border-gray-200 py-4">
            <nav className="flex flex-col space-y-2">
              <Link 
                to="/" 
                className="py-2 text-gray-700 hover:text-blue-600"
                onClick={() => setMenuOpen(false)}
              >
                {t('home')}
              </Link>
              <Link 
                to="/about-us" 
                className="py-2 text-gray-700 hover:text-blue-600"
                onClick={() => setMenuOpen(false)}
              >
                {t('about')}
              </Link>
              <Link 
                to="/publisherpage" 
                className="py-2 text-gray-700 hover:text-blue-600"
                onClick={() => setMenuOpen(false)}
              >
                {t('publishers')}
              </Link>
              <Link 
                to="/newarrivals" 
                className="py-2 text-gray-700 hover:text-blue-600"
                onClick={() => setMenuOpen(false)}
              >
                {t('new_arrivals')}
              </Link>
              
              {/* Mobile Language Selector */}
              <div className="flex space-x-2 py-2">
                <button
                  onClick={() => changeLanguage('en')}
                  className={`px-3 py-1 text-sm rounded ${i18n.language === 'en' ? 'bg-blue-500 text-white' : 'text-gray-600 border'}`}
                >
                  EN
                </button>
                <button
                  onClick={() => changeLanguage('ja')}
                  className={`px-3 py-1 text-sm rounded ${i18n.language === 'ja' ? 'bg-blue-500 text-white' : 'text-gray-600 border'}`}
                >
                  JP
                </button>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default HeaderRedux;
