/* Shift OS · Philippine Enterprise Workforce, Payroll, Timekeeping & Compliance Dataset
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */

export const COMPANIES = [
  {
    id: "shift-ph",
    name: "Shift Technologies PH Corp.",
    tin: "009-842-119-000",
    sssId: "03-9284710-2",
    philHealthId: "20-049182736-4",
    pagIbigId: "2041-8812-0019",
    rdo: "RDO 044 Taguig-Pateros",
    city: "Bonifacio Global City, Taguig",
    country: "PH",
    payDayRule: "15th & 30th Semi-Monthly",
    bankPartner: "BPI Corporate BizLink"
  },
  {
    id: "shift-visayas",
    name: "Shift Logistics Visayas Inc.",
    tin: "010-445-892-000",
    sssId: "06-1192837-5",
    philHealthId: "20-088123941-1",
    pagIbigId: "2041-9920-4410",
    rdo: "RDO 081 Cebu City North",
    city: "Cebu IT Park, Cebu City",
    country: "PH",
    payDayRule: "15th & 30th Semi-Monthly",
    bankPartner: "UnionBank The Portal"
  },
  {
    id: "shift-davao",
    name: "Shift Operations Mindanao Corp.",
    tin: "011-772-310-000",
    sssId: "09-4410293-8",
    philHealthId: "20-091827461-7",
    pagIbigId: "2041-7731-9022",
    rdo: "RDO 113A West Davao City",
    city: "Davao Business Park, Davao",
    country: "PH",
    payDayRule: "15th & 30th Semi-Monthly",
    bankPartner: "BDO Corporate Cash Management"
  }
];

export const SHIFT_TEMPLATES = [
  { id: "am", code: "AM-08", label: "Morning", time: "08:00 - 17:00", breakMins: 60, graceMins: 15, nightDiff: false },
  { id: "mid", code: "MID-13", label: "Mid Shift", time: "13:00 - 22:00", breakMins: 60, graceMins: 15, nightDiff: false },
  { id: "gy", code: "GY-22", label: "Graveyard", time: "22:00 - 07:00", breakMins: 60, graceMins: 10, nightDiff: true },
  { id: "flex", code: "FLX-09", label: "Hybrid Flex", time: "09:00 - 18:00", breakMins: 60, graceMins: 30, nightDiff: false },
  { id: "rd", code: "RD", label: "Rest Day", time: "Off Duty", breakMins: 0, graceMins: 0, nightDiff: false }
];

