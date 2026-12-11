import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, CheckSquare, Clock, DollarSign } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { bookingsApi } from '../../services/api';
import DashboardStats from '../../components/DashboardStats';
import BookingCard from '../../components/BookingCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import { formatCurrency } from '../../utils/formatters';

export default function ProviderOverview() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadJobs = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await bookingsApi.getAll();
      setBookings(res?.data?.bookings || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const assignedToMe = bookings.filter((b) => b.providerId?._id === user?._id);
  const activeJobs = assignedToMe.filter((b) =>
    ['Confirmed', 'Accepted', 'Assigned', 'In Progress'].includes(b.status)
  );
  const completedJobs = assignedToMe.filter((b) => b.status === 'Completed');
  const earnings = completedJobs.reduce((sum, b) => sum + (b.price || 0), 0);

  const stats = [
    { label: 'Active Jobs', value: activeJobs.length, icon: Clock },
    { label: 'Open Customer Requests', value: bookings.filter((b) => !b.providerId).length, icon: Briefcase },
    { label: 'Completed Jobs', value: completedJobs.length, icon: CheckSquare },
    { label: 'Completed Revenue', value: formatCurrency(earnings), icon: DollarSign },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">Provider Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Welcome back, {user?.name}. Manage assigned jobs, requests, and availability.
          </p>
        </div>
        <Link
          to="/provider/jobs"
          className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
        >
          Manage Jobs
        </Link>
      </div>

      <DashboardStats items={stats} />

      <div>
        <h2 className="mb-4 text-lg font-semibold">Recent Requests & Assigned Jobs</h2>
        {loading ? (
          <LoadingSpinner label="Loading jobs..." />
        ) : error ? (
          <ErrorMessage message={error} onRetry={loadJobs} />
        ) : bookings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
            No service jobs available yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {bookings.slice(0, 4).map((b) => (
              <BookingCard key={b._id} booking={b} detailBasePath="/provider/bookings" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

