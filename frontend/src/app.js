import { loadClinicData, saveClinicData } from "./services/storage-service.js?v=doctor-update-2";
import { bookAppointment, updateAppointmentStatus } from "./services/clinic-service.js";
import {
  formatDate,
  formatTime,
  getDoctor,
  getSpecialization,
  renderAdmin,
  renderAppointments,
  renderDoctorProfile,
  renderDoctors,
  renderSpecializations
} from "./ui/render.js";

const $ = id => document.getElementById(id);
const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
})[character]);
let { data, warning } = loadClinicData();
const today = new Date();
today.setHours(0, 0, 0, 0);
const todayISO = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, "0"), String(today.getDate()).padStart(2, "0")].join("-");

function setMessage(message, isError = false) {
  $("formMessage").textContent = message;
  $("formMessage").classList.toggle("error", isError);
}

function renderAll() {
  renderSpecializations(data);
  renderDoctors(data);
  renderAppointments(data);
  renderAdmin(data);
  populateSpecialtyOptions();
  populateDoctorOptions();
}

function populateSpecialtyOptions() {
  const filter = $("specialtyFilter");
  const current = filter.value;
  filter.innerHTML = '<option value="">All specialties</option>' + data.specializations
    .map(specialty => `<option value="${specialty.specializationId}">${escapeHtml(specialty.name)}</option>`).join("");
  if (data.specializations.some(specialty => String(specialty.specializationId) === current)) filter.value = current;
}

function populateDoctorOptions(selectedId = "") {
  const select = $("bookingDoctor");
  select.innerHTML = '<option value="">Select doctor</option>' + data.doctors.map(doctor => {
    const specialty = getSpecialization(data, doctor.specializationId);
    return `<option value="${doctor.doctorId}">${escapeHtml(doctor.name)} · ${escapeHtml(specialty?.name || "Specialty unavailable")}</option>`;
  }).join("");
  select.value = String(selectedId);
  populateSlotOptions();
}

function populateSlotOptions() {
  const doctorId = Number($("bookingDoctor").value);
  const select = $("bookingSlot");
  if (!doctorId) {
    select.innerHTML = '<option value="">Choose a doctor first</option>';
    select.disabled = true;
    return;
  }
  const availableSlots = data.slots.filter(slot =>
    slot.doctorId === doctorId && slot.status === "Available" && slot.availableDate >= todayISO
  ).sort((a, b) => a.availableDate.localeCompare(b.availableDate) || a.startTime.localeCompare(b.startTime));
  select.innerHTML = availableSlots.length
    ? '<option value="">Select available slot</option>' + availableSlots.map(slot =>
      `<option value="${slot.slotId}">${escapeHtml(formatDate(slot.availableDate))} · ${escapeHtml(formatTime(slot.startTime))}–${escapeHtml(formatTime(slot.endTime))}</option>`
    ).join("")
    : '<option value="">No available slots for this doctor</option>';
  select.disabled = availableSlots.length === 0;
}

function filteredDoctors() {
  const query = $("searchInput").value.trim().toLowerCase();
  const specializationId = Number($("specialtyFilter").value);
  return data.doctors.filter(doctor => {
    const specialty = getSpecialization(data, doctor.specializationId);
    const matchesSpecialty = !specializationId || doctor.specializationId === specializationId;
    const matchesQuery = !query || doctor.name.toLowerCase().includes(query) ||
      doctor.email.toLowerCase().includes(query) || specialty?.name.toLowerCase().includes(query);
    return matchesSpecialty && matchesQuery;
  });
}

function chooseDoctor(doctorId) {
  populateDoctorOptions(doctorId);
  $("booking").scrollIntoView({ behavior: "smooth" });
}

function persist(nextData) {
  saveClinicData(nextData);
  data = nextData;
  renderAll();
}

