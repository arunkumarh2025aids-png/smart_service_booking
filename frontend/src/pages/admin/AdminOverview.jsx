import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, CalendarCheck, Clock, CheckCircle2, DollarSign, Wrench } from 'lucide-react';
import { adminApi } from '../../services/api';
import DashboardStats from '../../components/DashboardStats';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function AdminOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.getDashboard();
      setData(res?.data || null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) return <LoadingSpinner label="Loading admin dashboard..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadDashboard} />;

  const s = data?.stats || {};
  const stats = [
    { label: 'Total Customers', value: s.totalCustomers || 0, icon: Users },
    { label: 'Total Bookings', value: s.totalBookings || 0, icon: CalendarCheck },
    { label: 'Pending Requests', value: s.pendingBookings || 0, icon: Clock },
    { label: 'Completed Revenue', value: formatCurrency(s.totalRevenue || 0), icon: DollarSign },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">Admin Overview</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Platform metrics: {s.totalProviders || 0} providers, {s.totalServices || 0} services,{' '}
            {s.completedBookings || 0} completed bookings.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/admin/services"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700"
          >
            <Wrench className="h-4 w-4" />
            Services
          </Link>
          <Link
            to="/admin/bookings"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <CheckCircle2 className="h-4 w-4" />
            Manage Bookings
          </Link>
        </div>
      </div>

      <DashboardStats items={stats} />

      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recent Booking Activity</h2>
          <Link to="/admin/bookings" className="text-xs font-semibold text-indigo-600">
            Manage all →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
              <tr>
                <th className="pb-3">Code</th>
                <th className="pb-3">Customer</th>
                <th className="pb-3">Service</th>
                <th className="pb-3">Date</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {(data?.recentBookings || []).map((b) => (
                <tr key={b._id}>
                  <td className="py-3 font-mono text-xs">{b.bookingCode}</td>
                  <td className="py-3">{b.customerId?.name || '—'}</td>
                  <td className="py-3">{b.serviceId?.name || '—'}</td>
                  <td className="py-3 text-xs text-slate-500">
                    {formatDate(b.appointmentDate)} · {b.appointmentTime}
                  </td>
                  <td className="py-3">
                    <StatusBadge status={b.status} />
                  </td>
                  <td className="py-3 text-right font-semibold">{formatCurrency(b.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

