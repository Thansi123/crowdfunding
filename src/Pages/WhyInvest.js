import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

function WhyInvest() {
  return (
    <div className="min-h-screen flex flex-col">
      <section className="relative py-16 mt-16 text-center">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: "url('https://source.unsplash.com/random/1920x1080/?freedom,wealth')" }}
        />
        <div className="relative container mx-auto px-4">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6 }}
            className="mx-auto bg-white/80 rounded-lg p-6"
          >
            <h1 className="text-3xl md:text-5xl font-bold mb-4 text-gray-900">
              Don’t Lose Your Money—Gain Freedom!
            </h1>
            <p className="text-gray-700 text-lg md:text-xl mb-6">
              In the UAE, prices for food, rent, and fuel have risen ~30% since 2000 (CPI data from IMF/World Bank). Savings and low interest rates (2-4%) can’t keep up. 
              With Eternal Shares, invest in trusted projects, earn real profits, and live a life of financial freedom!
            </p>
            <Link
              to="/projects"
              className="inline-block bg-gradient-to-r from-gray-800 to-yellow-600 text-white px-6 py-3 rounded-lg text-lg font-semibold shadow hover:opacity-90 transition"
            >
              Explore Profitable Projects
            </Link>
          </motion.div>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-3 text-gray-900">
            How UAE Expenses & the World Changed (2000–2025+)
          </h2>
          <p className="text-center mb-6 max-w-2xl mx-auto text-gray-600">
            UAE CPI has risen ~30% since 2000 (avg. annual inflation 1.6% last decade, peaking at 5.29% in 2022 per Macrotrends/IMF). Savings and deposits lose value—invest for profits instead.
          </p>

          <div className="bg-gray-100 p-6 rounded-lg shadow-md bg-teal-50 rounded-lg p-4">
            <div className="space-y-3 flex flex-col items-center">
              <motion.div
                initial={{ y: 24, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-11/12 max-w-[450px] mx-auto p-3 rounded-md shadow transition-transform hover:scale-[1.01] text-black animate-slide-up"
                style={{ background: "linear-gradient(135deg, #4fd1c5 0%, #2d3748 100%)" }}
              >
                <h3 className="text-lg md:text-xl font-bold">2000: Your Money Was Strong</h3>
                <p className="text-sm text-black">100 AED buys a full grocery cart or family dinner. CPI baseline; inflation ~2.8%. Affordable rent & fuel in booming UAE.</p>
              </motion.div>
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.05 }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-2 mx-auto px-3 py-1.5 rounded-full bg-red-50 text-red-700 text-base font-medium shadow-sm"
              >
                ↓ Prices Rise, Oil Boom
              </motion.div>
              <motion.div
                initial={{ y: 24, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.05 }}
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-11/12 max-w-[450px] mx-auto p-3 rounded-md shadow transition-transform hover:scale-[1.01] text-black animate-slide-up"
                style={{ background: "linear-gradient(135deg, #4fd1c5 0%, #2d3748 100%)" }}
              >
                <h3 className="text-lg md:text-xl font-bold">2005: Early Losses</h3>
                <p className="text-sm text-black">Food costs up 10-15%; CPI +~11% cumulative. Rent rises 20% in Dubai/Abu Dhabi. Inflation ~3.5% amid global growth.</p>
              </motion.div>
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.1 }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-2 mx-auto px-3 py-1.5 rounded-full bg-red-50 text-red-700 text-base font-medium shadow-sm"
              >
                ↓ Costs Climb Higher
              </motion.div>
              <motion.div
                initial={{ y: 24, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-11/12 max-w-[450px] mx-auto p-3 rounded-md shadow transition-transform hover:scale-[1.01] text-black animate-slide-up"
                style={{ background: "linear-gradient(135deg, #4fd1c5 0%, #2d3748 100%)" }}
              >
                <h3 className="text-lg md:text-xl font-bold">2010: Money Weakens</h3>
                <p className="text-sm text-black">100 AED buys half groceries; CPI +~17% cumulative. Rent up 40%; fuel ~1.80 AED/liter. Inflation ~0.9% post-global crisis.</p>
              </motion.div>
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.15 }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-2 mx-auto px-3 py-1.5 rounded-full bg-amber-50 text-amber-700 text-base font-medium shadow-sm"
              >
                ↓ Fuel Deregulation Looms
              </motion.div>
              <motion.div
                initial={{ y: 24, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.15 }}
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-11/12 max-w-[450px] mx-auto p-3 rounded-md shadow transition-transform hover:scale-[1.01] text-black animate-slide-up"
                style={{ background: "linear-gradient(135deg, #4fd1c5 0%, #2d3748 100%)" }}
              >
                <h3 className="text-lg md:text-xl font-bold">2015: Savings Struggle</h3>
                <p className="text-sm text-black">Housing costs +50% (CPI weight 34%); fuel deregulated, up 20%. Inflation ~1.6%; subscriptions & dining add expenses.</p>
              </motion.div>
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.2 }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-2 mx-auto px-3 py-1.5 rounded-full bg-red-50 text-red-700 text-base font-medium shadow-sm"
              >
                ↓ Crises & Price Spikes
              </motion.div>
              <motion.div
                initial={{ y: 24, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.2 }}
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-11/12 max-w-[450px] mx-auto p-3 rounded-md shadow transition-transform hover:scale-[1.01] text-black animate-slide-up"
                style={{ background: "linear-gradient(135deg, #4fd1c5 0%, #2d3748 100%)" }}
              >
                <h3 className="text-lg md:text-xl font-bold">2020: Inflation Surges</h3>
                <p className="text-sm text-black">Food +10% yearly (CPI weight 14%); transport +18% YoY. Deflation -2.08%, but CPI +~22% cumulative since 2000.</p>
              </motion.div>
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.25 }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-2 mx-auto px-3 py-1.5 rounded-full bg-amber-50 text-amber-700 text-base font-medium shadow-sm"
              >
                ↓ Post-Pandemic Pressures
              </motion.div>
              <motion.div
                initial={{ y: 24, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.25 }}
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-11/12 max-w-[450px] mx-auto p-3 rounded-md shadow transition-transform hover:scale-[1.01] text-black animate-slide-up"
                style={{ background: "linear-gradient(135deg, #4fd1c5 0%, #2d3748 100%)" }}
              >
                <h3 className="text-lg md:text-xl font-bold">2025+: No Value Left</h3>
                <p className="text-sm text-black">100 AED buys a snack; CPI +~30% cumulative, inflation ~2.9% (July 2025). Rent triples; fuel 2.77 AED/liter. 130+ AED needed for 2000’s 100 AED.</p>
              </motion.div>
            </div>


          </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-6">
              <motion.div
                initial={{ y: 10, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35 }}
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="bg-white rounded-md p-3 shadow text-center"
              >
                <span className="mx-auto mb-2 text-2xl" role="img" aria-label="bread">🥖</span>
                <h4 className="font-semibold text-gray-900 mb-1">Loaf of Bread</h4>
                <p className="text-sm text-green-700 font-semibold">2000: ~2 AED</p>
                <p className="text-sm text-orange-700 font-semibold">2025: ~5 AED</p>
                <p className="text-xs text-gray-600">+150% (food inflation avg. 2-3% yearly)</p>
              </motion.div>
              <motion.div
                initial={{ y: 10, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: 0.05 }}
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="bg-white rounded-md p-3 shadow text-center"
              >
                <span className="mx-auto mb-2 text-2xl" role="img" aria-label="house">🏠</span>
                <h4 className="font-semibold text-gray-900 mb-1">Rent (1-Bedroom, Dubai)</h4>
                <p className="text-sm text-green-700 font-semibold">2000: ~3,000 AED/mo</p>
                <p className="text-sm text-orange-700 font-semibold">2025: ~9,000 AED/mo</p>
                <p className="text-xs text-gray-600">+200% (housing boom)</p>
              </motion.div>
              <motion.div
                initial={{ y: 10, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: 0.1 }}
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="bg-white rounded-md p-3 shadow text-center"
              >
                <span className="mx-auto mb-2 text-2xl" role="img" aria-label="fuel">⛽</span>
                <h4 className="font-semibold text-gray-900 mb-1">Petrol (Super 98, per liter)</h4>
                <p className="text-sm text-green-700 font-semibold">2000: ~1.80 AED</p>
                <p className="text-sm text-orange-700 font-semibold">2025: 2.77 AED</p>
                <p className="text-xs text-gray-600">+54% (post-2015 deregulation)</p>
              </motion.div>
              <motion.div
                initial={{ y: 10, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: 0.15 }}
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="bg-white rounded-md p-3 shadow text-center"
              >
                <span className="mx-auto mb-2 text-2xl" role="img" aria-label="dining">🍽️</span>
                <h4 className="font-semibold text-gray-900 mb-1">Family Dinner Out</h4>
                <p className="text-sm text-green-700 font-semibold">2000: ~100 AED</p>
                <p className="text-sm text-orange-700 font-semibold">2025: ~280 AED</p>
                <p className="text-xs text-gray-600">+180% (restaurants +10% YoY peaks)</p>
              </motion.div>
              <motion.div
                initial={{ y: 10, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: 0.2 }}
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="bg-white rounded-md p-3 shadow text-center"
              >
                <span className="mx-auto mb-2 text-2xl" role="img" aria-label="smartphone">📱</span>
                <h4 className="font-semibold text-gray-900 mb-1">Smartphone (Mid-Range)</h4>
                <p className="text-sm text-green-700 font-semibold">2000: ~1,200 AED</p>
                <p className="text-sm text-orange-700 font-semibold">2025: ~2,200 AED</p>
                <p className="text-xs text-gray-600">+83% (tech imports up with inflation)</p>
              </motion.div>
              <motion.div
                initial={{ y: 10, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: 0.25 }}
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="bg-white rounded-md p-3 shadow text-center"
              >
                <span className="mx-auto mb-2 text-2xl" role="img" aria-label="receipt">🧾</span>
                <h4 className="font-semibold text-gray-900 mb-1">Grocery Bill (Family of 4)</h4>
                <p className="text-sm text-green-700 font-semibold">2000: ~700 AED/mo</p>
                <p className="text-sm text-orange-700 font-semibold">2025: ~1,900 AED/mo</p>
                <p className="text-xs text-gray-600">+171% (food CPI +6-8% in peaks)</p>
              </motion.div>
              </div>

            <p className="text-center mt-4 max-w-2xl mx-auto text-gray-600">
              UAE savings & deposits with 2-4% interest rates can’t match 1.6% avg. inflation (rising to 3-5% peaks). Your money loses ~30% value since 2000!
            </p>
        </div>
      </section>

      <section className="py-12 bg-teal-50">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-6 text-gray-900">
            Invest for Profits, Live with Freedom
          </h2>
          <p className="text-center mb-6 max-w-2xl mx-auto text-gray-600">
            UAE inflation erodes savings—don't let it limit you. With Eternal Shares, invest in trusted projects, earn real profits (10-20%+), and gain the freedom to live life your way.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="bg-white p-6 rounded-xl shadow text-center transition hover:shadow-lg hover:-translate-y-0.5">
              <svg className="mx-auto mb-3 h-8 w-8 text-yellow-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>
              <h3 className="text-xl font-semibold mb-2 text-gray-900">Pick Trusted Projects</h3>
              <p className="text-gray-600">We offer a curated list of growing UAE-aligned companies. You choose where your money works.</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow text-center transition hover:shadow-lg hover:-translate-y-0.5">
              <svg className="mx-auto mb-3 h-8 w-8 text-yellow-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v8m-4-4h8M4 6h16v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6z"/></svg>
              <h3 className="text-xl font-semibold mb-2 text-gray-900">Earn Real Profits</h3>
              <p className="text-gray-600">Get 10-20%+ returns as projects succeed, far outpacing low interest rates and UAE's 1.6% avg. inflation.</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow text-center transition hover:shadow-lg hover:-translate-y-0.5">
              <svg className="mx-auto mb-3 h-8 w-8 text-yellow-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A2 2 0 009 10.735v6.53a2 2 0 002.555 1.9l3.197-1.066A2 2 0 0016 16.2v-3.4a2 2 0 00-1.248-1.632z"/></svg>
              <h3 className="text-xl font-semibold mb-2 text-gray-900">We Guide You</h3>
              <p className="text-gray-600">Our experts help you select projects for maximum profits and peace of mind in the UAE market.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-red-100 p-4 rounded-lg">
              <h4 className="font-bold text-red-800 mb-1">Savings & Deposits Fail</h4>
              <p className="text-gray-700">Low interest rates (2-4%) lose to UAE inflation’s 1.6-5% yearly rises. Your savings shrink, limiting your life.</p>
            </div>
            <div className="bg-green-100 p-4 rounded-lg">
              <h4 className="font-bold text-green-800 mb-1">Eternal Shares Brings Freedom</h4>
              <p className="text-gray-700">Invest in projects, earn profits, and build wealth that beats UAE CPI rises for true financial freedom.</p>
            </div>
          </div>

          <div className="text-center mt-8">
            <Link
              to="/projects"
              className="inline-block bg-gradient-to-r from-gray-800 to-yellow-600 text-white px-6 py-3 rounded-lg text-lg font-semibold shadow hover:opacity-90 transition"
            >
              See Profitable Projects
            </Link>
          </div>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-4 text-gray-900">Choose Freedom with Eternal Shares</h2>
          <p className="text-lg mb-6 max-w-2xl mx-auto text-gray-700">
            UAE inflation (CPI +30% since 2000) is eating your savings & deposits. Invest in our trusted projects, earn profits, and live a life free from financial worry.
          </p>
          <Link
            to="/login"
            className="inline-block bg-gradient-to-r from-gray-800 to-yellow-600 text-white px-6 py-3 rounded-lg text-lg font-semibold shadow hover:opacity-90 transition"
          >
            Sign Up & Start Earning
          </Link>
        </div>
      </section>
    </div>
  );
}

export default WhyInvest;
