import React from 'react';
import { motion } from 'framer-motion';
import { FaShieldAlt, FaUserCheck, FaLock, FaEnvelope } from 'react-icons/fa';
import Footer from '../components/layout/Footer';

const PrivacyPolicyPage = () => {
  const lastUpdated = "December 2024";

  const sections = [
    {
      title: "Information We Collect",
      icon: FaUserCheck,
      content: [
        {
          subtitle: "Personal Information",
          text: "When you create an account, we collect your name, email address, and phone number. This information is necessary for match organization and communication with other players."
        },
        {
          subtitle: "Match Data",
          text: "We store information about matches you create or join, including match details, location, timing, and payment information. This helps us provide our core services."
        },
        {
          subtitle: "Payment Information",
          text: "Payment processing is handled securely through Razorpay. We do not store your credit card information on our servers."
        }
      ]
    },
    {
      title: "How We Use Your Information",
      icon: FaLock,
      content: [
        {
          subtitle: "Service Provision",
          text: "We use your information to facilitate match organization, enable communication between players, and process payments securely."
        },
        {
          subtitle: "Communication",
          text: "We may send you match notifications, payment confirmations, and important updates about our service. You can opt out of promotional emails anytime."
        },
        {
          subtitle: "Improvement",
          text: "We analyze usage patterns to improve our platform and add features that benefit our football community."
        }
      ]
    },
    {
      title: "Information Sharing",
      icon: FaShieldAlt,
      content: [
        {
          subtitle: "With Other Players",
          text: "Your name and basic profile information are shared with other players in matches you join or organize. Contact information is only shared with confirmed match participants."
        },
        {
          subtitle: "Third-Party Services",
          text: "We use trusted third-party services like Firebase for authentication and Razorpay for payments. These services have their own privacy policies."
        },
        {
          subtitle: "Legal Requirements",
          text: "We may disclose information if required by law or to protect our users' safety and rights."
        }
      ]
    },
    {
      title: "Data Security",
      icon: FaLock,
      content: [
        {
          subtitle: "Encryption",
          text: "All data transmission is encrypted using industry-standard SSL/TLS protocols. Your information is stored securely on Firebase servers."
        },
        {
          subtitle: "Access Control",
          text: "We implement strict access controls to ensure only authorized personnel can access user data for legitimate business purposes."
        },
        {
          subtitle: "Regular Updates",
          text: "We regularly update our security measures to protect against new threats and vulnerabilities."
        }
      ]
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <FaShieldAlt className="text-6xl text-grass-400 mx-auto mb-6" />
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
              Privacy <span className="text-grass-400">Policy</span>
            </h1>
            <p className="text-xl text-white/80">
              Your privacy matters to us. Learn how we collect, use, and protect your personal information.
            </p>
            <p className="text-white/60 mt-4">
              Last updated: {lastUpdated}
            </p>
          </motion.div>

          {/* Introduction */}
          <motion.div
            className="glass p-8 rounded-2xl border border-white/20 mb-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            <h2 className="text-2xl font-bold text-white mb-4">Introduction</h2>
            <p className="text-white/80 leading-relaxed">
              At PlaySplit, we're committed to protecting your privacy and being transparent about how we handle your data. 
              This Privacy Policy explains what information we collect, how we use it, and your rights regarding your personal data. 
              By using PlaySplit, you agree to the collection and use of information in accordance with this policy.
            </p>
          </motion.div>

          {/* Main Sections */}
          <div className="space-y-8">
            {sections.map((section, index) => {
              const Icon = section.icon;
              return (
                <motion.div
                  key={section.title}
                  className="glass p-8 rounded-2xl border border-white/20"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + (index * 0.1), duration: 0.6 }}
                >
                  <div className="flex items-center mb-6">
                    <div className="w-12 h-12 bg-grass-600 rounded-full flex items-center justify-center mr-4">
                      <Icon className="text-white text-xl" />
                    </div>
                    <h2 className="text-2xl font-bold text-white">{section.title}</h2>
                  </div>
                  
                  <div className="space-y-6">
                    {section.content.map((item, itemIndex) => (
                      <div key={itemIndex}>
                        <h3 className="text-lg font-semibold text-white mb-2">{item.subtitle}</h3>
                        <p className="text-white/80 leading-relaxed">{item.text}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Your Rights Section */}
          <motion.div
            className="glass p-8 rounded-2xl border border-white/20 mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.6 }}
          >
            <h2 className="text-2xl font-bold text-white mb-6">Your Rights</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Access & Correction</h3>
                <p className="text-white/80 text-sm">
                  You can access and update your personal information through your account settings at any time.
                </p>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Data Deletion</h3>
                <p className="text-white/80 text-sm">
                  You can request deletion of your account and personal data by contacting us directly.
                </p>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Data Portability</h3>
                <p className="text-white/80 text-sm">
                  You can request a copy of your personal data in a machine-readable format.
                </p>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Opt-out</h3>
                <p className="text-white/80 text-sm">
                  You can unsubscribe from promotional communications while still receiving essential service notifications.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Contact Section */}
          <motion.div
            className="glass p-8 rounded-2xl border border-white/20 mt-8 text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0, duration: 0.6 }}
          >
            <FaEnvelope className="text-4xl text-grass-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-4">Questions About Privacy?</h2>
            <p className="text-white/80 mb-6">
              If you have any questions about this Privacy Policy or how we handle your data, 
              please don't hesitate to contact us.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a 
                href="mailto:help.playsplit@gmail.com" 
                className="btn-primary flex items-center space-x-2"
              >
                <FaEnvelope />
                <span>Contact Us</span>
              </a>
              <a 
                href="/contact" 
                className="glass border border-white/20 hover:border-grass-400/50 text-white px-6 py-3 rounded-xl transition-all duration-300 hover:bg-grass-500/10"
              >
                Visit Contact Page
              </a>
            </div>
          </motion.div>

          {/* Updates Notice */}
          <motion.div
            className="glass p-6 rounded-2xl border border-yellow-400/30 bg-yellow-400/5 mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.6 }}
          >
            <h3 className="text-lg font-semibold text-yellow-400 mb-2">Policy Updates</h3>
            <p className="text-white/80 text-sm">
              We may update this Privacy Policy from time to time. We'll notify you of any significant changes 
              via email or through our platform. Your continued use of PlaySplit after changes are made 
              constitutes acceptance of the updated policy.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default PrivacyPolicyPage;
