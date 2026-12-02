"use client";

import {
  collection,
  doc,
  onSnapshot,
  writeBatch
} from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './firebase';

// Client-side Database Helper using Cloud Firestore + Local Storage Cache
const STORAGE_KEY = 'physioclinic_db_v1';
const DEMO_STORAGE_KEY = 'physioclinic_demo_db_v1';
const SHARED_CLINIC_ID = 'WGdiAHubRxTjHq5uxE9jR6siejm2';
const COLLECTIONS = ['patients', 'sessions', 'receipts', 'therapists'];

const isDemoRoute = () =>
  typeof window !== 'undefined' && window.location.pathname.startsWith('/demo');

let activeUid = null;

const defaultSeedData = {
  patients: [
    {
      id: "p_101",
      caseNo: "PC-2024-001",
      name: "Rajesh Sharma",
      age: 45,
      gender: "M",
      condition: "Lumbar Spondylosis",
      history: "Lower back pain radiating to left leg for 3 months. No previous surgery.",
      startDate: "2024-08-01",
      status: "Active",
      mobile: "+91 98230 11223",
      address: "Flat 402, Sunshine Apts, Pune",
      createdAt: "2024-08-01T10:00:00.000Z"
    },
    {
      id: "p_102",
      caseNo: "PC-2024-002",
      name: "Ananya Deshmukh",
      age: 32,
      gender: "F",
      condition: "Frozen Shoulder (R)",
      history: "Restricted abduction & external rotation following minor fall 6 weeks ago.",
      startDate: "2024-08-05",
      status: "Active",
      mobile: "+91 97654 44321",
      address: "12 Green Avenue, Kothrud, Pune",
      createdAt: "2024-08-05T11:30:00.000Z"
    },
    {
      id: "p_103",
      caseNo: "PC-2024-003",
      name: "Suresh Patil",
      age: 58,
      gender: "M",
      condition: "Post ACL Reconstruction Rehab",
      history: "Right knee ACL reconstruction 4 weeks post-op. Quadriceps lag present.",
      startDate: "2024-07-15",
      status: "Completed",
      mobile: "+91 99211 55667",
      address: "Bungalow 7, Model Colony, Pune",
      createdAt: "2024-07-15T09:00:00.000Z"
    }
  ],
  sessions: [
    {
      id: "s_201",
      patientId: "p_101",
      date: "2024-08-01",
      type: "Direct",
      treatment: "IFT + Core Stabilization + TENS 20 mins",
      status: "Billed",
      createdAt: "2024-08-01T10:30:00.000Z"
    },
    {
      id: "s_202",
      patientId: "p_101",
      date: "2024-08-03",
      type: "Direct",
      treatment: "Lumbar Traction + McKenzie extensions",
      status: "Billed",
      createdAt: "2024-08-03T10:30:00.000Z"
    },
    {
      id: "s_203",
      patientId: "p_101",
      date: "2024-08-07",
      type: "Direct",
      treatment: "IFT + Dry Needling glutes",
      status: "Unbilled",
      createdAt: "2024-08-07T10:30:00.000Z"
    },
    {
      id: "s_204",
      patientId: "p_102",
      date: "2024-08-05",
      type: "Direct",
      treatment: "Maitland Mobilization Grade II + Shoulder Pulley",
      status: "Billed",
      createdAt: "2024-08-05T12:00:00.000Z"
    },
    {
      id: "s_205",
      patientId: "p_102",
      date: "2024-08-08",
      type: "Direct",
      treatment: "Ultrasound Therapy + Rotator cuff strengthening",
      status: "Unbilled",
      createdAt: "2024-08-08T12:00:00.000Z"
    }
  ],
  receipts: [
    {
      id: "r_401",
      billNo: "RCPT-20240803-001",
      date: "2024-08-03",
      therapistId: "doc_1",
      therapistName: "Dr. Shantanu Waidande (PT)",
      therapistQual: "B.P.Th, Msc Sport Medicine (UK)",
      therapistRegNo: "2026/09/PT/015830",
      patientId: "p_101",
      patientName: "Rajesh Sharma",
      patientAge: "45",
      patientSex: "Male",
      patientMobile: "+91 98230 11223",
      patientAddress: "Flat 402, Sunshine Apts, Pune",
      services: "IFT + Core Stabilization | 1 | 600\nLumbar Traction | 1 | 600",
      amount: 1200,
      paymentMode: "Online",
      transactionId: "UPI/4219081231",
      customText: "Received with thanks towards physiotherapy treatment charges.",
      createdAt: "2024-08-03T11:00:00.000Z"
    }
  ],
  therapists: [
    {
      id: "doc_1",
      name: "Dr. Shantanu Waidande (PT)",
      qualification: "B.P.Th, Msc Sport Medicine (UK)",
      regNo: "2026/09/PT/015830"
    }
  ]
};

const emptyData = {
  patients: [],
  sessions: [],
  receipts: [],
  therapists: defaultSeedData.therapists
};

function stripUndefined(obj) {
  return JSON.parse(JSON.stringify(obj));
}

async function syncDiffToFirestore(uid, prevData, nextData) {
  if (!uid || !isFirebaseConfigured) return;
  try {
    const batch = writeBatch(db);
    let opCount = 0;

    for (const colName of COLLECTIONS) {
      const prevList = prevData?.[colName] || [];
      const nextList = nextData?.[colName] || [];

      const prevMap = new Map(prevList.map(item => [item.id, item]));
      const nextMap = new Map(nextList.map(item => [item.id, item]));

      for (const item of nextList) {
        if (!item?.id) continue;
        const prevItem = prevMap.get(item.id);
        if (!prevItem || JSON.stringify(prevItem) !== JSON.stringify(item)) {
          const ref = doc(db, 'clinics', uid, colName, item.id);
          batch.set(ref, stripUndefined(item));
          opCount++;
        }
      }

      for (const oldItem of prevList) {
        if (!oldItem?.id) continue;
        if (!nextMap.has(oldItem.id)) {
          const ref = doc(db, 'clinics', uid, colName, oldItem.id);
          batch.delete(ref);
          opCount++;
        }
      }
    }

    if (opCount > 0) {
      await batch.commit();
    }
  } catch (err) {
    console.error("Firestore sync write error:", err);
  }
}

