import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarCheck, Clock, Star, Tag } from 'lucide-react';
import { reviewsApi, servicesApi } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import { formatCurrency, formatDate, formatDuration } from '../../utils/formatters';

export default function ServiceDetails() {
  const { id } = useParams();
  const [service, setService] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDetails = async () => {
      setLoading(true);
      setError('');
      try {
        const [svcRes, revRes] = await Promise.all([
          servicesApi.getById(id),
          reviewsApi.getByService(id),
        ]);
        setService(svcRes?.data?.service || null);
        setReviews(revRes?.data?.reviews || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadDetails();
  }, [id]);

  if (loading) return <LoadingSpinner fullScreen label="Loading service details..." />;
  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-10">
        <ErrorMessage message={error} />
      </div>
    );
  }
  if (!service) return null;

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <Link
        to="/services"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 dark:text-slate-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Services
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800">
          {service.image ? (
            <img
              src={service.image}
              alt={service.name}
              className="h-80 w-full object-cover"
            />
          ) : (
            <div className="flex h-80 items-center justify-center text-slate-400">
              {service.category?.name || 'Service'}
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                <Tag className="h-3.5 w-3.5" />
                {service.category?.name || 'Service'}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  service.isAvailable
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                    : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                }`}
              >
                {service.isAvailable ? 'Available' : 'Currently Unavailable'}
              </span>
            </div>

            <h1 className="mt-4 text-2xl font-bold">{service.name}</h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {service.description}
            </p>

            <div className="mt-6 grid grid-cols-3 gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/70">
              <div>
                <p className="text-xs text-slate-500">Price</p>
                <p className="mt-1 text-lg font-bold text-indigo-600 dark:text-indigo-400">
                  {formatCurrency(service.price)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Est. Duration</p>
                <p className="mt-1 inline-flex items-center gap-1 text-sm font-semibold">
                  <Clock className="h-4 w-4 text-slate-400" />
                  {formatDuration(service.duration)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Rating</p>
                <p className="mt-1 inline-flex items-center gap-1 text-sm font-semibold">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {service.rating > 0 ? `${service.rating} (${service.numReviews})` : 'New'}
                </p>
              </div>
            </div>
          </div>

          <Link
            to={`/customer/book?serviceId=${service._id}`}
            className={`mt-6 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white ${
              service.isAvailable
                ? 'bg-indigo-600 hover:bg-indigo-700'
                : 'pointer-events-none bg-slate-400'
            }`}
          >
            <CalendarCheck className="h-4 w-4" />
            Book Appointment
          </Link>
        </div>
      </div>

      {/* Customer Reviews */}
      <section className="mt-12">
        <h2 className="text-xl font-bold">Customer Feedback ({reviews.length})</h2>
        {reviews.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            No customer reviews yet for this service.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {reviews.map((rev) => (
              <div
                key={rev._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">
                    {rev.customerId?.name || 'Verified Customer'}
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-500">
                    <Star className="h-3.5 w-3.5 fill-amber-400" />
                    {rev.rating}/5
                  </span>
                </div>
                {rev.comment && (
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                    {rev.comment}
                  </p>
                )}
                <p className="mt-2 text-xs text-slate-400">{formatDate(rev.createdAt)}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

