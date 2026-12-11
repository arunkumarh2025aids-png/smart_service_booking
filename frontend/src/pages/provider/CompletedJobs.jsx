import { useEffect, useState } from 'react';
import { bookingsApi } from '../../services/api';
import BookingCard from '../../components/BookingCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';

export default function CompletedJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    bookingsApi
      .getMy({ status: 'Completed' })
      .then((res) => setJobs(res?.data?.bookings || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Completed Jobs</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          History of services completed under your provider account.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading completed jobs..." />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : jobs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
          No completed jobs yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {jobs.map((job) => (
            <BookingCard key={job._id} booking={job} detailBasePath="/provider/bookings" />
          ))}
        </div>
      )}
    </div>
  );
}

