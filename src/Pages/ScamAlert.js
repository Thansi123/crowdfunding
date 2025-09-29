import React, { useState, useEffect } from "react";

function ScamAlert() {
  const [visibleItems, setVisibleItems] = useState([]);

  const scams = [
    {
      type: "Phishing Emails",
      severity: "High",
      description: "Fraudsters impersonating our platform with fake emails and websites designed to steal your credentials",
      icon: "📧",
      examples: [
        "Fake login pages mimicking EternalShares",
        "Urgent security update requests",
        "Password reset phishing attempts"
      ],
      prevention: "Always check sender email addresses and hover over links before clicking"
    },
    {
      type: "Fake Investment Opportunities",
      severity: "Critical",
      description: "Promising unrealistic returns with guaranteed profits through unauthorized investment schemes",
      icon: "💸",
      examples: [
        "Guaranteed high-return investments",
        "Pressure to invest immediately",
        "Unauthorized investment advisors"
      ],
      prevention: "Only invest through official EternalShares platform with proper due diligence"
    },
    {
      type: "Impersonation Scams",
      severity: "High",
      description: "Scammers pretending to be EternalShares staff, founders, or verified investors",
      icon: "👤",
      examples: [
        "Fake customer support agents",
        "Impersonation of company executives",
        "Bogus investment advisors"
      ],
      prevention: "Verify identities through official channels and never share sensitive information"
    },
    {
      type: "Advance Fee Fraud",
      severity: "Medium",
      description: "Requests for upfront payments for fake services, taxes, or processing fees",
      icon: "💳",
      examples: [
        "Upfront 'processing fees'",
        "Tax payment requests",
        "Verification charges"
      ],
      prevention: "EternalShares never requests upfront fees for investment opportunities"
    },
    {
      type: "Fake Mobile Apps",
      severity: "High",
      description: "Unauthorized mobile applications pretending to be EternalShares on app stores",
      icon: "📱",
      examples: [
        "Unofficial app store listings",
        "Modified APK files",
        "Fake download links"
      ],
      prevention: "Only download apps from official Apple App Store or Google Play Store"
    },
    {
      type: "Social Media Impersonation",
      severity: "Medium",
      description: "Fake social media accounts and groups claiming to represent EternalShares",
      icon: "🌐",
      examples: [
        "Unofficial Telegram groups",
        "Fake LinkedIn profiles",
        "Bogus WhatsApp groups"
      ],
      prevention: "Follow only verified social media accounts with blue checkmarks"
    }
  ];

  const protectionTips = [
    {
      title: "Verify Official Domains",
      description: "Always ensure you're on eternalshares.com - check for SSL certificates and security indicators",
      icon: "🔒",
      steps: [
        "Look for HTTPS in the address bar",
        "Check for valid security certificates",
        "Verify domain spelling carefully"
      ]
    },
    {
      title: "Enable Two-Factor Authentication",
      description: "Add an extra layer of security to your account with 2FA on all devices",
      icon: "🛡️",
      steps: [
        "Enable 2FA in account settings",
        "Use authenticator apps",
        "Keep backup codes secure"
      ]
    },
    {
      title: "Verify Communications",
      description: "Always confirm the authenticity of emails, messages, and phone calls",
      icon: "📞",
      steps: [
        "Check official email domains",
        "Verify through dashboard messages",
        "Contact support directly"
      ]
    },
    {
      title: "Monitor Account Activity",
      description: "Regularly review your account for any unauthorized access or suspicious activity",
      icon: "👀",
      steps: [
        "Check login history regularly",
        "Review investment activity",
        "Set up activity alerts"
      ]
    },
    {
      title: "Never Share Credentials",
      description: "EternalShares will never ask for your password, 2FA codes, or sensitive information",
      icon: "🚫",
      steps: [
        "Never share passwords",
        "Keep 2FA codes private",
        "Beware of social engineering"
      ]
    },
    {
      title: "Report Immediately",
      description: "Contact us immediately if you encounter any suspicious activity or potential scams",
      icon: "🚨",
      steps: [
        "Use official reporting channels",
        "Provide detailed information",
        "Preserve evidence when possible"
      ]
    }
  ];

  useEffect(() => {
    // Animate items in sequence
    const timer = setTimeout(() => {
      scams.forEach((_, index) => {
        setTimeout(() => {
          setVisibleItems(prev => [...prev, `scam-${index}`]);
        }, index * 150);
      });
      
      protectionTips.forEach((_, index) => {
        setTimeout(() => {
          setVisibleItems(prev => [...prev, `tip-${index}`]);
        }, (scams.length * 150) + (index * 100));
      });
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'Critical': return 'from-red-600 to-pink-600';
      case 'High': return 'from-orange-500 to-red-500';
      case 'Medium': return 'from-yellow-500 to-orange-500';
      case 'Low': return 'from-green-500 to-teal-500';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const getSeverityBg = (severity) => {
    switch (severity) {
      case 'Critical': return 'bg-red-50 border-red-200';
      case 'High': return 'bg-orange-50 border-orange-200';
      case 'Medium': return 'bg-yellow-50 border-yellow-200';
      case 'Low': return 'bg-green-50 border-green-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-amber-100 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto pt-24">
        {/* Header Section */}
        <div className="text-center mb-16 animate-fade-in">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-red-100 rounded-full mb-6 animate-pulse border-4 border-red-200">
            <span className="text-4xl">🚨</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-red-700 mb-4 bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
            Scam Alert
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Protect yourself from fraudulent activities and secure your investments
          </p>
        </div>

        {/* Warning Banner */}
        <div className="bg-gradient-to-r from-red-500 to-orange-500 rounded-2xl p-6 text-white text-center mb-12 animate-bounce shadow-lg">
          <div className="flex items-center justify-center gap-4">
            <span className="text-3xl">⚠️</span>
            <div>
              <h3 className="text-2xl font-bold mb-2">Stay Vigilant!</h3>
              <p className="text-red-100">Scammers are constantly evolving their tactics. Always verify before you trust.</p>
            </div>
          </div>
        </div>

        {/* Scams Grid */}
        <div className="mb-16">
          <h2 className="text-4xl font-bold text-red-700 text-center mb-12 flex items-center justify-center gap-3">
            <span className="text-red-500">🎭</span>
            Common Scams & Fraud Tactics
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {scams.map((scam, index) => (
              <div
                key={index}
                className={`${getSeverityBg(scam.severity)} border-2 rounded-2xl p-6 transform transition-all duration-500 ${
                  visibleItems.includes(`scam-${index}`) 
                    ? 'translate-y-0 opacity-100 scale-100' 
                    : 'translate-y-8 opacity-0 scale-95'
                } hover:shadow-lg hover:-translate-y-2 cursor-pointer`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="text-3xl">{scam.icon}</div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold text-white bg-gradient-to-r ${getSeverityColor(scam.severity)}`}>
                    {scam.severity} Risk
                  </span>
                </div>
                
                <h3 className="text-xl font-bold text-gray-800 mb-3">{scam.type}</h3>
                <p className="text-gray-600 text-sm mb-4 leading-relaxed">{scam.description}</p>
                
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Common Examples:</p>
                  <ul className="text-xs text-gray-600 space-y-1">
                    {scam.examples.map((example, idx) => (
                      <li key={idx} className="flex items-start">
                        <span className="text-red-400 mr-2">•</span>
                        {example}
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="mt-4 p-3 bg-white rounded-lg border">
                  <p className="text-xs font-semibold text-green-600">Prevention Tip:</p>
                  <p className="text-gray-700 text-sm mt-1">{scam.prevention}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Protection Tips */}
        <div className="mb-16">
          <h2 className="text-4xl font-bold text-green-700 text-center mb-12 flex items-center justify-center gap-3">
            <span className="text-green-500">🛡️</span>
            Protection & Security Tips
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {protectionTips.map((tip, index) => (
              <div
                key={index}
                className={`bg-white border-2 border-green-200 rounded-2xl p-6 transform transition-all duration-500 ${
                  visibleItems.includes(`tip-${index}`) 
                    ? 'translate-y-0 opacity-100 scale-100' 
                    : 'translate-y-8 opacity-0 scale-95'
                } hover:shadow-lg hover:-translate-y-2 cursor-pointer group`}
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="text-3xl text-green-500 group-hover:scale-110 transition-transform duration-300">
                    {tip.icon}
                  </div>
                  <h3 className="text-xl font-bold text-gray-800">{tip.title}</h3>
                </div>
                
                <p className="text-gray-600 text-sm mb-4 leading-relaxed">{tip.description}</p>
                
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Key Steps:</p>
                  <ul className="text-xs text-gray-600 space-y-1">
                    {tip.steps.map((step, idx) => (
                      <li key={idx} className="flex items-start">
                        <span className="text-green-400 mr-2">✓</span>
                        {step}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Emergency Actions */}
        <div className="bg-gradient-to-r from-red-500 to-orange-500 rounded-3xl p-8 text-white mb-12">
          <div className="text-center mb-8">
            <h3 className="text-3xl font-bold mb-2">🚨 Emergency Actions</h3>
            <p className="text-red-100">If you suspect you've been targeted by a scam</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 text-center">
            <div className="bg-white bg-opacity-20 rounded-2xl p-6 backdrop-blur-sm">
              <div className="text-3xl mb-4">📞</div>
              <h4 className="font-bold text-lg mb-2">Contact Support</h4>
              <p className="text-red-100 text-sm">Immediately report any suspicious activity to our support team</p>
            </div>
            
            <div className="bg-white bg-opacity-20 rounded-2xl p-6 backdrop-blur-sm">
              <div className="text-3xl mb-4">🔒</div>
              <h4 className="font-bold text-lg mb-2">Secure Account</h4>
              <p className="text-red-100 text-sm">Change passwords and enable 2FA if you suspect compromise</p>
            </div>
            
            <div className="bg-white bg-opacity-20 rounded-2xl p-6 backdrop-blur-sm">
              <div className="text-3xl mb-4">👮</div>
              <h4 className="font-bold text-lg mb-2">Report Authorities</h4>
              <p className="text-red-100 text-sm">Contact local authorities and cyber crime units</p>
            </div>
          </div>
        </div>

        {/* Official Channels */}
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-green-200 mb-12">
          <h3 className="text-3xl font-bold text-green-700 text-center mb-6">✅ Official Communication Channels</h3>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h4 className="font-bold text-lg text-gray-800 mb-4">Official Platforms:</h4>
              <ul className="space-y-3 text-gray-600">
                <li className="flex items-center">
                  <span className="text-green-500 mr-3">🌐</span>
                  Website: eternalshares.com (HTTPS secured)
                </li>
                <li className="flex items-center">
                  <span className="text-green-500 mr-3">📧</span>
                  Email: @eternalshares.com domains only
                </li>
                <li className="flex items-center">
                  <span className="text-green-500 mr-3">📱</span>
                  Mobile Apps: Official app stores only
                </li>
                <li className="flex items-center">
                  <span className="text-green-500 mr-3">💬</span>
                  Support: Through dashboard messaging only
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-lg text-gray-800 mb-4">Verification Checklist:</h4>
              <ul className="space-y-3 text-gray-600">
                <li className="flex items-center">
                  <span className="text-green-500 mr-3">✓</span>
                  Check domain name carefully
                </li>
                <li className="flex items-center">
                  <span className="text-green-500 mr-3">✓</span>
                  Verify SSL certificate validity
                </li>
                <li className="flex items-center">
                  <span className="text-green-500 mr-3">✓</span>
                  Confirm through multiple channels
                </li>
                <li className="flex items-center">
                  <span className="text-green-500 mr-3">✓</span>
                  Trust but verify all communications
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Final Warning - Space added after this section */}
        <div className="mb-20 text-center animate-pulse">
          <div className="bg-red-50 border-2 border-red-300 rounded-2xl p-6 inline-block max-w-2xl">
            <p className="text-red-700 font-bold text-lg">
              ⚠️ REMEMBER: If an offer seems too good to be true, it probably is. 
              Always conduct proper due diligence and verify through official channels.
            </p>
          </div>
        </div>
      </div>
      
      {/* This creates space after the final warning but before footer */}
      <div className="h-8"></div>
    </div>
  );
}

export default ScamAlert;