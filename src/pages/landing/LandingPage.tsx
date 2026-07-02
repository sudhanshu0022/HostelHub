import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import { 
  HiSun, HiMoon, HiArrowRight, 
  HiOutlineLightBulb, HiPlus, HiMinus
} from 'react-icons/hi'
import { 
  MdOutlineRoom, MdOutlineRestaurant, 
  MdOutlineReportProblem, MdOutlineCalendarToday 
} from 'react-icons/md'

export default function LandingPage() {
  const { theme, toggleTheme } = useTheme()
  const { isAuthenticated, user } = useAuth()
  const [activeFaq, setActiveFaq] = useState<number | null>(null)

  // Navigation Links
  const navLinks = [
    { name: 'Features', href: '#features' },
    { name: 'Statistics', href: '#stats' },
    { name: 'How It Works', href: '#how-it-works' },
    { name: 'Testimonials', href: '#testimonials' },
    { name: 'FAQ', href: '#faq' },
    { name: 'Contact', href: '#contact' },
  ]

  // Features list
  const features = [
    {
      title: 'Smart Room Allocation',
      description: 'Automated and manual room allocation systems for seamless onboarding of students based on preferences and availability.',
      icon: MdOutlineRoom,
      color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    },
    {
      title: 'Digital Mess Management',
      description: 'Display daily menu listings, receive student reviews, track nutritional statistics, and manage grocery stock schedules.',
      icon: MdOutlineRestaurant,
      color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    },
    {
      title: 'Rapid Complaint Portal',
      description: 'Students can file issues (plumbing, electrical, Wi-Fi) with photo attachments, and wardens can track status until resolved.',
      icon: MdOutlineReportProblem,
      color: 'bg-orange-500/10 text-orange-600 dark:text-accent-400',
    },
    {
      title: 'Smart Leave Manager',
      description: 'Streamlined out-of-campus leave requests with instant SMS/Email alerts to parents and digital approvals for wardens.',
      icon: MdOutlineCalendarToday,
      color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
    },
  ]

  // Statistics list
  const stats = [
    { number: '15,000+', label: 'Active Students' },
    { number: '120+', label: 'Hostel Wings Managed' },
    { number: '99.4%', label: 'Complaint Resolution Rate' },
    { number: '24/7', label: 'Security & Monitoring' },
  ]

  // FAQ list
  const faqs = [
    {
      question: 'How do students apply for leaves through HostelHub?',
      answer: 'Students can navigate to the Leave section on their dashboard, fill out the destination, date range, and reason. Once submitted, the system requests parent notification and alerts the warden for digital approval.',
    },
    {
      question: 'Can wardens allocate rooms dynamically?',
      answer: 'Yes! Wardens have a Room Allocation control board where they can view occupied/vacant rooms, assign students to specific beds, and handle room change requests.',
    },
    {
      question: 'How is student attendance tracked?',
      answer: 'Warden dashboards feature a digital Attendance log. Daily check-ins are logged either manually by wardens during evening rounds or through QR code scans/biometric integrations.',
    },
    {
      question: 'Does HostelHub support online fee payments?',
      answer: 'Absolutely. Students can view current hostel fee structures, pay semesters securely through the integrated portal (mock transaction), and immediately generate digital invoices.',
    },
  ]

  // Testimonials list
  const testimonials = [
    {
      quote: 'HostelHub completely changed how we handle hostel complaints. Issues are now resolved within hours instead of days.',
      author: 'Aarav Sharma',
      role: 'Student, Block B',
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100',
    },
    {
      quote: 'Managing student leaves and room logs used to take hours of manual paperwork. HostelHub did it in a few clicks.',
      author: 'Dr. Rajesh Kumar',
      role: 'Chief Warden',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100',
    },
  ]

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 },
    },
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.5 },
    },
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-200 scroll-smooth">
      {/* 1. STICKY HEADER */}
      <header className="sticky top-0 z-50 glass-nav h-16 flex items-center justify-between px-6 lg:px-12">
        <div className="flex items-center gap-2.5">
          <span className="text-2xl">🏨</span>
          <span className="text-xl font-extrabold tracking-tight font-sans bg-gradient-to-r from-primary-650 to-indigo-650 bg-clip-text text-transparent">HostelHub</span>
        </div>

        {/* Desktop Nav links */}
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="text-xs font-semibold text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
            >
              {link.name}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-xl border border-gray-200/60 dark:border-gray-800/60 bg-white/70 dark:bg-gray-900/60 backdrop-blur-glass text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="Toggle Theme"
          >
            {theme === 'light' ? <HiMoon className="w-5 h-5" /> : <HiSun className="w-5 h-5" />}
          </button>

          {isAuthenticated && user ? (
            <Link
              to={`/${user.role}`}
              className="px-4 py-2 text-xs font-bold bg-primary-600 text-white rounded-xl shadow hover:bg-primary-700 transition-colors flex items-center gap-1.5"
            >
              Go to Dashboard <HiArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <Link
              to="/auth/login"
              className="px-4 py-2 text-xs font-bold bg-primary-600 text-white rounded-xl shadow hover:bg-primary-700 transition-colors flex items-center gap-1.5"
            >
              Portal Login <HiArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </header>

      {/* 2. HERO SECTION */}
      <section className="relative pt-16 pb-24 lg:pt-24 lg:pb-32 overflow-hidden">
        {/* Soft background mesh */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full -z-10 pointer-events-none opacity-30 dark:opacity-20">
          <div className="absolute top-20 left-1/4 w-[350px] h-[350px] rounded-full bg-blue-400 blur-3xl"></div>
          <div className="absolute top-40 right-1/4 w-[350px] h-[350px] rounded-full bg-emerald-450 blur-3xl"></div>
        </div>

        <div className="max-w-5xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-primary-250 dark:border-primary-900 bg-primary-50 dark:bg-primary-950/40 text-[10px] font-extrabold uppercase tracking-wider text-primary-700 dark:text-primary-350 mb-8"
          >
            <HiOutlineLightBulb className="w-4.5 h-4.5 text-primary-500 animate-pulse" /> Streamlining Campus Housing Operations
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.1] mb-6 font-sans bg-gradient-to-b from-gray-900 via-gray-950 to-gray-800 dark:from-white dark:via-white dark:to-gray-300 bg-clip-text text-transparent"
          >
            The Smart Way to Manage <br />
            <span className="bg-gradient-to-r from-primary-600 to-indigo-650 bg-clip-text text-transparent">Hostel Life & Operations.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-base sm:text-lg text-gray-550 dark:text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed font-light"
          >
            HostelHub provides students with instant leave bookings and grievance reports, while supplying wardens and admins with room boards, mess menus, fee records, and automation panels.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <Link
              to="/auth/login"
              className="w-full sm:w-auto px-6 py-3.5 text-sm font-bold bg-primary-600 hover:bg-primary-700 text-white rounded-xl shadow-lg shadow-primary-500/20 hover:shadow-xl transition-all flex items-center justify-center gap-2 hover:translate-y-[-1px]"
            >
              Get Started <HiArrowRight className="w-5 h-5" />
            </Link>
            <a
              href="#features"
              className="w-full sm:w-auto px-6 py-3.5 text-sm font-semibold border border-gray-250 dark:border-gray-800 bg-white/70 dark:bg-gray-900/60 backdrop-blur-glass text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl transition-all flex items-center justify-center gap-1.5"
            >
              Learn More
            </a>
          </motion.div>
        </div>
      </section>

      {/* 3. FEATURES SECTION */}
      <section id="features" className="py-20 lg:py-28 bg-white dark:bg-gray-900 transition-colors duration-200 border-y border-gray-100 dark:border-gray-900">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center max-w-xl mx-auto mb-16">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-primary-655 mb-2">Modern Toolset</h2>
            <h3 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight font-sans">Everything you need, in one place.</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-3 font-light leading-relaxed">
              We design software specifically for high-efficiency university living.
            </p>
          </div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {features.map((feat, idx) => (
              <motion.div
                key={idx}
                variants={itemVariants}
                className="p-6 rounded-2xl border border-gray-150/60 dark:border-gray-800/40 bg-gray-50/50 dark:bg-gray-950/20 hover:shadow-premium hover:border-gray-200 dark:hover:border-gray-800 transition-all group"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${feat.color} mb-5 transition-transform group-hover:scale-105`}>
                  <feat.icon className="w-6 h-6" />
                </div>
                <h4 className="font-sans font-bold text-base text-gray-900 dark:text-white mb-2 tracking-tight group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                  {feat.title}
                </h4>
                <p className="text-xs text-gray-550 dark:text-gray-400 leading-relaxed font-light">
                  {feat.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* 4. STATISTICS SECTION */}
      <section id="stats" className="py-16 bg-gray-50 dark:bg-gray-950/40 transition-colors duration-200">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            {stats.map((stat, idx) => (
              <div key={idx} className="space-y-1">
                <span className="block text-4xl sm:text-5xl font-extrabold text-primary-600 dark:text-primary-450 font-sans tracking-tight">
                  {stat.number}
                </span>
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. HOW IT WORKS */}
      <section id="how-it-works" className="py-20 lg:py-28 bg-white dark:bg-gray-900 transition-colors duration-200 border-b border-gray-100 dark:border-gray-900">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center max-w-xl mx-auto mb-16">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-primary-655 mb-2">Simplicity First</h2>
            <h3 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight font-sans">Three Steps to Streamlined Operations</h3>
          </div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Step 1 */}
            <div className="space-y-4 relative">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 font-bold text-sm">
                1
              </div>
              <h4 className="font-sans font-bold text-base text-gray-900 dark:text-white tracking-tight">Create Account</h4>
              <p className="text-xs text-gray-550 dark:text-gray-400 leading-relaxed font-light">
                Students and wardens register or log in using credentials securely.
              </p>
            </div>

            {/* Step 2 */}
            <div className="space-y-4 relative">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-secondary-100 dark:bg-secondary-950/40 text-secondary-600 dark:text-secondary-400 font-bold text-sm">
                2
              </div>
              <h4 className="font-sans font-bold text-base text-gray-900 dark:text-white tracking-tight">Access Dashboard</h4>
              <p className="text-xs text-gray-550 dark:text-gray-400 leading-relaxed font-light">
                Instantly view allocated rooms, weekly menus, outstanding bills, or active complaints.
              </p>
            </div>

            {/* Step 3 */}
            <div className="space-y-4 relative">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-accent-100 dark:bg-accent-950/40 text-accent-600 dark:text-accent-400 font-bold text-sm">
                3
              </div>
              <h4 className="font-sans font-bold text-base text-gray-900 dark:text-white tracking-tight">File & Transact</h4>
              <p className="text-xs text-gray-550 dark:text-gray-400 leading-relaxed font-light">
                Submit leaves, logs, or pay bills with rapid automated email status notifications.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. TESTIMONIALS */}
      <section id="testimonials" className="py-20 bg-gray-50 dark:bg-gray-950/20 transition-colors duration-200">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center max-w-xl mx-auto mb-16">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-primary-655 mb-2">User Feedback</h2>
            <h3 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight font-sans">Trusted by Students & Wardens</h3>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {testimonials.map((test, idx) => (
              <div
                key={idx}
                className="p-8 rounded-2xl glass-card border border-gray-200/50 dark:border-gray-800/40 flex flex-col justify-between"
              >
                <p className="text-sm italic text-gray-600 dark:text-gray-300 leading-relaxed font-light mb-6">
                  "{test.quote}"
                </p>
                <div className="flex items-center gap-3">
                  <img
                    src={test.avatar}
                    alt={test.author}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div>
                    <h5 className="font-bold text-xs text-gray-900 dark:text-white">{test.author}</h5>
                    <span className="text-[10px] text-gray-400">{test.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FAQ (Accordion) */}
      <section id="faq" className="py-20 lg:py-28 bg-white dark:bg-gray-900 border-t border-gray-105 dark:border-gray-900 transition-colors duration-200">
        <div className="max-w-3xl mx-auto px-6">
          <div className="text-center max-w-xl mx-auto mb-16">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-primary-655 mb-2">FAQ</h2>
            <h3 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight font-sans">Frequently Asked Questions</h3>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => {
              const isOpen = activeFaq === idx
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-gray-200/60 dark:border-gray-800/60 bg-gray-50/50 dark:bg-gray-950/20 overflow-hidden transition-all duration-300"
                >
                  <button
                    onClick={() => setActiveFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between p-5 text-left text-sm font-bold text-gray-900 dark:text-white focus:outline-none"
                  >
                    <span>{faq.question}</span>
                    <span className="p-1 rounded-lg bg-white dark:bg-gray-850 border border-gray-200/50 dark:border-gray-800/50 text-gray-550 dark:text-gray-400">
                      {isOpen ? <HiMinus className="w-4 h-4" /> : <HiPlus className="w-4 h-4" />}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: 'auto' }}
                        exit={{ height: 0 }}
                        transition={{ duration: 0.25, ease: 'easeInOut' }}
                      >
                        <div className="px-5 pb-5 pt-1 text-xs text-gray-500 dark:text-gray-400 leading-relaxed font-light border-t border-gray-100 dark:border-gray-850">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* 8. CONTACT SECTION */}
      <section id="contact" className="py-20 lg:py-28 bg-gray-50 dark:bg-gray-950/20 transition-colors duration-200 border-t border-gray-105 dark:border-gray-900">
        <div className="max-w-4xl mx-auto px-6">
          <div className="grid lg:grid-cols-5 gap-12 items-center">
            {/* Left side details */}
            <div className="lg:col-span-2 space-y-6">
              <h3 className="text-3xl font-extrabold tracking-tight font-sans text-gray-900 dark:text-white leading-tight">
                Let's get <br />
                in touch.
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed font-light">
                Questions about implementation? Contact our customer support division anytime.
              </p>
              
              <div className="space-y-4 pt-4 text-xs font-medium text-gray-650 dark:text-gray-350">
                <p className="flex items-center gap-2">📞 +1 (555) 234-5678</p>
                <p className="flex items-center gap-2">✉️ support@hostelhub.com</p>
                <p className="flex items-center gap-2">📍 Suite 404, Tech Plaza, Silicon City</p>
              </div>
            </div>

            {/* Right side form */}
            <div className="lg:col-span-3 p-6 sm:p-8 rounded-2xl glass-card border border-gray-200/50 dark:border-gray-850/50">
              <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1">Name</label>
                    <input
                      type="text"
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white/60 dark:bg-gray-900/60 focus:outline-none focus:border-primary-500 transition-colors text-gray-900 dark:text-gray-100"
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1">Email</label>
                    <input
                      type="email"
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white/60 dark:bg-gray-900/60 focus:outline-none focus:border-primary-500 transition-colors text-gray-900 dark:text-gray-100"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1">Message</label>
                  <textarea
                    rows={4}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white/60 dark:bg-gray-900/60 focus:outline-none focus:border-primary-500 transition-colors text-gray-900 dark:text-gray-100"
                    placeholder="Tell us about your requirements..."
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-4 text-xs font-bold bg-primary-600 hover:bg-primary-700 text-white rounded-xl shadow transition-colors"
                >
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* 9. FOOTER */}
      <footer className="py-12 border-t border-gray-200 dark:border-gray-900 bg-white dark:bg-gray-950 transition-colors duration-200 text-xs">
        <div className="max-w-5xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="text-xl">🏨</span>
            <span className="font-extrabold text-gray-900 dark:text-white">HostelHub</span>
          </div>

          <p className="text-gray-400 dark:text-gray-600">
            © 2026 HostelHub System. Crafted for portfolio placement.
          </p>

          <div className="flex gap-4 text-gray-400 dark:text-gray-500">
            <a href="#" className="hover:text-primary-555 transition-colors">GitHub</a>
            <a href="#" className="hover:text-primary-555 transition-colors">Documentation</a>
            <a href="#" className="hover:text-primary-555 transition-colors">LinkedIn</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