export const INITIAL_EMPLOYEES = [
  {
    id: "emp-001",
    code: "SHF-1001",
    name: "Brian Jess Ragaza",
    role: "Chief Executive Officer",
    department: "Executive",
    costCenter: "CC-100 Executive",
    companyId: "shift-ph",
    branch: "BGC Taguig HQ",
    country: "PH",
    employmentType: "Regular",
    hireDate: "2022-01-10",
    monthlyBasic: 185000,
    deMinimisMonthly: 3500,
    mp2Voluntary: 5000,
    loanAmortization: 0,
    hmoDependent: 0,
    defaultOtHours: 0,
    defaultNdHours: 0,
    defaultLateMins: 0,
    tin: "412-889-102-000",
    sss: "34-8821902-1",
    philHealth: "02-050192837-4",
    pagIbig: "1210-8834-1920",
    bank: "BPI",
    bankAccount: "3109-4412-88",
    vlBalance: 14.5,
    slBalance: 12.0,
    monthsWorkedYtd: 12,
    biometricId: "BIO-001",
    docs201: ["Employment Contract.pdf", "BIR Form 2316 (2025).pdf", "NBI Clearance.pdf", "Annual Physical Exam.pdf"],
    movements: [
      { date: "2024-01-01", type: "Compensation Review", detail: "Base salary adjusted to ₱185,000/mo" },
      { date: "2022-01-10", type: "Hired", detail: "Founding Executive · BGC Taguig HQ" }
    ]
  },
  {
    id: "emp-002",
    code: "SHF-1002",
    name: "Clarisse Mendoza",
    role: "VP of People & Payroll",
    department: "People Operations",
    costCenter: "CC-200 HR & Payroll",
    companyId: "shift-ph",
    branch: "BGC Taguig HQ",
    country: "PH",
    employmentType: "Regular",
    hireDate: "2022-06-15",
    monthlyBasic: 118000,
    deMinimisMonthly: 3200,
    mp2Voluntary: 2000,
    loanAmortization: 2400,
    hmoDependent: 1450,
    defaultOtHours: 3,
    defaultNdHours: 0,
    defaultLateMins: 0,
    tin: "398-441-209-000",
    sss: "34-7120938-4",
    philHealth: "02-091827364-1",
    pagIbig: "1210-4419-8821",
    bank: "BPI",
    bankAccount: "3109-8821-14",
    vlBalance: 11.0,
    slBalance: 10.5,
    monthsWorkedYtd: 12,
    biometricId: "BIO-002",
    docs201: ["Employment Contract.pdf", "BIR Form 2316 (2025).pdf", "SSS E-1 Form.pdf", "PhilHealth MDR.pdf"],
    movements: [
      { date: "2025-07-01", type: "Promotion", detail: "Promoted to VP of People & Payroll" },
      { date: "2022-06-15", type: "Hired", detail: "HR Manager · BGC Taguig HQ" }
    ]
  },
  {
    id: "emp-003",
    code: "SHF-1003",
    name: "Miguel Antonio Reyes",
    role: "Principal Payroll Engineer",
    department: "Engineering",
    costCenter: "CC-300 Product & Eng",
    companyId: "shift-ph",
    branch: "BGC Taguig HQ",
    country: "PH",
    employmentType: "Regular",
    hireDate: "2023-03-01",
    monthlyBasic: 95000,
    deMinimisMonthly: 3000,
    mp2Voluntary: 1500,
    loanAmortization: 1850,
    hmoDependent: 0,
    defaultOtHours: 6,
    defaultNdHours: 4,
    defaultLateMins: 10,
    tin: "445-102-883-000",
    sss: "34-6612093-2",
    philHealth: "02-044192831-9",
    pagIbig: "1210-7712-3041",
    bank: "UnionBank",
    bankAccount: "1094-5520-1182",
    vlBalance: 9.5,
    slBalance: 11.0,
    monthsWorkedYtd: 12,
    biometricId: "BIO-003",
    docs201: ["Employment Contract.pdf", "NDA & IP Agreement.pdf", "BIR Form 2316 (2025).pdf"],
    movements: [
      { date: "2025-03-01", type: "Merit Increase", detail: "+12% annual performance adjustment" }
    ]
  },
  {
    id: "emp-004",
    code: "SHF-1004",
    name: "Patricia Mae Villanueva",
    role: "Senior Payroll & Tax Specialist",
    department: "Finance & Payroll",
    costCenter: "CC-200 HR & Payroll",
    companyId: "shift-ph",
    branch: "BGC Taguig HQ",
    country: "PH",
    employmentType: "Regular",
    hireDate: "2023-08-14",
    monthlyBasic: 58000,
    deMinimisMonthly: 2800,
    mp2Voluntary: 1000,
    loanAmortization: 1500,
    hmoDependent: 1450,
    defaultOtHours: 8,
    defaultNdHours: 0,
    defaultLateMins: 0,
    tin: "467-229-018-000",
    sss: "34-5519204-8",
    philHealth: "02-077182934-2",
    pagIbig: "1210-6620-4418",
    bank: "BDO",
    bankAccount: "0042-8810-9921",
    vlBalance: 8.0,
    slBalance: 9.5,
    monthsWorkedYtd: 12,
    biometricId: "BIO-004",
    docs201: ["Employment Contract.pdf", "CPA Board Certificate.pdf", "BIR Form 2316 (2025).pdf"],
    movements: [
      { date: "2024-02-14", type: "Regularization", detail: "Converted to Regular Employment" }
    ]
  },
  {
    id: "emp-005",
    code: "SHF-2001",
    name: "Carlo Joshua Bautista",
    role: "Visayas Operations Supervisor",
    department: "Operations",
    costCenter: "CC-400 Visayas Ops",
    companyId: "shift-visayas",
    branch: "Cebu IT Park",
    country: "PH",
    employmentType: "Regular",
    hireDate: "2023-11-06",
    monthlyBasic: 46000,
    deMinimisMonthly: 2500,
    mp2Voluntary: 500,
    loanAmortization: 1200,
    hmoDependent: 0,
    defaultOtHours: 10,
    defaultNdHours: 16,
    defaultLateMins: 15,
    tin: "488-771-330-000",
    sss: "06-8821034-1",
    philHealth: "07-033192845-5",
    pagIbig: "1210-5501-9283",
    bank: "UnionBank",
    bankAccount: "1094-7710-4490",
    vlBalance: 10.0,
    slBalance: 8.0,
    monthsWorkedYtd: 12,
    biometricId: "BIO-201",
    docs201: ["Employment Contract.pdf", "NBI Clearance.pdf", "Cebu Hub Safety Briefing.pdf"],
    movements: [
      { date: "2025-01-15", type: "Branch Transfer", detail: "Assigned to Cebu IT Park Tower 2" }
    ]
  },
  {
    id: "emp-006",
    code: "SHF-2002",
    name: "Angelica Rose Lim",
    role: "Night Shift Workforce Coordinator",
    department: "Operations",
    costCenter: "CC-400 Visayas Ops",
    companyId: "shift-visayas",
    branch: "Cebu IT Park",
    country: "PH",
    employmentType: "Regular",
    hireDate: "2024-04-01",
    monthlyBasic: 38000,
    deMinimisMonthly: 2500,
    mp2Voluntary: 0,
    loanAmortization: 950,
    hmoDependent: 0,
    defaultOtHours: 4,
    defaultNdHours: 40,
    defaultLateMins: 5,
    tin: "491-334-901-000",
    sss: "06-9910283-6",
    philHealth: "07-088172635-2",
    pagIbig: "1210-3381-7720",
    bank: "BPI",
    bankAccount: "3109-6612-30",
    vlBalance: 7.5,
    slBalance: 9.0,
    monthsWorkedYtd: 12,
    biometricId: "BIO-202",
    docs201: ["Employment Contract.pdf", "Night Shift Medical Clearance.pdf"],
    movements: [
      { date: "2024-10-01", type: "Regularization", detail: "Completed 6-month probationary evaluation" }
    ]
  },
  {
    id: "emp-007",
    code: "SHF-3001",
    name: "Mark Anthony Dizon",
    role: "Mindanao Field Logistics Lead",
    department: "Field Logistics",
    costCenter: "CC-500 Mindanao Ops",
    companyId: "shift-davao",
    branch: "Davao Business Park",
    country: "PH",
    employmentType: "Regular",
    hireDate: "2024-07-08",
    monthlyBasic: 34000,
    deMinimisMonthly: 2300,
    mp2Voluntary: 0,
    loanAmortization: 800,
    hmoDependent: 0,
    defaultOtHours: 12,
    defaultNdHours: 8,
    defaultLateMins: 20,
    tin: "502-881-442-000",
    sss: "09-7712049-3",
    philHealth: "11-044182731-8",
    pagIbig: "1210-2291-6614",
    bank: "BDO",
    bankAccount: "0042-7712-3319",
    vlBalance: 6.0,
    slBalance: 7.5,
    monthsWorkedYtd: 12,
    biometricId: "BIO-301",
    docs201: ["Employment Contract.pdf", "Driver & Fleet Permit.pdf", "NBI Clearance.pdf"],
    movements: [
      { date: "2025-01-08", type: "Regularization", detail: "Converted to Regular Employment" }
    ]
  },
  {
    id: "emp-008",
    code: "SHF-1008",
    name: "Janine Sofia Navarro",
    role: "Labor Compliance Consultant",
    department: "Legal & Compliance",
    costCenter: "CC-100 Executive",
    companyId: "shift-ph",
    branch: "BGC Taguig HQ",
    country: "PH",
    employmentType: "Consultant",
    hireDate: "2026-05-01",
    monthlyBasic: 72000,
    deMinimisMonthly: 0,
    mp2Voluntary: 0,
    loanAmortization: 0,
    hmoDependent: 0,
    defaultOtHours: 0,
    defaultNdHours: 0,
    defaultLateMins: 0,
    tin: "429-550-811-000",
    sss: "34-1029384-9",
    philHealth: "02-019283746-3",
    pagIbig: "1210-9910-2211",
    bank: "Metrobank",
    bankAccount: "007-4410-8829",
    vlBalance: 0,
    slBalance: 0,
    monthsWorkedYtd: 8,
    biometricId: "BIO-008",
    docs201: ["Consultancy Retainer Agreement.pdf", "BIR Certificate of Registration 2303.pdf"],
    movements: [
      { date: "2026-05-01", type: "Contract Start", detail: "Subject to 10% EWT (BIR Form 2307)" }
    ]
  }
];

