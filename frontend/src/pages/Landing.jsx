import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  HiOutlineCheckBadge,
  HiOutlineUserGroup,
  HiOutlineCpuChip,
  HiOutlineBolt,
  HiOutlineArrowRight,
  HiOutlineStar,
} from 'react-icons/hi2';

/**
 * Landing page - public homepage
 */
const Landing = () => {
  const features = [
    {
      icon: HiOutlineCheckBadge,
      title: 'Smart Task Management',
      description: 'Organize tasks with Kanban boards, priorities, and deadlines.',
      color: 'from-blue-400 to-cyan-400',
    },
    {
      icon: HiOutlineUserGroup,
      title: 'Team Collaboration',
      description: 'Work together in real-time with shared workspaces and chat.',
      color: 'from-purple-400 to-pink-400',
    },
    {
      icon: HiOutlineCpuChip,
      title: 'AI-Powered Insights',
      description: 'Get smart suggestions for priorities and productivity.',
      color: 'from-green-400 to-teal-400',
    },
    {
      icon: HiOutlineBolt,
      title: 'Real-Time Updates',
      description: 'Stay in sync with instant notifications and live chat.',
      color: 'from-orange-400 to-red-400',
    },
  ];

  const testimonials = [
    { name: 'Sarah J.', role: 'Product Manager', quote: 'Structify transformed how our team manages projects.' },
    { name: 'Alex M.', role: 'Freelancer', quote: 'The AI suggestions helped me boost my productivity by 40%.' },
    { name: 'Emily R.', role: 'Student', quote: 'Perfect for organizing study groups and assignments.' },
  ];

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/60 backdrop-blur-xl border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                <span className="text-white font-bold">S</span>
              </div>
              <span className="text-xl font-bold gradient-text">Structify</span>
            </Link>
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className="btn-primary text-sm"
              >
                Get Started Free
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-50 text-primary-600 text-sm font-medium mb-6">
              <HiOutlineStar className="w-4 h-4" />
              AI-Powered Productivity Platform
            </span>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold font-display text-gray-900 mb-6 leading-tight">
              Organize.
              <span className="gradient-text"> Collaborate.</span>
              <br />
              Achieve.
            </h1>
            <p className="text-lg text-gray-500 max-w-2xl mx-auto mb-8">
              Structify combines task management, team collaboration, and AI-powered insights
              to help students, teams, and startups achieve more together.
            </p>
            <div className="flex items-center justify-center gap-4">
              <Link to="/signup" className="btn-primary text-base px-8 py-3.5 flex items-center gap-2">
                Start Free Trial <HiOutlineArrowRight className="w-5 h-5" />
              </Link>
              <Link to="/login" className="btn-secondary text-base px-8 py-3.5">
                View Demo
              </Link>
            </div>

            {/* Dashboard preview */}
            <motion.div
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="mt-16 relative"
            >
              <div className="relative mx-auto max-w-4xl">
                <div className="absolute inset-0 bg-gradient-to-r from-primary-400 to-purple-400 rounded-3xl blur-3xl opacity-20" />
                <div className="relative bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-gray-100 p-4 overflow-hidden">
                  <div className="bg-gray-50 rounded-2xl p-6">
                    <div className="flex gap-4 mb-4">
                      <div className="w-3 h-3 rounded-full bg-red-400" />
                      <div className="w-3 h-3 rounded-full bg-yellow-400" />
                      <div className="w-3 h-3 rounded-full bg-green-400" />
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="h-20 bg-white rounded-xl shadow-sm" />
                      <div className="h-20 bg-white rounded-xl shadow-sm" />
                      <div className="h-20 bg-white rounded-xl shadow-sm" />
                    </div>
                    <div className="grid grid-cols-4 gap-3 mt-4">
                      {[...Array(4)].map((_, i) => (
                        <div key={i} className="space-y-2">
                          <div className="h-4 bg-gray-200 rounded-full w-1/2" />
                          {[...Array(3)].map((_, j) => (
                            <div key={j} className="h-24 bg-white rounded-xl shadow-sm p-3 space-y-1">
                              <div className="h-3 bg-gray-100 rounded-full w-3/4" />
                              <div className="h-3 bg-gray-100 rounded-full w-1/2" />
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features section */}
      <section className="py-20 px-4 bg-white/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Everything you need to stay productive
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              Powerful features to help you organize tasks, collaborate with your team, and boost productivity.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-500">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Loved by productive teams</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-center"
              >
                <p className="text-gray-600 mb-4 italic">"{t.quote}"</p>
                <p className="font-semibold text-gray-800">{t.name}</p>
                <p className="text-xs text-gray-400">{t.role}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto bg-gradient-to-r from-primary-500 to-primary-700 rounded-3xl p-12 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Ready to boost your productivity?
          </h2>
          <p className="text-primary-100 mb-8 max-w-lg mx-auto">
            Join thousands of students, teams, and startups who use Structify to get more done.
          </p>
          <Link
            to="/signup"
            className="inline-flex items-center gap-2 bg-white text-primary-600 px-8 py-3.5 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all"
          >
            Get Started Free <HiOutlineArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-gray-100">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
              <span className="text-white font-bold text-[10px]">S</span>
            </div>
            <span className="text-sm text-gray-400">© 2024 Structify. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-gray-400">
            <a href="#" className="hover:text-gray-600 transition-colors">Privacy</a>
            <a href="#" className="hover:text-gray-600 transition-colors">Terms</a>
            <a href="#" className="hover:text-gray-600 transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;