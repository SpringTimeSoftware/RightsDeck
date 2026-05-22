import React, { useState, useEffect } from "react";
import { EyeIcon, EyeSlashIcon } from "@heroicons/react/24/outline";
import Loader from "../../components/loder";
import { usePageLoader } from "../../hooks/usePageLoader";
import { registerUser, clearError, selectAuthLoading, selectAuthError } from "../../store/slices/authSlice";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { Link, useNavigate } from "react-router-dom";

const Register = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const authLoading = useAppSelector(selectAuthLoading);
  const authError = useAppSelector(selectAuthError);

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [userType, setUserType] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [number, setNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [errors, setErrors] = useState({
    userType: "",
    name: "",
    email: "",
    number: "",
    password: "",
    confirmPassword: "",
  });

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  // ── Validators ──────────────────────────────────────────────
  const validateUserType = (val) => {
    if (!val) return "Please select an account type";
    const valid = ["Publisher", "Buyer", "Translator"];
    if (!valid.includes(val)) return "Invalid account type selected";
    return "";
  };

  const validateName = (val) => {
    if (!val.trim()) return "Name is required";
    if (val.trim().length < 2) return "Name must be at least 2 characters";
    if (val.trim().length > 100) return "Name must be under 100 characters";
    if (!/^[a-zA-Z\s.'-]+$/.test(val.trim())) return "Name can only contain letters, spaces, and . ' -";
    return "";
  };

  const validateEmail = (val) => {
    if (!val.trim()) return "Email is required";
    if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(val.trim())) return "Enter a valid email address";
    return "";
  };

  const validatePhone = (val) => {
    if (!val.trim()) return "Phone number is required";
    const digits = val.replace(/[\s\-().+]/g, "");
    if (!/^\d+$/.test(digits)) return "Phone number can only contain digits, spaces, +, - and ()";
    if (digits.length < 7) return "Phone number is too short";
    if (digits.length > 15) return "Phone number is too long";
    return "";
  };

  const validatePassword = (val) => {
    if (!val) return "Password is required";
    if (val.length < 8) return "Password must be at least 8 characters";
    if (!/[A-Z]/.test(val)) return "Password must include at least one uppercase letter";
    if (!/[a-z]/.test(val)) return "Password must include at least one lowercase letter";
    if (!/[0-9]/.test(val)) return "Password must include at least one number";
    if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(val)) return "Password must include at least one special character";
    return "";
  };

  const validateConfirmPassword = (val, pwd) => {
    if (!val) return "Please confirm your password";
    if (val !== pwd) return "Passwords do not match";
    return "";
  };

  const validateAll = () => {
    const newErrors = {
      userType: validateUserType(userType),
      name: validateName(name),
      email: validateEmail(email),
      number: validatePhone(number),
      password: validatePassword(password),
      confirmPassword: validateConfirmPassword(confirmPassword, password),
    };
    setErrors(newErrors);
    return Object.values(newErrors).every((e) => e === "");
  };

  // ── Field-level clear on change ──────────────────────────────
  const handleUserTypeChange = (val) => {
    setUserType(val);
    setErrors((prev) => ({ ...prev, userType: validateUserType(val) }));
  };

  const handleNameChange = (val) => {
    setName(val);
    setErrors((prev) => ({ ...prev, name: validateName(val) }));
  };

  const handleEmailChange = (val) => {
    setEmail(val);
    setErrors((prev) => ({ ...prev, email: validateEmail(val) }));
  };

  const handlePhoneChange = (val) => {
    setNumber(val);
    setErrors((prev) => ({ ...prev, number: validatePhone(val) }));
  };

  const handlePasswordChange = (val) => {
    setPassword(val);
    setErrors((prev) => ({
      ...prev,
      password: validatePassword(val),
      confirmPassword: confirmPassword ? validateConfirmPassword(confirmPassword, val) : prev.confirmPassword,
    }));
  };

  const handleConfirmPasswordChange = (val) => {
    setConfirmPassword(val);
    setErrors((prev) => ({ ...prev, confirmPassword: validateConfirmPassword(val, password) }));
  };

  // ── Password strength ────────────────────────────────────────
  const getPasswordStrength = (pwd) => {
    if (!pwd) return { score: 0, label: "", color: "" };
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[a-z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(pwd)) score++;
    if (score <= 2) return { score, label: "Weak", color: "bg-red-400" };
    if (score <= 3) return { score, label: "Fair", color: "bg-yellow-400" };
    if (score === 4) return { score, label: "Good", color: "bg-blue-400" };
    return { score, label: "Strong", color: "bg-green-500" };
  };

  const strength = getPasswordStrength(password);

  // ── Submit ────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateAll()) return;

    const registerData = { name, email, number, password, userType };
    try {
      const resultAction = await dispatch(registerUser(registerData));
      if (registerUser.fulfilled.match(resultAction)) {
        alert("Successfully registered your Account");
        navigate("/login");
      } else {
        alert(resultAction.payload || "Registration failed.");
      }
    } catch (error) {
      console.error("Registration error:", error);
      alert("Registration failed.");
    }
  };

  const getDynamicLabel = () => {
    switch (userType) {
      case "Publisher": return "Publisher Name";
      case "Buyer": return "Buyer Name";
      case "Translator": return "Translator Name";
      default: return "Name";
    }
  };

  const isLoading = usePageLoader(1000);
  if (isLoading || authLoading) return <Loader />;

  const inputBase = "w-full px-4 py-3 rounded-xl border text-gray-900 text-sm outline-none bg-gray-50 transition focus:bg-white focus:ring-2";
  const inputClass = (field) =>
    `${inputBase} ${errors[field] ? "border-red-400 focus:border-red-500 focus:ring-red-100" : "border-gray-200 focus:border-indigo-500 focus:ring-indigo-100"}`;
  const labelClass = "block text-[11px] font-bold uppercase tracking-[0.14em] text-gray-400 mb-2";

  const steps = [
    { num: "01", label: "Choose account type" },
    { num: "02", label: "Fill in your details" },
    { num: "03", label: "Start discovering rights" },
  ];

  return (
    <div className="bg-blue-100 flex-1 flex flex-col py-4">
      <div className="max-w-screen-2xl mx-auto px-8 w-full flex-1 flex flex-col">

        <div className="flex-1 flex rounded-[28px] overflow-hidden shadow-sm min-h-[600px]">

          {/* ── LEFT PANEL ── */}
          <div className="hidden lg:flex flex-col justify-between w-[38%] px-10 py-10" style={{ background: "#07111f" }}>
            <div>
              <div className="h-[4px] w-16 rounded-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-teal-500 mb-8" />
              <div className="flex items-center gap-3 mb-8">
                <div className="flex h-[48px] w-[48px] items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-[4px_4px_0px_rgba(255,255,255,0.1)]">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </div>
                <span className="text-[20px] font-extrabold tracking-tight text-white">Rights Deck.Com</span>
              </div>
              <h2 className="text-3xl font-black text-white leading-snug mb-3">
                Join thousands of<br />publishers globally
              </h2>
              <p className="text-sm text-white/50 leading-relaxed mb-10">
                Create your free account and start exploring rights opportunities across the world.
              </p>
              <div className="space-y-5">
                {steps.map((s, i) => (
                  <div key={i} className="flex items-start gap-4">
                    <span className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-[11px] font-black" style={{ background: "rgba(99,102,241,0.2)", color: "#818cf8" }}>
                      {s.num}
                    </span>
                    <p className="text-sm font-semibold text-white/80 pt-1">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-10">
              <div className="h-[1px] bg-white/10 mb-6" />
              <p className="text-xs text-white/30 leading-relaxed">
                Spring Time Software Solutions Pvt. Ltd.<br />Trusted by publishers since 2002
              </p>
            </div>
          </div>

          {/* ── RIGHT PANEL ── */}
          <div className="flex-1 bg-white flex items-center justify-center px-8 py-10">
            <div className="w-full max-w-xl">

              <div className="mb-7">
                <span className="inline-block text-[11px] font-bold uppercase tracking-[0.18em] text-indigo-600 mb-3">Get Started</span>
                <h1 className="text-3xl font-black text-[#071428] leading-tight">Create New Account</h1>
                <p className="text-sm text-gray-400 mt-2">Fill in the details below to get started</p>
              </div>

              {authError && (
                <div className="mb-5 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                  <p className="text-sm text-red-600 font-medium">{authError}</p>
                </div>
              )}

              {/* Register As */}
              <div className="mb-5">
                <label className={labelClass}>Register As</label>
                <select
                  value={userType}
                  onChange={(e) => handleUserTypeChange(e.target.value)}
                  className={inputClass("userType")}
                >
                  <option value="">-- Select account type --</option>
                  <option value="Publisher">Publisher</option>
                  <option value="Buyer">Buyer</option>
                  <option value="Translator">Translator</option>
                </select>
                {errors.userType && <p className="mt-1 text-xs text-red-500 font-medium">{errors.userType}</p>}
              </div>

              <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 md:grid-cols-2 gap-5">

                {/* Name */}
                <div>
                  <label className={labelClass}>{getDynamicLabel()}</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder={`Enter ${getDynamicLabel()}`}
                    className={inputClass("name")}
                  />
                  {errors.name && <p className="mt-1 text-xs text-red-500 font-medium">{errors.name}</p>}
                </div>

                {/* Email */}
                <div>
                  <label className={labelClass}>Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => handleEmailChange(e.target.value)}
                    placeholder="you@example.com"
                    className={inputClass("email")}
                  />
                  {errors.email && <p className="mt-1 text-xs text-red-500 font-medium">{errors.email}</p>}
                </div>

                {/* New Password */}
                <div className="relative">
                  <label className={labelClass}>New Password</label>
                  <input
                    value={password}
                    onChange={(e) => handlePasswordChange(e.target.value)}
                    type={showNewPassword ? "text" : "password"}
                    placeholder="Min 8 chars, A-Z, 0-9, symbol"
                    className={inputClass("password") + " pr-10"}
                  />
                  <button type="button" onClick={() => setShowNewPassword(!showNewPassword)} className="absolute right-3 top-9 text-gray-400 hover:text-indigo-500 transition">
                    {showNewPassword ? <EyeSlashIcon className="h-[17px] w-[17px]" /> : <EyeIcon className="h-[17px] w-[17px]" />}
                  </button>
                  {/* Strength bar */}
                  {password && (
                    <div className="mt-2">
                      <div className="flex gap-1 mb-1">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <div key={i} className={`flex-1 h-1 rounded-full transition-all ${i <= strength.score ? strength.color : "bg-gray-200"}`} />
                        ))}
                      </div>
                      <p className={`text-[10px] font-bold ${strength.score <= 2 ? "text-red-500" : strength.score <= 3 ? "text-yellow-500" : strength.score === 4 ? "text-blue-500" : "text-green-600"}`}>
                        {strength.label} password
                      </p>
                    </div>
                  )}
                  {errors.password && <p className="mt-1 text-xs text-red-500 font-medium">{errors.password}</p>}
                </div>

                {/* Confirm Password */}
                <div className="relative">
                  <label className={labelClass}>Confirm Password</label>
                  <input
                    value={confirmPassword}
                    onChange={(e) => handleConfirmPasswordChange(e.target.value)}
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Re-enter your password"
                    className={inputClass("confirmPassword") + " pr-10"}
                  />
                  <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-9 text-gray-400 hover:text-indigo-500 transition">
                    {showConfirmPassword ? <EyeSlashIcon className="h-[17px] w-[17px]" /> : <EyeIcon className="h-[17px] w-[17px]" />}
                  </button>
                  {confirmPassword && !errors.confirmPassword && (
                    <p className="mt-1 text-xs text-green-600 font-medium">✓ Passwords match</p>
                  )}
                  {errors.confirmPassword && <p className="mt-1 text-xs text-red-500 font-medium">{errors.confirmPassword}</p>}
                </div>

                {/* Phone */}
                <div>
                  <label className={labelClass}>Phone Number</label>
                  <input
                    type="tel"
                    value={number}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                    placeholder="Enter your phone number"
                    className={inputClass("number")}
                  />
                  {errors.number && <p className="mt-1 text-xs text-red-500 font-medium">{errors.number}</p>}
                </div>

                {/* Submit */}
                <div className="md:col-span-2 mt-1">
                  <button
                    type="submit"
                    disabled={authLoading}
                    className={`w-full py-3 rounded-xl font-bold text-sm tracking-wide transition-all shadow-md ${
                      authLoading ? "bg-gray-200 text-gray-400 cursor-not-allowed" : "bg-[#071428] hover:opacity-90 text-white"
                    }`}
                  >
                    {authLoading ? "Registering..." : "Create Account →"}
                  </button>

                  <div className="flex items-center gap-3 my-5">
                    <div className="flex-1 h-px bg-gray-100" />
                    <span className="text-xs text-gray-300 font-medium">OR</span>
                    <div className="flex-1 h-px bg-gray-100" />
                  </div>

                  <p className="text-center text-sm text-gray-500">
                    Already have an account?{" "}
                    <Link to="/login" className="text-indigo-600 hover:underline font-bold">Sign In</Link>
                  </p>
                </div>

              </form>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Register;
