import { useEffect, useState } from 'react';
import { api } from '../services/api';

export default function FindAndBookPage({ user, onBooked }) {
  const [specializations, setSpecializations] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [slots, setSlots] = useState([]);
  const [selectedSpec, setSelectedSpec] = useState(0);
  const [search, setSearch] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [dateFilter, setDateFilter] = useState('');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [reason, setReason] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    api.getSpecializations().then((res) => setSpecializations(res.specializations || [])).catch(() => {});
  }, []);

  useEffect(() => {
    api
      .getDoctors(selectedSpec || undefined)
      .then((res) => {
        const list = res.doctors || [];
        setDoctors(list);
        if (list.length && (!selectedDoctor || !list.some((d) => d.Doctor_ID === selectedDoctor.Doctor_ID))) {
          setSelectedDoctor(list[0]);
        } else if (!list.length) {
          setSelectedDoctor(null);
        }
      })
      .catch(() => {});
  }, [selectedSpec]);

  useEffect(() => {
    if (!selectedDoctor) {
      setSlots([]);
      return;
    }
    setSelectedSlot(null);
    api
      .getSlots(selectedDoctor.Doctor_ID, dateFilter || undefined, true)
      .then((res) => setSlots(res.slots || []))
      .catch(() => setSlots([]));
  }, [selectedDoctor, dateFilter]);

  const filteredDoctors = doctors.filter((d) =>
    d.Name.toLowerCase().includes(search.toLowerCase())
  );

  async function handleBook(e) {
    e.preventDefault();
    if (!selectedSlot) return;
    setMessage({ type: '', text: '' });
    try {
      await api.bookAppointment({
        patient_id: user.id,
        slot_id: selectedSlot.Slot_ID,
        reason: reason.trim() || 'Routine consultation',
      });
      setReason('');
      setSelectedSlot(null);
      setMessage({ type: 'success', text: 'Appointment booked successfully!' });
      const res = await api.getSlots(selectedDoctor.Doctor_ID, dateFilter || undefined, true);
      setSlots(res.slots || []);
      if (onBooked) onBooked();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  }

  return (
    <section className="space-y-5">
      {/* 1. Specialization Filter */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">1. Choose a Specialization</h2>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search doctor name..."
            className="text-xs px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 focus:outline-none focus:border-emerald-600 w-full sm:w-56"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedSpec(0)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              selectedSpec === 0
                ? 'bg-emerald-700 text-white border-emerald-700'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-600'
            }`}
          >
            All
          </button>
          {specializations.map((s) => (
            <button
              key={s.Specialization_ID}
              onClick={() => setSelectedSpec(s.Specialization_ID)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                selectedSpec === s.Specialization_ID
                  ? 'bg-emerald-700 text-white border-emerald-700'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-600'
              }`}
            >
              {s.Specialization_Name}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Doctors + 3. Slots */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">2. Select a Doctor</h2>
            <span className="text-xs text-slate-500">{filteredDoctors.length} doctor(s)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredDoctors.map((d) => (
              <div
                key={d.Doctor_ID}
                onClick={() => setSelectedDoctor(d)}
                className={`cursor-pointer p-3.5 rounded-xl border transition-all ${
                  selectedDoctor?.Doctor_ID === d.Doctor_ID
                    ? 'bg-emerald-50 border-emerald-600'
                    : 'bg-white border-slate-200 hover:border-emerald-500/60'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{d.Name}</h3>
                    <p className="text-xs text-emerald-700 font-medium">{d.Specialization_Name}</p>
                  </div>
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-600">
                    #{d.Doctor_ID}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-2">{d.Email}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4 sticky top-4">
            <div className="pb-3 border-b border-slate-200">
              <h2 className="text-sm font-semibold text-slate-900">3. Available Time Slots</h2>
              <p className="text-xs text-slate-500">
                {selectedDoctor
                  ? `${selectedDoctor.Name} (${selectedDoctor.Specialization_Name})`
                  : 'Select a doctor to view slots'}
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-slate-600">Filter by Date (optional)</label>
                {dateFilter && (
                  <button
                    type="button"
                    onClick={() => setDateFilter('')}
                    className="text-[11px] text-emerald-700 hover:underline"
                  >
                    Show all dates
                  </button>
                )}
              </div>
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-lg bg-slate-50 border border-slate-200"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              {!slots.length && (
                <p className="col-span-2 text-xs text-slate-500 py-2">No slots found.</p>
              )}
              {slots.map((s) => {
                const isBooked = s.Status === 'Booked';
                const isSelected = selectedSlot?.Slot_ID === s.Slot_ID;
                return (
                  <button
                    key={s.Slot_ID}
                    type="button"
                    disabled={isBooked}
                    onClick={() => {
                      setSelectedSlot(s);
                      setMessage({ type: '', text: '' });
                    }}
                    className={`px-3 py-2 rounded-lg border text-xs font-medium text-left transition-colors ${
                      isBooked
                        ? 'opacity-45 cursor-not-allowed bg-slate-100 border-slate-200 line-through'
                        : isSelected
                          ? 'bg-emerald-700 text-white border-emerald-700'
                          : 'bg-slate-50 border-slate-200 hover:border-emerald-600'
                    }`}
                  >
                    <div>{s.Available_Date}</div>
                    <div>{s.Start_Time.slice(0, 5)} – {s.End_Time.slice(0, 5)}</div>
                    <div className="text-[11px] opacity-80">{s.Status}</div>
                  </button>
                );
              })}
            </div>

            {selectedSlot && (
              <form onSubmit={handleBook} className="pt-3 border-t border-slate-200 space-y-3">
                <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                  Selected: <strong>{selectedSlot.Available_Date} • {selectedSlot.Start_Time.slice(0, 5)} – {selectedSlot.End_Time.slice(0, 5)}</strong>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700">Reason for Visit</label>
                  <input
                    type="text"
                    required
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="e.g., Routine consultation"
                    className="w-full text-xs px-3 py-2 rounded-lg bg-slate-50 border border-slate-200"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors"
                >
                  Confirm Appointment
                </button>
              </form>
            )}

            {message.text && (
              <div
                className={`p-2.5 rounded-lg text-xs font-medium ${
                  message.type === 'success'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border border-rose-200'
                }`}
              >
                {message.text}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
