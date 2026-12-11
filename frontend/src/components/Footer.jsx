import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
          <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <span>Smart Service Booking Platform</span>
        </div>

        <div className="flex flex-wrap gap-6 text-xs text-slate-500 dark:text-slate-400">
          <Link to="/services" className="hover:text-indigo-600">
            Browse Services
          </Link>
          <Link to="/ai-assistant" className="hover:text-indigo-600">
            AI Assistant
          </Link>
          <Link to="/about" className="hover:text-indigo-600">
            About
          </Link>
          <Link to="/contact" className="hover:text-indigo-600">
            Contact
          </Link>
        </div>

        <p className="text-xs text-slate-400">
          © {new Date().getFullYear()} Smart Service Booking
        </p>
      </div>
    </footer>
  );
}