export const INITIAL_DTR_LOGS = [
  { id: "dtr-1", employeeId: "emp-001", name: "Brian Jess Ragaza", date: "2026-12-11", shift: "FLX-09", timeIn: "08:52", timeOut: "18:14", source: "Web-Bundy", geo: "BGC Taguig HQ (14.5515, 121.0509)", lateMins: 0, otHours: 0.2, status: "Verified" },
  { id: "dtr-2", employeeId: "emp-002", name: "Clarisse Mendoza", date: "2026-12-11", shift: "AM-08", timeIn: "07:56", timeOut: "17:32", source: "Biometric ZKTeco", geo: "BGC Lobby Turnstile #1", lateMins: 0, otHours: 0.5, status: "Verified" },
  { id: "dtr-3", employeeId: "emp-003", name: "Miguel Antonio Reyes", date: "2026-12-11", shift: "FLX-09", timeIn: "09:10", timeOut: "19:15", source: "Mobile Geo-Tag", geo: "Makati WFH Geofence", lateMins: 10, otHours: 1.2, status: "Verified" },
  { id: "dtr-4", employeeId: "emp-004", name: "Patricia Mae Villanueva", date: "2026-12-11", shift: "AM-08", timeIn: "07:58", timeOut: "18:30", source: "Biometric ZKTeco", geo: "BGC Finance Wing #2", lateMins: 0, otHours: 1.5, status: "Verified" },
  { id: "dtr-5", employeeId: "emp-005", name: "Carlo Joshua Bautista", date: "2026-12-11", shift: "MID-13", timeIn: "13:15", timeOut: "22:45", source: "Biometric FaceID", geo: "Cebu IT Park Gate A", lateMins: 15, otHours: 0.75, status: "Pending Correction" },
  { id: "dtr-6", employeeId: "emp-006", name: "Angelica Rose Lim", date: "2026-12-11", shift: "GY-22", timeIn: "21:54", timeOut: "07:10", source: "Biometric FaceID", geo: "Cebu IT Park Gate A", lateMins: 0, otHours: 0, status: "Verified" },
  { id: "dtr-7", employeeId: "emp-007", name: "Mark Anthony Dizon", date: "2026-12-11", shift: "AM-08", timeIn: "08:20", timeOut: "19:00", source: "Mobile Geo-Tag", geo: "Davao Port Client Site", lateMins: 20, otHours: 2.0, status: "Pending OT" }
];

