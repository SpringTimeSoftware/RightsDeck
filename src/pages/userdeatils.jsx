import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, MapPin, Phone, Calendar, User, BadgeInfo, LogOut } from "lucide-react";
import Loader from "../components/loder";
import { usePageLoader } from "../hooks/usePageLoader";
import { fetchUserDetails } from "../services/api";
import { useIsAuthenticated, useCustID, useAppDispatch, useUser } from "../store/hooks";
import { logout } from "../store/slices/authSlice";

const UserDetailsPage = () => {
  const [userDetails, setUserDetails] = useState(null);
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);

  const navigate   = useNavigate();
  const dispatch   = useAppDispatch();
  const isLoggedIn = useIsAuthenticated();
  const custID     = useCustID();
  const user       = useUser();

  const getUserDetails = useCallback(async () => {
    setLoading(true); setError(""); setUserDetails(null);
    try {
      const data = await fetchUserDetails({ striCompanyID: "1", strCustomerID: custID });
      if (Array.isArray(data) && data.length > 0) setUserDetails(data[0]);
      else if (typeof data === "object" && data !== null) setUserDetails(data);
      else setError("No user data found.");
    } catch {
      setError("Failed to fetch data. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [custID]);

  useEffect(() => {
    if (!isLoggedIn || !custID) setError("Customer ID not found. Please login again.");
  }, [isLoggedIn, custID]);

  useEffect(() => {
    if (custID) getUserDetails();
  }, [custID, getUserDetails]);

  const isLoading = usePageLoader(1000);
  if (isLoading) return <Loader />;

  const handleLogout = () => { dispatch(logout()); navigate("/login"); };

  if (loading) return (
    <div className="min-h-screen bg-gradient-to-br from-[#eef4ff] via-[#f8faff] to-[#f4f7ff] flex items-center justify-center">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-gradient-to-br from-[#eef4ff] via-[#f8faff] to-[#f4f7ff] flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-sm px-8 py-10 text-center max-w-sm">
        <p className="text-red-500 font-semibold text-sm mb-4">{error}</p>
        <button onClick={() => navigate("/login")}
          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl transition">
          Go to Login
        </button>
      </div>
    </div>
  );

  if (!userDetails) return null;

  const initial = (userDetails.CustName || "U").charAt(0).toUpperCase();

  const rows = [
    { icon: <BadgeInfo className="w-5 h-5 text-indigo-500" />, label: "Customer ID",  value: userDetails.CustID },
    { icon: <User      className="w-5 h-5 text-green-500"  />, label: "Full Name",    value: userDetails.CustName },
    { icon: <Mail      className="w-5 h-5 text-blue-500"   />, label: "Email",        value: userDetails.EmailID },
    { icon: <Phone     className="w-5 h-5 text-purple-500" />, label: "Phone",        value: userDetails.Mobile },
    { icon: <MapPin    className="w-5 h-5 text-rose-500"   />, label: "Address",      value: userDetails.address || "Spring Time" },
    { icon: <Calendar  className="w-5 h-5 text-orange-500" />, label: "Member Since", value: userDetails.createdAt ? new Date(userDetails.createdAt).toLocaleDateString() : "N/A" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#eef4ff] via-[#f8faff] to-[#f4f7ff] py-10 px-4">
      <div className="max-w-5xl mx-auto">

        {/* Hero Card */}
        <div className="relative overflow-hidden rounded-[32px] border border-white/60 bg-white/80 backdrop-blur-xl shadow-[0_20px_60px_rgba(99,102,241,0.15)]">

          {/* Background Glow */}
          <div className="absolute -top-20 -right-20 h-72 w-72 rounded-full bg-indigo-200/40 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 h-60 w-60 rounded-full bg-cyan-100/40 blur-3xl pointer-events-none" />

          <div className="relative z-10 p-8 md:p-10">

            {/* Top Section */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8">

              {/* Left — Avatar + Name */}
              <div className="flex items-center gap-6">
                <div className="relative flex-shrink-0">
                  <div className="h-28 w-28 rounded-[28px] bg-gradient-to-br from-indigo-500 to-purple-600 p-[3px] shadow-xl">
                    <div className="flex h-full w-full items-center justify-center rounded-[26px] bg-white text-4xl font-black text-indigo-600">
                      {initial}
                    </div>
                  </div>
                  <div className="absolute bottom-2 right-2 h-5 w-5 rounded-full border-4 border-white bg-green-500" />
                </div>

                <div>
                  <p className="mb-2 inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-indigo-600">
                    {user?.userType || "User"}
                  </p>
                  <h1 className="text-3xl font-black tracking-tight text-gray-900">
                    {userDetails.CustName}
                  </h1>
                  <p className="mt-1 text-[15px] text-gray-500">Welcome back to your dashboard</p>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    {userDetails.EmailID && (
                      <div className="flex items-center gap-2 rounded-full bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700">
                        <Mail className="h-4 w-4 text-indigo-500" />
                        {userDetails.EmailID}
                      </div>
                    )}
                    {userDetails.Mobile && (
                      <div className="flex items-center gap-2 rounded-full bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700">
                        <Phone className="h-4 w-4 text-purple-500" />
                        {userDetails.Mobile}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right — Stat Boxes */}
              <div className="grid grid-cols-2 gap-4 flex-shrink-0">
                <div className="rounded-2xl border border-indigo-100 bg-indigo-50 px-6 py-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-indigo-500">Customer ID</p>
                  <h3 className="mt-2 text-xl font-black text-indigo-700">{userDetails.CustID}</h3>
                </div>
                <div className="rounded-2xl border border-purple-100 bg-purple-50 px-6 py-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-purple-500">Status</p>
                  <h3 className="mt-2 text-xl font-black text-purple-700">Active</h3>
                </div>
              </div>
            </div>

            {/* Divider */}
            <div className="my-8 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />

            {/* Details Grid */}
            <div className="grid gap-5 md:grid-cols-2">
              {rows.map(({ icon, label, value }) => (
                <div key={label}
                  className="group rounded-2xl border border-gray-100 bg-white/70 p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-50 to-purple-50">
                      {icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-gray-400">{label}</p>
                      <h3 className="mt-1.5 text-[15px] font-bold text-gray-900 break-words">{value || "—"}</h3>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="mt-10 flex flex-col sm:flex-row gap-4">
              {/* <button className="flex-1 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4 text-sm font-bold text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl">
                Edit Profile
              </button> */}
              <button onClick={handleLogout}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-red-100 bg-red-50 px-6 py-4 text-sm font-bold text-red-600 transition-all duration-300 hover:-translate-y-1 hover:bg-red-100">
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDetailsPage;
