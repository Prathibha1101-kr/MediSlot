function nextId(records, key) {
  return records.reduce((highest, record) => Math.max(highest, record[key]), 0) + 1;
}

function copyData(data) {
  return JSON.parse(JSON.stringify(data));
}

export function bookAppointment(data, details) {
  const next = copyData(data);
  const doctor = next.doctors.find(record => record.doctorId === Number(details.doctorId));
  const slot = next.slots.find(record => record.slotId === Number(details.slotId));

  if (!doctor || !slot || slot.doctorId !== doctor.doctorId) {
    throw new Error("Choose a valid doctor and one of that doctor's slots.");
  }
  if (slot.status !== "Available" || slot.availableDate < details.today) {
    throw new Error("That slot is no longer available. Please choose another time.");
  }

  const email = details.email.trim().toLowerCase();
  let patient = next.patients.find(record => record.email.toLowerCase() === email);
  if (patient) {
    patient.name = details.name.trim();
    patient.phone = details.phone.trim();
  } else {
    patient = {
      patientId: nextId(next.patients, "patientId"),
      name: details.name.trim(),
      email,
      phone: details.phone.trim()
    };
    next.patients.push(patient);
  }

  slot.status = "Booked";
  next.appointments.unshift({
    appointmentId: nextId(next.appointments, "appointmentId"),
    bookingDate: new Date().toISOString().slice(0, 19).replace("T", " "),
    appointmentStatus: "Booked",
    reason: details.reason.trim() || null,
    patientId: patient.patientId,
    slotId: slot.slotId
  });
  return next;
}

export function updateAppointmentStatus(data, appointmentId, status) {
  const next = copyData(data);
  const appointment = next.appointments.find(record => record.appointmentId === Number(appointmentId));
  if (!appointment) {
    throw new Error("The appointment could not be found.");
  }
  if (appointment.appointmentStatus !== "Booked" || !["Cancelled", "Completed"].includes(status)) {
    throw new Error("This appointment status cannot be changed.");
  }

  appointment.appointmentStatus = status;
  if (status === "Cancelled") {
    const slot = next.slots.find(record => record.slotId === appointment.slotId);
    if (slot) slot.status = "Available";
  }
  return next;
}
