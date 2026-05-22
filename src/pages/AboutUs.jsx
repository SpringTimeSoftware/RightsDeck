import React from 'react';
import { ArrowUp } from "lucide-react";

const AboutUs = () => {
  const services = [
    { title: "Custom Software Development", desc: "End-to-end custom solutions tailored to your business needs and user behavior." },
    { title: "Product Development", desc: "Extensive experience in the full product development life cycle across industries." },
    { title: "ERP Implementation", desc: "Scalable ERP systems that automate current processes and allow future enhancements." },
    { title: "Enterprise Knowledge Management", desc: "Horizontal domain services including Re-engineering and Enterprise Knowledge Management Systems." },
  ];

  const reasons = [
    { label: "Founded", value: "2002" },
    { label: "Offices", value: "India & Canada" },
    { label: "Industries", value: "Publishing, Education, FMCG, Retail" },
    { label: "Model", value: "Global Software Development" },
  ];

  return (
    <div className="bg-blue-100">
      <div className="max-w-screen-2xl mx-auto px-8 py-8">

        {/* ── Hero Card ── */}
        <div className="bg-white rounded-[28px] px-10 py-12 shadow-sm mb-6">
          <div className="max-w-3xl">
            <span className="inline-block text-xs font-bold uppercase tracking-[0.16em] text-indigo-600 mb-4">
              About Us
            </span>
            <h1 className="text-4xl sm:text-5xl font-black text-gray-900 leading-tight tracking-tight mb-6">
              Spring Time Software
            </h1>
            <p className="text-gray-500 text-lg leading-relaxed mb-4">
              At Spring Time Software, we offer a wide range of software services to meet the requirements of businesses of every scale. We bring together deep industry expertise and the latest IT advancements to deliver custom solutions that perfectly fit the needs of their users.
            </p>
            <p className="text-gray-500 text-base leading-relaxed">
              Founded in 2002, Spring Time Software is a software development company based in India and Canada. Our aim is to offer one-stop comprehensive sourcing solutions in a focused and effective manner.
            </p>
          </div>
        </div>

        {/* ── Stats Row ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {reasons.map((item, i) => (
            <div key={i} className="bg-white rounded-2xl px-5 py-5 shadow-sm border border-gray-100">
              <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-gray-400 mb-2">{item.label}</p>
              <p className="text-sm font-bold text-gray-900 leading-snug">{item.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">

          {/* ── Our Services ── */}
          <div className="lg:col-span-2 bg-white rounded-[24px] px-8 py-8 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Our Services</h2>
            <p className="text-gray-400 text-sm mb-6">A three-dimensional service structure delivering end-to-end solutions.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {services.map((s, i) => (
                <div key={i} className="rounded-xl border border-gray-100 bg-gray-50 px-5 py-5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center mb-3">
                    <span className="text-indigo-600 font-black text-sm">{i + 1}</span>
                  </div>
                  <h3 className="text-sm font-bold text-gray-900 mb-1">{s.title}</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ── Why Choose STS ── */}
          <div className="bg-[#07111f] rounded-[24px] px-7 py-8 shadow-sm flex flex-col justify-between">
            <div>
              <span className="inline-block text-[10px] font-bold uppercase tracking-[0.14em] text-cyan-400 mb-4">Why Choose STS?</span>
              <h2 className="text-2xl font-bold text-white mb-5 leading-snug">
                One-stop comprehensive sourcing solutions
              </h2>
              <ul className="space-y-3">
                {[
                  "Quality customer service & technical support",
                  "Flexible payment methods",
                  "Vertical domain: Publishing, Education, FMCG, Retail",
                  "Horizontal: Re-engineering, ERP, Product migration",
                  "Enterprise Knowledge Management Systems",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="mt-1 flex-shrink-0 w-4 h-4 rounded-full bg-cyan-400/20 flex items-center justify-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 block" />
                    </span>
                    <span className="text-sm text-white/70 leading-snug">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* ── Business Application Solutions ── */}
        <div className="bg-white rounded-[24px] px-8 py-8 shadow-sm mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Business Application Solutions</h2>
          <p className="text-gray-500 text-base leading-relaxed mb-4">
            STS's Business Application Solutions empower your company to improve the efficiency of operations and ultimately your company's bottom line. The leading-edge technology of the STS Business Application Solution produces ease of use, flexibility, and helps your company gain a competitive advantage.
          </p>
          <p className="text-indigo-600 text-lg font-semibold">
            Beyond all these facts, what makes us different is how we add value to our clients.
          </p>
        </div>

      </div>

      {/* Scroll to Top */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="fixed bottom-6 right-6 z-50 bg-black/70 hover:bg-black/90 text-white p-3 rounded-full shadow-lg transition-colors"
        aria-label="Scroll to top"
      >
        <ArrowUp className="w-5 h-5" />
      </button>
    </div>
  );
};

export default AboutUs;
