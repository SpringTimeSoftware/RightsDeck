import React, { useState, useEffect } from "react";
import { ArrowUp } from "lucide-react";

const termsSections = [
  {
    num: 1,
    title: "Online Store Terms",
    content: "By agreeing to these Terms of Service, you represent that you are at least the age of majority in your state or province of residence. You may not use our products for any illegal or unauthorized purpose nor may you violate any laws in your jurisdiction (including copyright laws). You must not transmit any worms, viruses or any code of a destructive nature. A breach or violation of any of the Terms will result in an immediate termination of your Services.",
  },
  {
    num: 2,
    title: "General Conditions",
    content: "We reserve the right to refuse service to anyone for any reason at any time. You understand that your content may be transferred unencrypted and involve transmissions over various networks. Credit card information is always encrypted during transfer over networks. You agree not to reproduce, duplicate, copy, sell, resell or exploit any portion of the Service without express written permission by us.",
  },
  {
    num: 3,
    title: "Accuracy, Completeness and Timeliness of Information",
    content: "We are not responsible if information made available on this site is not accurate, complete or current. The material on this site is provided for general information only and should not be relied upon as the sole basis for making decisions. This site may contain certain historical information provided for your reference only. We reserve the right to modify the contents of this site at any time.",
  },
  {
    num: 4,
    title: "Modifications to the Service and Prices",
    content: "Prices for our products are subject to change without notice. We reserve the right at any time to modify or discontinue the Service (or any part or content thereof) without notice. We shall not be liable to you or to any third-party for any modification, price change, suspension or discontinuance of the Service.",
  },
  {
    num: 5,
    title: "Products or Services",
    content: "Certain products or services may be available exclusively online through the website and may have limited quantities subject to our Return Policy. We reserve the right to limit the sales of our products or Services to any person, geographic region or jurisdiction. All descriptions of products or product pricing are subject to change at any time without notice.",
  },
  {
    num: 6,
    title: "Accuracy of Billing and Account Information",
    content: "We reserve the right to refuse any order you place with us. We may limit or cancel quantities purchased per person, per household or per order. You agree to provide current, complete and accurate purchase and account information for all purchases made at our store.",
  },
  {
    num: 7,
    title: "Optional Tools",
    content: "We may provide you with access to third-party tools over which we neither monitor nor have any control. We provide access to such tools as is and as available without any warranties. Any use by you of optional tools offered through the site is entirely at your own risk and discretion.",
  },
  {
    num: 8,
    title: "Third-Party Links",
    content: "Certain content, products and services available via our Service may include materials from third-parties. Third-party links on this site may direct you to third-party websites that are not affiliated with us. We are not responsible for examining or evaluating the content or accuracy and we do not warrant and will not have any liability for any third-party materials.",
  },
  {
    num: 9,
    title: "User Comments, Feedback and Other Submissions",
    content: "If you send creative ideas, suggestions, proposals, plans, or other materials (collectively, comments), you agree that we may, at any time, without restriction, edit, copy, publish, distribute, translate and otherwise use any comments that you forward to us. We may monitor, edit or remove content that we determine to be unlawful, offensive, threatening, or otherwise objectionable.",
  },
  {
    num: 10,
    title: "Personal Information",
    content: "Your submission of personal information through the store is governed by our Privacy Policy. Please review our Privacy Policy for complete details on how we collect, use and protect your personal information.",
  },
  {
    num: 11,
    title: "Errors, Inaccuracies and Omissions",
    content: "Occasionally there may be information on our site that contains typographical errors, inaccuracies, or omissions that may relate to product descriptions, pricing, promotions, offers, and availability. We reserve the right to correct any errors, inaccuracies or omissions, and to change or update information or cancel orders if any information in the Service is inaccurate at any time without prior notice.",
  },
  {
    num: 12,
    title: "Prohibited Uses",
    content: "You are prohibited from using the site or its content for any unlawful purpose; to solicit others to perform unlawful acts; to violate any international, federal, provincial or state regulations; to infringe upon intellectual property rights; to harass, abuse, insult, harm, defame, or discriminate; to submit false or misleading information; or to interfere with the security features of the Service. We reserve the right to terminate your use of the Service for violating any prohibited uses.",
  },
  {
    num: 13,
    title: "Disclaimer of Warranties; Limitation of Liability",
    content: "We do not guarantee that your use of our service will be uninterrupted, timely, secure or error-free. The service and all products delivered to you are provided as is and as available for your use, without any representation, warranties or conditions of any kind. In no case shall Spring Time Software Solutions Pvt. Ltd. be liable for any injury, loss, claim, or any direct, indirect, incidental, punitive, special, or consequential damages of any kind.",
  },
  {
    num: 14,
    title: "Indemnification",
    content: "You agree to indemnify, defend and hold harmless Spring Time Software Solutions Pvt. Ltd. and our parent, subsidiaries, affiliates, partners, officers, directors, agents, contractors, licensors, service providers, subcontractors, suppliers, interns and employees from any claim or demand, including reasonable attorneys fees, made by any third-party due to or arising out of your breach of these Terms of Service.",
  },
  {
    num: 15,
    title: "Severability",
    content: "In the event that any provision of these Terms of Service is determined to be unlawful, void or unenforceable, such provision shall nonetheless be enforceable to the fullest extent permitted by applicable law, and the unenforceable portion shall be deemed to be severed from these Terms of Service.",
  },
  {
    num: 16,
    title: "Termination",
    content: "The obligations and liabilities of the parties incurred prior to the termination date shall survive the termination of this agreement for all purposes. These Terms of Service are effective unless and until terminated by either you or us. If in our sole judgment you fail to comply with any term or provision of these Terms of Service, we may terminate this agreement at any time without notice.",
  },
  {
    num: 17,
    title: "Entire Agreement",
    content: "The failure of us to exercise or enforce any right or provision of these Terms of Service shall not constitute a waiver of such right or provision. These Terms of Service and any policies or operating rules posted by us on this site constitute the entire agreement and understanding between you and us and govern your use of the Service.",
  },
  {
    num: 18,
    title: "Governing Law",
    content: "These Terms of Service and any separate agreements whereby we provide you Services shall be governed by and construed in accordance with the laws of India and jurisdiction of Jaipur, Rajasthan.",
  },
  {
    num: 19,
    title: "Changes to the Terms of Service",
    content: "You can review the most current version of the Terms of Service at any time at this page. We reserve the right, at our sole discretion, to update, change or replace any part of these Terms of Service by posting updates and changes to our website. Your continued use of the Service following the posting of any changes constitutes acceptance of those changes.",
  },
  {
    num: 20,
    title: "Contact Information",
    content: "Questions about the Terms of Service should be sent to us at info@springtimesoftware.net.",
    isContact: true,
  },
];

