const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

function getToken() {
  return localStorage.getItem('medislot_token');
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

export const api = {
  register: (payload) => request('/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/login', { method: 'POST', body: JSON.stringify(payload) }),
  getSpecializations: () => request('/specializations'),
  getDoctors: (specializationId) =>
    request(specializationId ? `/doctors?specialization_id=${specializationId}` : '/doctors'),
  getSlots: (doctorId, date, includeBooked = true) => {
    const params = new URLSearchParams({ doctor_id: doctorId, include_booked: String(includeBooked) });
    if (date) params.set('date', date);
    return request(`/slots?${params.toString()}`);
  },
  bookAppointment: (payload) =>
    request('/appointments', { method: 'POST', body: JSON.stringify(payload) }),
  getAppointments: (patientId) => request(`/appointments?patient_id=${patientId}`),
  cancelAppointment: (appointmentId) =>
    request(`/appointments/${appointmentId}/cancel`, { method: 'PATCH' }),
  rescheduleAppointment: (appointmentId, newSlotId) =>
    request(`/appointments/${appointmentId}/reschedule`, {
      method: 'PATCH',
      body: JSON.stringify({ new_slot_id: newSlotId }),
    }),
  createDoctor: (payload) =>
    request('/admin/doctors', { method: 'POST', body: JSON.stringify(payload) }),
  deleteDoctor: (doctorId) =>
    request(`/admin/doctors/${doctorId}`, { method: 'DELETE' }),
  createSlot: (payload) =>
    request('/admin/slots', { method: 'POST', body: JSON.stringify(payload) }),
  getAdminAppointments: () => request('/admin/appointments'),
};
