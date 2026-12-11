import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, CalendarCheck, CheckCircle2, Clock, PlusCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { bookingsApi } from '../../services/api';
import DashboardStats from '../../components/DashboardStats';
import BookingCard from '../../components/BookingCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';

export default function CustomerOverview() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await bookingsApi.getMy();
      setBookings(res?.data?.bookings || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const activeCount = bookings.filter((b) =>
    ['Pending', 'Confirmed', 'Accepted', 'Assigned', 'In Progress'].includes(b.status)
  ).length;
  const completedCount = bookings.filter((b) => b.status === 'Completed').length;

  const stats = [
    { label: 'Total Bookings', value: bookings.length, icon: CalendarCheck },
    { label: 'Active Requests', value: activeCount, icon: Clock },
    { label: 'Completed Jobs', value: completedCount, icon: CheckCircle2 },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">Welcome, {user?.name}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track your appointments, ask the AI assistant, or schedule a new service.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/customer/ai-assistant"
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
          >
            <Bot className="h-4 w-4" />
            AI Assistant
          </Link>
          <Link
            to="/customer/book"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <PlusCircle className="h-4 w-4" />
            Book a Service
          </Link>
        </div>
      </div>

      <DashboardStats items={stats} />

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recent Bookings</h2>
          <Link
            to="/customer/bookings"
            className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
          >
            View all →
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading your bookings..." />
        ) : error ? (
          <ErrorMessage message={error} onRetry={loadBookings} />
        ) : bookings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
            You have no bookings yet. Try our AI Assistant or Book a Service to get started.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {bookings.slice(0, 4).map((booking) => (
              <BookingCard key={booking._id} booking={booking} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