const TermsAndConditions = () => {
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
            Terms &amp; Conditions
          </h1>
          <p className="text-gray-500 text-base leading-relaxed max-w-2xl">
            This website is operated by Spring Time Software Solutions Pvt. Ltd. By visiting our site and using our services, you agree to be bound by the following terms and conditions. Please read these Terms of Service carefully before accessing or using our website.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── Sections (main content) ── */}
          <div className="lg:col-span-2 space-y-4">
            {termsSections.map((sec) => (
              <div key={sec.num} className="bg-white rounded-2xl px-7 py-6 shadow-sm">
                <div className="flex items-start gap-4">
                  <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-xs font-black text-indigo-600">
                    {sec.num}
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-gray-900 mb-2">
                      Section {sec.num} – {sec.title}
                    </h2>
                    {sec.isContact ? (
                      <p className="text-sm text-gray-500 leading-relaxed">
                        Questions about the Terms of Service should be sent to us at{" "}
                        <a
                          href="mailto:info@springtimesoftware.net"
                          className="text-indigo-600 font-semibold hover:underline"
                        >
                          info@springtimesoftware.net
                        </a>
                        .
                      </p>
                    ) : (
                      <p className="text-sm text-gray-500 leading-relaxed">{sec.content}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ── Sidebar ── */}
          <div className="space-y-4 lg:sticky lg:top-28 self-start">

            {/* Quick Nav */}
            <div className="bg-[#07111f] rounded-[24px] px-7 py-7">
              <span className="inline-block text-[10px] font-bold uppercase tracking-[0.14em] text-cyan-400 mb-3">
                Quick Navigation
              </span>
              <h2 className="text-base font-bold text-white mb-4">All Sections</h2>
              <ul className="space-y-2">
                {termsSections.slice(0, 10).map((sec) => (
                  <li key={sec.num} className="flex items-center gap-2.5">
                    <span className="flex-shrink-0 w-5 h-5 rounded bg-white/10 flex items-center justify-center text-[9px] font-bold text-white/60">
                      {sec.num}
                    </span>
                    <span className="text-xs text-white/60 leading-snug truncate">{sec.title}</span>
                  </li>
                ))}
                <li className="text-xs text-white/30 pt-1">+ {termsSections.length - 10} more sections...</li>
              </ul>
            </div>

            {/* Governing Law */}
            <div className="bg-white rounded-2xl px-7 py-6 shadow-sm">
              <h2 className="text-sm font-bold text-gray-900 mb-2">Governing Law</h2>
              <p className="text-sm text-gray-500 leading-relaxed">
                These Terms are governed by the laws of <span className="font-semibold text-gray-700">India</span>, jurisdiction of <span className="font-semibold text-gray-700">Jaipur, Rajasthan</span>.
              </p>
            </div>

            {/* Contact */}
            <div className="bg-indigo-50 rounded-2xl px-7 py-6 border border-indigo-100">
              <h2 className="text-sm font-bold text-gray-900 mb-2">Contact Us</h2>
              <p className="text-sm text-gray-500 mb-3">
                Questions about the Terms of Service?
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

export default TermsAndConditions;
