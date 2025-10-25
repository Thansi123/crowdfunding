import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

function WhyFounders() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <section className="py-16 mt-16 text-center bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6 }}
            className="mx-auto max-w-6xl p-6"
          >
            <blockquote className="bg-white border-l-4 border-green-700 p-4 rounded-md shadow max-w-2xl mx-auto text-left mb-4">
              <p className="italic text-gray-800">
                “Trust is the most important thing in the world. Cheap people cannot afford it, so don’t come to us to make money from the crowds. Prove you’re real with your vision and mission. We never consider your personal life—only your innovation.”
              </p>
            </blockquote>
            <h1 className="text-3xl md:text-5xl font-bold mb-4 text-gray-900">
              Founders, Ignite Your Revolution with Eternal Shares
            </h1>
            <p className="text-gray-700 text-lg md:text-xl mb-6 max-w-2xl mx-auto">
              Funding is the biggest barrier for founders. Chasing investors wastes time, health, and peace of mind. With Eternal Shares, list your project, pass our vetting, and focus on your dream. We provide the environment to succeed by connecting you to global investors seeking <span className="text-green-700 font-semibold">10-20%+ returns</span>.
            </p>
            <Link
              to="/login"
              className="inline-block bg-gradient-to-r from-gray-800 to-yellow-600 text-white px-6 py-3 rounded-lg text-lg font-semibold shadow hover:opacity-90 transition"
            >
              List Your Project Now
            </Link>
          </motion.div>
        </div>
      </section>

      <section className="mt-8 md:mt-12 py-12 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-6 text-gray-900">
            Why Eternal Shares Fuels Your Success
          </h2>
          <p className="text-center mb-6 max-w-2xl mx-auto text-gray-600">
            Eternal Shares is revolutionizing crowdfunding by removing funding blockages. List your project, prove your vision, and let us handle investors while you build. With global inflation (~<span className="text-green-700 font-semibold">30% CPI rise since 2000</span>), investors crave your high-return projects.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="bg-white p-6 rounded-xl shadow text-center animate-slide-up transition hover:shadow-lg hover:-translate-y-0.5"
            >
              <svg className="mx-auto mb-3 h-8 w-8 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4-4 5-2 3 3-2 5-4 4-3-3 1-3m9-9l2 2" />
              </svg>
              <h3 className="text-xl font-semibold mb-2 text-gray-900">List & Succeed</h3>
              <p className="text-gray-600">One step: list your project. We manage investors, so you focus on innovation without stress.</p>
            </motion.div>
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.05 }}
              className="bg-white p-6 rounded-xl shadow text-center animate-slide-up transition hover:shadow-lg hover:-translate-y-0.5"
            >
              <svg className="mx-auto mb-3 h-8 w-8 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 2a10 10 0 100 20 10 10 0 000-20z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M2 12h20M12 2a15 15 0 010 20M12 2a15 15 0 000 20" />
              </svg>
              <h3 className="text-xl font-semibold mb-2 text-gray-900">Global Investor Access</h3>
              <p className="text-gray-600">Connect with <span className="text-green-700 font-semibold">thousands of investors</span> worldwide, ready to fund your vision.</p>
            </motion.div>
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="bg-white p-6 rounded-xl shadow text-center animate-slide-up transition hover:shadow-lg hover:-translate-y-0.5"
            >
              <svg className="mx-auto mb-3 h-8 w-8 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v8m-4-4h8M4 7h16v10a2 2 0 01-2 2H6a2 2 0 01-2-2V7z" />
              </svg>
              <h3 className="text-xl font-semibold mb-2 text-gray-900">Low Entry Point</h3>
              <p className="text-gray-600">Our <span className="text-green-700 font-semibold">100 AED minimum</span> opens your project to small and large investors.</p>
            </motion.div>
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="bg-white p-6 rounded-xl shadow text-center animate-slide-up transition hover:shadow-lg hover:-translate-y-0.5"
            >
              <svg className="mx-auto mb-3 h-8 w-8 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 11l4 4 8-8" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 7h6v10H3a2 2 0 01-2-2V9a2 2 0 012-2zM21 9v6a2 2 0 01-2 2h-7V7h7a2 2 0 012 2z" />
              </svg>
              <h3 className="text-xl font-semibold mb-2 text-gray-900">Profit-Sharing Freedom</h3>
              <p className="text-gray-600">Share all profits with investors, not interest rates or equity, keeping you in control.</p>
            </motion.div>
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-white p-6 rounded-xl shadow text-center animate-slide-up transition hover:shadow-lg hover:-translate-y-0.5"
            >
              <svg className="mx-auto mb-3 h-8 w-8 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="text-xl font-semibold mb-2 text-gray-900">Trusted Vetting Process</h3>
              <p className="text-gray-600">Pass our interview with a clear vision and mission. We focus on your innovation for success.</p>
            </motion.div>
          </div>

          
        </div>
      </section>

      <section className="mt-8 md:mt-12 py-12 bg-teal-50">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-6 text-gray-900">
            Our Vetting Process: Prove Your Vision
          </h2>
          <p className="text-center mb-6 max-w-2xl mx-auto text-gray-600">
            We only list projects that inspire trust and deliver value. Our rigorous vetting ensures your innovation stands out to investors. Here’s how it works:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="bg-white p-6 rounded-xl shadow animate-slide-up transition hover:shadow-lg hover:-translate-y-0.5"
            >
              <span className="inline-flex items-center justify-center h-8 w-8 rounded-full bg-yellow-100 text-yellow-700 font-semibold mb-3">1</span>
              <h3 className="text-lg font-semibold mb-2 text-gray-900">Initial Submission</h3>
              <p className="text-gray-600">Submit your project details, including your vision, mission, and business plan. We review your innovation’s potential.</p>
            </motion.div>
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.05 }}
              className="bg-white p-6 rounded-xl shadow animate-slide-up transition hover:shadow-lg hover:-translate-y-0.5"
            >
              <span className="inline-flex items-center justify-center h-8 w-8 rounded-full bg-yellow-100 text-yellow-700 font-semibold mb-3">2</span>
              <h3 className="text-lg font-semibold mb-2 text-gray-900">Interview</h3>
              <p className="text-gray-600">Meet with our team to discuss your vision and mission. Prove your project’s authenticity and impact.</p>
            </motion.div>
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="bg-white p-6 rounded-xl shadow animate-slide-up transition hover:shadow-lg hover:-translate-y-0.5"
            >
              <span className="inline-flex items-center justify-center h-8 w-8 rounded-full bg-yellow-100 text-yellow-700 font-semibold mb-3">3</span>
              <h3 className="text-lg font-semibold mb-2 text-gray-900">Due Diligence</h3>
              <p className="text-gray-600">We verify your project’s feasibility, market fit, and financial projections to ensure investor confidence.</p>
            </motion.div>
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="bg-white p-6 rounded-xl shadow animate-slide-up transition hover:shadow-lg hover:-translate-y-0.5"
            >
              <span className="inline-flex items-center justify-center h-8 w-8 rounded-full bg-yellow-100 text-yellow-700 font-semibold mb-3">4</span>
              <h3 className="text-lg font-semibold mb-2 text-gray-900">Approval & Listing</h3>
              <p className="text-gray-600">Once approved, we craft your project pitch and list it for global investors, handling all investor relations.</p>
            </motion.div>
          </div>
          <p className="text-center mt-4 max-w-2xl mx-auto text-gray-600">
            Our process ensures only real, high-impact projects make it to our platform, giving you the environment to succeed.
          </p>
        </div>
      </section>

      <section className="mt-8 md:mt-12 py-12 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-6 text-gray-900">
            Chasing Investors vs. Eternal Shares
          </h2>
          <p className="text-center mb-6 max-w-2xl mx-auto text-gray-600">
            Chasing investors or dealing with loans and equity deals drains your time, health, and mind. Eternal Shares removes funding barriers, letting you focus on your dream.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="bg-red-100 p-4 rounded-lg animate-slide-up transition hover:shadow-md"
            >
              <svg className="mx-auto mb-2 h-6 w-6 text-red-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              <h3 className="font-bold text-red-800 mb-1">Chasing Investors</h3>
              <p className="text-gray-700">Endless pitches exhaust you, harm your health, and distract from your innovation.</p>
            </motion.div>
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.05 }}
              className="bg-red-100 p-4 rounded-lg animate-slide-up transition hover:shadow-md"
            >
              <svg className="mx-auto mb-2 h-6 w-6 text-red-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a5 5 0 10-10 0v2M5 9h14l-1 10H6L5 9z"/></svg>
              <h3 className="font-bold text-red-800 mb-1">Loans & Interest Rates</h3>
              <p className="text-gray-700">High interest rates (5-10%) create debt, draining cash flow and growth potential.</p>
            </motion.div>
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="bg-red-100 p-4 rounded-lg animate-slide-up transition hover:shadow-md"
            >
              <svg className="mx-auto mb-2 h-6 w-6 text-red-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
              <h3 className="font-bold text-red-800 mb-1">Equity Deals</h3>
              <p className="text-gray-700">Losing 20-50% equity reduces control and misaligns your project’s future.</p>
            </motion.div>
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="bg-green-100 p-4 rounded-lg animate-slide-up transition hover:shadow-md"
            >
              <svg className="mx-auto mb-2 h-6 w-6 text-green-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              <h3 className="font-bold text-green-800 mb-1">Eternal Shares</h3>
              <p className="text-gray-700">List once, pass vetting, share profits. Build your dream in an environment designed for success.</p>
            </motion.div>
          </div>
          <div className="text-center mt-8">
            <Link
              to="/projects"
              className="inline-block bg-gradient-to-r from-gray-800 to-yellow-600 text-white px-6 py-3 rounded-lg text-lg font-semibold shadow hover:opacity-90 transition"
            >
              See Successful Projects
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-8 md:mt-12 py-12 bg-teal-50">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-6 text-gray-900">Join the Crowdfunding Revolution</h2>
          <p className="text-center mb-6 max-w-2xl mx-auto text-gray-600">
            Investors worldwide seek projects with <span className="text-green-700 font-semibold">10-20%+ returns</span> to beat rising inflation (~<span className="text-green-700 font-semibold">30% CPI rise since 2000</span>). Eternal Shares gives you the environment to succeed by connecting you to this demand.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="bg-white p-6 rounded-xl shadow text-center animate-slide-up"
            >
              <h3 className="text-xl font-semibold mb-2 text-gray-900">High Investor Demand</h3>
              <p className="text-gray-600">Investors want projects that outpace inflation. Your innovation attracts global capital.</p>
            </motion.div>
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.05 }}
              className="bg-white p-6 rounded-xl shadow text-center animate-slide-up"
            >
              <h3 className="text-xl font-semibold mb-2 text-gray-900">Simple Listing Process</h3>
              <p className="text-gray-600">Submit your project, pass our vetting, and start. We handle investors; you build.</p>
            </motion.div>
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="bg-white p-6 rounded-xl shadow text-center animate-slide-up"
            >
              <h3 className="text-xl font-semibold mb-2 text-gray-900">Global Exposure</h3>
              <p className="text-gray-600">Reach investors across continents, scaling your project beyond local markets.</p>
            </motion.div>
          </div>
          <p className="text-center mt-4 max-w-2xl mx-auto text-gray-600">
            Funds shouldn’t block your dreams. List with Eternal Shares, prove your vision, and join the revolution to make your innovation reality.
          </p>
        </div>
      </section>

      <section className="mt-8 md:mt-12 py-12 bg-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-4 text-gray-900">Start Your Revolution with Eternal Shares</h2>
          <p className="text-lg mb-6 max-w-2xl mx-auto text-gray-700">
            Don’t let funding barriers stop you. List your project, pass our vetting, and let Eternal Shares connect you to global investors. Share profits and build a future of financial freedom.
          </p>
          <Link
            to="/login"
            className="inline-block bg-gradient-to-r from-gray-800 to-yellow-600 text-white px-6 py-3 rounded-lg text-lg font-semibold shadow hover:opacity-90 transition"
          >
            Start Listing Now
          </Link>
        </div>
      </section>
    </div>
  );
}

export default WhyFounders;
