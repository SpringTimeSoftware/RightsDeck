import React, { useState, useEffect } from "react";
import { ArrowUp } from "lucide-react";

const sections = [
  {
    title: "What information we collect from you",
    content: "We receive and store any information you enter on our website or give us in any other way, including via any App. This includes information that can identify you (\"personal information\"), including your first and last name, telephone number, postal and email addresses. We also receive and store information which you enter on our website or our app regarding business related activities. We do not take or store sensitive personal or financial information like credit card details, bank account details, medical records, or biometric information.",
  },
  {
    title: "Automatically Collected Information",
    content: "The Apps may collect certain information automatically, including, but not limited to, the type of device you use, your device's unique device ID, the IP address of your device, your operating system, the type of Internet browsers you use, and information about the way you use the Application.",
  },
  {
    title: "Real Time Location: STSSALESREP Mobile APP",
    content: "We provide services to Business entities and the APP is licensed to Business entities for use by the Field / Sales Team. You can only use and access the APP if you are authorized by your Employer. When you use our mobile app, we may use GPS technology to determine your current location in order to share your location details with your Employer as per our contract. The application does not collect your location data when it is not in use.",
  },
  {
    title: "How we use your information",
    content: "We use information about you to provide you with the products and services you request; to manage your account; to communicate with you in general; to respond to your questions and comments; to measure interest in and improve our products, services, website and our Apps; to notify you about special offers; to resolve disputes, collect fees, or troubleshoot problems; to prevent potentially prohibited or illegal activities; and to enforce our Terms of Use.",
  },
  {
    title: "Cookies and other technologies",
    content: "Cookies are small text files placed on your computer or mobile device when you visit websites. Cookies do not recognize you personally and are not harmful. They are used to improve your experience on the website, to provide us with analytics information, and to collect information about what features are of interest to you. We use cookies to allow you to login without having to type your login name each time and to understand what did and didn't interest you about our website.",
  },
  {
    title: "How we protect your information",
    content: "We are committed to protecting the information we collect. While no website or App can guarantee security, we have implemented appropriate administrative, technical, and physical security procedures to help protect the personal information you provide to us. Only authorized employees are permitted to access personal information, and they may only do so for permitted business functions.",
  },
  {
    title: "Children's privacy",
    content: "This is a general audience website and neither the website nor any App offer services directed to children. If we gain actual knowledge that a child under the age of 18 has provided any personal information to us without the parent's or guardian's consent, we will immediately delete this information.",
  },
  {
    title: "External links",
    content: "If any part of this website or any App links you to other sites, those sites do not operate under this Privacy Policy. We recommend you examine the privacy statements posted on those other websites to understand their procedures for collecting, using, and disclosing personal information.",
  },
  {
    title: "Transfer of personal information outside your country",
    content: "Please be aware that your information may be transferred to, stored, and processed in the United States, India or any other country where our servers are located. The data protection laws of those countries might not be as comprehensive as those in your country, but we take steps to ensure that your privacy is protected.",
  },
  {
    title: "Changes to this Privacy Policy",
    content: "We may update this Privacy Policy in the future. We will notify you about material changes by sending a notice to the email address you provided or by placing a prominent notice on our website.",
  },
];

const sharingItems = [
  "With your employer/business who has taken appropriate license from us.",
  "With STS Employees to provide service to you.",
  "As required by law, such as to comply with a subpoena or similar legal process.",
  "When we believe in good faith that disclosure is necessary to protect our rights or the safety of others.",
  "With our trusted service providers who have agreed to adhere to the rules set forth in this privacy statement.",
  "If SPRING TIME SOFTWARE is involved in a merger, acquisition, or sale of assets.",
  "When we believe it is appropriate to investigate or prevent illegal or suspected illegal activities.",
];

const PrivacyPolicy = () => {
  const [showScroll, setShowScroll] = useState(false);

  useEffect(() => {
    const handleScroll = () => setShowScroll(window.scrollY > 300);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="bg-blue-100">
      <div className="max-w-screen-2xl mx-auto px-8 py-8">

        {/* ── Hero ── */}
        <div className="bg-white rounded-[28px] px-10 py-12 shadow-sm mb-6">
          <span className="inline-block text-xs font-bold uppercase tracking-[0.16em] text-indigo-600 mb-4">
            Legal
          </span>
          <h1 className="text-4xl sm:text-5xl font-black text-gray-900 leading-tight tracking-tight mb-4">
            Privacy Policy
          </h1>
          <p className="text-gray-400 text-sm">
            Effective as of <span className="font-semibold text-gray-600">28 November 2016</span>
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">

          {/* ── Sections ── */}
          <div className="lg:col-span-2 space-y-4">
            {sections.map((sec, i) => (
              <div key={i} className="bg-white rounded-2xl px-7 py-6 shadow-sm">
                <h2 className="text-base font-bold text-gray-900 mb-3">{sec.title}</h2>
                <p className="text-sm text-gray-500 leading-relaxed">{sec.content}</p>
              </div>
            ))}
          </div>

          {/* ── Sidebar ── */}
          <div className="space-y-4">

            {/* With whom we share */}
            <div className="bg-[#07111f] rounded-[24px] px-7 py-7">
              <span className="inline-block text-[10px] font-bold uppercase tracking-[0.14em] text-cyan-400 mb-3">
                Data Sharing
              </span>
              <h2 className="text-lg font-bold text-white mb-5 leading-snug">
                With whom we share your information
              </h2>
              <p className="text-sm text-white/50 mb-4">We do not sell any personal information. We share only in these ways:</p>
              <ul className="space-y-3">
                {sharingItems.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="mt-1 flex-shrink-0 w-4 h-4 rounded-full bg-cyan-400/20 flex items-center justify-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 block" />
                    </span>
                    <span className="text-xs text-white/70 leading-snug">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Your choices */}
            <div className="bg-white rounded-2xl px-7 py-6 shadow-sm">
              <h2 className="text-base font-bold text-gray-900 mb-3">Your Choices</h2>
              <p className="text-sm text-gray-500 leading-relaxed mb-3">
                You can stop all collection of information by uninstalling the Application using the standard uninstall processes on your mobile device.
              </p>
              <p className="text-sm text-gray-500 leading-relaxed">
                You will also be given the opportunity to unsubscribe from commercial messages in any marketing email we send.
              </p>
            </div>

            {/* Contact */}
            <div className="bg-indigo-50 rounded-2xl px-7 py-6 border border-indigo-100">
              <h2 className="text-base font-bold text-gray-900 mb-2">Contact Us</h2>
              <p className="text-sm text-gray-500 mb-3">
                If you have questions about this Privacy Policy, please email us at:
              </p>
              <a
                href="mailto:info@springtimesoftware.net"
                className="text-indigo-600 font-semibold text-sm hover:underline"
              >
                info@springtimesoftware.net
              </a>
            </div>

          </div>
        </div>

      </div>

      {/* Scroll to Top */}
      {showScroll && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-6 right-6 z-50 bg-black/70 hover:bg-black/90 text-white p-3 rounded-full shadow-lg transition-colors"
          aria-label="Scroll to top"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};

export default PrivacyPolicy;
