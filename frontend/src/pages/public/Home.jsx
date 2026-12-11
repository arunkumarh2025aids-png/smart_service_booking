import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Clock3,
  Bot,
  CalendarCheck,
  Search,
} from 'lucide-react';
import { categoriesApi, servicesApi } from '../../services/api';
import ServiceCard from '../../components/ServiceCard';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function Home() {
  const navigate = useNavigate();
  const [quickPrompt, setQuickPrompt] = useState('');
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [svcRes, catRes] = await Promise.all([
          servicesApi.getAll({ available: 'true', limit: 6 }),
          categoriesApi.getAll(),
        ]);
        setServices(svcRes?.data?.services || []);
        setCategories(catRes?.data?.categories || []);
      } catch {
        // Gracefully show hero even if DB is offline during setup
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  const handleAiQuickSubmit = (e) => {
    e.preventDefault();
    if (!quickPrompt.trim()) {
      navigate('/ai-assistant');
      return;
    }
    navigate('/ai-assistant', { state: { initialRequest: quickPrompt.trim() } });
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-gradient-to-b from-indigo-50/70 via-white to-slate-50 py-16 dark:border-slate-800 dark:from-indigo-950/30 dark:via-slate-950 dark:to-slate-950">
        <div className="mx-auto max-w-6xl px-6 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" />
            AI-Powered Service Matching & Scheduling
          </span>

          <h1 className="mx-auto mt-5 max-w-3xl text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
            Book Trusted Home & Tech Services in Minutes
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 dark:text-slate-300">
            Describe what went wrong in plain English—our AI assistant classifies your
            problem, matches real verified services, and lets you confirm an appointment
            slot with full live tracking.
          </p>

          {/* Natural-language AI quick prompt */}
          <form
            onSubmit={handleAiQuickSubmit}
            className="mx-auto mt-8 flex max-w-2xl flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm sm:flex-row dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex flex-1 items-center gap-2 px-3">
              <Bot className="h-5 w-5 shrink-0 text-indigo-600 dark:text-indigo-400" />
              <input
                type="text"
                value={quickPrompt}
                onChange={(e) => setQuickPrompt(e.target.value)}
                placeholder='e.g. "My kitchen tap is leaking, need a plumber tomorrow"'
                className="w-full bg-transparent py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-slate-100"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Ask AI Assistant
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/services"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Search className="h-4 w-4" />
              Browse All Services
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-indigo-500 dark:hover:bg-indigo-600"
            >
              Get Started Free
            </Link>
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <Bot className="h-7 w-7 text-indigo-600 dark:text-indigo-400" />
            <h3 className="mt-3 text-base font-semibold">AI Request Classification</h3>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Automatically identifies the right service category, urgency, and verified
              catalog matches from natural language.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <CalendarCheck className="h-7 w-7 text-indigo-600 dark:text-indigo-400" />
            <h3 className="mt-3 text-base font-semibold">Conflict-Free Scheduling</h3>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Pick available dates and time slots with provider availability checks,
              easy rescheduling, and transparent pricing.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <ShieldCheck className="h-7 w-7 text-indigo-600 dark:text-indigo-400" />
            <h3 className="mt-3 text-base font-semibold">Real-Time Status Timeline</h3>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Track every update from Pending and Assigned through In Progress and
              Completed with instant in-app notifications.
            </p>
          </div>
        </div>
      </section>

      {/* Categories Strip */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 pb-8">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Popular Categories</h2>
            <Link
              to="/services"
              className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
            >
              Explore catalog →
            </Link>
          </div>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/services?category=${encodeURIComponent(cat._id)}`}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Services */}
      <section className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Featured Services</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Transparent database-verified pricing and estimated duration.
            </p>
          </div>
          <Link
            to="/services"
            className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading featured services..." />
        ) : services.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
            <Clock3 className="mx-auto mb-2 h-6 w-6 text-slate-400" />
            No services loaded yet. Configure MongoDB Atlas and run{' '}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-slate-800">
              npm run seed
            </code>{' '}
            in <code className="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-slate-800">backend/</code>.
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <ServiceCard key={service._id} service={service} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