export function subscribeClinicFirestore(userUid) {
  if (typeof window === 'undefined' || !userUid || !isFirebaseConfigured) {
    return () => {};
  }

  activeUid = SHARED_CLINIC_ID;
  const state = {
    patients: [],
    sessions: [],
    receipts: [],
    therapists: []
  };
  const loadedCols = new Set();
  let seededInitialData = false;

  const unsubs = COLLECTIONS.map((colName) => {
    const colRef = collection(db, 'clinics', SHARED_CLINIC_ID, colName);
    return onSnapshot(
      colRef,
      async (snapshot) => {
        state[colName] = snapshot.docs.map(d => ({ ...d.data(), id: d.id }));
        loadedCols.add(colName);

        // Once all collections load, seed the therapist profile if brand-new account
        if (loadedCols.size === COLLECTIONS.length && !seededInitialData) {
          const totalDocs = COLLECTIONS.reduce((sum, c) => sum + state[c].length, 0);
          if (totalDocs === 0) {
            seededInitialData = true;
            try {
              const batch = writeBatch(db);
              for (const t of defaultSeedData.therapists) {
                batch.set(doc(db, 'clinics', SHARED_CLINIC_ID, 'therapists', t.id), t);
              }
              await batch.commit();
            } catch (e) {
              console.error("Firestore initial shared DB setup error:", e);
            }
            return;
          }
          seededInitialData = true;
        }

        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
          window.dispatchEvent(new Event('local-db-updated'));
        } catch (e) {
          console.error("Local cache update error:", e);
        }
      },
      (err) => {
        console.error(`Firestore listener error (${colName}):`, err);
      }
    );
  });

  return () => {
    activeUid = null;
    unsubs.forEach(unsub => unsub());
  };
}

export function getLocalDB() {
  if (typeof window === 'undefined') return defaultSeedData;
  const demo = isDemoRoute();
  const key = demo ? DEMO_STORAGE_KEY : STORAGE_KEY;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      const initial = demo ? defaultSeedData : emptyData;
      localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error("Local DB read error:", e);
    return demo ? defaultSeedData : emptyData;
  }
}

export function saveLocalDB(data) {
  if (typeof window === 'undefined') return;
  const demo = isDemoRoute();
  const key = demo ? DEMO_STORAGE_KEY : STORAGE_KEY;
  try {
    const prevData = getLocalDB();
    localStorage.setItem(key, JSON.stringify(data));
    window.dispatchEvent(new Event('local-db-updated'));

    if (!demo && activeUid && isFirebaseConfigured && auth.currentUser) {
      syncDiffToFirestore(activeUid, prevData, data);
    }
  } catch (e) {
    console.error("Local DB save error:", e);
  }
}

export function generateId(prefix = 'id') {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
}

export function formatDateDDMMYYYY(dateStr) {
  if (!dateStr) return '-';
  const match = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (match) return `${match[3]}/${match[2]}/${match[1]}`;
  return String(dateStr);
}

export function getNextBillNo(receipts = [], dateStr) {
  const datePart = (dateStr || new Date().toISOString().slice(0, 10)).replace(/-/g, '');
  const prefix = `RCPT-${datePart}-`;
  let maxNum = 0;
  for (const r of receipts || []) {
    if (typeof r?.billNo === 'string' && r.billNo.startsWith(prefix)) {
      const seq = parseInt(r.billNo.slice(prefix.length), 10);
      if (!Number.isNaN(seq) && seq > maxNum) maxNum = seq;
    }
  }
  return `${prefix}${String(maxNum + 1).padStart(3, '0')}`;
}

export function getNextCaseNo(patients = []) {
  const year = new Date().getFullYear();
  const prefix = `PC-${year}-`;
  const regex = new RegExp(`^PC-${year}-(\\d+)$`, 'i');
  let maxNum = 0;
  for (const p of patients || []) {
    const match = typeof p?.caseNo === 'string' ? p.caseNo.match(regex) : null;
    if (match) {
      const seq = parseInt(match[1], 10);
      if (!Number.isNaN(seq) && seq > maxNum) maxNum = seq;
    }
  }
  return `${prefix}${String(maxNum + 1).padStart(3, '0')}`;
}

export function numberToWords(number) {
  let num = Math.floor(Math.abs(parseFloat(number) || 0));
  if (num === 0) return 'Zero Rupees Only';
  if (num > 99999999) return 'Amount Too Large';

  const units = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function helper(n) {
    if (n === 0) return '';
    if (n < 10) return units[n];
    if (n < 20) return teens[n - 10];
    if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + units[n % 10] : '');
    return units[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' ' + helper(n % 100) : '');
  }

  let parts = [];
  const lakh = Math.floor(num / 100000);
  const restL = num % 100000;
  const thousand = Math.floor(restL / 1000);
  const rest = restL % 1000;

  if (lakh) parts.push(helper(lakh) + ' Lakh');
  if (thousand) parts.push(helper(thousand) + ' Thousand');
  if (rest) parts.push(helper(rest));

  return parts.join(' ') + ' Rupees Only';
}
