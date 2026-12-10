function dateAfter(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}

export function createDemoData() {
  const specializations = [
    { specializationId: 1, name: "Cardiology", description: "Heart health", icon: "coral", symbol: "♡" },
    { specializationId: 2, name: "Dermatology", description: "Skin and hair care", icon: "lilac", symbol: "✧" },
    { specializationId: 3, name: "Neurology", description: "Brain and nerves", icon: "blue", symbol: "◉" },
    { specializationId: 4, name: "Orthopedics", description: "Bones and joints", icon: "green", symbol: "⌁" },
    { specializationId: 5, name: "Pediatrics", description: "Child healthcare", icon: "yellow", symbol: "☆" },
    { specializationId: 6, name: "General Medicine", description: "Everyday health and prevention", icon: "blue", symbol: "✚" },
    { specializationId: 7, name: "Gynecology", description: "Women's health", icon: "coral", symbol: "♡" },
    { specializationId: 8, name: "Ophthalmology", description: "Eye and vision care", icon: "lilac", symbol: "◉" },
    { specializationId: 9, name: "ENT", description: "Ear, nose and throat care", icon: "green", symbol: "♫" },
    { specializationId: 10, name: "Gastroenterology", description: "Digestive health", icon: "yellow", symbol: "❋" },
    { specializationId: 11, name: "Psychiatry", description: "Mental and emotional health", icon: "lilac", symbol: "☼" }
  ];

  const admins = [
    { adminId: 1, name: "MediSlot Demo Admin", email: "admin@medislot.demo" }
  ];

  const doctors = [
    { doctorId: 1, name: "Dr. Ananya Rao", email: "ananya.rao@example.test", phone: "9000000001", specializationId: 1, adminId: 1 },
    { doctorId: 2, name: "Dr. Karan Mehta", email: "karan.mehta@example.test", phone: "9000000002", specializationId: 2, adminId: 1 },
    { doctorId: 3, name: "Dr. Neha Sharma", email: "neha.sharma@example.test", phone: "9000000003", specializationId: 3, adminId: 1 },
    { doctorId: 4, name: "Dr. Arjun Nair", email: "arjun.nair@example.test", phone: "9000000004", specializationId: 4, adminId: 1 },
    { doctorId: 5, name: "Dr. Meera Iyer", email: "meera.iyer@example.test", phone: "9000000005", specializationId: 5, adminId: 1 },
    { doctorId: 6, name: "Dr. Vikram Das", email: "vikram.das@example.test", phone: "9000000006", specializationId: 1, adminId: 1 },
    { doctorId: 7, name: "Dr. Rohan Menon", email: "rohan.menon@example.test", phone: "9000000007", specializationId: 6, adminId: 1 },
    { doctorId: 8, name: "Dr. Priya Nair", email: "priya.nair@example.test", phone: "9000000008", specializationId: 7, adminId: 1 },
    { doctorId: 9, name: "Dr. Aisha Kapoor", email: "aisha.kapoor@example.test", phone: "9000000009", specializationId: 8, adminId: 1 },
    { doctorId: 10, name: "Dr. Dev Patel", email: "dev.patel@example.test", phone: "9000000010", specializationId: 9, adminId: 1 },
    { doctorId: 11, name: "Dr. Ishan Rao", email: "ishan.rao@example.test", phone: "9000000011", specializationId: 10, adminId: 1 },
    { doctorId: 12, name: "Dr. Kavya Shah", email: "kavya.shah@example.test", phone: "9000000012", specializationId: 11, adminId: 1 },
    { doctorId: 13, name: "Dr. Sana Qureshi", email: "sana.qureshi@example.test", phone: "9000000013", specializationId: 1, adminId: 1 },
    { doctorId: 14, name: "Dr. Rahul Varma", email: "rahul.varma@example.test", phone: "9000000014", specializationId: 4, adminId: 1 },
    { doctorId: 15, name: "Dr. Pooja Bhat", email: "pooja.bhat@example.test", phone: "9000000015", specializationId: 5, adminId: 1 },
    { doctorId: 16, name: "Dr. Samuel Thomas", email: "samuel.thomas@example.test", phone: "9000000016", specializationId: 6, adminId: 1 },
    { doctorId: 17, name: "Dr. Nidhi Kapoor", email: "nidhi.kapoor@example.test", phone: "9000000017", specializationId: 7, adminId: 1 },
    { doctorId: 18, name: "Dr. Aditya Bose", email: "aditya.bose@example.test", phone: "9000000018", specializationId: 10, adminId: 1 },
    { doctorId: 19, name: "Dr. Leena George", email: "leena.george@example.test", phone: "9000000019", specializationId: 8, adminId: 1 },
    { doctorId: 20, name: "Dr. Manish Jain", email: "manish.jain@example.test", phone: "9000000020", specializationId: 11, adminId: 1 }
  ];

  const times = [
    { start: "09:00:00", end: "09:30:00" },
    { start: "11:00:00", end: "11:30:00" },
    { start: "14:00:00", end: "14:30:00" }
  ];
  const slots = doctors.flatMap((doctor, doctorIndex) =>
    times.map((time, timeIndex) => ({
      slotId: (doctorIndex + 1) * 100 + timeIndex + 1,
      availableDate: dateAfter(timeIndex + 1),
      startTime: time.start,
      endTime: time.end,
      status: "Available",
      doctorId: doctor.doctorId,
      adminId: doctor.adminId
    }))
  );

  return { admins, specializations, patients: [], doctors, slots, appointments: [] };
}

export const STORAGE_KEY = "medislot_schema_demo_v1";
