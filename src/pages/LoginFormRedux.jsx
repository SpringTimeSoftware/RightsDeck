import React, { useState, useEffect } from "react";
import { IoEyeOutline, IoEyeOffOutline, IoMailOutline } from "react-icons/io5";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  loginUser,
  clearError,
  selectIsAuthenticated,
  selectAuthLoading,
  selectAuthError,
} from "../store/slices/authSlice";
import { useAppSelector } from "../store/hooks";
import backgroundImg from "../assets/newbgimage.jpg";
import Loader from "../components/loder";
import { usePageLoader } from "../hooks/usePageLoader";

const LoginFormRedux = () => {
  const [userID, setUserID] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Redux state
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const loading = useAppSelector(selectAuthLoading);
  const error = useAppSelector(selectAuthError);

  const isLoading = usePageLoader(1600);

  useEffect(() => {
    // Clear any previous errors when component mounts
    dispatch(clearError());

    // If already authenticated, redirect to home
    if (isAuthenticated) {
      navigate("/");
    }
  }, [dispatch, isAuthenticated, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();

    // Dispatch login action
    const result = await dispatch(
      loginUser({
        userID,
        password,
        rememberMe,
      }),
    );

    // If login successful, navigate to home
    if (loginUser.fulfilled.match(result)) {
      navigate("/");
    }
  };

  if (isLoading) {
    return <Loader />;
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${backgroundImg})` }}
      />
      <div className="absolute inset-0" />

      <div className="relative z-10 bg-white/10 backdrop-blur-lg border border-white/50 rounded-xl p-10 w-96 max-w-full text-white shadow-lg">
        <h2 className="text-3xl font-semibold mb-8 text-center">Login</h2>

        <form onSubmit={handleLogin} className="space-y-6" autoComplete="off">
          <div className="relative">
            <input
              type="text"
              value={userID}
              onChange={(e) => setUserID(e.target.value)}
              required
              placeholder="Enter Your Email"
              className="w-full bg-transparent border-b border-white/70 py-3 px-2 text-white focus:outline-none focus:border-yellow-400"
            />
            <IoMailOutline
              className="absolute right-2 top-3 text-white/70"
              size={20}
            />
          </div>

          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Password"
              className="w-full bg-transparent border-b border-white/70 py-3 pr-10 px-2 text-white placeholder-white focus:outline-none focus:border-yellow-400"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-2 top-3 text-white/70 cursor-pointer"
            >
              {showPassword ? (
                <IoEyeOffOutline size={20} />
              ) : (
                <IoEyeOutline size={20} />
              )}
            </button>
          </div>

          <div className="flex justify-between items-center text-white/80 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={() => setRememberMe(!rememberMe)}
                className="w-4 h-4 text-yellow-400"
              />
              Remember me
            </label>
            <a href="#" className="hover:underline">
              Forgot Password?
            </a>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full ${
              loading ? "bg-gray-400" : "bg-yellow-400 hover:bg-yellow-500"
            } text-black font-semibold py-3 rounded-full transition`}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        {error && (
          <p className="mt-4 text-center text-sm font-semibold text-red-300">
            {error}
          </p>
        )}

        <p className="mt-6 text-center text-white/80 text-sm">
          Don't have an account?{" "}
          <Link
            to="/Registration"
            className="text-yellow-400 hover:underline font-semibold"
          >
            Register
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginFormRedux;
