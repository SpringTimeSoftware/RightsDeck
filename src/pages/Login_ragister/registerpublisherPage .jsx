import React, { useState } from "react";
import { EyeIcon, EyeSlashIcon } from "@heroicons/react/24/outline";
import axios from "axios";
import backgroundImg from "../../assets/newbgimage.jpg";

const Register = () => {
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [userType, setUserType] = useState("Publisher");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [number, setNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      alert("Passwords do not match.");
      return;
    }

    const params = {
      strCustomerName: name,
      strMobileNo: number,
      strEmailID: email,
      strPassword: password,
      strOTPNUMBER: 0,
      isSendSMS: false,
      strStatus: "",
      iCompanyID: 1,
      iBranchID: 9,
      accessCode: "34JS1Vtp1M5iIcDQTYhrY+YuFHjqcwi2ScSRVvx8WCA=",
    };

    try {
      const response = await axios.post(
        "https://astroadmin.cloudpub.in/api/WebInsertAppCustomer",
        null,
        {
          params,
          headers: {
            Authorization:
              "Basic LTExOkRDNkY3Q0NCMkRBRDQwQkI5QUYwOUJCRkYwN0MyNzNB",
          },
        }
      );
      console.log("Success:", response.data);
      alert("Registration successful!");
    } catch (error) {
      console.error("Error:", error.response ? error.response.data : error.message);
      alert("Registration failed.");
    }
  };

  const getDynamicLabel = () => {
    switch (userType) {
      case "Publisher":
        return "Publisher Name";
      case "Agent":
        return "Agent Name";
      case "Translation Company":
        return "Translation Company Name";
      case "Author":
        return "Author Name";
      case "Other":
        return "Name";
      default:
        return "Name";
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-6 py-10"
      style={{
        backgroundImage: `url(${backgroundImg})`,
        backgroundSize: "cover",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div className="w-full max-w-4xl bg-white/10 backdrop-blur-lg border border-white/50 rounded-xl p-10 text-white shadow-lg">
        <h2 className="text-3xl font-bold text-center mb-8">Create New Account</h2>

        {/* User Type Dropdown */}
        <div className="mb-6">
          <label className="block mb-1 text-sm text-white">Register As</label>
          <select
            value={userType}
            onChange={(e) => setUserType(e.target.value)}
            className="w-full px-4 py-2 rounded bg-white text-black border border-gray-300 focus:outline-none"
          >
            <option value="Publisher">Publisher</option>
            <option value="Agent">Agent</option>
            <option value="Translation Company">Translation Company</option>
            <option value="Author">Author</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block mb-1 text-sm text-white">{getDynamicLabel()}</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={`Enter ${getDynamicLabel()}`}
              className="w-full px-4 py-2 rounded bg-white text-black border border-gray-300 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block mb-1 text-sm text-white">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-2 rounded bg-white text-black border border-gray-300 focus:outline-none"
              required
            />
          </div>

          <div className="relative">
            <label className="block mb-1 text-sm text-white">New Password</label>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type={showNewPassword ? "text" : "password"}
              placeholder="Enter new password"
              className="w-full px-4 py-2 rounded bg-white text-black border-gray-300 pr-10"
              required
            />
            <button
              type="button"
              onClick={() => setShowNewPassword(!showNewPassword)}
              className="absolute right-3 top-9 text-gray-500"
            >
              {showNewPassword ? (
                <EyeSlashIcon className="h-5 w-5" />
              ) : (
                <EyeIcon className="h-5 w-5" />
              )}
            </button>
          </div>

          <div className="relative">
            <label className="block mb-1 text-sm text-white">Confirm Password</label>
            <input
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm your password"
              className="w-full px-4 py-2 rounded bg-white text-black border border-gray-300 pr-10"
              required
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-9 text-gray-500"
            >
              {showConfirmPassword ? (
                <EyeSlashIcon className="h-5 w-5" />
              ) : (
                <EyeIcon className="h-5 w-5" />
              )}
            </button>
          </div>

          <div>
            <label className="block mb-1 text-sm text-white">Phone Number</label>
            <input
              type="tel"
              value={number}
              onChange={(e) => setNumber(e.target.value)}
              placeholder="+91 -123-456-789"
              className="w-full px-4 py-2 rounded bg-white text-black border border-gray-300"
            />
          </div>

          <div className="md:col-span-2 mt-4">
            <button
              type="submit"
              className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 rounded-full transition"
            >
              Register
            </button>
            <p className="mt-6 text-center text-sm text-white/80">
              Already have an account?{" "}
              <a href="/login" className="text-yellow-400 hover:underline font-semibold">
                Login
              </a>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
