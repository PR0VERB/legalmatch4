import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Scale, 
  Shield, 
  Clock, 
  Star, 
  CheckCircle, 
  ArrowRight,
  Users,
  Award,
  Lock
} from 'lucide-react';
import Button from '../components/ui/Button';

const HomePage: React.FC = () => {
  // No authentication required for demo
  const isAuthenticated = false;

  const features = [
    {
      icon: Scale,
      title: 'Expert Legal Matching',
      description: 'Our AI-powered system matches you with the right lawyer based on your specific legal needs with 80%+ accuracy.',
    },
    {
      icon: Clock,
      title: 'Fast Response Times',
      description: 'Get connected with qualified lawyers within minutes, not days. Average response time under 1 hour.',
    },
    {
      icon: Shield,
      title: 'Verified Professionals',
      description: 'All lawyers are verified by the Law Society and undergo rigorous background checks.',
    },
    {
      icon: Star,
      title: 'Transparent Pricing',
      description: 'Know exactly what you\'ll pay upfront. No hidden fees, no surprises.',
    },
  ];

  const practiceAreas = [
    'Family Law',
    'Criminal Law',
    'Corporate Law',
    'Property Law',
    'Labour Law',
    'Immigration Law',
    'Personal Injury',
    'Intellectual Property',
    'Tax Law',
    'Constitutional Law',
    'Commercial Law',
    'Estate Planning',
  ];

  const trustSignals = [
    { icon: Users, text: '10,000+ Happy Clients' },
    { icon: Award, text: 'LPC Verified Lawyers' },
    { icon: Lock, text: 'AES-256 Encrypted' },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-white border-b border-border">
        <div className="container-padding">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">LM</span>
              </div>
              <span className="font-bold text-xl text-neutral-800">LegalMatch</span>
            </Link>

            <div className="flex items-center space-x-4">
              {isAuthenticated ? (
                <Link to="/dashboard">
                  <Button>Go to Dashboard</Button>
                </Link>
              ) : (
                <>
                  <Link to="/login">
                    <Button variant="ghost">Login</Button>
                  </Link>
                  <Link to="/register">
                    <Button>Get Started</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="section-spacing bg-gradient-to-br from-primary-50 to-accent-50">
        <div className="container-padding">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-neutral-800 mb-6 text-balance">
              Find the Right Lawyer for Your Legal Needs
            </h1>
            <p className="text-xl text-neutral-600 mb-8 max-w-readable mx-auto">
              Connect with verified South African lawyers instantly. Get expert legal advice, 
              transparent pricing, and secure consultations all in one place.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              {isAuthenticated ? (
                <Link to="/legal-intake">
                  <Button size="lg" rightIcon={<ArrowRight className="w-5 h-5" />}>
                    Start Legal Consultation
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/register">
                    <Button size="lg" rightIcon={<ArrowRight className="w-5 h-5" />}>
                      Get Started Free
                    </Button>
                  </Link>
                  <Link to="/login">
                    <Button variant="outline" size="lg">
                      I'm Already a Member
                    </Button>
                  </Link>
                </>
              )}
            </div>

            {/* Trust Signals */}
            <div className="flex flex-wrap justify-center gap-8 text-sm text-neutral-600">
              {trustSignals.map((signal, index) => {
                const Icon = signal.icon;
                return (
                  <div key={index} className="trust-signal">
                    <Icon className="w-5 h-5 text-accent-500" />
                    <span>{signal.text}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section-spacing">
        <div className="container-padding">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-neutral-800 mb-4">
                How It Works
              </h2>
              <p className="text-lg text-neutral-600 max-w-readable mx-auto">
                Get connected with the right lawyer in three simple steps
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-primary-600">1</span>
                </div>
                <h3 className="text-xl font-semibold text-neutral-800 mb-2">
                  Describe Your Legal Issue
                </h3>
                <p className="text-neutral-600">
                  Tell us about your legal situation in plain language. Our AI will understand and categorize your needs.
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-accent-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-accent-600">2</span>
                </div>
                <h3 className="text-xl font-semibold text-neutral-800 mb-2">
                  Get Matched with Lawyers
                </h3>
                <p className="text-neutral-600">
                  Receive a curated list of qualified lawyers ranked by expertise, ratings, and availability.
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-primary-600">3</span>
                </div>
                <h3 className="text-xl font-semibold text-neutral-800 mb-2">
                  Book & Consult Securely
                </h3>
                <p className="text-neutral-600">
                  Schedule your consultation, chat securely, share documents, and get expert legal advice.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section-spacing bg-neutral-50">
        <div className="container-padding">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-neutral-800 mb-4">
                Why Choose LegalMatch?
              </h2>
              <p className="text-lg text-neutral-600 max-w-readable mx-auto">
                We make finding and working with lawyers simple, transparent, and secure
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div key={index} className="card p-6 text-center">
                    <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                      <Icon className="w-6 h-6 text-primary-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-neutral-800 mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-neutral-600 text-sm">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Practice Areas */}
      <section className="section-spacing">
        <div className="container-padding">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-neutral-800 mb-4">
                Practice Areas We Cover
              </h2>
              <p className="text-lg text-neutral-600 max-w-readable mx-auto">
                Our network of lawyers covers all major areas of South African law
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {practiceAreas.map((area, index) => (
                <div key={index} className="card p-4 text-center hover:shadow-card-hover transition-shadow">
                  <CheckCircle className="w-5 h-5 text-accent-500 mx-auto mb-2" />
                  <span className="text-sm font-medium text-neutral-700">{area}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section-spacing bg-primary-500">
        <div className="container-padding">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Ready to Get Legal Help?
            </h2>
            <p className="text-xl text-primary-100 mb-8 max-w-readable mx-auto">
              Join thousands of South Africans who have found the right lawyer through LegalMatch
            </p>
            
            {isAuthenticated ? (
              <Link to="/legal-intake">
                <Button 
                  size="lg" 
                  variant="secondary"
                  rightIcon={<ArrowRight className="w-5 h-5" />}
                >
                  Start Your Legal Consultation
                </Button>
              </Link>
            ) : (
              <Link to="/register">
                <Button 
                  size="lg" 
                  variant="secondary"
                  rightIcon={<ArrowRight className="w-5 h-5" />}
                >
                  Get Started Today
                </Button>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-neutral-800 text-neutral-300">
        <div className="container-padding py-12">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">LM</span>
                </div>
                <span className="font-bold text-xl text-white">LegalMatch</span>
              </div>
              <p className="text-sm text-neutral-400">
                Connecting South Africans with qualified lawyers for expert legal advice and representation.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-white mb-4">Services</h3>
              <ul className="space-y-2 text-sm">
                <li><Link to="/legal-intake" className="hover:text-white">Legal Consultation</Link></li>
                <li><Link to="/lawyers" className="hover:text-white">Find Lawyers</Link></li>
                <li><Link to="/practice-areas" className="hover:text-white">Practice Areas</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-white mb-4">Support</h3>
              <ul className="space-y-2 text-sm">
                <li><Link to="/help" className="hover:text-white">Help Center</Link></li>
                <li><Link to="/contact" className="hover:text-white">Contact Us</Link></li>
                <li><Link to="/faq" className="hover:text-white">FAQ</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-white mb-4">Legal</h3>
              <ul className="space-y-2 text-sm">
                <li><Link to="/privacy" className="hover:text-white">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-white">Terms of Service</Link></li>
                <li><Link to="/cookies" className="hover:text-white">Cookie Policy</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-neutral-700 mt-8 pt-8 text-center text-sm text-neutral-400">
            © 2024 LegalMatch. All rights reserved. | Regulated by the Law Society of South Africa
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;