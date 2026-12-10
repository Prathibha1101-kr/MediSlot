const $ = id => document.getElementById(id);
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, character => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
})[character]);

export function getSpecialization(data, specializationId) {
  return data.specializations.find(record => record.specializationId === specializationId);
}

export function getDoctor(data, doctorId) {
  return data.doctors.find(record => record.doctorId === doctorId);
}

export function getSlot(data, slotId) {
  return data.slots.find(record => record.slotId === slotId);
}

export function getPatient(data, patientId) {
  return data.patients.find(record => record.patientId === patientId);
}

export function formatDate(dateValue) {
  if (!dateValue) return "—";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(`${dateValue}T00:00:00`));
}

export function formatTime(timeValue) {
  if (!timeValue) return "—";
  const [hours, minutes] = timeValue.split(":").map(Number);
  const suffix = hours >= 12 ? "PM" : "AM";
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

function slotDescription(slot) {
  return `${formatDate(slot.availableDate)} · ${formatTime(slot.startTime)}–${formatTime(slot.endTime)}`;
}

function appointmentRows(data) {
  return data.appointments.map(appointment => {
    const patient = getPatient(data, appointment.patientId);
    const slot = getSlot(data, appointment.slotId);
    const doctor = slot && getDoctor(data, slot.doctorId);
    const specialization = doctor && getSpecialization(data, doctor.specializationId);
    return { appointment, patient, slot, doctor, specialization };
  });
}

export function renderSpecializations(data) {
  $("specialtyGrid").innerHTML = data.specializations.length
    ? data.specializations.map(specialty => `
      <button class="specialty-card" data-specialty="${specialty.specializationId}">
        <span class="specialty-icon ${escapeHtml(specialty.icon)}">${escapeHtml(specialty.symbol)}</span>
        <b>${escapeHtml(specialty.name)}</b><small>${escapeHtml(specialty.description)}</small><span class="card-arrow">↗</span>
      </button>`).join("")
    : '<div class="empty-state">No specialties have been added.</div>';
}

export function renderDoctors(data, doctors = data.doctors) {
  $("doctorGrid").innerHTML = doctors.length
    ? doctors.map(doctor => {
      const specialty = getSpecialization(data, doctor.specializationId);
      return `
        <article class="doctor-card"><div class="doctor-avatar">${escapeHtml(doctor.name.split(/\s+/).slice(-2).map(part => part[0]).join(""))}</div><div class="doctor-info">
          <h3>${escapeHtml(doctor.name)}</h3><p>${escapeHtml(specialty?.name || "Specialty not found")} · Doctor #${doctor.doctorId}</p>
          <p>${escapeHtml(doctor.email)}</p><p>${escapeHtml(doctor.phone || "Phone not provided")}</p>
          <div class="doctor-actions"><button class="small-btn" data-book="${doctor.doctorId}">Book visit</button><button class="small-btn secondary" data-profile="${doctor.doctorId}">Profile</button></div>
        </div></article>`;
    }).join("")
    : '<div class="empty-state">No doctors found. Try another search.</div>';
  $("resultsCount").textContent = `${doctors.length} doctor${doctors.length === 1 ? "" : "s"} available`;
}

export function renderDoctorProfile(data, doctorId) {
  const doctor = getDoctor(data, Number(doctorId));
  if (!doctor) return;
  const specialty = getSpecialization(data, doctor.specializationId);
  $("modalContent").innerHTML = `
    <div class="doctor-avatar">${escapeHtml(doctor.name.split(/\s+/).slice(-2).map(part => part[0]).join(""))}</div>
    <h2 id="modalDoctorName">${escapeHtml(doctor.name)}</h2>
    <p>${escapeHtml(specialty?.name || "Specialty not found")} · Doctor #${doctor.doctorId}</p>
    <p>Email: ${escapeHtml(doctor.email)}<br>Phone: ${escapeHtml(doctor.phone || "Not provided")}</p>
    <button class="btn btn-primary" id="modalBook" data-book="${doctor.doctorId}">Book appointment →</button>`;
  $("doctorModal").classList.remove("hidden");
}

export function renderAppointments(data) {
  const rows = appointmentRows(data);
  $("appointmentCount").textContent = rows.length ? `${rows.length} appointment${rows.length === 1 ? "" : "s"}` : "No appointments yet";
  $("appointmentList").innerHTML = rows.length ? rows.map(({ appointment, patient, slot, doctor, specialization }) => `
    <div class="appointment-item">
      <div><b>${escapeHtml(doctor?.name || "Doctor unavailable")} · ${escapeHtml(specialization?.name || "Specialty unavailable")}</b>
        <small>${escapeHtml(patient?.name || "Patient unavailable")} · ${escapeHtml(slotDescription(slot || {}))}</small></div>
      <div><span class="status ${escapeHtml(appointment.appointmentStatus.toLowerCase())}">${escapeHtml(appointment.appointmentStatus)}</span>
        ${appointment.appointmentStatus === "Booked" ? `<button class="cancel-btn" data-cancel="${appointment.appointmentId}">Cancel</button>` : ""}</div>
    </div>`).join("") : '<div class="empty-state">Your appointment records will appear here.</div>';
}

function emptyRow(columns, message) {
  return `<tr><td colspan="${columns}">${escapeHtml(message)}</td></tr>`;
}

export function renderAdmin(data) {
  const rows = appointmentRows(data);
  $("statTotal").textContent = data.appointments.length;
  $("statBooked").textContent = data.appointments.filter(record => record.appointmentStatus === "Booked").length;
  $("statSlots").textContent = data.slots.filter(record => record.status === "Available").length;
  $("statPatients").textContent = data.patients.length;
  $("adminEmpty").classList.toggle("hidden", rows.length > 0);
  $("adminTableBody").innerHTML = rows.length ? rows.map(({ appointment, patient, slot, doctor, specialization }) => `
    <tr>
      <td><b>${escapeHtml(patient?.name || "Patient unavailable")}</b><br>${escapeHtml(patient?.email || "")}<br>${escapeHtml(patient?.phone || "")}<small>Patient #${appointment.patientId}</small></td>
      <td>${escapeHtml(doctor?.name || "Doctor unavailable")}<br>${escapeHtml(specialization?.name || "Specialty unavailable")}<br><small>Doctor #${slot?.doctorId ?? "—"}</small></td>
      <td>${escapeHtml(slotDescription(slot || {}))}<br><small>Slot #${appointment.slotId}</small></td>
      <td>${escapeHtml(appointment.reason || "—")}</td>
      <td><span class="status ${escapeHtml(appointment.appointmentStatus.toLowerCase())}">${escapeHtml(appointment.appointmentStatus)}</span></td>
      <td>${appointment.appointmentStatus === "Booked" ? `<button data-complete="${appointment.appointmentId}">Complete</button><button data-cancel="${appointment.appointmentId}">Cancel</button>` : "—"}</td>
    </tr>`).join("") : "";

  $("adminDoctorsBody").innerHTML = data.doctors.length ? data.doctors.map(doctor => `
    <tr><td>${doctor.doctorId}</td><td>${escapeHtml(doctor.name)}</td><td>${escapeHtml(doctor.email)}</td><td>${escapeHtml(doctor.phone || "—")}</td>
      <td>${escapeHtml(getSpecialization(data, doctor.specializationId)?.name || "Unknown")} (#${doctor.specializationId})</td><td>${doctor.adminId}</td></tr>`).join("") : emptyRow(6, "No doctors.");
  $("adminSlotsBody").innerHTML = data.slots.length ? data.slots.map(slot => `
    <tr><td>${slot.slotId}</td><td>${escapeHtml(getDoctor(data, slot.doctorId)?.name || "Unknown")} (#${slot.doctorId})</td>
      <td>${escapeHtml(formatDate(slot.availableDate))}</td><td>${escapeHtml(formatTime(slot.startTime))}</td><td>${escapeHtml(formatTime(slot.endTime))}</td>
      <td><span class="status ${escapeHtml(slot.status.toLowerCase())}">${escapeHtml(slot.status)}</span></td></tr>`).join("") : emptyRow(6, "No availability slots.");
  $("adminSpecialtiesBody").innerHTML = data.specializations.length ? data.specializations.map(specialty => `
    <tr><td>${specialty.specializationId}</td><td>${escapeHtml(specialty.name)}</td><td>${escapeHtml(specialty.description || "—")}</td></tr>`).join("") : emptyRow(3, "No specializations.");
  $("adminPatientsBody").innerHTML = data.patients.length ? data.patients.map(patient => `
    <tr><td>${patient.patientId}</td><td>${escapeHtml(patient.name)}</td><td>${escapeHtml(patient.email)}</td><td>${escapeHtml(patient.phone || "—")}</td></tr>`).join("") : emptyRow(4, "No patients.");
  $("adminAdminsBody").innerHTML = data.admins.length ? data.admins.map(admin => `
    <tr><td>${admin.adminId}</td><td>${escapeHtml(admin.name)}</td><td>${escapeHtml(admin.email)}</td></tr>`).join("") : emptyRow(3, "No administrators.");
}