export const INITIAL_REQUESTS = [
  { id: "req-101", employeeId: "emp-005", employeeName: "Carlo Joshua Bautista", type: "Time Correction", dateRange: "2026-12-11", hoursOrDays: "15 mins", reason: "Biometric scanner queue during shift handover at Cebu Gate A", status: "Pending", filedAt: "Today 13:28" },
  { id: "req-102", employeeId: "emp-004", employeeName: "Patricia Mae Villanueva", type: "Overtime", dateRange: "2026-12-11", hoursOrDays: "2.5 hrs", reason: "Year-end BIR 2316 & Alphalist reconciliation", status: "Pending", filedAt: "Today 11:45" },
  { id: "req-103", employeeId: "emp-003", employeeName: "Miguel Antonio Reyes", type: "Vacation Leave", dateRange: "2026-12-22 to 2026-12-23", hoursOrDays: "2 days", reason: "Family holiday travel to Iloilo", status: "Pending", filedAt: "Yesterday 16:10" },
  { id: "req-104", employeeId: "emp-007", employeeName: "Mark Anthony Dizon", type: "Official Business", dateRange: "2026-12-12", hoursOrDays: "1 day", reason: "Client site inspection at Davao Sasa Terminal", status: "Approved", filedAt: "Dec 10 09:30" },
  { id: "req-105", employeeId: "emp-006", employeeName: "Angelica Rose Lim", type: "Change Shift", dateRange: "2026-12-14", hoursOrDays: "GY-22 -> MID-13", reason: "Swap with Cebu mid-shift coordinator", status: "Pending", filedAt: "Dec 10 21:05" }
];

