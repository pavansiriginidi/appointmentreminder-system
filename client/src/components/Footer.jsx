import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Github, Linkedin, Twitter } from 'lucide-react';

/**
 * Footer Component
 */
function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[#E5E7EB] bg-white dark:border-[#333] dark:bg-[#202123]">
      <div className="mx-auto max-w-[1480px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4 lg:gap-12">
          {/* Brand Section */}
          <div className="col-span-1">
            <div className="mb-4 flex items-center gap-2">
              <span className="text-2xl">📅</span>
              <span className="text-lg font-bold text-[#111827] dark:text-white">Appointment Reminder</span>
            </div>
            <p className="text-sm text-[#6B7280] dark:text-slate-400">
              Modern appointment scheduling with automated reminders and live dashboards.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 font-semibold text-[#111827] dark:text-white">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-sm text-[#6B7280] transition hover:text-[#10A37F] dark:text-slate-400 dark:hover:text-[#10A37F]">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/book" className="text-sm text-[#6B7280] transition hover:text-[#10A37F] dark:text-slate-400 dark:hover:text-[#10A37F]">
                  Book Appointment
                </Link>
              </li>
              <li>
                <Link to="/my-appointments" className="text-sm text-[#6B7280] transition hover:text-[#10A37F] dark:text-slate-400 dark:hover:text-[#10A37F]">
                  My Appointments
                </Link>
              </li>
              <li>
                <Link to="/support" className="text-sm text-[#6B7280] transition hover:text-[#10A37F] dark:text-slate-400 dark:hover:text-[#10A37F]">
                  Support
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="mb-4 font-semibold text-[#111827] dark:text-white">Contact</h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-sm text-[#6B7280] dark:text-slate-400">
                <Mail className="h-4 w-4 text-[#10A37F]" />
                <a href="mailto:support@example.com" className="transition hover:text-[#10A37F]">
                  support@example.com
                </a>
              </li>
              <li className="flex items-center gap-2 text-sm text-[#6B7280] dark:text-slate-400">
                <Phone className="h-4 w-4 text-[#10A37F]" />
                <a href="tel:+919876543210" className="transition hover:text-[#10A37F]">
                  +91 9876 543 210
                </a>
              </li>
              <li className="flex items-start gap-2 text-sm text-[#6B7280] dark:text-slate-400">
                <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#10A37F]" />
                <span>123 Business Street, City, Country</span>
              </li>
            </ul>
          </div>

          {/* Social Links */}
          <div>
            <h3 className="mb-4 font-semibold text-[#111827] dark:text-white">Follow Us</h3>
            <div className="flex gap-4">
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F3F4F6] text-[#6B7280] transition hover:bg-[#10A37F] hover:text-white dark:bg-[#2A2B32] dark:text-slate-400"
                title="Twitter"
              >
                <Twitter className="h-4 w-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F3F4F6] text-[#6B7280] transition hover:bg-[#10A37F] hover:text-white dark:bg-[#2A2B32] dark:text-slate-400"
                title="LinkedIn"
              >
                <Linkedin className="h-4 w-4" />
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F3F4F6] text-[#6B7280] transition hover:bg-[#10A37F] hover:text-white dark:bg-[#2A2B32] dark:text-slate-400"
                title="GitHub"
              >
                <Github className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="my-8 border-t border-[#E5E7EB] dark:border-[#333]"></div>

        {/* Bottom Section */}
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-sm text-[#6B7280] dark:text-slate-400">
            © {currentYear} Appointment Reminder System. All rights reserved.
          </p>
          <div className="flex gap-6">
            <a href="#" className="text-sm text-[#6B7280] transition hover:text-[#10A37F] dark:text-slate-400 dark:hover:text-[#10A37F]">
              Privacy Policy
            </a>
            <a href="#" className="text-sm text-[#6B7280] transition hover:text-[#10A37F] dark:text-slate-400 dark:hover:text-[#10A37F]">
              Terms of Service
            </a>
            <a href="#" className="text-sm text-[#6B7280] transition hover:text-[#10A37F] dark:text-slate-400 dark:hover:text-[#10A37F]">
              Cookie Policy
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
