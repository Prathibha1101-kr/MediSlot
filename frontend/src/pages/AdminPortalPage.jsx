import { useEffect, useState } from 'react';
import { api } from '../services/api';

export default function AdminPortalPage() {
  const [specializations, setSpecializations] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [toast, setToast] = useState({ type: '', text: '' });

  const [docForm, setDocForm] = useState({ doctor_id: '', name: '', email: '', phone: '', specialization_id: '' });
  const [slotForm, setSlotForm] = useState({ slot_id: '', doctor_id: '', available_date: '', start_time: '09:00', end_time: '09:30' });
  const [doctorSearch, setDoctorSearch] = useState('');

  async function loadAdminData() {
    const [specRes, docRes, apptRes] = await Promise.all([
      api.getSpecializations(),
      api.getDoctors(),
      api.getAdminAppointments(),
    ]);
    setSpecializations(specRes.specializations || []);
    setDoctors(docRes.doctors || []);
    setAppointments(apptRes.appointments || []);
  }

  useEffect(() => {
    loadAdminData().catch((err) => setToast({ type: 'error', text: err.message }));
  }, []);

  async function handleAddDoctor(e) {
    e.preventDefault();
    setToast({ type: '', text: '' });
    try {
      await api.createDoctor(docForm);
      setDocForm({ doctor_id: '', name: '', email: '', phone: '', specialization_id: '' });
      setToast({ type: 'success', text: 'Doctor added successfully.' });
      loadAdminData();
    } catch (err) {
      setToast({ type: 'error', text: err.message });
    }
  }

  async function handleDeleteDoctor(doctor) {
    if (!window.confirm(`Delete ${doctor.Name} and their associated slots/appointments?`)) {
      return;
    }
    setToast({ type: '', text: '' });
    try {
      await api.deleteDoctor(doctor.Doctor_ID);
      setToast({ type: 'success', text: `${doctor.Name} deleted successfully.` });
      loadAdminData();
    } catch (err) {
      setToast({ type: 'error', text: err.message });
    }
  }

  async function handleAddSlot(e) {
    e.preventDefault();
    setToast({ type: '', text: '' });
    try {
      await api.createSlot(slotForm);
      setSlotForm({ slot_id: '', doctor_id: '', available_date: '', start_time: '09:00', end_time: '09:30' });
      setToast({ type: 'success', text: 'Availability slot published.' });
    } catch (err) {
      setToast({ type: 'error', text: err.message });
    }
  }

  const filteredDoctors = doctors.filter((d) => {
    const q = doctorSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      d.Name.toLowerCase().includes(q) ||
      d.Specialization_Name.toLowerCase().includes(q) ||
      d.Email.toLowerCase().includes(q) ||
      String(d.Doctor_ID).includes(q)
    );
  });

  return (
    <section className="space-y-5">
      {toast.text && (
        <div
          className={`p-3 rounded-lg text-xs font-medium ${
            toast.type === 'success'
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-rose-50 text-rose-700 border border-rose-200'
          }`}
        >
          {toast.text}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <form onSubmit={handleAddDoctor} className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">Add New Doctor</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <input
              type="number"
              placeholder="Doctor ID (optional)"
              value={docForm.doctor_id}
              onChange={(e) => setDocForm({ ...docForm, doctor_id: e.target.value })}
              className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200"
            />
            <input
              type="text"
              required
              placeholder="Full Name"
              value={docForm.name}
              onChange={(e) => setDocForm({ ...docForm, name: e.target.value })}
              className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200"
            />
            <input
              type="email"
              required
              placeholder="Email"
              value={docForm.email}
              onChange={(e) => setDocForm({ ...docForm, email: e.target.value })}
              className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200"
            />
            <input
              type="text"
              required
              placeholder="Phone"
              value={docForm.phone}
              onChange={(e) => setDocForm({ ...docForm, phone: e.target.value })}
              className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200"
            />
            <select
              required
              value={docForm.specialization_id}
              onChange={(e) => setDocForm({ ...docForm, specialization_id: e.target.value })}
              className="sm:col-span-2 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200"
            >
              <option value="">Select Specialization</option>
              {specializations.map((s) => (
                <option key={s.Specialization_ID} value={s.Specialization_ID}>
                  {s.Specialization_ID} — {s.Specialization_Name}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="w-full py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
          >
            Save Doctor
          </button>
        </form>

        <form onSubmit={handleAddSlot} className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">Create Availability Slot</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <input
              type="number"
              placeholder="Slot ID (optional)"
              value={slotForm.slot_id}
              onChange={(e) => setSlotForm({ ...slotForm, slot_id: e.target.value })}
              className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200"
            />
            <select
              required
              value={slotForm.doctor_id}
              onChange={(e) => setSlotForm({ ...slotForm, doctor_id: e.target.value })}
              className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200"
            >
              <option value="">Select Doctor</option>
              {doctors.map((d) => (
                <option key={d.Doctor_ID} value={d.Doctor_ID}>
                  {d.Name} ({d.Specialization_Name})
                </option>
              ))}
            </select>
            <input
              type="date"
              required
              value={slotForm.available_date}
              onChange={(e) => setSlotForm({ ...slotForm, available_date: e.target.value })}
              className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200"
            />
            <div className="flex gap-2">
              <input
                type="time"
                required
                value={slotForm.start_time}
                onChange={(e) => setSlotForm({ ...slotForm, start_time: e.target.value })}
                className="w-1/2 px-2 py-2 rounded-lg bg-slate-50 border border-slate-200"
              />
              <input
                type="time"
                required
                value={slotForm.end_time}
                onChange={(e) => setSlotForm({ ...slotForm, end_time: e.target.value })}
                className="w-1/2 px-2 py-2 rounded-lg bg-slate-50 border border-slate-200"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
          >
            Publish Slot
          </button>
        </form>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-slate-900">Manage Doctors</h3>
            <span className="text-xs text-slate-500">{filteredDoctors.length} of {doctors.length}</span>
          </div>
          <input
            type="text"
            value={doctorSearch}
            onChange={(e) => setDoctorSearch(e.target.value)}
            placeholder="Search by name, specialization, email, or ID..."
            className="text-xs px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 focus:outline-none focus:border-emerald-600 w-full sm:w-72"
          />
        </div>
        <table className="w-full text-left text-xs border-collapse min-w-[560px]">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="py-2 pr-3">ID</th>
              <th className="py-2 pr-3">Name</th>
              <th className="py-2 pr-3">Specialization</th>
              <th className="py-2 pr-3">Email</th>
              <th className="py-2 pr-3">Phone</th>
              <th className="py-2 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {!filteredDoctors.length && (
              <tr>
                <td colSpan={6} className="py-4 text-center text-slate-500">
                  No matching doctors found.
                </td>
              </tr>
            )}
            {filteredDoctors.map((d) => (
              <tr key={d.Doctor_ID}>
                <td className="py-2 pr-3 font-mono">#{d.Doctor_ID}</td>
                <td className="py-2 pr-3 font-medium text-slate-900">{d.Name}</td>
                <td className="py-2 pr-3 text-emerald-700">{d.Specialization_Name}</td>
                <td className="py-2 pr-3 text-slate-600">{d.Email}</td>
                <td className="py-2 pr-3 text-slate-600">{d.Phone}</td>
                <td className="py-2 text-right">
                  <button
                    type="button"
                    onClick={() => handleDeleteDoctor(d)}
                    className="px-2.5 py-1 rounded-md border border-rose-500/40 text-rose-600 hover:bg-rose-50 font-medium"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 overflow-x-auto">
        <h3 className="text-sm font-semibold text-slate-900">Clinic Appointment Overview</h3>
        <table className="w-full text-left text-xs border-collapse min-w-[520px]">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="py-2 pr-3">ID</th>
              <th className="py-2 pr-3">Patient</th>
              <th className="py-2 pr-3">Doctor</th>
              <th className="py-2 pr-3">Date &amp; Time</th>
              <th className="py-2 pr-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {appointments.map((a) => (
              <tr key={a.Appointment_ID}>
                <td className="py-2 pr-3 font-mono">#{a.Appointment_ID}</td>
                <td className="py-2 pr-3">{a.Patient_Name}</td>
                <td className="py-2 pr-3">{a.Doctor_Name}</td>
                <td className="py-2 pr-3">
                  {a.Available_Date} {a.Start_Time?.slice(0, 5)}–{a.End_Time?.slice(0, 5)}
                </td>
                <td className="py-2 pr-3">{a.Appointment_Status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