export const INITIAL_LOANS = [
  { id: "ln-01", employeeId: "emp-002", employeeName: "Clarisse Mendoza", loanType: "SSS Salary Loan", principal: 48000, monthlyAmort: 2400, remaining: 21600, startDate: "2026-01-15", maturity: "2027-09-15", status: "Active" },
  { id: "ln-02", employeeId: "emp-003", employeeName: "Miguel Antonio Reyes", loanType: "Pag-IBIG MPL", principal: 37000, monthlyAmort: 1850, remaining: 14800, startDate: "2026-01-30", maturity: "2027-08-30", status: "Active" },
  { id: "ln-03", employeeId: "emp-004", employeeName: "Patricia Mae Villanueva", loanType: "Company Cash Advance", principal: 18000, monthlyAmort: 1500, remaining: 6000, startDate: "2026-05-15", maturity: "2027-04-15", status: "Active" },
  { id: "ln-04", employeeId: "emp-005", employeeName: "Carlo Joshua Bautista", loanType: "SSS Calamity Loan", principal: 24000, monthlyAmort: 1200, remaining: 16800, startDate: "2026-06-30", maturity: "2028-02-28", status: "Active" },
  { id: "ln-05", employeeId: "emp-006", employeeName: "Angelica Rose Lim", loanType: "Pag-IBIG Calamity Loan", principal: 19000, monthlyAmort: 950, remaining: 12350, startDate: "2026-05-30", maturity: "2028-01-30", status: "Active" },
  { id: "ln-06", employeeId: "emp-007", employeeName: "Mark Anthony Dizon", loanType: "Company Equipment Loan", principal: 12000, monthlyAmort: 800, remaining: 4000, startDate: "2026-02-15", maturity: "2027-05-15", status: "Active" }
];

export const INITIAL_ANNOUNCEMENTS = [
  { id: "ann-1", title: "13th-Month Pay Release & BIR 2316 Schedule", category: "Payroll", date: "Dec 11, 2026", body: "13th-Month Pay for all eligible employees will be credited on December 15, 2026 via BPI, BDO, and UnionBank payroll rails. Digital BIR Form 2316 certificates will be available in Shift ESS by January 20, 2027.", acknowledged: true },
  { id: "ann-2", title: "December Holiday & Rest Day Work Filing Cutoff", category: "Timekeeping", date: "Dec 09, 2026", body: "Please submit all Overtime, Official Business, and Shift Swap requests for the Dec 1-15 cutoff before 5:00 PM on December 12 so automated DTR sync completes on time.", acknowledged: false },
  { id: "ann-3", title: "2026 SSS 15% Rate & Pag-IBIG ₱10,000 MFS Compliance Active", category: "Compliance", date: "Dec 02, 2026", body: "Shift Payroll Engine is fully updated with the latest SSS 15% contribution table, PhilHealth 5% ceiling, and TRAIN Law withholding tax brackets.", acknowledged: true }
];

export const BIOMETRIC_DEVICES = [
  { id: "bio-1", name: "BGC Taguig Lobby Turnstile #1", model: "ZKTeco SpeedFace-V5L", ip: "10.20.4.18", status: "Online", lastSync: "2 mins ago", logsToday: 84 },
  { id: "bio-2", name: "BGC Finance Wing Terminal #2", model: "ZKTeco uFace800", ip: "10.20.4.22", status: "Online", lastSync: "4 mins ago", logsToday: 38 },
  { id: "bio-3", name: "Cebu IT Park Gate A FaceID", model: "FingerTec Face ID 5", ip: "10.30.2.11", status: "Online", lastSync: "1 min ago", logsToday: 62 },
  { id: "bio-4", name: "Davao Business Park Hub", model: "ZKTeco MB460", ip: "10.40.1.09", status: "Online", lastSync: "6 mins ago", logsToday: 29 }
];

export const INITIAL_ROSTER = {
  "emp-001": ["flex", "flex", "flex", "flex", "flex", "rd", "rd"],
  "emp-002": ["am", "am", "am", "am", "am", "rd", "rd"],
  "emp-003": ["flex", "flex", "flex", "flex", "flex", "rd", "rd"],
  "emp-004": ["am", "am", "am", "am", "am", "rd", "rd"],
  "emp-005": ["mid", "mid", "mid", "mid", "mid", "rd", "rd"],
  "emp-006": ["gy", "gy", "gy", "gy", "gy", "rd", "rd"],
  "emp-007": ["am", "am", "am", "am", "am", "am", "rd"],
  "emp-008": ["flex", "flex", "rd", "flex", "flex", "rd", "rd"]
};

export const WEEK_DAYS = ["Mon 07", "Tue 08", "Wed 09", "Thu 10", "Fri 11", "Sat 12", "Sun 13"];
