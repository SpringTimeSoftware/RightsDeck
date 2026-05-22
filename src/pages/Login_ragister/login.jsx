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
} from "../../store/slices/authSlice";
import { useAppSelector } from "../../store/hooks";
import Loader from "../../components/loder";
import { usePageLoader } from "../../hooks/usePageLoader";

const LoginForm = () => {
  const [userID, setUserID] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ userID: "", password: "" });

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const loading = useAppSelector(selectAuthLoading);
  const error = useAppSelector(selectAuthError);
  const isLoading = usePageLoader(1600);

  useEffect(() => {
    dispatch(clearError());
    if (isAuthenticated) navigate("/");
  }, [dispatch, isAuthenticated, navigate]);

  const validateForm = () => {
    let newErrors = { userID: "", password: "" };
    let isValid = true;
    if (!userID.trim()) {
      newErrors.userID = "Email or User ID is required";
      isValid = false;
    } else if (userID.includes("@") && !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(userID)) {
      newErrors.userID = "Enter a valid email address";
      isValid = false;
    }
    if (!password.trim()) {
      newErrors.password = "Password is required";
      isValid = false;
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
      isValid = false;
    }
    setErrors(newErrors);
    return isValid;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    const result = await dispatch(loginUser({ userID, password, rememberMe }));
    if (loginUser.fulfilled.match(result)) navigate("/");
  };

  if (isLoading) return <Loader />;

  const features = [
    "Discover global rights opportunities",
    "Connect with publishers worldwide",
    "Manage your rights catalogue",
    "Track licensing agreements",
  ];

  return (
    <div className="bg-blue-100 flex-1 flex flex-col py-4">
      <div className="max-w-screen-2xl mx-auto px-8 w-full flex-1 flex flex-col">

        {/* Two-panel card */}
        <div className="flex-1 flex rounded-[28px] overflow-hidden shadow-sm min-h-[560px]">

          {/* ── LEFT PANEL (dark branding) ── */}
          <div
            className="hidden lg:flex flex-col justify-between w-[45%] px-10 py-10"
            style={{ background: "#07111f" }}
          >
            {/* Top: gradient bar + logo */}
            <div>
              <div className="h-[4px] w-16 rounded-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-teal-500 mb-8" />

              {/* Logo */}
              <div className="flex items-center gap-3 mb-8">
                <div className="flex h-[48px] w-[48px] items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-[4px_4px_0px_rgba(255,255,255,0.1)]">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </div>
                <span className="text-[20px] font-extrabold tracking-tight text-white">
                  Rights Deck.Com
                </span>
              </div>

              <h2 className="text-3xl font-black text-white leading-snug mb-4">
                Your global rights<br />discovery platform
              </h2>
              <p className="text-sm text-white/50 leading-relaxed mb-10">
                Connect publishers, buyers and translators across the world through a single unified platform.
              </p>

              {/* Feature list */}
              <ul className="space-y-3">
                {features.map((f, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-cyan-400/20 flex items-center justify-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 block" />
                    </span>
                    <span className="text-sm text-white/70">{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Bottom tagline */}
            <div className="mt-10">
              <div className="h-[1px] bg-white/10 mb-6" />
              <p className="text-xs text-white/30 leading-relaxed">
                Spring Time Software Solutions Pvt. Ltd.<br />
                Trusted by publishers since 2002
              </p>
            </div>
          </div>

          {/* ── RIGHT PANEL (form) ── */}
          <div className="flex-1 bg-white flex items-center justify-center px-8 py-10">
            <div className="w-full max-w-sm">

              {/* Heading */}
              <div className="mb-8">
                <span className="inline-block text-[11px] font-bold uppercase tracking-[0.18em] text-indigo-600 mb-3">
                  Welcome Back
                </span>
                <h1 className="text-3xl font-black text-[#071428] leading-tight">
                  Sign in to your<br />account
                </h1>
                <p className="text-sm text-gray-400 mt-2">
                  Enter your credentials to continue
                </p>
              </div>

              <form onSubmit={handleLogin} className="space-y-5" autoComplete="off">

                {/* Email */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-[0.14em] text-gray-400 mb-2">
                    Email / User ID
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={userID}
                      onChange={(e) => { setUserID(e.target.value); setErrors({ ...errors, userID: "" }); }}
                      placeholder="Enter your email"
                      className={`w-full px-4 py-3 pr-10 rounded-xl border text-sm text-gray-900 bg-gray-50 outline-none transition
                        ${errors.userID
                          ? "border-red-400 focus:border-red-500"
                          : "border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:bg-white"
                        }`}
                    />
                    <IoMailOutline className="absolute right-3 top-3.5 text-gray-400" size={17} />
                  </div>
                  {errors.userID && <p className="mt-1 text-xs text-red-500 font-medium">{errors.userID}</p>}
                </div>

                {/* Password */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-[0.14em] text-gray-400 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); setErrors({ ...errors, password: "" }); }}
                      placeholder="Enter your password"
                      className={`w-full px-4 py-3 pr-10 rounded-xl border text-sm text-gray-900 bg-gray-50 outline-none transition
                        ${errors.password
                          ? "border-red-400 focus:border-red-500"
                          : "border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:bg-white"
                        }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3.5 text-gray-400 hover:text-indigo-500 transition"
                    >
                      {showPassword ? <IoEyeOffOutline size={17} /> : <IoEyeOutline size={17} />}
                    </button>
                  </div>
                  {errors.password && <p className="mt-1 text-xs text-red-500 font-medium">{errors.password}</p>}
                </div>

                {/* Remember me */}
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm text-gray-500 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={() => setRememberMe(!rememberMe)}
                      className="w-4 h-4 accent-indigo-600 rounded"
                    />
                    Remember me
                  </label>
                </div>

                {/* API Error */}
                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                    <p className="text-sm text-red-600 font-medium">{error}</p>
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full py-3 rounded-xl font-bold text-sm tracking-wide transition-all
                    ${loading
                      ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                      : "bg-[#071428] hover:opacity-90 text-white shadow-md"
                    }`}
                >
                  {loading ? "Signing in..." : "Sign In →"}
                </button>

              </form>

              {/* Divider */}
              <div className="flex items-center gap-3 my-6">
                <div className="flex-1 h-px bg-gray-100" />
                <span className="text-xs text-gray-300 font-medium">OR</span>
                <div className="flex-1 h-px bg-gray-100" />
              </div>

              <p className="text-center text-sm text-gray-500">
                Don&apos;t have an account?{" "}
                <Link to="/Registration" className="text-indigo-600 hover:underline font-bold">
                  Create Account
                </Link>
              </p>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default LoginForm;
