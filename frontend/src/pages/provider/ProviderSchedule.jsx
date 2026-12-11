import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { CalendarClock, Plus, Trash2 } from 'lucide-react';
import { bookingsApi, usersApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import { TIME_SLOTS, formatDate } from '../../utils/formatters';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function ProviderSchedule() {
  const { user, setUser } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [workingDays, setWorkingDays] = useState(
    user?.availability?.workingDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  );
  const [startTime, setStartTime] = useState(user?.availability?.startTime || '09:00');
  const [endTime, setEndTime] = useState(user?.availability?.endTime || '18:00');
  const [blockedSlots, setBlockedSlots] = useState(user?.availability?.blockedSlots || []);
  const [newBlock, setNewBlock] = useState({ date: '', time: '10:30' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    bookingsApi
      .getMy()
      .then((res) => setBookings(res?.data?.bookings || []))
      .catch(() => {});
  }, []);

  const toggleDay = (day) => {
    setWorkingDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const addBlockedSlot = () => {
    if (!newBlock.date) {
      toast.error('Select a date to block.');
      return;
    }
    setBlockedSlots((prev) => [...prev, newBlock]);
    setNewBlock({ date: '', time: '10:30' });
  };

  const saveAvailability = async () => {
    setSaving(true);
    try {
      const res = await usersApi.updateAvailability({
        workingDays,
        startTime,
        endTime,
        blockedSlots,
      });
      setUser(res.data.user);
      localStorage.setItem('ssb_user', JSON.stringify(res.data.user));
      toast.success('Availability updated!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-2">
        <CalendarClock className="h-6 w-6 text-indigo-600" />
        <div>
          <h1 className="text-2xl font-bold">Schedule & Availability</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Configure working days, hours, and blocked slots to prevent conflicts.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <p className="text-xs font-semibold uppercase text-slate-500">Working Days</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {DAYS.map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => toggleDay(day)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  workingDays.includes(day)
                    ? 'bg-indigo-600 text-white'
                    : 'border border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                {day}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold">Start Hour</label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">End Hour</label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
            />
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase text-slate-500">Block Specific Slot</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <input
              type="date"
              value={newBlock.date}
              onChange={(e) => setNewBlock({ ...newBlock, date: e.target.value })}
              className="rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
            />
            <select
              value={newBlock.time}
              onChange={(e) => setNewBlock({ ...newBlock, time: e.target.value })}
              className="rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={addBlockedSlot}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700"
            >
              <Plus className="h-3.5 w-3.5" />
              Block Slot
            </button>
          </div>

          {blockedSlots.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {blockedSlots.map((slot, idx) => (
                <span
                  key={`${slot.date}-${slot.time}-${idx}`}
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-1 text-xs dark:bg-slate-800"
                >
                  {slot.date} at {slot.time}
                  <button
                    type="button"
                    onClick={() =>
                      setBlockedSlots((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="text-rose-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={saveAvailability}
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save Availability'}
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-4 text-lg font-semibold">Upcoming Assigned Appointments</h2>
        {bookings.length === 0 ? (
          <p className="text-sm text-slate-500">No appointments assigned yet.</p>
        ) : (
          <div className="space-y-3">
            {bookings.map((b) => (
              <div
                key={b._id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 p-3 text-sm dark:border-slate-800"
              >
                <div>
                  <p className="font-semibold">{b.serviceId?.name}</p>
                  <p className="text-xs text-slate-500">
                    {formatDate(b.appointmentDate)} at {b.appointmentTime} · {b.address}
                  </p>
                </div>
                <StatusBadge status={b.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

