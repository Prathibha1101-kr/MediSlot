import { createDemoData, STORAGE_KEY } from "../data/demo-data.js?v=doctor-update-2";

const collectionNames = ["admins", "specializations", "patients", "doctors", "slots", "appointments"];
const demoCatalogs = [
  ["specializations", "specializationId"],
  ["doctors", "doctorId"],
  ["slots", "slotId"]
];

function mergeDemoCatalog(data) {
  const demo = createDemoData();
  for (const [collectionName, idField] of demoCatalogs) {
    const records = data[collectionName];
    const existingIds = new Set(records.map(record => record[idField]));
    records.push(...demo[collectionName].filter(record => !existingIds.has(record[idField])));
  }
  return data;
}

export function loadClinicData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) {
      return { data: createDemoData(), warning: "" };
    }

    const data = JSON.parse(saved);
    if (!data || collectionNames.some(name => !Array.isArray(data[name]))) {
      throw new Error("Saved demo data has an unexpected format.");
    }
    return { data: mergeDemoCatalog(data), warning: "" };
  } catch (error) {
    console.error("Could not load MediSlot demo data.", error);
    return {
      data: createDemoData(),
      warning: "Saved demo data could not be read. Showing sample data; check browser storage before continuing."
    };
  }
}

export function saveClinicData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error("Could not save MediSlot demo data.", error);
    throw new Error("Your changes could not be saved in this browser. Check local storage settings and try again.");
  }
}
