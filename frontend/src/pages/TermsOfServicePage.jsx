import React from 'react';
import { motion } from 'framer-motion';
import { FaFileContract, FaUsers, FaCreditCard, FaExclamationTriangle, FaEnvelope, FaGavel } from 'react-icons/fa';
import Footer from '../components/layout/Footer';

const TermsOfServicePage = () => {
  const lastUpdated = "December 2024";

  const sections = [
    {
      title: "Acceptance of Terms",
      icon: FaFileContract,
      content: [
        {
          subtitle: "Agreement",
          text: "By accessing and using PlaySplit, you accept and agree to be bound by the terms and provision of this agreement. These Terms of Service constitute a legally binding agreement between you and PlaySplit."
        },
        {
          subtitle: "Changes to Terms",
          text: "We reserve the right to modify these terms at any time. When we make changes, we will notify users via email or through the platform. Your continued use of the service after changes constitutes acceptance of the new terms."
        }
      ]
    },
    {
      title: "User Accounts and Responsibilities",
      icon: FaUsers,
      content: [
        {
          subtitle: "Account Creation",
          text: "You must provide accurate and complete information when creating an account. You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account."
        },
        {
          subtitle: "User Conduct",
          text: "Users must behave respectfully towards other community members. Harassment, discrimination, or inappropriate behavior will result in account suspension or termination. You agree to use the platform only for lawful purposes."
        },
        {
          subtitle: "Age Requirements",
          text: "You must be at least 16 years old to use PlaySplit. Users under 18 should have parental or guardian consent before participating in paid matches."
        }
      ]
    },
    {
      title: "Match Organization and Participation",
      icon: FaUsers,
      content: [
        {
          subtitle: "Match Creation",
          text: "Match organizers are responsible for providing accurate information about venue, timing, and costs. You must ensure you have necessary permissions to use venues and that safety requirements are met."
        },
        {
          subtitle: "Participation",
          text: "By joining a match, you agree to attend as confirmed. Repeated no-shows may result in account penalties. Participants play at their own risk and should ensure they are physically fit for football activities."
        },
        {
          subtitle: "Cancellations",
          text: "Organizers may cancel matches due to weather, venue issues, or insufficient players. We'll facilitate refunds for cancelled matches where payments were collected."
        }
      ]
    },
    {
      title: "Payment Terms",
      icon: FaCreditCard,
      content: [
        {
          subtitle: "Payment Processing",
          text: "All payments are processed securely through Razorpay. PlaySplit does not store payment card information. You agree to pay all fees associated with matches you join."
        },
        {
          subtitle: "Refund Policy",
          text: "Refunds are provided for cancelled matches. For other refund requests, contact the match organizer first. PlaySplit may facilitate dispute resolution but is not obligated to provide refunds for completed matches."
        },
        {
          subtitle: "Service Fees",
          text: "PlaySplit may charge service fees for payment processing and platform usage. All fees will be clearly disclosed before payment confirmation."
        }
      ]
    },
    {
      title: "Liability and Risk",
      icon: FaExclamationTriangle,
      content: [
        {
          subtitle: "Assumption of Risk",
          text: "Football is a physical sport with inherent risks. By participating in matches, you acknowledge these risks and agree that participation is entirely at your own risk. PlaySplit is not liable for injuries sustained during matches."
        },
        {
          subtitle: "Insurance",
          text: "Players are responsible for their own health and sports insurance. PlaySplit strongly recommends having appropriate insurance coverage before participating in matches."
        },
        {
          subtitle: "Limitation of Liability",
          text: "PlaySplit's liability is limited to the amount of fees paid by the user. We are not liable for indirect, incidental, or consequential damages arising from platform use."
        }
      ]
    },
    {
      title: "Intellectual Property",
      icon: FaGavel,
      content: [
        {
          subtitle: "Platform Content",
          text: "PlaySplit owns all rights to the platform's design, functionality, and content. Users may not reproduce, modify, or distribute platform content without permission."
        },
        {
          subtitle: "User Content",
          text: "You retain ownership of content you post but grant PlaySplit a license to use, modify, and display this content in connection with the service. You warrant that you have rights to any content you upload."
        },
        {
          subtitle: "Trademark",
          text: "PlaySplit, its logo, and related marks are trademarks of PlaySplit. You may not use these marks without explicit permission."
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
            <FaFileContract className="text-6xl text-grass-400 mx-auto mb-6" />
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
              Terms of <span className="text-grass-400">Service</span>
            </h1>
            <p className="text-xl text-white/80">
              Please read these terms carefully before using PlaySplit. They outline your rights and responsibilities as a user.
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
            <h2 className="text-2xl font-bold text-white mb-4">Welcome to PlaySplit</h2>
            <p className="text-white/80 leading-relaxed">
              PlaySplit is a platform that connects football enthusiasts to organize and participate in matches. 
              These Terms of Service ("Terms") govern your use of our platform and services. By creating an account 
              or using PlaySplit, you agree to abide by these terms and our Privacy Policy.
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

          {/* Prohibited Activities */}
          <motion.div
            className="glass p-8 rounded-2xl border border-red-400/30 bg-red-400/5 mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.6 }}
          >
            <div className="flex items-center mb-6">
              <FaExclamationTriangle className="text-red-400 text-2xl mr-4" />
              <h2 className="text-2xl font-bold text-white">Prohibited Activities</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-white/80">
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">You may not:</h3>
                <ul className="space-y-2 text-sm">
                  <li>• Use the platform for illegal activities</li>
                  <li>• Create fake accounts or impersonate others</li>
                  <li>• Harass or discriminate against other users</li>
                  <li>• Share inappropriate or offensive content</li>
                </ul>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Consequences:</h3>
                <ul className="space-y-2 text-sm">
                  <li>• Account warnings for minor violations</li>
                  <li>• Temporary suspension for repeated violations</li>
                  <li>• Permanent ban for severe violations</li>
                  <li>• Legal action for illegal activities</li>
                </ul>
              </div>
            </div>
          </motion.div>

          {/* Termination */}
          <motion.div
            className="glass p-8 rounded-2xl border border-white/20 mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0, duration: 0.6 }}
          >
            <h2 className="text-2xl font-bold text-white mb-6">Account Termination</h2>
            <div className="space-y-4 text-white/80">
              <p>
                <strong className="text-white">By You:</strong> You may terminate your account at any time by contacting us. 
                Upon termination, you will no longer have access to the platform, but your obligations under these terms will survive.
              </p>
              <p>
                <strong className="text-white">By Us:</strong> We may terminate or suspend your account if you violate these terms, 
                engage in prohibited activities, or if we discontinue the service. We'll provide reasonable notice when possible.
              </p>
              <p>
                <strong className="text-white">Data Retention:</strong> After termination, we may retain certain information 
                as required by law or for legitimate business purposes, as outlined in our Privacy Policy.
              </p>
            </div>
          </motion.div>

          {/* Governing Law */}
          <motion.div
            className="glass p-8 rounded-2xl border border-white/20 mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.6 }}
          >
            <h2 className="text-2xl font-bold text-white mb-6">Governing Law and Disputes</h2>
            <div className="space-y-4 text-white/80">
              <p>
                These Terms are governed by the laws of India. Any disputes arising from your use of PlaySplit 
                will be resolved through binding arbitration in accordance with Indian arbitration laws.
              </p>
              <p>
                Before initiating formal proceedings, we encourage users to contact us directly to resolve disputes. 
                Many issues can be resolved through open communication and mutual understanding.
              </p>
            </div>
          </motion.div>

          {/* Contact Section */}
          <motion.div
            className="glass p-8 rounded-2xl border border-white/20 mt-8 text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.4, duration: 0.6 }}
          >
            <FaEnvelope className="text-4xl text-grass-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-4">Questions About These Terms?</h2>
            <p className="text-white/80 mb-6">
              If you have any questions about these Terms of Service or need clarification on any points, 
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

          {/* Acknowledgment */}
          <motion.div
            className="glass p-6 rounded-2xl border border-grass-400/30 bg-grass-400/5 mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.6, duration: 0.6 }}
          >
            <h3 className="text-lg font-semibold text-grass-400 mb-2">Acknowledgment</h3>
            <p className="text-white/80 text-sm">
              By using PlaySplit, you acknowledge that you have read, understood, and agree to be bound by these Terms of Service 
              and our Privacy Policy. Thank you for being part of the PlaySplit community and helping us create amazing football experiences!
            </p>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default TermsOfServicePage;