function exportCsv() {
  const headers = ["Appointment_ID", "Booking_Date", "Appointment_Status", "Reason", "Patient_ID", "Slot_ID", "Doctor", "Specialization", "Available_Date", "Start_Time", "End_Time"];
  const records = data.appointments.map(appointment => {
    const slot = data.slots.find(record => record.slotId === appointment.slotId);
    const doctor = slot && getDoctor(data, slot.doctorId);
    const specialty = doctor && getSpecialization(data, doctor.specializationId);
    return [
      appointment.appointmentId,
      appointment.bookingDate,
      appointment.appointmentStatus,
      appointment.reason || "",
      appointment.patientId,
      appointment.slotId,
      doctor?.name || "",
      specialty?.name || "",
      slot?.availableDate || "",
      slot?.startTime || "",
      slot?.endTime || ""
    ];
  });
  const csv = [headers, ...records].map(row =>
    row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(",")
  ).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "medislot-appointments.csv";
  link.click();
  URL.revokeObjectURL(url);
}

$("doctorGrid").addEventListener("click", event => {
  const bookButton = event.target.closest("[data-book]");
  const profileButton = event.target.closest("[data-profile]");
  if (bookButton) chooseDoctor(bookButton.dataset.book);
  if (profileButton) renderDoctorProfile(data, profileButton.dataset.profile);
});

$("modalContent").addEventListener("click", event => {
  const bookButton = event.target.closest("[data-book]");
  if (bookButton) {
    $("doctorModal").classList.add("hidden");
    chooseDoctor(bookButton.dataset.book);
  }
});

$("specialtyGrid").addEventListener("click", event => {
  const button = event.target.closest("[data-specialty]");
  if (!button) return;
  $("specialtyFilter").value = button.dataset.specialty;
  renderDoctors(data, filteredDoctors());
  $("doctors").scrollIntoView({ behavior: "smooth" });
});

$("searchBtn").addEventListener("click", () => renderDoctors(data, filteredDoctors()));
$("searchInput").addEventListener("keydown", event => {
  if (event.key === "Enter") {
    event.preventDefault();
    renderDoctors(data, filteredDoctors());
  }
});
$("specialtyFilter").addEventListener("change", () => renderDoctors(data, filteredDoctors()));
$("bookingDoctor").addEventListener("change", populateSlotOptions);

$("bookingForm").addEventListener("submit", event => {
  event.preventDefault();
  try {
    const nextData = bookAppointment(data, {
      name: $("patientName").value,
      email: $("patientEmail").value,
      phone: $("patientPhone").value,
      doctorId: $("bookingDoctor").value,
      slotId: $("bookingSlot").value,
      reason: $("appointmentReason").value,
      today: todayISO
    });
    persist(nextData);
    $("bookingForm").reset();
    populateDoctorOptions();
    setMessage("Appointment booked. Your slot and patient details have been saved in this browser.");
  } catch (error) {
    setMessage(error.message || "The appointment could not be booked.", true);
  }
});

function handleStatusChange(event) {
  const button = event.target.closest("[data-cancel], [data-complete]");
  if (!button) return;
  const status = button.dataset.cancel ? "Cancelled" : "Completed";
  try {
    persist(updateAppointmentStatus(data, button.dataset.cancel || button.dataset.complete, status));
    setMessage(`Appointment ${status.toLowerCase()}.`);
  } catch (error) {
    setMessage(error.message || "The appointment status could not be updated.", true);
  }
}

$("appointmentList").addEventListener("click", handleStatusChange);
$("adminTableBody").addEventListener("click", handleStatusChange);
$("adminToggle").addEventListener("click", () => {
  $("patientView").classList.add("hidden");
  $("adminView").classList.remove("hidden");
  renderAdmin(data);
  window.scrollTo(0, 0);
});
$("backToSite").addEventListener("click", () => {
  $("adminView").classList.add("hidden");
  $("patientView").classList.remove("hidden");
  window.scrollTo(0, 0);
});
$("closeModal").addEventListener("click", () => $("doctorModal").classList.add("hidden"));
$("doctorModal").addEventListener("click", event => {
  if (event.target.id === "doctorModal") $("doctorModal").classList.add("hidden");
});
$("menuBtn").addEventListener("click", () => $("mainNav").classList.toggle("open"));
$("mainNav").addEventListener("click", event => {
  if (event.target.closest("a")) $("mainNav").classList.remove("open");
});
$("exportCsv").addEventListener("click", exportCsv);

renderAll();
if (warning) setMessage(warning, true);
