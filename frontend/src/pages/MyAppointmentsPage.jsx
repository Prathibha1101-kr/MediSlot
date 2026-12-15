import { useEffect, useState } from 'react';
import { api } from '../services/api';

export default function MyAppointmentsPage({ user }) {
  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState('All');
  const [rescheduleId, setRescheduleId] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [message, setMessage] = useState('');

  async function loadAppointments() {
    try {
      const res = await api.getAppointments(user.id);
      setAppointments(res.appointments || []);
    } catch (err) {
      setMessage(err.message);
    }
  }

  useEffect(() => {
    loadAppointments();
  }, [user.id]);

  async function handleCancel(appointmentId) {
    setMessage('');
    try {
      await api.cancelAppointment(appointmentId);
      setMessage('Appointment cancelled and slot released.');
      loadAppointments();
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function openReschedule(appt) {
    setMessage('');
    if (rescheduleId === appt.Appointment_ID) {
      setRescheduleId(null);
      return;
    }
    setRescheduleId(appt.Appointment_ID);
    try {
      const res = await api.getSlots(appt.Doctor_ID, '', false);
      setAvailableSlots(res.slots || []);
    } catch {
      setAvailableSlots([]);
    }
  }

  async function handleReschedule(appointmentId, newSlotId) {
    setMessage('');
    try {
      await api.rescheduleAppointment(appointmentId, newSlotId);
      setRescheduleId(null);
      setMessage('Appointment rescheduled successfully.');
      loadAppointments();
    } catch (err) {
      setMessage(err.message);
    }
  }

  const list = appointments.filter((a) => filter === 'All' || a.Appointment_Status === filter);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-900">My Appointments</h2>
        <div className="flex gap-1.5 text-xs">
          {['All', 'Booked', 'Cancelled'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-2.5 py-1 rounded-md border ${
                filter === f
                  ? 'bg-emerald-700 text-white border-emerald-700'
                  : 'bg-white border-slate-200 text-slate-600'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {message && (
        <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
          {message}
        </div>
      )}

      {!list.length && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 text-center text-xs text-slate-500">
          No appointments found.
        </div>
      )}

      <div className="space-y-3">
        {list.map((a) => (
          <div key={a.Appointment_ID} className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900">{a.Doctor_Name}</span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      a.Appointment_Status === 'Booked'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {a.Appointment_Status}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {a.Specialization_Name} • {a.Available_Date} ({a.Start_Time?.slice(0, 5)} – {a.End_Time?.slice(0, 5)})
                </p>
                <p className="text-xs text-slate-700">
                  Reason: <span className="text-slate-500">{a.Reason}</span>
                </p>
              </div>

              {a.Appointment_Status === 'Booked' && (
                <div className="flex gap-2">
                  <button
                    onClick={() => openReschedule(a)}
                    className="px-3 py-1.5 rounded-lg border border-emerald-600/40 text-emerald-700 text-xs font-medium hover:bg-emerald-50"
                  >
                    Reschedule
                  </button>
                  <button
                    onClick={() => handleCancel(a.Appointment_ID)}
                    className="px-3 py-1.5 rounded-lg border border-rose-500/40 text-rose-600 text-xs font-medium hover:bg-rose-50"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            {rescheduleId === a.Appointment_ID && (
              <div className="pt-3 border-t border-slate-200 space-y-2">
                <p className="text-xs font-medium text-slate-700">
                  Select a new available slot with {a.Doctor_Name}:
                </p>
                <div className="flex flex-wrap gap-2">
                  {!availableSlots.length && (
                    <span className="text-xs text-slate-500">No other available slots for this doctor.</span>
                  )}
                  {availableSlots.map((s) => (
                    <button
                      key={s.Slot_ID}
                      onClick={() => handleReschedule(a.Appointment_ID, s.Slot_ID)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:border-emerald-600 text-xs"
                    >
                      {s.Available_Date} ({s.Start_Time.slice(0, 5)} – {s.End_Time.slice(0, 5)})
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
