// Class modules use browser storage: students, attendance, subjects, marks, assignments, fees, assessments, resources, contacts, behaviour and calendar records.

const classes = [
  { id: 'Nursery', label: 'Nursery', group: 'nursery' },
  { id: 'LKG', label: 'LKG', group: 'lkg' },
  { id: 'UKG', label: 'UKG', group: 'ukg' },
  { id: '1', label: 'Class 1', group: 'primary' },
  { id: '2', label: 'Class 2', group: 'primary' },
  { id: '3', label: 'Class 3', group: 'primary' },
  { id: '4', label: 'Class 4', group: 'primary' },
  { id: '5', label: 'Class 5', group: 'primary' },
  { id: '6', label: 'Class 6', group: 'secondary' },
  { id: '7', label: 'Class 7', group: 'secondary' },
  { id: '8', label: 'Class 8', group: 'secondary' },
  { id: '9', label: 'Class 9', group: 'secondary' },
  { id: '10', label: 'Class 10', group: 'secondary' },
  { id: '11', label: 'Class 11', group: 'secondary' },
  { id: '12', label: 'Class 12', group: 'secondary' }
];

document.addEventListener('copy', event => {
  const editable = event.target.closest?.('input, textarea, select, [contenteditable="true"], [role="textbox"]');
  if (!editable) event.preventDefault();
});

document.addEventListener('click', async event => {
  const legacyPhoto = event.target.closest('[data-legacy-assignment-photo]');
  if (legacyPhoto) {
    const preview = window.open('about:blank', '_blank');
    if (!preview) { showAppToast('Allow pop-ups to view the submitted photo.'); return; }
    preview.opener = null;
    try {
      const token = sessionStorage.getItem('authToken');
      const response = await fetch(`/api/campus-data/assignments/${encodeURIComponent(legacyPhoto.dataset.legacyAssignmentPhoto)}/submissions/${encodeURIComponent(legacyPhoto.dataset.studentId)}/attachment`, { headers: { Authorization: `Bearer ${token}` } });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || 'Could not open the submitted photo.');
      }
      const url = URL.createObjectURL(await response.blob());
      preview.location.href = url;
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (error) {
      preview.close();
      showAppToast(error.message || 'Could not open the submitted photo.');
    }
    return;
  }
  const attendanceEdit = event.target.closest('[data-edit-attendance]');
  if (attendanceEdit) window.editAttendance?.(attendanceEdit.dataset.editAttendance);
  const removeMarksColumn = event.target.closest('[data-remove-marks-column]');
  if (removeMarksColumn) window.removeLastTest?.(removeMarksColumn.dataset.removeMarksColumn);
});

// DOM Elements
const classesGrid = document.getElementById('classesGrid');
const classNav = document.getElementById('classNav');
const dashboardHome = document.getElementById('dashboardHome');
const allClassesView = document.getElementById('allClassesView');
const sectionManagementView = document.getElementById('sectionManagementView');
let activeSectionContext = null;
let activeSectionWorkspace = null;
let sectionWorkspaceController = null;
let activeAttendanceDate = '';
let sectionAttendanceWriteQueue = Promise.resolve();
let sectionAttendanceState = new Map();
let sectionAttendanceStateScope = '';
let sectionAttendancePendingIds = new Set();
const sectionAttendanceDrafts = new Map();
const classDashboard = document.getElementById('classDashboard');
const overviewNav = document.getElementById('overviewNav');
const signOutBtn = document.getElementById('signOut');
const managePortalAccountsBtn = document.getElementById('managePortalAccounts');
const portalAccountsModal = document.getElementById('portalAccountsModal');
const closePortalAccountsBtn = document.getElementById('closePortalAccounts');
const portalAccountsDoneBtn = document.getElementById('portalAccountsDone');
const portalAccountType = document.getElementById('portalAccountType');
const portalStudentFields = document.getElementById('portalStudentFields');
const portalStaffFields = document.getElementById('portalStaffFields');
const portalStudentProfile = document.getElementById('portalStudentProfile');
const portalAccountForm = document.getElementById('portalAccountForm');
const portalAccountList = document.getElementById('portalAccountList');
const portalAccountMessage = document.getElementById('portalAccountMessage');
let portalAccountOriginalEmail = '';
const adminProfileButton = document.getElementById('adminProfileButton');
const adminSettingsButton = document.getElementById('adminSettingsButton');
const changeAdminPasswordButton = document.getElementById('changeAdminPasswordButton');
const profileMenuButton = document.getElementById('profileMenuButton');
const profileDropdown = document.getElementById('profileDropdown');
const adminProfileModal = document.getElementById('adminProfileModal');
const adminSettingsModal = document.getElementById('adminSettingsModal');
const campusLogoInput = document.getElementById('campusLogoInput');
const campusLogoPreview = document.getElementById('campusLogoPreview');
const classModal = document.getElementById('classModal');
const classModalTitle = document.getElementById('classModalTitle');
const classLabel = document.getElementById('classLabel');
const studentList = document.getElementById('studentList');
const openAddForm = document.getElementById('openAddForm');
const importAdmissionsBtn = document.getElementById('importAdmissionsBtn');
const admissionsExcelInput = document.getElementById('admissionsExcelInput');
const downloadAdmissionTemplate = document.getElementById('downloadAdmissionTemplate');
const uploadAdmissionExcelHome = document.getElementById('uploadAdmissionExcelHome');
const admissionsExcelHomeInput = document.getElementById('admissionsExcelHomeInput');
const classSearch = document.getElementById('classSearch');
const closeClassModal = document.getElementById('closeClassModal');
const classModalClose = document.getElementById('classModalClose');

const formModal = document.getElementById('studentFormModal');
const closeFormModal = document.getElementById('closeFormModal');
const saveStudent = document.getElementById('saveStudent');
const cancelForm = document.getElementById('cancelForm');
const field_class = document.getElementById('field_class');
const fieldCountry = document.getElementById('field_country');
const fieldDob = document.getElementById('field_dob');
const fieldDobDisplay = document.getElementById('field_dob_display');
const dobCalendar = document.getElementById('dobCalendar');
const formMsg = document.getElementById('formMsg');
const studentForm = document.getElementById('studentForm');

const detailModal = document.getElementById('detailModal');
const detailBody = document.getElementById('detailBody');
const closeDetailModal = document.getElementById('closeDetailModal');
const detailClose = document.getElementById('detailClose');

const refreshBtn = document.getElementById('refresh');
const globalSearch = document.getElementById('global-search');

const attendanceBtn = document.getElementById("attendanceBtn");
const viewAttendanceBtn = document.getElementById("viewAttendanceBtn");
const attendanceModal = document.getElementById("attendanceModal");
const attendanceSectionSelect = document.getElementById("attendanceSectionSelect");
const closeAttendanceModal = document.getElementById("closeAttendanceModal");
const attendanceStudentList = document.getElementById("attendanceStudentList");
const saveAttendanceBtn = document.getElementById("saveAttendance");
const attendanceDate = document.getElementById("attendanceDate");
const attendanceTime = document.getElementById("attendanceTime");

const attendanceRecordsModal = document.getElementById("attendanceRecordsModal");
const attendanceRecordsList = document.getElementById("attendanceRecordsList");
const closeRecordsModal = document.getElementById("closeRecordsModal");

const classTotalCount = document.getElementById('classTotalCount');


const field_photo = document.getElementById("field_photo");
const studentPhotoData = document.getElementById("studentPhotoData");
const photoPreviewContainer = document.getElementById("photoPreviewContainer");
const photoPreview = document.getElementById("photoPreview");
const removePhotoBtn = document.getElementById("removePhotoBtn");

// Convert uploaded image to Base64
if (field_photo) {
  field_photo.addEventListener("change", function(e) {
    const file = e.target.files[0];
    if (!file) return;

    // Keep encoded images within the API's JSON request limit.
    if (file.size > 1024 * 1024) {
      alert("Image is too large. Please select an image under 1MB.");
      this.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = function(evt) {
      const base64Data = evt.target.result;
      studentPhotoData.value = base64Data;
      photoPreview.src = base64Data;
      photoPreviewContainer.style.display = "flex";
      photoPreviewContainer.style.alignItems = "center";
    };
    reader.readAsDataURL(file);
  });
}

if (removePhotoBtn) {
  removePhotoBtn.addEventListener("click", () => {
    studentPhotoData.value = "";
    if (field_photo) field_photo.value = "";
    photoPreviewContainer.style.display = "none";
  });
}

// Leaved Students Modal Elements
const viewLeftStudentsBtn = document.getElementById("viewLeftStudentsBtn");
const leftStudentsModal = document.getElementById("leftStudentsModal");
const closeLeftStudentsModal = document.getElementById("closeLeftStudentsModal");
const leftStudentsClose = document.getElementById("leftStudentsClose");
const leftStudentsModalTitle = document.getElementById("leftStudentsModalTitle");
const leftStudentList = document.getElementById("leftStudentList");

const attendanceRecordId = document.getElementById("attendanceRecordId");
const attendanceModalTitle = document.getElementById("attendanceModalTitle");

// Subjects & Marks Elements
const subjectsBtn = document.getElementById("subjectsBtn");
const subjectsModal = document.getElementById("subjectsModal");
const closeSubjectsModal = document.getElementById("closeSubjectsModal");
const subjectsModalClose = document.getElementById("subjectsModalClose");
const subjectsModalTitle = document.getElementById("subjectsModalTitle");
const subjectsSectionSelect = document.getElementById("subjectsSectionSelect");
const newSubjectName = document.getElementById("newSubjectName");
const addSubjectBtn = document.getElementById("addSubjectBtn");
const subjectsListContainer = document.getElementById("subjectsListContainer");

const marksModal = document.getElementById("marksModal");
const closeMarksModal = document.getElementById("closeMarksModal");
const marksModalClose = document.getElementById("marksModalClose");
const marksModalTitle = document.getElementById("marksModalTitle");
const backToSubjectsBtn = document.getElementById("backToSubjectsBtn");
const downloadMarksTemplate = document.getElementById("downloadMarksTemplate");
const importMarksBtn = document.getElementById("importMarksBtn");
const marksExcelInput = document.getElementById("marksExcelInput");
const maxUnitTest = document.getElementById("maxUnitTest");
const maxTerminal = document.getElementById("maxTerminal");
const maxFinal = document.getElementById("maxFinal");
const marksTableBody = document.getElementById("marksTableBody");
const saveMarksBtn = document.getElementById("saveMarksBtn");
const addUnitTestColBtn = document.getElementById("addUnitTestColBtn");
const addTerminalColBtn = document.getElementById("addTerminalColBtn");
const marksTableHead = document.getElementById("marksTableHead");
const marksClassTotal = document.getElementById("marksClassTotal");

let currentActiveSubject = "";
let currentExamConfig = {
  unitCount: 1,
  terminalCount: 1,
  maxMarks: { unit: 20, terminal: 80, finalExam: 100 }
};

// Class code mapping for student ID prefix
const classCodeMap = {
  'Nursery': 'ne',
  'LKG': 'lk',
  'UKG': 'uk',
  '1': 'on',
  '2': 'tw',
  '3': 'th',
  '4': 'fo',
  '5': 'fi',
  '6': 'si',
  '7': 'se',
  '8': 'ei',
  '9': 'ni',
  '10': 'te',
  '11': 'el',
  '12': 'twe'
};

// Storage Helpers
function loadAllStudents() {
  try { return JSON.parse(localStorage.getItem('school_students') || '[]'); }
  catch (e) { return []; }
}

function saveAllStudents(arr) { 
  localStorage.setItem('school_students', JSON.stringify(arr)); 
}

async function requestStudentApi(url, options = {}) {
  const token = sessionStorage.getItem('authToken');
  if (!token) throw new Error('Your session has expired. Please sign in again.');

  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.body && !(options.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
      Authorization: `Bearer ${token}`,
      ...options.headers
    }
  });
  const data = await response.json().catch(() => ({}));

  if (response.status === 401) {
    expirePortalSession();
    throw new Error('Your session has expired. Please sign in again.');
  }
  if (!response.ok) throw new Error(data.message || 'The student request failed.');
  return data;
}

async function parseExcelFile(file) {
  if (!file) throw new Error("Choose an Excel file.");
  if (!/\.(xlsx|xls)$/i.test(file.name)) throw new Error("Choose a valid .xlsx or .xls file.");
  const formData = new FormData();
  formData.append("file", file);
  return requestStudentApi("/api/excel-import/parse", { method: "POST", body: formData });
}

function marksImportDiagnostic(excelRow) {
  const id = String(excelValue(excelRow, ["student id", "admission number", "admission / usn", "usn", "id"]) || "").trim();
  const name = String(excelValue(excelRow, ["student name", "name"]) || "").trim();
  return id || name || `worksheet row ${excelRow.__rowNumber || "unknown"}`;
}

function excelHeaderKey(value) {
  return String(value || "").trim().toLowerCase().replace(/[^a-z0-9]/g, "");
}

function excelValue(row, aliases) {
  const keys = Object.keys(row);
  const aliasKeys = aliases.map(excelHeaderKey);
  const key = keys.find(candidate => aliasKeys.includes(excelHeaderKey(candidate)));
  return key === undefined ? "" : row[key];
}

function excelDateValue(value) {
  if (!value) return "";
  const raw = String(value).trim();
  const textMatch = /^(\d{1,4})[-/ ]([a-z]{3}|[a-z]+)[-/ ](\d{1,2})$/i.exec(raw);
  if (textMatch) {
    const monthNames = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
    const monthIndex = monthNames.indexOf(textMatch[2].slice(0, 3).toLowerCase());
    if (monthIndex >= 0) {
      const year = Number(textMatch[1]);
      const day = Number(textMatch[3]);
      const date = new Date(year, monthIndex, day);
      if (!Number.isNaN(date.getTime())) return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    }
  }
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? String(value).trim() : date.toISOString().slice(0, 10);
}

async function importAdmissionsExcel(file, forcedClassId = "", forcedSection = "") {
  const parsed = await parseExcelFile(file);
  const classId = forcedClassId || classModal.dataset.currentClass;
  const defaultSection = forcedSection || classModal.dataset.currentSection || "A";
  if (!classId && !parsed.rows?.some(row => excelValue(row, ["course", "class"]) && excelValue(row, ["section"]))) {
    throw new Error("Open a class or enter Class and Section in every Excel row.");
  }

  const rows = parsed.rows || [];
  const failures = [];
  let imported = 0;
  const generatedIds = new Set(loadAllStudents().map(student => String(student.id)));
  for (const row of rows) {
    const excelClass = String(excelValue(row, ["course", "class"]) || (classId ? studentCourseLabel(classId) : "")).trim();
    const excelSection = String(excelValue(row, ["section"]) || defaultSection).trim().toUpperCase();
    const rowClassId = classes.find(item => item.label === excelClass)?.id || classId || "";
    const suppliedStudentId = String(excelValue(row, ["student id", "admission number", "admission / usn", "usn", "id"]) || "").trim();
    let studentId = suppliedStudentId;
    if (!studentId && rowClassId) {
      studentId = generateStudentId(rowClassId);
      while (generatedIds.has(studentId)) {
        const match = /^(.*?)(\d+)$/.exec(studentId);
        studentId = match ? `${match[1]}${Number(match[2]) + 1}` : `${studentId}-1`;
      }
      generatedIds.add(studentId);
    }
    const payload = {
      studentId,
      name: String(excelValue(row, ["name", "full name", "student name"]) || "").trim(),
      email: String(excelValue(row, ["email", "student email"]) || "").trim().toLowerCase(),
      course: excelClass,
      section: excelSection,
      gender: String(excelValue(row, ["gender"]) || "").trim(),
      date_of_birth: excelDateValue(excelValue(row, ["date of birth", "dob", "date_of_birth"])),
      blood_group: String(excelValue(row, ["blood group", "blood_group"]) || "").trim(),
      father_name: String(excelValue(row, ["father name", "father_name"]) || "").trim(),
      mother_name: String(excelValue(row, ["mother name", "mother_name"]) || "").trim(),
      father_phone: String(excelValue(row, ["father phone", "father_phone"]) || "").trim(),
      mother_phone: String(excelValue(row, ["mother phone", "mother_phone"]) || "").trim(),
      city: String(excelValue(row, ["city"]) || "").trim(),
      state: String(excelValue(row, ["state"]) || "").trim(),
      postal_code: String(excelValue(row, ["postal code", "postal_code", "pincode"]) || "").trim(),
      country: String(excelValue(row, ["country"]) || "").trim(),
      notes: String(excelValue(row, ["notes", "remarks"]) || "").trim(),
      status: "active",
    };
    if (!payload.name || !payload.email || !payload.course || !payload.section) {
      failures.push(`Row ${imported + failures.length + 1}: Name, email, class and section are required.`);
      continue;
    }
    try {
      await saveStudentToMongoDB(payload);
      imported += 1;
    } catch (error) {
      failures.push(`${payload.studentId}: ${error.message}`);
    }
  }
  await syncStudentsFromMongoDB().catch(() => {});
  if (classId) renderClassStudents(classId, classSearch?.value || "");
  showAppToast(imported
    ? `${imported} admission(s) imported.${failures.length ? ` ${failures.length} row(s) failed.` : ""}`
    : "No admissions were imported.");
  if (failures.length) console.warn("Excel admission import failures:", failures);
}

function applyMarksExcelRows(rows) {
  let marksStatus = document.getElementById("marksImportStatus");
  const setStatus = (message, isError = false) => {
    const safeMessage = String(message ?? "");
    if (!marksStatus) {
      marksStatus = document.createElement("div");
      marksStatus.id = "marksImportStatus";
      marksStatus.className = "marks-import-status";
      marksStatus.setAttribute("role", "status");
      marksStatus.setAttribute("aria-live", "polite");
      document.querySelector(".gradebook-intro")?.insertAdjacentElement("afterend", marksStatus);
    }
    if (marksStatus) {
      marksStatus.replaceChildren(document.createTextNode(safeMessage));
      marksStatus.hidden = false;
      marksStatus.classList.toggle("error", isError);
    }
    showAppToast(safeMessage);
  };
  const unitColumns = new Set();
  const terminalColumns = new Set();
  rows.forEach(row => Object.keys(row).forEach(header => {
    const match = excelHeaderKey(header).match(/(?:unittest|ut|unit)(\d+)/);
    if (match) unitColumns.add(Number(match[1]));
    const termMatch = excelHeaderKey(header).match(/(?:terminal(?:exam)?|term)(\d+)/);
    if (termMatch) terminalColumns.add(Number(termMatch[1]));
  }));
  const unitCount = unitColumns.size ? Math.max(...unitColumns) : currentExamConfig.unitCount;
  const terminalCount = terminalColumns.size ? Math.max(...terminalColumns) : currentExamConfig.terminalCount;
  if (unitCount !== currentExamConfig.unitCount || terminalCount !== currentExamConfig.terminalCount) {
    currentExamConfig.unitCount = unitCount;
    currentExamConfig.terminalCount = terminalCount;
    refreshTablePreservingInputs();
  }

  const tableRows = [...document.querySelectorAll("#marksTableBody tr[data-student-id]")];
  if (!tableRows.length) throw new Error("No students are available in this marks sheet.");

  const normalizeStudentId = value => String(value || "").trim().toLowerCase().replace(/[^a-z0-9]/g, "");
  const normalizeName = value => String(value || "").trim().toLowerCase().replace(/\s+/g, " ");
  const rowByStudent = new Map();
  tableRows.forEach(row => {
    const visibleId = row.querySelector(".gradebook-student small")?.textContent;
    [row.dataset.studentId, visibleId].forEach(value => {
      const key = normalizeStudentId(value);
      if (key) rowByStudent.set(key, row);
    });
  });
  const rowByName = new Map(tableRows.map(row => [
    normalizeName(row.querySelector(".gradebook-student strong")?.textContent),
    row,
  ]));
  let updated = 0;
  const unmatched = [];
  const applied = [];
  const dataRows = rows.filter(row => {
    const id = String(excelValue(row, ["student id", "admission number", "admission / usn", "usn", "id"]) || "").trim();
    const name = String(excelValue(row, ["student name", "name"]) || "").trim();
    return Boolean(id || name);
  });
  for (let index = 0; index < dataRows.length; index += 1) {
    const excelRow = dataRows[index];
    const studentId = normalizeStudentId(excelValue(excelRow, ["student id", "admission number", "admission / usn", "usn", "id"]));
    const excelName = normalizeName(excelValue(excelRow, ["student name", "name"]));
    const row = rowByStudent.get(studentId) || rowByName.get(excelName);
    if (!row) {
      if (studentId || excelName) unmatched.push(marksImportDiagnostic(excelRow));
      continue;
    }

    const unitInputs = [...row.querySelectorAll(".score-unit")];
    const terminalInputs = [...row.querySelectorAll(".score-terminal")];
    unitInputs.forEach((input, index) => {
      const value = excelValue(excelRow, [
        `unit test ${index + 1}`,
        `ut ${index + 1}`,
        `unit ${index + 1}`,
      ]);
      const normalized = String(value ?? "").trim();
      if (normalized !== "") input.value = normalized;
    });
    terminalInputs.forEach((input, index) => {
      const value = excelValue(excelRow, [
        `terminal ${index + 1}`,
        `term ${index + 1}`,
        `terminal exam ${index + 1}`,
      ]);
      const normalized = String(value ?? "").trim();
      if (normalized !== "") input.value = normalized;
    });
    const finalValue = excelValue(excelRow, ["final exam", "final", "final marks"]);
    const finalInput = row.querySelector(".score-final");
    const normalizedFinal = String(finalValue ?? "").trim();
    if (normalizedFinal !== "" && finalInput) finalInput.value = normalizedFinal;

    row.querySelectorAll(".marks-input").forEach(input => {
      validateAndClampMax(input);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    calculateDynamicRow(row);
    updated += 1;
    applied.push(marksImportDiagnostic(excelRow));
  }
  if (!updated) {
    const message = unmatched.length
      ? `No marks uploaded. Excel IDs did not match: ${unmatched.slice(0, 3).join(", ")}`
      : "No marks uploaded. Add Student ID values in the Excel file.";
    setStatus(message, true);
    throw new Error(message);
  }
  updateMarksSummary();
  const message = unmatched.length
    ? `${updated} student row(s) applied (${applied.slice(0, 3).join(", ")}); ${unmatched.length} row(s) did not match. Review and save.`
    : `${updated} student row(s) applied successfully. Review and click Save All Marks.`;
  setStatus(message, unmatched.length > 0);
  showAppToast(message);
}

let portalRedirecting = false;

function expirePortalSession() {
  if (portalRedirecting) return;
  portalRedirecting = true;
  sessionStorage.removeItem('authToken');
  sessionStorage.removeItem('loggedInUser');
  localStorage.removeItem('loggedInUser');
  document.body.inert = true;
  window.location.replace('/login/login.html');
}

function studentCourseLabel(classId) {
  return classes.find(item => item.id === String(classId))?.label || String(classId || '');
}

function mongoStudentToRosterRecord(student) {
  const match = /^Class (\d{1,2})$/.exec(student.course || '');
  const classId = match ? match[1] : student.course;
  return {
    id: student.studentId,
    _mongoId: student._id,
    full_name: student.name,
    email: student.email,
    phone: student.phone || '',
    class: classId,
    section: student.section || '',
    photo: student.photo || '',
    gender: student.gender || '',
    date_of_birth: student.date_of_birth || '',
    blood_group: student.blood_group || '',
    father_name: student.father_name || '',
    mother_name: student.mother_name || '',
    father_phone: student.father_phone || '',
    mother_phone: student.mother_phone || '',
    city: student.city || '',
    state: student.state || '',
    postal_code: student.postal_code || '',
    country: student.country || '',
    notes: student.notes || '',
    status: student.status || 'active',
    created_at: student.createdAt || ''
  };
}

function rosterRecordToMongoStudent(student, status = 'active') {
  return {
    studentId: String(student.id || '').trim(),
    name: String(student.full_name || '').trim(),
    email: String(student.email || '').trim().toLowerCase(),
    phone: student.phone || '',
    course: studentCourseLabel(student.class),
    section: student.section || '',
    photo: student.photo || '',
    gender: student.gender || '',
    date_of_birth: student.date_of_birth || '',
    blood_group: student.blood_group || '',
    father_name: student.father_name || '',
    mother_name: student.mother_name || '',
    father_phone: student.father_phone || '',
    mother_phone: student.mother_phone || '',
    city: student.city || '',
    state: student.state || '',
    postal_code: student.postal_code || '',
    country: student.country || '',
    notes: student.notes || '',
    status
  };
}

async function saveStudentToMongoDB(studentData) {
  const result = await requestStudentApi('/api/students', {
    method: 'POST',
    body: JSON.stringify(studentData)
  });
  return result.student;
}

async function updateStudentInMongoDB(id, studentData) {
  const result = await requestStudentApi(`/api/students/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(studentData)
  });
  return result.student;
}

async function syncStudentsFromMongoDB() {
  const data = await requestStudentApi('/api/students');
  const records = Array.isArray(data) ? data : data.students || [];
  const localStudents = loadAllStudents();
  const initialLocalById = new Map(localStudents.map(student => [String(student.id), student]));
  const localLeftStudents = loadLeftStudents();
  const remoteIds = new Set(records.map(student => String(student.studentId)));
  const remoteActive = [];
  const migrationFailures = [];

  records.forEach(student => {
    const rosterRecord = mongoStudentToRosterRecord(student);
    if (rosterRecord.status === 'leaved') {
      const existing = localStudents.find(item => String(item.id) === rosterRecord.id);
      const archived = localLeftStudents.some(item => String(item.id) === rosterRecord.id);
      if (existing && !archived) {
        localLeftStudents.push({ ...existing, left_at: student.updatedAt || new Date().toISOString() });
      }
    } else {
      remoteActive.push(rosterRecord);
    }
  });

  const activeIds = new Set(remoteActive.map(student => String(student.id)));
  const refreshedLeftStudents = localLeftStudents.filter(student =>
    !activeIds.has(String(student.id))
  );
  const localOnly = localStudents.filter(student =>
    !student._mongoId && !remoteIds.has(String(student.id))
  );

  for (const student of localOnly) {
    try {
      const saved = await saveStudentToMongoDB(rosterRecordToMongoStudent(student));
      remoteIds.add(String(saved.studentId));
      remoteActive.push(mongoStudentToRosterRecord(saved));
    } catch (error) {
      migrationFailures.push(error);
    }
  }

  const latestLocalStudents = loadAllStudents();
  const latestLocalById = new Map(latestLocalStudents.map(student => [String(student.id), student]));
  const latestRemoteActive = remoteActive.map(student => {
    const latestLocal = latestLocalById.get(String(student.id));
    const initialLocal = initialLocalById.get(String(student.id));
    return latestLocal && JSON.stringify(latestLocal) !== JSON.stringify(initialLocal)
      ? latestLocal
      : student;
  });
  const recordsNotMigrated = latestLocalStudents.filter(student =>
    !student._mongoId && !remoteIds.has(String(student.id))
  );
  saveAllStudents([...recordsNotMigrated, ...latestRemoteActive]);
  saveLeftStudents(refreshedLeftStudents);

  if (migrationFailures.length) {
    throw new Error(
      `${migrationFailures.length} existing browser-only student record(s) could not be copied to MongoDB. ${migrationFailures[0].message}`
    );
  }
}

async function syncStudentProfileFromMongoDB() {
  const data = await requestStudentApi('/api/auth/me');
  if (!data.student) {
    throw new Error('Your active student profile could not be found. Ask your campus administrator for help.');
  }
  const rosterRecord = mongoStudentToRosterRecord(data.student);
  const students = loadAllStudents().filter(student => String(student.id) !== String(rosterRecord.id));
  students.push(rosterRecord);
  saveAllStudents(students);
  return rosterRecord;
}

function loadPortalAccounts() {
  try { return JSON.parse(localStorage.getItem('students') || '[]').map(account => ({ ...account, role: account.role || 'admin' })); }
  catch (error) { return []; }
}

function savePortalAccounts(accounts) {
  localStorage.setItem('students', JSON.stringify(accounts));
}

let campusSettingsCache = (() => {
  try { return JSON.parse(localStorage.getItem('campus_settings_cache') || '{}'); }
  catch { return {}; }
})();
function loadCampusSettings() {
  return { ...campusSettingsCache };
}
function isCampusLogoDataUrl(value) {
  return typeof value === 'string' &&
    value.length <= 1_400_000 &&
    /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
}
function formatEstablishmentYear(value) {
  const year = Number(value);
  return /^\d{4}$/.test(String(value || '')) && year >= 1800 && year <= new Date().getFullYear()
    ? String(value)
    : '';
}
async function fetchCampusSettingsFromApi() {
  const token = sessionStorage.getItem('authToken');
  if (!token) throw new Error('Your session has expired. Please sign in again.');
  const response = await fetch('/api/campus-settings', {
    headers: { Authorization: `Bearer ${token}` }
  });
  const data = await response.json().catch(() => ({}));
  if (response.status === 401) { expirePortalSession(); throw new Error('Your session expired. Please sign in again.'); }
  if (!response.ok) throw new Error(data.message || 'Could not load campus settings.');
  campusSettingsCache = data.settings || {};
  try { localStorage.setItem('campus_settings_cache', JSON.stringify(campusSettingsCache)); } catch (error) { console.warn('Campus settings could not be cached locally:', error); }
  applyCampusSettings();
  return campusSettingsCache;
}

function applyCampusSettings() {
  const settings = loadCampusSettings();
  const name = settings.name || 'Students Record';
  const establishmentYear = formatEstablishmentYear(settings.establishmentYear);
  const schoolRange = `${establishmentYear ? `Established ${establishmentYear} · ` : ''}Nursery → Class 12`;
  const brandName = document.getElementById('campusBrandName');
  const establishmentInfo = document.getElementById('campusEstablishmentInfo');
  const logo = document.getElementById('campusLogoMark');
  const settingsBrandName = document.getElementById('settingsCampusName');
  const settingsBrandRange = document.getElementById('settingsCampusRange');
  const settingsBrandLogo = document.getElementById('settingsCampusLogo');
  if (brandName) brandName.textContent = name;
  if (establishmentInfo) establishmentInfo.textContent = schoolRange;
  if (settingsBrandName) settingsBrandName.textContent = name;
  if (settingsBrandRange) settingsBrandRange.textContent = schoolRange;
  if (logo) {
    logo.replaceChildren();
    if (isCampusLogoDataUrl(settings.logoData)) {
      const image = document.createElement('img');
      image.src = settings.logoData;
      image.alt = `${name} logo`;
      logo.appendChild(image);
      logo.classList.add('has-campus-logo');
    } else {
      logo.textContent = name.trim().slice(0, 1).toUpperCase() || 'S';
      logo.classList.remove('has-campus-logo');
    }
  }
  if (settingsBrandLogo) {
    settingsBrandLogo.replaceChildren();
    if (isCampusLogoDataUrl(settings.logoData)) {
      const image = document.createElement('img');
      image.src = settings.logoData;
      image.alt = '';
      settingsBrandLogo.appendChild(image);
    } else {
      settingsBrandLogo.textContent = name.trim().slice(0, 1).toUpperCase() || 'S';
    }
  }
  const publicCard = document.getElementById('campusPublicCard');
  const publicName = document.getElementById('campusPublicName');
  const publicTagline = document.getElementById('campusPublicTagline');
  const publicWelcome = document.getElementById('campusPublicWelcome');
  const publicLogo = document.getElementById('campusPublicLogo');
  if (publicCard) {
    const hasCampusProfile = Object.entries(settings).some(([key, value]) => key !== 'logoData' && String(value || '').trim());
    publicCard.hidden = !hasCampusProfile;
    if (publicName) publicName.textContent = settings.name || 'Campus profile';
    if (publicTagline) publicTagline.textContent = settings.tagline || (establishmentYear ? `Established ${establishmentYear}` : '');
    if (publicWelcome) { publicWelcome.textContent = settings.portalWelcome || ''; publicWelcome.hidden = !settings.portalWelcome; }
    if (publicLogo) {
      publicLogo.replaceChildren();
      if (isCampusLogoDataUrl(settings.logoData)) { const image = document.createElement('img'); image.src = settings.logoData; image.alt = ''; publicLogo.appendChild(image); }
      else publicLogo.textContent = (settings.name || 'C').trim().charAt(0).toUpperCase();
    }
    const setPublic = (id, value, prefix = '') => {
      const element = document.getElementById(id);
      if (!element) return;
      element.textContent = value ? `${prefix}${value}` : '';
      element.hidden = !value;
    };
    setPublic('campusPublicYear', establishmentYear, 'Established ');
    setPublic('campusPublicPrincipal', settings.principal, 'Head: ');
    setPublic('campusPublicAddress', settings.address);
    setPublic('campusPublicHours', settings.hours, 'Hours: ');
    const setPublicLink = (id, value, href, label) => {
      const link = document.getElementById(id);
      if (!link) return;
      link.textContent = value ? `${label}${value}` : '';
      link.hidden = !value;
      if (value) link.href = href;
    };
    setPublicLink('campusPublicEmail', settings.email, `mailto:${settings.email}`, 'Campus email: ');
    setPublicLink('campusPublicPhone', settings.phone, `tel:${String(settings.phone).replace(/[^+\d]/g, '')}`, 'Call: ');
    setPublicLink('campusPublicSupportEmail', settings.supportEmail, `mailto:${settings.supportEmail}`, 'Student support: ');
    setPublicLink('campusPublicSupportPhone', settings.supportPhone, `tel:${String(settings.supportPhone).replace(/[^+\d]/g, '')}`, 'Support phone: ');
    const website = document.getElementById('campusPublicWebsite');
    const safeWebsite = settings.website ? safeClassUrl(settings.website) : '#';
    if (website) { website.textContent = settings.website ? `Website: ${settings.website}` : ''; website.hidden = !settings.website || safeWebsite === '#'; if (!website.hidden) website.href = safeWebsite; }
  }
  document.title = `${name} | Student Records`;
}

function showSettingsModal(modal, show) {
  if (!modal) return;
  modal.classList.toggle('show', show);
  modal.setAttribute('aria-hidden', String(!show));
}

function renderCampusLogoPreview(dataUrl) {
  campusLogoPreview.replaceChildren();
  if (!dataUrl) { campusLogoPreview.hidden = true; return; }
  const image = document.createElement('img');
  image.src = dataUrl;
  image.alt = 'Campus logo preview';
  campusLogoPreview.appendChild(image);
  campusLogoPreview.hidden = false;
}

function renderAdminProfilePhoto(dataUrl, fallback = 'A') {
  const preview = document.getElementById('adminProfilePhotoPreview');
  if (!preview) return;
  preview.replaceChildren();
  if (dataUrl) {
    const image = document.createElement('img');
    image.src = dataUrl;
    image.alt = 'Admin profile photo preview';
    preview.appendChild(image);
  } else preview.textContent = fallback;
  document.getElementById('removeAdminProfilePhoto').hidden = !dataUrl;
}

function getLinkedStudentProfile(user = getPortalUser()) {
  if (!user || user.role !== 'student') return null;
  return loadAllStudents().find(student => user.studentId
    ? String(student.id) === String(user.studentId)
    : String(student.email || '').toLowerCase() === String(user.email || '').toLowerCase()) || null;
}

function renderProfileIdentity() {
  const user = getPortalUser();
  if (!user) return;
  const linkedStudent = getLinkedStudentProfile(user);
  const role = user.role === 'teacher' ? 'Teacher Portal' : user.role === 'student' ? 'Student Portal' : 'Admin Portal';
  const firstName = String(user.name || user.email || 'Profile').trim().split(/\s+/)[0];
  document.getElementById('profileButtonName').textContent = firstName;
  document.getElementById('profileButtonRole').textContent = role;
  document.getElementById('userGreeting').textContent = user.name || firstName;
  document.getElementById('userRole').textContent = role;
  const avatar = document.getElementById('profileAvatar');
  avatar.replaceChildren();
  const photo = user.profilePhoto || linkedStudent?.photo || '';
  if (photo) {
    const image = document.createElement('img');
    image.src = photo;
    image.alt = '';
    avatar.appendChild(image);
  } else avatar.textContent = String(user.name || user.email || 'U').trim().charAt(0).toUpperCase();
}

function initAdminSettings() {
  const admin = getPortalUser();
  const isAdmin = admin?.role === 'admin';
  adminProfileButton.hidden = false;
  adminSettingsButton.hidden = !isAdmin;
  changeAdminPasswordButton.hidden = false;
  renderProfileIdentity();

  profileMenuButton.addEventListener('click', () => {
    const isOpen = profileMenuButton.getAttribute('aria-expanded') === 'true';
    profileMenuButton.setAttribute('aria-expanded', String(!isOpen));
    profileDropdown.hidden = isOpen;
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('#profileMenu')) {
      profileDropdown.hidden = true;
      profileMenuButton.setAttribute('aria-expanded', 'false');
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      profileDropdown.hidden = true;
      profileMenuButton.setAttribute('aria-expanded', 'false');
    }
  });
  profileDropdown.addEventListener('click', event => {
    if (event.target.closest('button')) {
      profileDropdown.hidden = true;
      profileMenuButton.setAttribute('aria-expanded', 'false');
    }
  });

  adminProfileButton.addEventListener('click', () => {
    const user = getPortalUser();
    if (!user) return;
    const linkedStudent = getLinkedStudentProfile(user);
    const isStudent = user.role === 'student' && Boolean(linkedStudent);
    document.getElementById('adminProfileTitle').textContent = 'My profile';
    document.getElementById('staffProfileFields').hidden = isStudent;
    document.getElementById('studentProfileFields').hidden = !isStudent;
    document.getElementById('adminProfileName').value = user.name || '';
    document.getElementById('adminProfileEmail').value = user.email || '';
    document.getElementById('adminProfilePhone').value = user.phone || linkedStudent?.phone || '';
    document.getElementById('adminProfileTitleField').value = user.title || '';
    document.getElementById('adminProfileDepartment').value = user.department || '';
    document.getElementById('adminProfileOffice').value = user.office || '';
    if (linkedStudent) {
      document.getElementById('myProfileStudentId').value = linkedStudent.id || '';
      document.getElementById('myProfileStudentClass').value = classes.find(item => item.id === linkedStudent.class)?.label || linkedStudent.class || '';
      document.getElementById('myProfileDob').value = linkedStudent.date_of_birth || '';
      document.getElementById('myProfileGender').value = linkedStudent.gender || '';
      document.getElementById('myProfileBlood').value = linkedStudent.blood_group || '';
      document.getElementById('myProfileFather').value = linkedStudent.father_name || '';
      document.getElementById('myProfileFatherPhone').value = linkedStudent.father_phone || '';
      document.getElementById('myProfileMother').value = linkedStudent.mother_name || '';
      document.getElementById('myProfileMotherPhone').value = linkedStudent.mother_phone || '';
      document.getElementById('myProfileCity').value = linkedStudent.city || '';
      document.getElementById('myProfileState').value = linkedStudent.state || '';
      document.getElementById('myProfilePostal').value = linkedStudent.postal_code || '';
      document.getElementById('myProfileCountry').value = linkedStudent.country || '';
      document.getElementById('myProfileNotes').value = linkedStudent.notes || '';
    }
    document.getElementById('adminProfileMessage').textContent = '';
    document.getElementById('adminProfilePhotoInput').value = '';
    const photo = user.profilePhoto || linkedStudent?.photo || '';
    document.getElementById('adminProfilePhotoData').value = photo;
    renderAdminProfilePhoto(photo, String(user.name || 'A').trim().charAt(0).toUpperCase());
    showSettingsModal(adminProfileModal, true);
  });
  adminSettingsButton.addEventListener('click', () => {
    if (getPortalUser()?.role !== 'admin') return;
    renderSidebarModule('settings');
  });
  const adminPasswordModal = document.getElementById('adminPasswordModal');
  const openPasswordModal = () => {
    if (!getPortalUser()) return;
    document.getElementById('adminPasswordForm').reset();
    document.getElementById('adminPasswordMessage').textContent = '';
    showSettingsModal(adminPasswordModal, true);
  };
  changeAdminPasswordButton.addEventListener('click', openPasswordModal);

  const closeProfile = () => showSettingsModal(adminProfileModal, false);
  const closeSettings = () => showSettingsModal(adminSettingsModal, false);
  const closePassword = () => showSettingsModal(adminPasswordModal, false);
  document.getElementById('closeAdminProfile').addEventListener('click', closeProfile);
  document.getElementById('cancelAdminProfile').addEventListener('click', closeProfile);
  document.getElementById('closeAdminSettings').addEventListener('click', closeSettings);
  document.getElementById('cancelAdminSettings').addEventListener('click', closeSettings);
  document.getElementById('closeAdminPassword').addEventListener('click', closePassword);
  document.getElementById('cancelAdminPassword').addEventListener('click', closePassword);
  [adminProfileModal, adminSettingsModal, adminPasswordModal].forEach(modal => modal.addEventListener('click', event => { if (event.target === modal) showSettingsModal(modal, false); }));

  document.getElementById('adminPasswordForm').addEventListener('submit', async event => {
    event.preventDefault();
    if (logoReadPending) {
      status.textContent = 'Wait for the selected logo preview to finish loading before saving.';
      status.classList.add('error');
      return;
    }
    const currentUser = getPortalUser();
    const token = sessionStorage.getItem('authToken');
    const currentPassword = document.getElementById('adminPasswordCurrent').value;
    const newPassword = document.getElementById('adminPasswordNew').value;
    const confirmation = document.getElementById('adminPasswordConfirm').value;
    const message = document.getElementById('adminPasswordMessage');

    if (!currentUser || !token) {
      message.textContent = 'Your session has expired. Please sign in again.';
      return;
    }
    if (newPassword.length < 12) {
      message.textContent = 'Choose a password with at least 12 characters.';
      return;
    }
    if (newPassword !== confirmation) {
      message.textContent = 'The new passwords do not match.';
      return;
    }

    message.textContent = 'Updating password...';
    try {
      const response = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Could not change password.');

      message.textContent = data.message || 'Password changed successfully.';
      document.getElementById('adminPasswordForm').reset();
      setTimeout(() => {
        sessionStorage.removeItem('authToken');
        sessionStorage.removeItem('loggedInUser');
        localStorage.removeItem('loggedInUser');
        window.location.replace('/login/login.html');
      }, 900);
    } catch (error) {
      message.textContent = error.message || 'Unable to connect to the server.';
    }
  });

  const profilePhotoInput = document.getElementById('adminProfilePhotoInput');
  profilePhotoInput.addEventListener('change', () => {
    const file = profilePhotoInput.files?.[0];
    if (!file) return;
    const message = document.getElementById('adminProfileMessage');
    if (file.size > 1024 * 1024) { profilePhotoInput.value = ''; message.textContent = 'Choose a profile image smaller than 1 MB.'; return; }
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) { profilePhotoInput.value = ''; message.textContent = 'Choose a PNG, JPG, or WebP image.'; return; }
    const reader = new FileReader();
    reader.addEventListener('load', () => {
      const photo = String(reader.result || '');
      document.getElementById('adminProfilePhotoData').value = photo;
      renderAdminProfilePhoto(photo);
      message.textContent = '';
    });
    reader.readAsDataURL(file);
  });
  document.getElementById('removeAdminProfilePhoto').addEventListener('click', () => {
    document.getElementById('adminProfilePhotoData').value = '';
    profilePhotoInput.value = '';
    renderAdminProfilePhoto('', String(getPortalUser()?.name || 'A').trim().charAt(0).toUpperCase());
  });

  document.getElementById('adminProfileForm').addEventListener('submit', async event => {
    event.preventDefault();
    const currentUser = getPortalUser();
    const token = sessionStorage.getItem('authToken');
    const message = document.getElementById('adminProfileMessage');
    if (!currentUser) {
      message.textContent = 'Your session has expired. Please sign in again.';
      return;
    }

    const name = document.getElementById('adminProfileName').value.trim();
    const email = document.getElementById('adminProfileEmail').value.trim().toLowerCase();
    const phone = document.getElementById('adminProfilePhone').value.trim();
    const title = document.getElementById('adminProfileTitleField').value.trim();
    const department = document.getElementById('adminProfileDepartment').value.trim();
    const office = document.getElementById('adminProfileOffice').value.trim();
    const profilePhoto = document.getElementById('adminProfilePhotoData').value;

    if (!name || !email) {
      message.textContent = 'Name and email are required.';
      return;
    }

    // Student-specific demographic fields remain in the existing local student record.
    let studentProfile = null;
    if (currentUser.role === 'student') {
      const allStudents = loadAllStudents();
      const studentIndex = allStudents.findIndex(student => isStudentProfileForUser(student, currentUser));
      if (studentIndex < 0) {
        message.textContent = 'Your student record could not be found. Contact campus administration.';
        return;
      }
      studentProfile = {
        ...allStudents[studentIndex], full_name: name, email, phone,
        date_of_birth: document.getElementById('myProfileDob').value,
        gender: document.getElementById('myProfileGender').value.trim(),
        blood_group: document.getElementById('myProfileBlood').value.trim(),
        father_name: document.getElementById('myProfileFather').value.trim(),
        father_phone: document.getElementById('myProfileFatherPhone').value.trim(),
        mother_name: document.getElementById('myProfileMother').value.trim(),
        mother_phone: document.getElementById('myProfileMotherPhone').value.trim(),
        city: document.getElementById('myProfileCity').value.trim(),
        state: document.getElementById('myProfileState').value.trim(),
        postal_code: document.getElementById('myProfilePostal').value.trim(),
        country: document.getElementById('myProfileCountry').value.trim(),
        notes: document.getElementById('myProfileNotes').value.trim(), photo: profilePhoto
      };
      allStudents[studentIndex] = studentProfile;
      saveAllStudents(allStudents);
      const updatedStudentUser = { ...currentUser, name, email, phone, profilePhoto };
      sessionStorage.setItem('loggedInUser', JSON.stringify(updatedStudentUser));
    } else {
      if (!token) {
        message.textContent = 'Your session has expired. Please sign in again.';
        return;
      }
      message.textContent = 'Saving profile...';
      try {
        const response = await fetch('/api/auth/me', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ name, email, phone, title, department, office, profilePhoto })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Could not update profile.');
        sessionStorage.setItem('loggedInUser', JSON.stringify(data.user));
      } catch (error) {
        message.textContent = error.message || 'Unable to connect to the server.';
        return;
      }
    }

    renderProfileIdentity();
    const welcomeTitle = document.getElementById('welcomeTitle');
    if (welcomeTitle) welcomeTitle.textContent = `Welcome, ${name.split(/\s+/)[0]}`;
    if (studentProfile && classDashboard?.dataset.currentClass) showClassDashboard(classDashboard.dataset.currentClass);
    renderCards(globalSearch?.value || '');
    message.textContent = 'Your profile was updated successfully.';
    setTimeout(closeProfile, 700);
  });

  campusLogoInput.addEventListener('change', () => {
    const file = campusLogoInput.files?.[0];
    if (!file) return;
    const message = document.getElementById('campusSettingsMessage');
    if (file.size > 1024 * 1024) { campusLogoInput.value = ''; message.textContent = 'Choose a logo image smaller than 1 MB.'; return; }
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) { campusLogoInput.value = ''; message.textContent = 'Choose a PNG, JPG, or WebP image.'; return; }
    const reader = new FileReader();
    reader.addEventListener('load', () => renderCampusLogoPreview(String(reader.result || '')));
    reader.readAsDataURL(file);
  });
  document.getElementById('campusSettingsForm')?.addEventListener('submit', event => {
    event.preventDefault();
    renderSidebarModule('settings');
  });

}

async function renderPortalAccounts() {
  if (!portalAccountList) return;
  const legacyAccounts = loadPortalAccounts();
  const migrated = new Set();
  const migrationErrors = [];
  for (const account of legacyAccounts) {
    if (typeof account.password !== 'string') continue;
    try {
      if (account.role === 'student' && account.studentId) {
        await requestStudentApi('/api/auth/student-accounts', {
          method: 'POST', body: JSON.stringify({ studentId: String(account.studentId), password: account.password })
        });
        migrated.add(`student:${account.studentId}`);
      } else if (account.role === 'teacher' && account.name && account.email) {
        await requestStudentApi('/api/auth/teacher-accounts', {
          method: 'POST', body: JSON.stringify({ name: account.name, email: account.email, password: account.password })
        });
        migrated.add(`teacher:${String(account.email).toLowerCase()}`);
      }
    } catch (error) {
      migrationErrors.push(`${account.email || account.studentId}: ${error.message}`);
    }
  }
  if (migrated.size) savePortalAccounts(loadPortalAccounts().filter(account =>
    !migrated.has(`${account.role}:${account.role === 'student' ? account.studentId : String(account.email || '').toLowerCase()}`)
  ));
  if (migrationErrors.length) {
    portalAccountMessage.textContent = `Some previous portal accounts need attention: ${migrationErrors.join('; ')}`;
  } else if (migrated.size) {
    portalAccountMessage.textContent = 'Previous credentials were moved to secure MongoDB storage.';
  }
  try {
    const [studentData, teacherData] = await Promise.all([
      requestStudentApi('/api/auth/student-accounts'),
      requestStudentApi('/api/auth/teacher-accounts')
    ]);
    const studentAccounts = (studentData.accounts || []).sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
    const teacherAccounts = (teacherData.accounts || []).sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
    const renderAccount = account => {
      const key = account.role === 'student' ? account.studentId : account.email;
      const roleLabel = account.role === 'student' ? 'Student' : 'Teacher';
      const caption = account.role === 'student' ? `Student ID: ${escapeClassText(account.studentId || '—')}` : escapeClassText(account.email || '');
      const changed = account.passwordChangedAt ? new Date(account.passwordChangedAt).toLocaleDateString() : 'Date unavailable';
      const accountStatus = account.accountStatus || 'active';
      return `<li class="portal-account-item"><div><strong>${escapeClassText(account.name || 'Campus user')} · ${roleLabel}</strong><small>${caption}</small><small>Password last changed: ${escapeClassText(changed)} · Account ${escapeClassText(accountStatus)}</small></div><div class="portal-account-actions"><button type="button" class="portal-account-edit" data-edit-portal-account="${escapeClassText(key || '')}" data-account-role="${account.role}">Edit password</button>${account.role === 'student' ? `<button type="button" data-toggle-student-account="${escapeClassText(key || '')}" data-next-status="${accountStatus === 'inactive' ? 'active' : 'inactive'}">${accountStatus === 'inactive' ? 'Activate' : 'Deactivate'}</button>` : `<button type="button" data-toggle-teacher-account="${escapeClassText(account._id)}" data-next-status="${accountStatus === 'inactive' ? 'active' : 'inactive'}">${accountStatus === 'inactive' ? 'Activate' : 'Deactivate'}</button>`}</div></li>`;
    };
    const studentList = document.getElementById('portalStudentAccountList');
    const teacherList = document.getElementById('portalTeacherAccountList');
    studentList.innerHTML = studentAccounts.length
      ? studentAccounts.map(renderAccount).join('')
      : '<li class="portal-account-empty">No student accounts issued.</li>';
    teacherList.innerHTML = teacherAccounts.length
      ? teacherAccounts.map(renderAccount).join('')
      : '<li class="portal-account-empty">No teacher accounts issued.</li>';
  } catch (error) {
    portalAccountMessage.textContent = error.message || 'Could not load portal accounts.';
    document.getElementById('portalStudentAccountList').innerHTML = '<li class="portal-account-empty">Unable to load student credentials.</li>';
    document.getElementById('portalTeacherAccountList').innerHTML = '<li class="portal-account-empty">Unable to load teacher credentials.</li>';
  }
}

function populatePortalStudentProfiles() {
  if (!portalStudentProfile) return;
  const previous = portalStudentProfile.value;
  const profiles = loadAllStudents().slice().sort((a, b) => String(a.full_name || '').localeCompare(String(b.full_name || '')));
  portalStudentProfile.innerHTML = '<option value="">Choose an enrolled student</option>' + profiles.map(student => {
    const className = classes.find(item => item.id === student.class)?.label || student.class || 'Class not set';
    return `<option value="${escapeClassText(student.id)}">${escapeClassText(student.full_name || 'Student')} · ${escapeClassText(student.id || 'No ID')} · ${escapeClassText(className)}</option>`;
  }).join('');
  if (profiles.some(student => String(student.id) === previous)) portalStudentProfile.value = previous;
}

function setPortalAccountType() {
  const isStudent = portalAccountType.value === 'student';
  portalStudentFields.hidden = !isStudent;
  portalStaffFields.hidden = isStudent;
  portalStudentProfile.required = isStudent;
  document.getElementById('portalStaffName').required = !isStudent;
  document.getElementById('portalStaffEmail').required = !isStudent;
}

function openPortalAccounts() {
  if (getPortalUser()?.role !== 'admin' || !portalAccountsModal) return;
  portalAccountMessage.textContent = '';
  portalAccountForm.reset();
  portalAccountOriginalEmail = '';
  document.getElementById('portalAccountPasswordLabel').textContent = 'Set password';
  document.getElementById('portalAccountSubmit').textContent = 'Save credentials';
  document.getElementById('cancelPortalAccountEdit').hidden = true;
  portalAccountType.value = 'student';
  populatePortalStudentProfiles();
  setPortalAccountType();
  void renderPortalAccounts();
  portalAccountsModal.classList.add('show');
  portalAccountsModal.setAttribute('aria-hidden', 'false');
}

function closePortalAccounts() {
  if (!portalAccountsModal) return;
  portalAccountsModal.classList.remove('show');
  portalAccountsModal.setAttribute('aria-hidden', 'true');
}

function initPortalAccountTools() {
  if (!portalAccountsModal) return;
  if (managePortalAccountsBtn) {
    managePortalAccountsBtn.hidden = getPortalUser()?.role !== 'admin';
    managePortalAccountsBtn.addEventListener('click', openPortalAccounts);
  }
  portalAccountType.addEventListener('change', setPortalAccountType);
  document.getElementById('cancelPortalAccountEdit').addEventListener('click', () => {
    portalAccountForm.reset();
    portalAccountOriginalEmail = '';
    document.getElementById('portalAccountPasswordLabel').textContent = 'Set password';
    document.getElementById('portalAccountSubmit').textContent = 'Save credentials';
    portalAccountType.value = 'student';
    populatePortalStudentProfiles();
    setPortalAccountType();
    document.getElementById('cancelPortalAccountEdit').hidden = true;
    portalAccountMessage.textContent = 'Account selection cleared.';
  });
  closePortalAccountsBtn.addEventListener('click', closePortalAccounts);
  portalAccountsDoneBtn.addEventListener('click', closePortalAccounts);
  portalAccountsModal.addEventListener('click', event => { if (event.target === portalAccountsModal) closePortalAccounts(); });
  portalAccountForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (getPortalUser()?.role !== 'admin') return;
    const role = portalAccountType.value;
    const password = document.getElementById('portalAccountPassword').value;
    if (password.length < 12) { portalAccountMessage.textContent = 'Set a password with at least 12 characters.'; return; }

    if (role === 'student') {
      const profile = loadAllStudents().find(item => String(item.id) === String(portalStudentProfile.value));
      if (!profile) { portalAccountMessage.textContent = 'Choose an enrolled student first.'; return; }
      try {
        const data = await requestStudentApi('/api/auth/student-accounts', {
          method: 'POST',
          body: JSON.stringify({ studentId: String(profile.id), password })
        });
        const legacyAccounts = loadPortalAccounts().filter(account =>
          !(account.role === 'student' && String(account.studentId) === String(profile.id))
        );
        savePortalAccounts(legacyAccounts);
        document.getElementById('portalAccountPassword').value = '';
        portalAccountOriginalEmail = '';
        document.getElementById('portalAccountPasswordLabel').textContent = 'Set password';
        document.getElementById('portalAccountSubmit').textContent = 'Save credentials';
        document.getElementById('cancelPortalAccountEdit').hidden = true;
        portalAccountMessage.textContent = data.message || `Student ID ${profile.id} credentials saved.`;
        await renderPortalAccounts();
      } catch (error) {
        portalAccountMessage.textContent = error.message || 'Could not save student portal credentials.';
      }
      return;
    }

    const account = { name: document.getElementById('portalStaffName').value.trim(), email: document.getElementById('portalStaffEmail').value.trim().toLowerCase(), password, originalEmail: portalAccountOriginalEmail };
    try {
      const data = await requestStudentApi('/api/auth/teacher-accounts', { method: 'POST', body: JSON.stringify(account) });
      savePortalAccounts(loadPortalAccounts().filter(item => !(item.role === 'teacher' && String(item.email || '').toLowerCase() === account.email)));
      document.getElementById('portalAccountPassword').value = '';
      portalAccountOriginalEmail = '';
      document.getElementById('portalAccountPasswordLabel').textContent = 'Set password';
      document.getElementById('portalAccountSubmit').textContent = 'Save credentials';
      document.getElementById('cancelPortalAccountEdit').hidden = true;
      portalAccountMessage.textContent = data.message || `${account.email} credentials saved.`;
      await renderPortalAccounts();
    } catch (error) {
      portalAccountMessage.textContent = error.message || 'Could not save teacher portal credentials.';
    }
  });
  portalAccountList.addEventListener('click', async event => {
    const editButton = event.target.closest('[data-edit-portal-account]');
    if (editButton && getPortalUser()?.role === 'admin') {
      const role = editButton.dataset.accountRole;
      const key = editButton.dataset.editPortalAccount;
      document.getElementById('portalAccountPasswordLabel').textContent = 'New password';
      document.getElementById('portalAccountSubmit').textContent = 'Save new password';
      portalAccountType.value = role;
      setPortalAccountType();
      if (role === 'student') {
        portalAccountOriginalEmail = '';
        populatePortalStudentProfiles();
        portalStudentProfile.value = key;
      } else {
        portalAccountOriginalEmail = key;
        const account = loadPortalAccounts().find(item => item.role === 'teacher' && String(item.email || '').toLowerCase() === key.toLowerCase());
        const remoteAccounts = await requestStudentApi('/api/auth/teacher-accounts').catch(() => ({ accounts: [] }));
        const teacher = (remoteAccounts.accounts || []).find(item => String(item.email || '').toLowerCase() === key.toLowerCase());
        document.getElementById('portalStaffName').value = teacher?.name || account?.name || '';
        document.getElementById('portalStaffEmail').value = teacher?.email || key;
      }
      document.getElementById('portalAccountPassword').value = '';
      document.getElementById('portalAccountPassword').focus();
      document.getElementById('cancelPortalAccountEdit').hidden = false;
      portalAccountMessage.textContent = `Enter a new password for this ${role} account. It will change only after you select Save new password.`;
      document.getElementById('portalAccountPassword').scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const button = event.target.closest('[data-toggle-teacher-account]');
    if (!button || getPortalUser()?.role !== 'admin') return;
    const key = button.dataset.toggleTeacherAccount;
    button.disabled = true;
    try {
      const data = await requestStudentApi(`/api/auth/teacher-accounts/${encodeURIComponent(key)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: button.dataset.nextStatus })
      });
      portalAccountMessage.textContent = data.message;
      await renderPortalAccounts();
    } catch (error) {
      button.disabled = false;
      portalAccountMessage.textContent = error.message || 'Could not deactivate teacher portal access.';
    }
  });
  portalAccountList.addEventListener('click', async event => {
    const button = event.target.closest('[data-toggle-student-account]');
    if (!button || getPortalUser()?.role !== 'admin') return;
    button.disabled = true;
    try {
      const result = await requestStudentApi(`/api/auth/student-accounts/${encodeURIComponent(button.dataset.toggleStudentAccount)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: button.dataset.nextStatus })
      });
      portalAccountMessage.textContent = result.message;
      await renderPortalAccounts();
    } catch (error) {
      button.disabled = false;
      portalAccountMessage.textContent = error.message || 'Could not update student portal access.';
    }
  });
}

function loadLeftStudents() {
  try { return JSON.parse(localStorage.getItem('school_left_students') || '[]'); }
  catch (e) { return []; }
}

function saveLeftStudents(arr) {
  localStorage.setItem('school_left_students', JSON.stringify(arr));
  void persistCampusData('school_left_students', arr);
}

const campusDataKeys = [
  'attendanceRecords', 'school_subjects', 'school_marks', 'school_assignments',
  'school_class_notices', 'school_timetable', 'school_class_calendar',
  'school_class_fees', 'school_assessments', 'school_assessment_scores',
  'school_class_behaviour', 'school_class_resources', 'school_parent_contacts',
  'school_left_students'
];
const campusDataSaveTimers = new Map();

function localCampusDataValue(key) {
  const fallback = key === 'school_subjects' || key === 'school_marks' ? {} : [];
  try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); }
  catch { return fallback; }
}

function renameLocalSectionRecords(classId, oldSection, newSection) {
  const subjects = localCampusDataValue('school_subjects');
  const oldSubjectKey = `${classId}::${oldSection}`;
  const newSubjectKey = `${classId}::${newSection}`;
  if (Object.prototype.hasOwnProperty.call(subjects, oldSubjectKey) && !Object.prototype.hasOwnProperty.call(subjects, newSubjectKey)) {
    subjects[newSubjectKey] = subjects[oldSubjectKey];
    delete subjects[oldSubjectKey];
  }
  localStorage.setItem('school_subjects', JSON.stringify(subjects));
  persistCampusData('school_subjects', subjects);

  const marks = localCampusDataValue('school_marks');
  const oldPrefix = `${classId}::${oldSection}::`;
  for (const key of Object.keys(marks)) {
    if (!key.startsWith(oldPrefix)) continue;
    const newKey = `${classId}::${newSection}::${key.slice(oldPrefix.length)}`;
    if (!Object.prototype.hasOwnProperty.call(marks, newKey)) {
      marks[newKey] = marks[key];
      delete marks[key];
    }
  }
  localStorage.setItem('school_marks', JSON.stringify(marks));
  persistCampusData('school_marks', marks);

  const attendance = localCampusDataValue('attendanceRecords');
  if (Array.isArray(attendance)) {
    attendance.forEach(record => {
      if (record.className === classId && (record.section || 'A') === oldSection) record.section = newSection;
    });
    localStorage.setItem('attendanceRecords', JSON.stringify(attendance));
    persistCampusData('attendanceRecords', attendance);
  }
}

function persistCampusData(key, value) {
  if (!campusDataKeys.includes(key) || getPortalUser()?.role === 'student') return;
  clearTimeout(campusDataSaveTimers.get(key));
  campusDataSaveTimers.set(key, setTimeout(async () => {
    try {
      await requestStudentApi(`/api/campus-data/${encodeURIComponent(key)}`, {
        method: 'PUT', body: JSON.stringify({ value })
      });
    } catch (error) {
      console.error(`Unable to save ${key} to MongoDB:`, error);
      showAppToast(error.message || 'Unable to save campus records to MongoDB.');
    }
  }, 350));
}

async function persistCampusDataNow(key, value) {
  if (!campusDataKeys.includes(key) || getPortalUser()?.role === 'student') return;
  clearTimeout(campusDataSaveTimers.get(key));
  campusDataSaveTimers.delete(key);
  await requestStudentApi(`/api/campus-data/${encodeURIComponent(key)}`, {
    method: 'PUT', body: JSON.stringify({ value })
  });
}

async function syncCampusDataFromMongoDB() {
  const { records = [] } = await requestStudentApi('/api/campus-data');
  const remoteByKey = new Map(records.map(record => [record.key, record.value]));
  const isStaff = ['admin', 'teacher'].includes(getPortalUser()?.role);
  const missingRecords = [];
  for (const key of campusDataKeys) {
    if (remoteByKey.has(key)) {
      localStorage.setItem(key, JSON.stringify(remoteByKey.get(key)));
    } else if (isStaff) {
      const value = localCampusDataValue(key);
      missingRecords.push(requestStudentApi(`/api/campus-data/${encodeURIComponent(key)}`, {
        method: 'PUT', body: JSON.stringify({ value })
      }));
    } else {
      localStorage.setItem(key, JSON.stringify(key === 'school_subjects' || key === 'school_marks' ? {} : []));
    }
  }
  if (missingRecords.length) await Promise.all(missingRecords);
}

function loadAttendance() {
  try { return JSON.parse(localStorage.getItem("attendanceRecords") || '[]'); }
  catch (e) { return []; }
}

function saveAttendanceData(records) {
  localStorage.setItem("attendanceRecords", JSON.stringify(records));
  void persistCampusData('attendanceRecords', records);
}

function loadSubjects() {
  try { return JSON.parse(localStorage.getItem('school_subjects') || '{}'); }
  catch (e) { return {}; }
}

function saveSubjects(obj) {
  localStorage.setItem('school_subjects', JSON.stringify(obj));
  void persistCampusData('school_subjects', obj);
}

function loadMarks() {
  try { return JSON.parse(localStorage.getItem('school_marks') || '{}'); }
  catch (e) { return {}; }
}

function saveMarks(obj) {
  localStorage.setItem('school_marks', JSON.stringify(obj));
  void persistCampusData('school_marks', obj);
}

function parseMarksStorageKey(key) {
  const scoped = String(key).split('::');
  if (scoped.length >= 3) return { classId: scoped[0], section: scoped[1], subject: scoped.slice(2).join('::') };
  const legacySeparator = String(key).indexOf('_');
  return legacySeparator < 0
    ? { classId: String(key), section: 'A', subject: '' }
    : { classId: String(key).slice(0, legacySeparator), section: 'A', subject: String(key).slice(legacySeparator + 1) };
}

function getScopedMarksRecord(allMarks, classId, section, subject) {
  return allMarks[`${classId}::${section}::${subject}`] || allMarks[`${classId}_${subject}`] || null;
}

// ID Generator (Year-linked)
function generateStudentId(classId) {
  const currentYear = new Date().getFullYear();
  const code = classCodeMap[classId] || classId.toLowerCase().slice(0, 2);
  const prefix = `${currentYear}${code}`;

  const allActive = loadAllStudents();
  const allLeft = loadLeftStudents();
  const combined = [...allActive, ...allLeft];

  const matching = combined.filter(s => String(s.id).startsWith(prefix));

  if (matching.length === 0) {
    return `${prefix}1`;
  }

  const highestNumber = matching.reduce((max, student) => {
    const numPart = parseInt(String(student.id).replace(prefix, ''), 10) || 0;
    return numPart > max ? numPart : max;
  }, 0);

  return `${prefix}${highestNumber + 1}`;
}

function renderProgressDashboard(students = loadAllStudents()) {
  const user = getPortalUser();
  if (!user) return;

  const ownStudent = user.role === 'student'
    ? students.find(student => isStudentProfileForUser(student, user))
    : null;
  const scopedStudents = ownStudent ? students.filter(student => String(student.id) === String(ownStudent.id)) : students;
  const scopedClasses = ownStudent
    ? classes.filter(item => item.id === ownStudent.class)
    : classes;
  const classIds = new Set(scopedClasses.map(item => item.id));
  const attendanceRecords = loadAttendance().filter(record => classIds.has(record.className));
  const attendanceEntries = attendanceRecords.flatMap(record =>
    (record.students || []).filter(entry =>
      !ownStudent || String(entry.studentId) === String(ownStudent.id)
    )
  );
  const presentCount = attendanceEntries.filter(entry => entry.status === 'Present').length;
  const markedCount = attendanceEntries.filter(entry => ['Present', 'Absent'].includes(entry.status)).length;
  const attendanceRate = markedCount ? Math.round(presentCount / markedCount * 100) : null;

  let marksEarned = 0;
  let marksPossible = 0;
  const allMarks = loadMarks();
  Object.entries(allMarks).forEach(([key, record]) => {
    const { classId } = parseMarksStorageKey(key);
    if (!classIds.has(classId)) return;
    const config = record.config || {};
    const limits = config.maxMarks || {};
    Object.entries(record.studentScores || {}).forEach(([studentId, score]) => {
      if (ownStudent && String(studentId) !== String(ownStudent.id)) return;
      const units = score.units || [];
      const terminals = score.terminals || [];
      units.forEach(value => {
        if (value !== '' && value !== null && value !== undefined && Number.isFinite(Number(value))) {
          marksEarned += Number(value);
          marksPossible += Number(limits.unit) || 20;
        }
      });
      terminals.forEach(value => {
        if (value !== '' && value !== null && value !== undefined && Number.isFinite(Number(value))) {
          marksEarned += Number(value);
          marksPossible += Number(limits.terminal) || 80;
        }
      });
      if (score.finalExam !== '' && score.finalExam !== null && score.finalExam !== undefined && Number.isFinite(Number(score.finalExam))) {
        marksEarned += Number(score.finalExam);
        marksPossible += Number(limits.finalExam) || 100;
      }
    });
  });
  const assessments = readClassData('school_assessments').filter(item => classIds.has(item.classId));
  const assessmentScores = readClassData('school_assessment_scores').filter(item =>
    classIds.has(item.classId) && (!ownStudent || String(item.studentId) === String(ownStudent.id))
  );
  assessmentScores.forEach(score => {
    const assessment = assessments.find(item => item.id === score.assessmentId);
    const maximum = Number(assessment?.maxMarks);
    if (Number.isFinite(Number(score.score)) && maximum > 0) {
      marksEarned += Number(score.score);
      marksPossible += maximum;
    }
  });
  const academicAverage = marksPossible ? Math.round(marksEarned / marksPossible * 100) : null;
  const setValue = (id, value) => {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  };
  const setReport = (id, markup) => {
    const element = document.getElementById(id);
    if (element) {
      element.classList.add('progress-report-data');
      element.innerHTML = markup;
    }
  };
  const emptyReport = message => `<p class="progress-empty">${escapeClassText(message)}</p>`;
  const progressRow = (label, value, max, tone = '', displayValue = String(value)) => {
    const percent = max > 0 ? Math.min(100, Math.round(value / max * 100)) : 0;
    return `<div class="progress-data-row"><div class="progress-data-label"><span>${escapeClassText(label)}</span><strong>${escapeClassText(displayValue)}</strong></div><div class="progress-data-track ${tone}"><i style="width:${percent}%"></i></div></div>`;
  };
  const money = value => new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0
  }).format(value);

  setValue('progressTotalStudents', String(scopedStudents.length));
  setValue('progressStudentsNote', ownStudent ? 'Your student profile' : 'Currently enrolled');
  setValue('progressTotalClasses', String(scopedClasses.length));
  setValue('progressClassesNote', ownStudent ? 'Your enrolled class' : 'Available classes');
  setValue('progressAttendanceRate', attendanceRate === null ? '—' : `${attendanceRate}%`);
  setValue('progressAttendanceNote', markedCount ? `${presentCount} present of ${markedCount} marked` : 'No attendance recorded');
  setValue('progressAcademicAverage', academicAverage === null ? '—' : `${academicAverage}%`);
  setValue('progressAcademicNote', marksPossible ? 'Average across recorded marks' : 'No marks recorded');

  const classCounts = scopedClasses.map(item => ({
    label: item.label,
    count: scopedStudents.filter(student => student.class === item.id).length
  })).filter(item => item.count > 0).sort((a, b) => b.count - a.count);
  const enrollmentMarkup = classCounts.length
    ? classCounts.slice(0, 5).map(item => progressRow(item.label, item.count, Math.max(...classCounts.map(entry => entry.count)), 'enrollment')).join('')
    : emptyReport('No student profiles are enrolled yet.');
  setReport('studentEnrollmentReport', enrollmentMarkup);

  const recentAttendance = [...attendanceRecords]
    .filter(record => (record.students || []).some(entry => !ownStudent || String(entry.studentId) === String(ownStudent.id)))
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
    .slice(0, 4);
  const attendanceMarkup = recentAttendance.length
    ? recentAttendance.map(record => {
      const entries = (record.students || []).filter(entry => !ownStudent || String(entry.studentId) === String(ownStudent.id));
      const marked = entries.filter(entry => ['Present', 'Absent'].includes(entry.status)).length;
      const present = entries.filter(entry => entry.status === 'Present').length;
      const percent = marked ? Math.round(present / marked * 100) : 0;
      return progressRow(`${studentCourseLabel(record.className)} · ${record.date || 'Undated'}`, percent, 100, 'attendance');
    }).join('')
    : emptyReport('Attendance records will appear here after a class session is saved.');
  setReport('attendanceProgressReport', attendanceMarkup);

  const academicMarkup = academicAverage === null
    ? emptyReport('Saved marks and assessment scores will appear here.')
    : `${progressRow('Overall average', academicAverage, 100, 'academics')}<p class="progress-data-note">${marksPossible ? `${assessmentScores.length + Object.keys(allMarks).filter(key => classIds.has(key.split('_')[0])).length} mark records included` : ''}</p>`;
  setReport('academicPerformanceReport', academicMarkup);

  const classProgressMarkup = classCounts.length
    ? classCounts.slice(0, 5).map(item => {
      const cls = scopedClasses.find(entry => entry.label === item.label);
      const records = attendanceRecords.filter(record => record.className === cls?.id);
      const values = records.flatMap(record => (record.students || []).filter(entry => !ownStudent || String(entry.studentId) === String(ownStudent.id)));
      const total = values.filter(entry => ['Present', 'Absent'].includes(entry.status)).length;
      const attended = values.filter(entry => entry.status === 'Present').length;
      const rate = total ? Math.round(attended / total * 100) : 0;
      return `<div class="progress-class-row"><div><strong>${escapeClassText(item.label)}</strong><span>${item.count} ${item.count === 1 ? 'student' : 'students'} · ${records.length} ${records.length === 1 ? 'session' : 'sessions'}</span></div><b>${total ? `${rate}%` : '—'}</b></div>`;
    }).join('')
    : emptyReport('Class progress will appear after students are enrolled.');
  setReport('classProgressReport', classProgressMarkup);

  const assignmentItems = readClassData('school_assignments').filter(item => classIds.has(item.classId));
  const pendingRows = assignmentItems.map(item => {
    const classStudents = scopedStudents.filter(student => student.class === item.classId);
    const pending = classStudents.filter(student =>
      item.submissions?.[String(student.email || student.id).toLowerCase()]?.status !== 'complete'
    ).length;
    return { item, pending };
  }).filter(row => row.pending > 0).sort((a, b) => String(a.item.dueDate || '').localeCompare(String(b.item.dueDate || '')));
  const assignmentsMarkup = pendingRows.length
    ? pendingRows.slice(0, 4).map(({ item, pending }) =>
      `<div class="progress-class-row"><div><strong>${escapeClassText(item.title || 'Assignment')}</strong><span>${escapeClassText(studentCourseLabel(item.classId))} · Due ${escapeClassText(item.dueDate || 'not set')}</span></div><b>${pending} pending</b></div>`
    ).join('')
    : emptyReport(assignmentItems.length ? 'All assignments are complete.' : 'No assignments have been posted yet.');
  setReport('pendingAssignmentsReport', assignmentsMarkup);

  const feeItems = readClassData('school_class_fees').filter(item =>
    classIds.has(item.classId) && (!ownStudent || String(item.studentId) === String(ownStudent.id))
  );
  const feeDue = feeItems.reduce((sum, item) => sum + (Number(item.amountDue) || 0), 0);
  const feePaid = feeItems.reduce((sum, item) => sum + (Number(item.amountPaid) || 0), 0);
  const feeBalance = Math.max(0, feeDue - feePaid);
  const feesMarkup = feeItems.length
    ? `${progressRow('Collected', feePaid, feeDue, 'fees', `${money(feePaid)} of ${money(feeDue)}`)}<div class="progress-class-row"><div><strong>Outstanding</strong><span>${feeItems.length} fee ${feeItems.length === 1 ? 'record' : 'records'}</span></div><b>${money(feeBalance)}</b></div>`
    : emptyReport('Fee collection totals will appear after fee records are added.');
  setReport('feeCollectionReport', feesMarkup);
}

// Render Dashboard Cards
function renderCards(filterText = '') {
  if (!classesGrid) return;
  classesGrid.innerHTML = '';
  const students = loadAllStudents();
  const portalUser = getPortalUser();
  if (!portalUser) return;
  const portalRole = portalUser.role || 'student';
  const classFilter = filterText.trim().toLowerCase();
  const linkedStudent = portalRole === 'student' ? students.find(student => (student.email || '').toLowerCase() === (portalUser.email || '').toLowerCase()) : null;
  const roleClasses = portalRole === 'student' ? classes.filter(item => linkedStudent && item.id === linkedStudent.class) : classes;
  const visibleClasses = roleClasses.filter(c => !classFilter || c.label.toLowerCase().includes(classFilter) || c.id.toLowerCase().includes(classFilter));

  renderProgressDashboard(students);
  if (classNav) {
    classNav.innerHTML = visibleClasses.map(c => {
      const count = students.filter(s => s.class === c.id).length;
      return `<button class="class-nav-item ${classDashboard?.dataset.currentClass === c.id ? 'selected' : ''}" data-class-select="${c.id}" type="button"><span class="class-nav-dot c-${c.group}"></span><span>${c.label}</span>${portalRole === 'student' ? '' : `<small>${count}</small>`}</button>`;
    }).join('');
  }
  const classCount = document.getElementById('sidebarClassCount');
  if (classCount) classCount.textContent = String(roleClasses.length);
  const pageClassCount = document.getElementById('allClassesPageCount');
  if (pageClassCount) pageClassCount.textContent = String(roleClasses.length);
  renderWelcomeDashboard(students);

  visibleClasses.forEach(c => {
    const count = students.filter(s => s.class === c.id).length;
    const card = document.createElement('article');
    card.className = `card c-${c.group}`;
    card.setAttribute('data-class', c.id);

    const head = document.createElement('div');
    head.className = 'head';
    const name = document.createElement('div');
    name.className = 'class-name';
    name.textContent = c.label;
    const badge = document.createElement('div');
    badge.className = 'badge small';
    badge.innerHTML = portalRole === 'student' ? '<small>Open class</small>' : `<span class="count">${count}</span>&nbsp;<small>students</small>`;
    head.appendChild(name);
    head.appendChild(badge);

    const iconWrap = document.createElement('div');
    iconWrap.style.display = 'flex';
    iconWrap.style.alignItems = 'center';
    iconWrap.style.marginTop = '6px';
    const icon = document.createElement('div');
    icon.className = 'icon';
    icon.textContent = c.id.length <= 2 ? c.id.toUpperCase() : c.id.slice(0, 2).toUpperCase();
    iconWrap.appendChild(icon);

    card.appendChild(head);
    card.appendChild(iconWrap);

    card.addEventListener('click', () => {
      navigateAppView(portalRole === 'admin' ? 'sections' : 'class', c.id);
    });
    classesGrid.appendChild(card);
  });
}

function getPortalUser() {
  try {
    if (!sessionStorage.getItem('authToken')) return null;
    const session = JSON.parse(sessionStorage.getItem('loggedInUser') || 'null');
    if (session && typeof session === 'object' && ['admin', 'teacher', 'student'].includes(session.role)) {
      return session;
    }
    return null;
  } catch (error) {
    console.error('Unable to read portal session:', error);
    return null;
  }
}

const APP_HISTORY_STATE_KEY = 'studentRecordSystem';

function setAppHistoryState(view, classId, section, replace = false) {
  const state = {
    ...(window.history.state && typeof window.history.state === 'object' ? window.history.state : {}),
    [APP_HISTORY_STATE_KEY]: { view, ...(classId ? { classId } : {}), ...(section ? { section } : {}) }
  };
  if (replace) window.history.replaceState(state, '', window.location.href);
  else window.history.pushState(state, '', window.location.href);
}

function showAllClassesPage() {
  if (classDashboard) {
    delete classDashboard.dataset.sidebarModuleOrigin;
    classDashboard.dataset.currentClass = '';
    classDashboard.hidden = true;
  }
  if (dashboardHome) dashboardHome.hidden = true;
  if (allClassesView) allClassesView.hidden = false;
  if (sectionManagementView) sectionManagementView.hidden = true;
  const moduleView = document.getElementById('sidebarModuleView');
  if (moduleView) moduleView.hidden = true;
  document.querySelectorAll('.class-nav-item').forEach(item => item.classList.remove('selected'));
  document.querySelectorAll('.sidebar-module-link').forEach(item => {
    item.classList.toggle('active', item.dataset.sidebarModule === 'all-classes');
  });
  overviewNav?.classList.remove('active');
  renderCards(document.getElementById('global-search')?.value || '');
}

function showDashboardPage() {
  if (classDashboard) {
    delete classDashboard.dataset.sidebarModuleOrigin;
    classDashboard.hidden = true;
  }
  if (allClassesView) allClassesView.hidden = true;
  if (sectionManagementView) sectionManagementView.hidden = true;
  if (dashboardHome) dashboardHome.hidden = false;
  const moduleView = document.getElementById('sidebarModuleView');
  if (moduleView) moduleView.hidden = true;
  document.querySelectorAll('.sidebar-module-link').forEach(item => item.classList.remove('active'));
  overviewNav?.classList.add('active');
  document.querySelectorAll('.class-nav-item').forEach(item => item.classList.remove('selected'));
  if (typeof refreshDashboard === 'function') refreshDashboard();
}

function restoreAppHistoryState(state) {
  const appState = state?.[APP_HISTORY_STATE_KEY];
  if (appState?.view === 'class' && classes.some(item => item.id === appState.classId)) {
    if (classDashboard) delete classDashboard.dataset.sidebarModuleOrigin;
    showClassDashboard(appState.classId);
    return;
  }
  if (appState?.view === 'sections' && classes.some(item => item.id === appState.classId)) { showSectionPicker(appState.classId); return; }
  if (appState?.view === 'section-roster' && classes.some(item => item.id === appState.classId)) { showSectionRoster(appState.classId, appState.section); return; }
  if (appState?.view === 'all-classes') {
    showAllClassesPage();
    return;
  }
  showDashboardPage();
}

function navigateAppView(view, classId, section) {
  const user = getPortalUser();
  if (!user) return;
  setAppHistoryState(view, classId, section);
  if (view === 'class') {
    if (classDashboard) delete classDashboard.dataset.sidebarModuleOrigin;
    showClassDashboard(classId);
  } else if (view === 'all-classes') {
    showAllClassesPage();
  } else if (view === 'sections') {
    showSectionPicker(classId);
  } else if (view === 'section-roster') {
    showSectionRoster(classId, section);
  } else {
    showDashboardPage();
  }
}

async function showSectionPicker(classId) {
  const cls = classes.find(item => item.id === String(classId));
  if (!cls || !sectionManagementView) return;
  activeSectionContext = { classId: cls.id, course: cls.label, section: '' };
  if (classDashboard) classDashboard.hidden = true;
  if (dashboardHome) dashboardHome.hidden = true;
  if (allClassesView) allClassesView.hidden = true;
  sectionManagementView.hidden = false;
  const moduleView = document.getElementById('sidebarModuleView'); if (moduleView) moduleView.hidden = true;
  sectionManagementView.innerHTML = `<nav class="section-breadcrumb" aria-label="Breadcrumb"><button type="button" data-dashboard>Dashboard</button><span>›</span><button type="button" data-section-back>All Classes</button><span>›</span><strong>${escapeHtml(cls.label)}</strong></nav><div class="all-classes-page-heading"><div><span class="admin-eyebrow">CLASS DIRECTORY</span><h2>${escapeHtml(cls.label)} – Select Your Section</h2><p>Choose a section to view its students. Each section can hold up to 40 active students.</p></div><button class="btn primary" type="button" data-add-section>Add section</button></div><div class="section-picker-grid" data-sections-content><p>Loading live section counts…</p></div><div data-unassigned-students></div>`;
  sectionManagementView.querySelector('[data-section-back]').addEventListener('click', () => navigateAppView('all-classes'));
  sectionManagementView.querySelector('[data-dashboard]').addEventListener('click', () => navigateAppView('dashboard'));
  sectionManagementView.querySelector('[data-add-section]').addEventListener('click', async () => {
    const section = prompt('Enter a section name (letters, numbers, hyphens, or underscores):');
    if (!section?.trim()) return;
    try {
      await requestStudentApi('/api/section-management/sections', { method: 'POST', body: JSON.stringify({ course: cls.label, section: section.trim() }) });
      await showSectionPicker(cls.id);
    } catch (error) {
      showAppToast(error.message || 'Could not add this section.');
    }
  });
  try {
    const { sections, archivedSections = [], unassignedCount } = await requestStudentApi(`/api/students/sections?course=${encodeURIComponent(cls.label)}`);
    sectionManagementView.querySelector('[data-sections-content]').innerHTML = `${sections.map(item => `<article class="section-picker-item"><button class="section-picker-card ${item.full ? 'is-full' : ''}" type="button" data-section="${escapeHtml(item.section)}"><span class="section-picker-top"><strong>Section ${escapeHtml(item.section)}</strong><span>${item.full ? 'FULL' : `${item.available} seats left`}</span></span><span class="section-picker-count">${item.count}<small> / ${item.capacity} students</small></span><span class="section-picker-meter"><i style="width:${Math.min(100, item.count / item.capacity * 100)}%"></i></span><span class="section-picker-note">${item.full ? 'Capacity reached' : `${item.available} available seats`} · Class teacher: ${escapeHtml(item.classTeacher)}</span></button><button class="btn ghost section-rename-button" type="button" data-edit-section="${escapeHtml(item.section)}">Rename</button><button class="btn danger" type="button" data-toggle-section="${escapeHtml(item.section)}" data-next-active="false">Delete</button></article>`).join('')}${archivedSections.length ? `<h3 class="section-archive-heading">Deleted sections · recovery</h3>${archivedSections.map(item => `<article class="section-picker-item archived-section"><div class="section-picker-card"><span class="section-picker-top"><strong>Section ${escapeHtml(item.section)}</strong><span>Deleted</span></span><span class="section-picker-note">${item.count} active student${item.count === 1 ? '' : 's'} · Data is preserved</span></div><button class="btn primary" type="button" data-toggle-section="${escapeHtml(item.section)}" data-next-active="true">Restore</button></article>`).join('')}` : ''}`;
    sectionManagementView.querySelectorAll('[data-section]').forEach(button => button.addEventListener('click', () => navigateAppView('section-roster', cls.id, button.dataset.section)));
    sectionManagementView.querySelectorAll('[data-edit-section]').forEach(button => button.addEventListener('click', async () => {
      const newSection = prompt(`Rename Section ${button.dataset.editSection} to:`, button.dataset.editSection);
      if (!newSection?.trim() || newSection.trim().toUpperCase() === button.dataset.editSection) return;
      try {
        await requestStudentApi('/api/section-management/sections', {
          method: 'PATCH',
          body: JSON.stringify({ course: cls.label, section: button.dataset.editSection, newSection: newSection.trim() }),
        });
        renameLocalSectionRecords(cls.id, button.dataset.editSection, newSection.trim().toUpperCase());
        await showSectionPicker(cls.id);
      } catch (error) {
        showAppToast(error.message || 'Could not rename this section.');
      }
    }));
    sectionManagementView.querySelectorAll('[data-toggle-section]').forEach(button => button.addEventListener('click', async () => {
      const active = button.dataset.nextActive === 'true';
      if (!active && !confirm(`Delete Section ${button.dataset.toggleSection}? It will be moved to recovery and its records will be preserved.`)) return;
      try {
        const result = await requestStudentApi('/api/section-management/sections/status', { method: 'PATCH', body: JSON.stringify({ course: cls.label, section: button.dataset.toggleSection, active }) });
        await showSectionPicker(cls.id);
        showAppToast(result.message);
      } catch (error) {
        showAppToast(error.message || 'Could not update this section.');
      }
    }));
    const unassigned = sectionManagementView.querySelector('[data-unassigned-students]');
    if (unassignedCount) unassigned.innerHTML = `<p class="section-unassigned-note">${unassignedCount} active student${unassignedCount === 1 ? '' : 's'} could not be assigned to an available section because section capacity is full. Their records are preserved.</p>`;
  } catch (error) {
    sectionManagementView.querySelector('[data-sections-content]').innerHTML = `<p class="section-load-error">${escapeHtml(error.message)}</p>`;
  }
}

async function showSectionRoster(classId, section) {
  const cls = classes.find(item => item.id === String(classId));
  if (!cls || !/^[A-Z0-9][A-Z0-9_-]{0,19}$/.test(String(section))) return showSectionPicker(classId);
  activeAttendanceDate = localIsoDate(new Date());
  activeSectionContext = { classId: cls.id, course: cls.label, section };
  if (classDashboard) classDashboard.hidden = true;
  if (dashboardHome) dashboardHome.hidden = true;
  if (allClassesView) allClassesView.hidden = true;
  sectionManagementView.hidden = false;
  const moduleView = document.getElementById('sidebarModuleView'); if (moduleView) moduleView.hidden = true;
  sectionManagementView.innerHTML = `<nav class="section-breadcrumb" aria-label="Breadcrumb"><button type="button" data-dashboard>Dashboard</button><span>›</span><button type="button" data-all-classes>All Classes</button><span>›</span><button type="button" data-section-back>${escapeHtml(cls.label)}</button><span>›</span><strong>Section ${section}</strong></nav><div data-section-workspace><p role="status">Loading section workspace…</p></div>`;
  sectionWorkspaceController?.abort();
  sectionWorkspaceController = new AbortController();
  const { signal } = sectionWorkspaceController;
  sectionManagementView.addEventListener('click', handleSectionWorkspaceClick, { signal });
  sectionManagementView.addEventListener('submit', handleSectionWorkspaceSubmit, { signal });
  sectionManagementView.addEventListener('input', event => { if (event.target.matches('[data-student-search]')) renderSectionStudents(activeSectionWorkspace); }, { signal });
  sectionManagementView.addEventListener('change', event => {
    if (event.target.matches('[data-gender-filter]')) renderSectionStudents(activeSectionWorkspace);
    if (event.target.matches('[data-status-filter]')) renderSectionStudents(activeSectionWorkspace);
    if (event.target.matches('[data-attendance-date]')) { activeAttendanceDate = event.target.value; refreshSectionWorkspace('attendance', { date: activeAttendanceDate }); }
    if (event.target.matches('[data-attendance-period]')) renderSectionAttendance(activeSectionWorkspace, sectionManagementView.querySelector('[data-section-panel]'));
    if (event.target.matches('[data-attendance-toggle]')) {
      void saveSectionAttendanceToggle(event.target);
    }
  }, { signal });
  sectionManagementView.querySelector('[data-section-back]')?.addEventListener('click', () => navigateAppView('sections', cls.id));
  sectionManagementView.querySelector('[data-all-classes]')?.addEventListener('click', () => navigateAppView('all-classes'));
  sectionManagementView.querySelector('[data-dashboard]')?.addEventListener('click', () => navigateAppView('dashboard'));
  try {
    const data = await requestStudentApi(`/api/section-management/section?course=${encodeURIComponent(cls.label)}&section=${section}&date=${encodeURIComponent(activeAttendanceDate)}`);
    const records = data.students.map(mongoStudentToRosterRecord);
    const loadedIds = new Set(records.map(student => String(student.id)));
    const cache = loadAllStudents().filter(student => !loadedIds.has(String(student.id)) && !(student.class === cls.id && student.section === section));
    saveAllStudents([...cache, ...records]);
    activeSectionWorkspace = { ...data, students: records };
    activeSectionWorkspace.archivedStudents = (data.archivedStudents || []).map(mongoStudentToRosterRecord);
    renderSectionWorkspace('students');
  } catch (error) {
    sectionManagementView.querySelector('[data-section-workspace]').innerHTML = `<p class="section-load-error">${escapeHtml(error.message)}</p>`;
  }
}

function sectionScopeQuery(extra = {}) {
  const params = new URLSearchParams({ course: activeSectionContext.course, section: activeSectionContext.section, ...extra });
  return `?${params.toString()}`;
}

function renderSectionWorkspace(tab = 'students') {
  const data = activeSectionWorkspace;
  if (!data) return;
  const host = sectionManagementView.querySelector('[data-section-workspace]');
  if (!host) return;
  const classTeacher = data.teachers.find(item => item.isClassTeacher)?.teacher?.name || 'Not assigned';
  host.innerHTML = `<div class="section-workspace-heading"><div><span class="admin-eyebrow">${escapeHtml(data.academicYear)} · SECTION ${escapeHtml(data.section)}</span><h1>${escapeHtml(data.course)} · Section ${escapeHtml(data.section)}</h1><p>Class teacher: <strong>${escapeHtml(classTeacher)}</strong></p></div><button class="btn primary" type="button" data-add-student>Add student</button></div><div class="section-stat-grid"><article><span>Total students</span><strong>${data.stats.totalStudents} / 40</strong></article><article><span>Seats available</span><strong>${data.stats.availableSeats}</strong></article><article><span>Present on selected date</span><strong data-section-present-count>${data.stats.presentToday}</strong></article><article><span>Absent on selected date</span><strong data-section-absent-count>${data.stats.absentToday}</strong></article></div><nav class="section-module-tabs" aria-label="Section modules">${[['students','Student management'],['attendance','Attendance'],['teachers','Teacher assignment'],['subjects','Subjects'],['timetable','Timetable'],['exams','Examinations & results'],['assignments','Assignments'],['documents','Student documents'],['announcements','Announcements'],['parents','Parents / guardians'],['reports','Reports & analytics'],['activity','Activity & audit']].map(([id,label]) => `<button type="button" data-section-tab="${id}" class="${tab === id ? 'active' : ''}">${label}</button>`).join('')}</nav><div class="section-module-panel" data-section-panel></div>`;
  const panel = host.querySelector('[data-section-panel]');
  if (tab === 'students') renderSectionStudents(data, panel);
  if (tab === 'attendance') renderSectionAttendance(data, panel);
  if (tab === 'teachers') renderSectionTeachers(data, panel);
  if (tab === 'subjects') renderSectionSubjects(data, panel);
  if (tab === 'timetable') renderSectionTimetable(data, panel);
  if (tab === 'exams') renderSectionExams(data, panel);
  if (tab === 'assignments') renderSectionAssignments(data, panel);
  if (tab === 'documents') renderSectionDocuments(data, panel);
  if (tab === 'announcements') renderSectionAnnouncements(data, panel);
  if (tab === 'parents') renderSectionParents(data, panel);
  if (tab === 'reports') renderSectionReports(panel);
  if (tab === 'activity') { renderSectionActivity(panel); requestStudentApi(`/api/section-management/activity${sectionScopeQuery()}`).then(({ events }) => renderSectionActivity(panel, events)).catch(error => { panel.innerHTML = `<p class="section-load-error">${escapeHtml(error.message)}</p>`; }); }
}

function renderSectionStudents(data, target = sectionManagementView.querySelector('[data-section-panel]')) {
  if (!target || !data) return;
  const search = target.querySelector('[data-student-search]')?.value.trim().toLowerCase() || '';
  const gender = target.querySelector('[data-gender-filter]')?.value || '';
  const status = target.querySelector('[data-status-filter]')?.value || 'active';
  const roster = status === 'archived' ? data.archivedStudents : status === 'all' ? [...data.students, ...data.archivedStudents] : data.students;
  const rows = roster.filter(student => (!search || `${student.full_name} ${student.id} ${student.email}`.toLowerCase().includes(search)) && (!gender || student.gender === gender));
  target.innerHTML = `<div class="section-panel-heading"><div><h2>Student records</h2><p>Search, filter, edit, transfer, restore or archive records in this section.</p></div><div class="section-inline-tools"><input class="input" data-student-search type="search" placeholder="Name or admission number" aria-label="Search section students"/><select class="input" data-gender-filter aria-label="Filter by gender"><option value="">All genders</option><option>Female</option><option>Male</option><option>Other</option><option>Prefer not to say</option></select><select class="input" data-status-filter aria-label="Filter by status"><option value="active">Active</option><option value="archived">Archived</option><option value="all">All status</option></select></div></div>${rows.length ? `<div class="section-roster-table-wrap"><table class="section-roster-table"><thead><tr><th>Admission / USN</th><th>Name</th><th>Gender</th><th>Status</th><th>Guardian</th><th>Contact</th><th>Actions</th></tr></thead><tbody>${rows.map(student => `<tr><td>${escapeHtml(student.id)}</td><td><strong>${escapeHtml(student.full_name)}</strong><small>${escapeHtml(student.email)}</small></td><td>${escapeHtml(student.gender || '—')}</td><td>${student.status === 'leaved' ? 'Archived' : 'Active'}</td><td>${escapeHtml(student.father_name || student.mother_name || '—')}</td><td>${escapeHtml(student.phone || student.father_phone || student.mother_phone || '—')}</td><td><button type="button" class="btn ghost section-edit-student" data-student-id="${escapeHtml(student.id)}">Edit</button> ${student.status === 'leaved' ? `<button type="button" class="btn ghost section-restore-student" data-student-id="${escapeHtml(student.id)}">Restore</button>` : `<button type="button" class="btn ghost section-archive-student" data-student-id="${escapeHtml(student.id)}">Archive</button>`}</td></tr>`).join('')}</tbody></table></div>` : '<div class="section-roster-empty"><strong>No students match this section</strong><p>Try another filter or add a student.</p></div>'}`;
  target.querySelector('[data-student-search]')?.setAttribute('value', search);
  target.querySelector('[data-gender-filter]').value = gender;
  target.querySelector('[data-status-filter]').value = status;
}

function updateSectionAttendanceCounts(stats) {
  if (!activeSectionWorkspace || !stats) return;
  activeSectionWorkspace.stats = { ...activeSectionWorkspace.stats, presentToday: stats.present, absentToday: stats.absent, lateToday: stats.late, unmarkedToday: stats.unmarked || 0 };
  const present = sectionManagementView.querySelector('[data-section-present-count]');
  const absent = sectionManagementView.querySelector('[data-section-absent-count]');
  if (present) present.textContent = String(stats.present);
  if (absent) absent.textContent = String(stats.absent);
  const livePresent = sectionManagementView.querySelector('[data-attendance-present]');
  const liveAbsent = sectionManagementView.querySelector('[data-attendance-absent]');
  const liveLate = sectionManagementView.querySelector('[data-attendance-late]');
  const liveUnmarked = sectionManagementView.querySelector('[data-attendance-unmarked]');
  const liveRate = sectionManagementView.querySelector('[data-attendance-rate]');
  const saveButton = sectionManagementView.querySelector('[data-save-attendance]');
  if (livePresent) livePresent.textContent = `${stats.present} present`;
  if (liveAbsent) liveAbsent.textContent = `${stats.absent} absent`;
  if (liveLate) liveLate.textContent = `${stats.late} late`;
  if (liveUnmarked) liveUnmarked.textContent = `${stats.unmarked || 0} unmarked`;
  if (liveRate) liveRate.textContent = `${stats.total ? Math.round(stats.present / stats.total * 100) : 0}% present`;
  if (saveButton) saveButton.disabled = sectionAttendancePendingIds.size === 0;
}

function calculateSectionAttendanceCounts() {
  const students = activeSectionWorkspace?.students || [];
  const counts = { present: 0, absent: 0, late: 0, unmarked: 0, total: students.length };
  for (const student of students) {
    const status = sectionAttendanceState.get(String(student.id));
    if (status === 'Present') counts.present += 1;
    else if (status === 'Absent') counts.absent += 1;
    else if (status === 'Late') counts.late += 1;
    else counts.unmarked += 1;
  }
  return counts;
}

function syncSectionAttendanceToggle(toggle, status) {
  toggle.checked = status === 'Present';
  const wrapper = toggle.closest('.section-attendance-toggle');
  const state = wrapper?.querySelector('[data-attendance-state]');
  wrapper?.classList.toggle('is-present', toggle.checked);
  if (state) state.textContent = status;
}

function getSectionAttendanceEntries() {
  if (!activeSectionWorkspace) throw new Error('The active section roster is unavailable. Reload the section and try again.');
  const toggles = new Map([...sectionManagementView.querySelectorAll('[data-attendance-toggle]')].map(toggle => [toggle.name.slice('attendance-'.length), toggle]));
  const students = activeSectionWorkspace.students || [];
  if (toggles.size !== students.length) throw new Error('The attendance controls do not match the active student roster. Reload the section and try again.');
  return students.map(student => {
    const studentId = String(student.id);
    const toggle = toggles.get(studentId);
    const status = sectionAttendanceState.get(studentId);
    if (!toggle || !['Present', 'Absent', 'Late', 'Unmarked'].includes(status)) throw new Error('An active student is missing a valid attendance status. Reload the section and try again.');
    return { studentId, status };
  });
}

async function saveSectionAttendanceEntries(entries, changedStudentIds, date, feedback, toggles = []) {
  const scope = { ...activeSectionContext };
  const operation = sectionAttendanceWriteQueue.catch(() => {}).then(() => performSectionAttendanceSave(entries, changedStudentIds, date, feedback, toggles, scope));
  sectionAttendanceWriteQueue = operation.catch(() => {});
  return operation;
}

async function performSectionAttendanceSave(entries, changedStudentIds, date, feedback, toggles, scope) {
  const sameView = () => activeSectionContext?.course === scope.course && activeSectionContext?.section === scope.section && activeAttendanceDate === date;
  const pending = sameView() ? sectionManagementView.querySelector('[data-attendance-pending]') : null;
  const saveButton = sameView() ? sectionManagementView.querySelector('[data-save-attendance]') : null;
  if (feedback) { feedback.textContent = 'Saving attendance…'; feedback.classList.remove('is-error', 'is-success'); }
  if (pending) pending.hidden = false;
  if (saveButton) saveButton.disabled = true;
  toggles.forEach(toggle => { toggle.disabled = true; });
  try {
    const params = new URLSearchParams({ course: scope.course, section: scope.section });
    const result = await requestStudentApi(`/api/section-management/attendance?${params}`, {
      method: 'POST', body: JSON.stringify({ date, entries, changedStudentIds }),
    });
    const stateScope = `${scope.course}|${scope.section}|${date}`;
    const draft = sectionAttendanceDrafts.get(stateScope);
    if (draft) {
      const savedById = new Map((result.attendance?.entries || []).map(entry => [entry.studentId, entry.status]));
      const submittedById = new Map(entries.map(entry => [entry.studentId, entry.status]));
      for (const studentId of changedStudentIds) {
        draft.pendingIds.delete(studentId);
        draft.state.set(studentId, savedById.get(studentId) || submittedById.get(studentId) || 'Unmarked');
      }
    }
    if (sameView()) {
      activeSectionWorkspace.attendanceDate = date;
      activeSectionWorkspace.attendance = result.attendance;
      const savedById = new Map((result.attendance?.entries || []).map(entry => [entry.studentId, entry.status]));
      for (const student of activeSectionWorkspace.students) {
        const studentId = String(student.id);
        if (!sectionAttendancePendingIds.has(studentId)) sectionAttendanceState.set(studentId, savedById.get(studentId) || 'Unmarked');
      }
      for (const toggle of sectionManagementView.querySelectorAll('[data-attendance-toggle]')) {
        const studentId = toggle.name.slice('attendance-'.length);
        const status = sectionAttendanceState.get(studentId) || 'Unmarked';
        syncSectionAttendanceToggle(toggle, status);
      }
      updateSectionAttendanceCounts(calculateSectionAttendanceCounts());
      const history = activeSectionWorkspace.attendanceHistory || [];
      const dateKey = new Date(result.attendance.date).toISOString().slice(0, 10);
      activeSectionWorkspace.attendanceHistory = [result.attendance, ...history.filter(item => new Date(item.date).toISOString().slice(0, 10) !== dateKey)];
      const report = sectionManagementView.querySelector('[data-attendance-history]');
      if (report) report.innerHTML = renderSectionAttendanceHistory(activeSectionWorkspace, sectionManagementView.querySelector('[data-attendance-period]')?.value || 'all');
      if (feedback) { feedback.textContent = `Saved attendance for ${changedStudentIds.length} students.`; feedback.classList.add('is-success'); }
    }
  } catch (error) {
    if (feedback) { feedback.textContent = `Attendance was not saved: ${error.message || 'Please retry.'}`; feedback.classList.add('is-error'); }
    throw error;
  } finally {
    toggles.forEach(toggle => { toggle.disabled = false; });
    if (pending) pending.hidden = true;
    if (saveButton) saveButton.disabled = sectionAttendancePendingIds.size === 0;
  }
}

async function saveSectionAttendanceToggle(toggle) {
  const studentId = toggle.name.slice('attendance-'.length);
  const nextStatus = toggle.checked ? 'Present' : 'Absent';
  sectionAttendanceState.set(studentId, nextStatus);
  sectionAttendancePendingIds.add(studentId);
  syncSectionAttendanceToggle(toggle, nextStatus);
  updateSectionAttendanceCounts(calculateSectionAttendanceCounts());
  const date = sectionManagementView.querySelector('[data-attendance-date]')?.value || activeAttendanceDate;
  const feedback = sectionManagementView.querySelector('[data-attendance-feedback]');
  const toggles = [...sectionManagementView.querySelectorAll('[data-attendance-toggle]')];
  try {
    await saveSectionAttendanceEntries(getSectionAttendanceEntries(), [studentId], date, feedback, toggles);
  } catch (error) {
    if (feedback) {
      feedback.textContent = `Attendance was not saved: ${error.message || 'Please retry.'}`;
      feedback.classList.add('is-error');
      feedback.classList.remove('is-success');
    }
  }
}

function renderSectionAttendanceHistory(data, period = 'all') {
  const earliest = new Date();
  earliest.setDate(earliest.getDate() - (period === 'weekly' ? 7 : period === 'monthly' ? 30 : 90));
  const history = (data.attendanceHistory || []).filter(session => new Date(session.date) >= earliest);
  if (!history.length) return '<p class="muted">No attendance sessions recorded for this period.</p>';
  return `<div class="section-roster-table-wrap"><table class="section-roster-table"><thead><tr><th>Date</th><th>Present</th><th>Absent</th><th>Unmarked</th><th>Late</th><th>Attendance rate</th></tr></thead><tbody>${history.map(session => { const entries = session.entries || []; const present = entries.filter(item => item.status === 'Present').length; const absent = entries.filter(item => item.status === 'Absent').length; const late = entries.filter(item => item.status === 'Late').length; const unmarked = Math.max(0, data.students.length - present - absent - late); return `<tr><td>${new Date(session.date).toLocaleDateString()}</td><td>${present}</td><td>${absent}</td><td>${unmarked}</td><td>${late}</td><td>${data.students.length ? Math.round(present / data.students.length * 100) : 0}%</td></tr>`; }).join('')}</tbody></table></div>`;
}

function renderSectionAttendance(data, target) {
  const date = data.attendanceDate || activeAttendanceDate || localIsoDate(new Date());
  const stateScope = `${activeSectionContext.course}|${activeSectionContext.section}|${date}`;
  const savedById = new Map((data.attendance?.entries || []).map(item => [String(item.studentId), item.status]));
  if (stateScope !== sectionAttendanceStateScope) {
    if (sectionAttendanceStateScope) {
      sectionAttendanceDrafts.set(sectionAttendanceStateScope, { state: sectionAttendanceState, pendingIds: sectionAttendancePendingIds });
    }
    sectionAttendanceStateScope = stateScope;
    const draft = sectionAttendanceDrafts.get(stateScope);
    sectionAttendanceState = draft?.state || new Map();
    sectionAttendancePendingIds = draft?.pendingIds || new Set();
    sectionAttendanceDrafts.set(stateScope, { state: sectionAttendanceState, pendingIds: sectionAttendancePendingIds });
  }
  for (const student of data.students) {
    const studentId = String(student.id);
    const savedStatus = savedById.get(studentId);
    if (!sectionAttendanceState.has(studentId)) {
      const initialStatus = savedStatus === 'Absent' ? 'Absent' : 'Present';
      sectionAttendanceState.set(studentId, initialStatus);
      if (!savedById.has(studentId) || savedStatus === 'Late' || savedStatus === 'Unmarked') {
        sectionAttendancePendingIds.add(studentId);
      }
    }
  }
  const period = target.querySelector('[data-attendance-period]')?.value || 'all';
  const studentRows = data.students.map(student => {
    const status = sectionAttendanceState.get(String(student.id));
    const isPresent = status === 'Present';
    const studentId = String(student.id);
    return `<tr><td>${escapeHtml(student.full_name)}</td><td>${escapeHtml(studentId)}</td><td><div class="section-attendance-controls"><label class="section-attendance-toggle ${isPresent ? 'is-present' : ''}"><input type="checkbox" class="section-attendance-switch-input" name="attendance-${escapeHtml(studentId)}" data-attendance-toggle role="switch" aria-label="Attendance for ${escapeHtml(student.full_name)}" ${isPresent ? 'checked' : ''}/><span class="section-attendance-switch-track" aria-hidden="true"></span><span data-attendance-state>${status}</span></label></div></td></tr>`;
  }).join('');
  const rosterMarkup = data.students.length
    ? `<div class="section-attendance-roster"><table class="section-roster-table"><thead><tr><th>Student</th><th>Admission / USN</th><th>Attendance</th></tr></thead><tbody>${studentRows}</tbody></table></div><div class="section-attendance-actions"><button class="btn ghost" type="button" data-mark-all-present>Mark all present</button><button class="btn primary" type="button" data-save-attendance ${sectionAttendancePendingIds.size ? '' : 'disabled'}>Save attendance</button><span data-attendance-feedback role="status">Switch on for present; switch off for absent. Save to record all pending marks.</span></div>`
    : '<div class="section-roster-empty"><strong>No active students</strong><p>Add students before taking attendance.</p></div>';
  const counts = calculateSectionAttendanceCounts();
  updateSectionAttendanceCounts(counts);
  const attendanceRate = data.students.length ? Math.round(counts.present / data.students.length * 100) : 0;
  target.innerHTML = `<div class="section-panel-heading"><div><h2>Attendance</h2><p>Students start marked present. Switch off anyone who is absent.</p><div class="attendance-live-counts"><span class="attendance-count present-count" data-attendance-present>${counts.present} present</span><span class="attendance-count absent-count" data-attendance-absent>${counts.absent} absent</span><span class="attendance-count late-count" data-attendance-late>${counts.late} late</span><span class="attendance-count unmarked-count" data-attendance-unmarked>${counts.unmarked} unmarked</span><span class="attendance-count rate-count" data-attendance-rate>${attendanceRate}% present</span><span class="attendance-count saving-count" data-attendance-pending hidden>Saving…</span></div></div><label>Attendance date<input class="input" type="date" data-attendance-date value="${date}"/></label></div>${rosterMarkup}<div class="section-panel-heading"><div><h2>Attendance reports</h2><p>Daily, weekly and monthly totals for this section.</p></div><select class="input" data-attendance-period><option value="all" ${period === 'all' ? 'selected' : ''}>Last 90 days</option><option value="weekly" ${period === 'weekly' ? 'selected' : ''}>Last 7 days</option><option value="monthly" ${period === 'monthly' ? 'selected' : ''}>Last 30 days</option></select></div><div data-attendance-history>${renderSectionAttendanceHistory(data, period)}</div>`;
}

function renderSectionTeachers(data, target) {
  const options = data.teacherDirectory.map(item => `<option value="${item.id}">${escapeHtml(item.name)} · ${escapeHtml(item.email)}</option>`).join('');
  target.innerHTML = `<div class="section-panel-heading"><div><h2>Teacher assignment</h2><p>Assign teachers to this class section and choose its class teacher.</p></div></div><form data-section-teacher-form class="section-form-grid"><label>Teacher<select class="input" name="teacherId" required><option value="">Choose teacher</option>${options}</select></label><label class="section-checkbox"><input type="checkbox" name="isClassTeacher"/> Set as class teacher</label><button class="btn primary" type="submit">Save assignment</button></form>${data.teachers.length ? `<div class="section-roster-table-wrap"><table class="section-roster-table"><thead><tr><th>Teacher</th><th>Email</th><th>Role</th><th>Subjects</th><th></th></tr></thead><tbody>${data.teachers.map(item => `<tr><td>${escapeHtml(item.teacher?.name || 'Unknown')}</td><td>${escapeHtml(item.teacher?.email || '')}</td><td>${item.isClassTeacher ? 'Class teacher' : 'Subject teacher'}</td><td>${(item.subjects || []).map(escapeHtml).join(', ') || '—'}</td><td><button type="button" class="btn ghost" data-remove-teacher="${item._id}">Remove</button></td></tr>`).join('')}</tbody></table></div>` : '<div class="section-roster-empty"><strong>No teachers assigned</strong><p>Assign a teacher to enable subject and timetable planning.</p></div>'}`;
}

function renderSectionSubjects(data, target) {
  const options = data.teacherDirectory.map(item => `<option value="${item.id}">${escapeHtml(item.name)}</option>`).join('');
  target.innerHTML = `<div class="section-panel-heading"><div><h2>Subjects</h2><p>Maintain this section’s subject list and subject teacher.</p></div></div><form data-section-subject-form class="section-form-grid"><input type="hidden" name="subjectId"/><label>Subject code<input class="input" name="code" maxlength="20" required/></label><label>Subject name<input class="input" name="name" maxlength="100" required/></label><label>Teacher<select class="input" name="teacherId"><option value="">Not assigned</option>${options}</select></label><button class="btn primary" type="submit" data-subject-submit>Add subject</button><button class="btn ghost" type="button" data-cancel-subject-edit hidden>Cancel edit</button></form>${data.subjects.length ? `<div class="section-roster-table-wrap"><table class="section-roster-table"><thead><tr><th>Code</th><th>Subject</th><th>Teacher</th><th>Status</th><th>Action</th></tr></thead><tbody>${data.subjects.map(item => `<tr><td>${escapeHtml(item.code)}</td><td>${escapeHtml(item.name)}</td><td>${escapeHtml(item.teacher?.name || 'Not assigned')}</td><td>${item.active ? 'Active' : 'Inactive'}</td><td><button class="btn ghost" type="button" data-edit-subject="${item._id}">Edit</button> <button class="btn ghost" type="button" data-toggle-subject="${item._id}" data-active="${item.active}">${item.active ? 'Deactivate' : 'Activate'}</button></td></tr>`).join('')}</tbody></table></div>` : '<div class="section-roster-empty"><strong>No subjects added yet</strong><p>Add the subject list before building the timetable or exams.</p></div>'}`;
}

function renderSectionTimetable(data, target) {
  const daysList = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const periodsList = [1, 2, 3, 4, 5, 6];
  const settings = loadCampusSettings();
  const lunchConfigured = Boolean(settings.lunchStart && settings.lunchEnd);
  const slotMap = new Map(data.timetable.map(item => [`${item.day}-${item.period}`, item]));

  const emptySlots = [];
  for (const d of daysList) {
    for (const p of periodsList) {
      if (!slotMap.has(`${d}-${p}`)) emptySlots.push(`${d.slice(0, 3)} P${p}`);
    }
  }

  const alertHtml = emptySlots.length
    ? `<div role="alert" style="margin-bottom:16px;padding:14px 16px;border:1px solid #fca5a5;border-radius:12px;background:#fef2f2;color:#991b1b;font-size:13px;font-weight:700;">
        ⚠️ Red Alert: ${escapeHtml(data.course)} Section ${escapeHtml(data.section)} has ${emptySlots.length} empty class period${emptySlots.length === 1 ? '' : 's'} (${escapeHtml(emptySlots.slice(0, 8).join(', '))}${emptySlots.length > 8 ? '…' : ''}). Assign a teacher and subject to every period so no class is left free.
       </div>`
    : `<div style="margin-bottom:16px;padding:12px 16px;border:1px solid #bbf7d0;border-radius:12px;background:#f0fdf4;color:#166534;font-size:13px;font-weight:700;">
        ✓ Complete: All ${daysList.length * periodsList.length} periods for ${escapeHtml(data.course)} Section ${escapeHtml(data.section)} are assigned.
       </div>`;

  const subjects = data.subjects.filter(item => item.active).map(item => `<option value="${escapeHtml(item.code)}">${escapeHtml(item.name)}</option>`).join('');
  const teachers = data.teacherDirectory.map(item => `<option value="${escapeHtml(item.id)}">${escapeHtml(item.name)}</option>`).join('');

  const matrixHtml = `
    <div class="section-roster-table-wrap" style="margin-bottom:20px;">
      <table class="section-roster-table">
        <thead>
          <tr>
            <th>Day / Period</th>
            ${periodsList.map(p => `<th>Period ${p}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${daysList.map(day => `
            <tr>
              <td><strong>${day}</strong></td>
              ${periodsList.map(p => {
                const slot = slotMap.get(`${day}-${p}`);
                if (!slot) {
                  return `<td style="background:#fff1f2;color:#be123c;border:1px solid #fecdd3;font-size:11px;font-weight:700;">⚠ Empty Class</td>`;
                }
                const subName = data.subjects.find(s => s.code === slot.subjectCode)?.name || slot.subjectCode;
                return `<td style="background:#f8fafc;">
                  <strong>${escapeHtml(subName)}</strong>
                  <small>${escapeHtml(slot.teacher?.name || 'Teacher')} · ${escapeHtml(slot.startTime)}–${escapeHtml(slot.endTime)}</small>
                  <button class="btn ghost" type="button" data-edit-timetable="${slot._id}" data-day="${escapeHtml(slot.day)}" data-period="${slot.period}" data-subject="${escapeHtml(slot.subjectCode)}" data-teacher="${escapeHtml(slot.teacherId)}" data-start="${escapeHtml(slot.startTime)}" data-end="${escapeHtml(slot.endTime)}" data-room="${escapeHtml(slot.room || '')}" style="margin-top:4px;padding:3px 7px;font-size:11px;">Edit</button>
                  <button class="btn ghost" type="button" data-remove-timetable="${slot._id}" aria-label="Delete ${escapeHtml(day)} period ${slot.period}" title="Delete ${day} period ${slot.period}" style="margin-top:4px;padding:3px 7px;font-size:11px;">Delete</button>
                </td>`;
              }).join('')}
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>`;

  target.innerHTML = `
    <div class="section-panel-heading"><div><h2>Weekly timetable</h2><p>Assign teachers and subjects across all periods. Empty class slots trigger a red alert.</p></div><div class="section-inline-tools"><button class="btn ghost" type="button" data-copy-monday ${data.timetable.some(item => item.day === 'Monday') ? '' : 'disabled title="Add at least one Monday period first."'}>Copy Monday to all days</button></div></div>
    <div class="section-lunch-banner" style="margin:0 0 12px;padding:12px;border-radius:10px;background:#fff7e6;color:#74551d;font-weight:700;">${lunchConfigured ? `Lunch break every day · ${escapeHtml(settings.lunchStart)}–${escapeHtml(settings.lunchEnd)}` : 'Daily lunch time is not set yet.'} Periods cannot overlap the lunch break; adjust the schedule first if needed.</div>
    <form data-section-lunch-form class="section-form-grid section-lunch-form">
      <label>Lunch starts<input class="input" type="time" name="lunchStart" value="${escapeHtml(settings.lunchStart || '')}" required></label>
      <label>Lunch ends<input class="input" type="time" name="lunchEnd" value="${escapeHtml(settings.lunchEnd || '')}" required></label>
      <button class="btn primary" type="submit">Save daily lunch</button>
    </form>
    ${alertHtml}
    <form data-section-timetable-form class="section-form-grid">
      <label>Day<select name="day" class="input" required>${daysList.map(day => `<option>${day}</option>`).join('')}</select></label>
      <label>Period<select name="period" class="input" required>${periodsList.map(p => `<option value="${p}">Period ${p}</option>`).join('')}</select></label>
      <label>Subject<select class="input" name="subjectCode" required><option value="">Choose subject</option>${subjects}</select></label>
      <label>Teacher<select class="input" name="teacherId" required><option value="">Choose teacher</option>${teachers}</select></label>
      <label>Start<input class="input" type="time" name="startTime" value="09:00" required></label>
      <label>End<input class="input" type="time" name="endTime" value="09:45" required></label>
      <label>Room<input class="input" name="room" maxlength="40" placeholder="Room 101"></label>
      <button class="btn primary" type="submit" data-timetable-submit>Add period</button>
      <button class="btn ghost" type="button" data-cancel-timetable-edit hidden>Cancel edit</button>
    </form>
    ${matrixHtml}`;
}

function renderSectionExams(data, target, selectedExamId = '') {
  const exam = data.examinations.find(item => item._id === selectedExamId);
  const activeSubjects = data.subjects.filter(item => item.active);
  target.innerHTML = `<div class="section-panel-heading"><div><h2>Examinations & results</h2><p>Create exams, record marks, calculate totals and publish results.</p></div></div><form data-section-exam-form class="section-form-grid"><label>Exam title<input class="input" name="title" maxlength="120" required placeholder="Unit Test 1"/></label><label>Exam date<input class="input" type="date" name="examDate" required/></label><div class="section-exam-subjects">${activeSubjects.map(item => `<label><input type="checkbox" name="examSubject" value="${escapeHtml(item.code)}" checked/> ${escapeHtml(item.name)} <span>Max</span><input class="input" type="number" name="max-${escapeHtml(item.code)}" value="100" min="1" max="1000"/><span>Pass</span><input class="input" type="number" name="pass-${escapeHtml(item.code)}" value="35" min="0" max="1000"/></label>`).join('')}</div><button class="btn primary" type="submit" ${activeSubjects.length ? '' : 'disabled'}>Create exam</button></form>${data.examinations.length ? `<div class="section-exam-list">${data.examinations.map(item => `<article class="section-exam-card"><div><strong>${escapeHtml(item.title)}</strong><span>${new Date(item.examDate).toLocaleDateString()} · ${item.subjects.length} subjects · ${item.resultCount} student records · ${item.published ? 'Published' : 'Draft'}</span></div><button class="btn ghost" type="button" data-edit-exam="${item._id}">Enter / view marks</button>${item.resultCount ? `<button class="btn ghost" type="button" data-publish-exam="${item._id}" data-published="${item.published}">${item.published ? 'Unpublish' : 'Publish results'}</button>` : ''}</article>`).join('')}</div>` : '<div class="section-roster-empty"><strong>No examinations created</strong><p>Add active subjects before creating an exam.</p></div>'}${exam ? renderExamResultsForm(exam, data.students) : ''}`;
}

function renderExamResultsForm(exam, students) {
  const results = new Map((exam.results || []).map(item => [item.studentId, item]));
  return `<form data-exam-results-form data-exam-id="${exam._id}"><h3>${escapeHtml(exam.title)} · Marks entry</h3><div class="section-roster-table-wrap"><table class="section-roster-table"><thead><tr><th>Student</th>${exam.subjects.map(subject => `<th>${escapeHtml(subject.code)} / ${subject.maxMarks}</th>`).join('')}<th>Total</th><th>%</th></tr></thead><tbody>${students.map(student => { const result = results.get(student.id); const scores = new Map((result?.scores || []).map(item => [item.code, item.marks])); const total = exam.subjects.reduce((sum, subject) => sum + Number(scores.get(subject.code) || 0), 0); const max = exam.subjects.reduce((sum, subject) => sum + subject.maxMarks, 0); return `<tr><td>${escapeHtml(student.full_name)}<small>${escapeHtml(student.id)}</small></td>${exam.subjects.map(subject => `<td><input class="input" type="number" min="0" max="${subject.maxMarks}" name="${escapeHtml(student.id)}:${escapeHtml(subject.code)}" value="${scores.get(subject.code) ?? ''}" ${exam.published ? 'disabled' : 'required'}/></td>`).join('')}<td>${total} / ${max}</td><td>${max ? Math.round(total / max * 100) : 0}%</td></tr>`; }).join('')}</tbody></table></div><button class="btn primary" type="submit" ${exam.published ? 'disabled' : ''}>Save marks</button><span data-section-form-message role="status"></span></form>`;
}

function renderSectionAssignments(data, target) {
  const subjects = data.subjects.filter(item => item.active).map(item => `<option>${escapeHtml(item.name)}</option>`).join('');
  const assignments = data.work.filter(item => item.type === 'assignment');
  const submissions = new Map();
  for (const item of data.submissions) {
    const key = String(item.workId);
    if (!submissions.has(key)) submissions.set(key, []);
    submissions.get(key).push(item);
  }
  target.innerHTML = `<div class="section-panel-heading"><div><h2>Assignments</h2><p>Create work for this section and review submitted answers with feedback and marks.</p></div></div><form data-section-assignment-form class="section-form-grid"><label>Title<input class="input" name="title" maxlength="140" required/></label><label>Subject<select class="input" name="subject"><option value="">General</option>${subjects}</select></label><label>Deadline<input class="input" name="dueDate" type="date" required/></label><label>Instructions<textarea class="input" name="details" maxlength="3000"></textarea></label><button class="btn primary" type="submit">Publish assignment</button></form>${assignments.length ? `<div class="section-work-list">${assignments.map(item => { const rows = submissions.get(String(item._id)) || []; return `<article class="section-work-card"><div class="section-work-card-head"><div><strong>${escapeHtml(item.title)}</strong><p>${escapeHtml(item.subject || 'General')} · Due ${item.dueDate ? new Date(item.dueDate).toLocaleDateString() : '—'}</p><small>${escapeHtml(item.details || '')}</small></div><span>${rows.length} / ${data.stats.totalStudents} submitted</span></div>${rows.length ? `<div class="section-roster-table-wrap"><table class="section-roster-table"><thead><tr><th>Student</th><th>Answer</th><th>Review & marks</th></tr></thead><tbody>${rows.map(row => `<tr><td>${escapeHtml(data.students.find(student => student.id === row.studentId)?.full_name || row.studentId)}</td><td>${escapeHtml(row.answer)}</td><td><form data-submission-feedback data-work-id="${item._id}" data-submission-id="${row._id}" class="section-feedback-form"><textarea class="input" name="feedback" maxlength="2000" placeholder="Feedback">${escapeHtml(row.feedback || '')}</textarea><input class="input" name="score" type="number" min="0" value="${row.score ?? ''}" placeholder="Score"/><input class="input" name="maxScore" type="number" min="1" value="${row.maxScore ?? ''}" placeholder="Max"/><button class="btn ghost" type="submit">Save review</button></form></td></tr>`).join('')}</tbody></table></div>` : '<p class="section-roster-empty">No submissions received yet.</p>'}<p class="section-pending-count">${Math.max(0, data.stats.totalStudents - rows.length)} pending submissions</p></article>`; }).join('')}</div>` : '<div class="section-roster-empty"><strong>No assignments published</strong><p>Create an assignment to collect work from this section.</p></div>'}`;
}

function renderSectionDocuments(data, target) {
  const documents = data.work.filter(item => item.type === 'document');
  target.innerHTML = `<div class="section-panel-heading"><div><h2>Student documents</h2><p>Upload documents for this section. Files are encrypted in MongoDB and served inline to authorized students and staff.</p></div></div><form data-section-document-form class="section-form-grid"><label>Document title<input class="input" name="title" maxlength="140" required/></label><label>Description<input class="input" name="details" maxlength="3000"/></label><label>File (PDF or image, max 1 MB)<input class="input" name="file" type="file" accept="application/pdf,image/png,image/jpeg,image/webp" required/></label><button class="btn primary" type="submit">Upload document</button></form>${documents.length ? `<div class="section-doc-grid">${documents.map(item => `<article class="section-work-card"><strong>${escapeHtml(item.title)}</strong><p>${escapeHtml(item.details || '')}</p><small>${escapeHtml(item.documentName)} · ${new Date(item.createdAt).toLocaleDateString()}</small><button class="btn ghost" type="button" data-section-document="${item._id}">View document</button></article>`).join('')}</div>` : '<div class="section-roster-empty"><strong>No documents shared</strong><p>Upload a certificate or required section document.</p></div>'}`;
}

function renderSectionAnnouncements(data, target) {
  const notices = data.work.filter(item => item.type === 'announcement');
  target.innerHTML = `<div class="section-panel-heading"><div><h2>Announcements</h2><p>Publish notices visible to students in this section.</p></div></div><form data-section-announcement-form class="section-form-grid"><label>Title<input class="input" name="title" maxlength="140" required/></label><label>Message<textarea class="input" name="details" maxlength="3000" required></textarea></label><label>Subject (optional)<select class="input" name="subject"><option value="">General</option>${data.subjects.filter(item => item.active).map(item => `<option>${escapeHtml(item.name)}</option>`).join('')}</select></label><button class="btn primary" type="submit">Publish notice</button></form>${notices.length ? `<div class="section-doc-grid">${notices.map(item => `<article class="section-work-card"><strong>${escapeHtml(item.title)}</strong><p>${escapeHtml(item.details)}</p><small>${escapeHtml(item.subject || 'General')} · ${new Date(item.createdAt).toLocaleString()}</small></article>`).join('')}</div>` : '<div class="section-roster-empty"><strong>No announcements</strong><p>Create a section-specific notice.</p></div>'}`;
}

function renderSectionParents(data, target) {
  target.innerHTML = `<div class="section-panel-heading"><div><h2>Parents & guardians</h2><p>Contact information from the section’s active student records.</p></div><button class="btn ghost" type="button" data-section-tab="students">Manage student records</button></div>${data.students.length ? `<div class="section-roster-table-wrap"><table class="section-roster-table"><thead><tr><th>Student / USN</th><th>Parent / guardian</th><th>Primary contact</th><th>Emergency contacts</th><th>Address</th></tr></thead><tbody>${data.students.map(student => `<tr><td><strong>${escapeHtml(student.full_name)}</strong><small>${escapeHtml(student.id)}</small></td><td>${escapeHtml(student.father_name || student.mother_name || '—')}</td><td>${escapeHtml(student.parent_contact || student.phone || student.father_phone || student.mother_phone || '—')}</td><td>${escapeHtml([student.father_phone, student.mother_phone].filter(Boolean).join(' · ') || '—')}</td><td>${escapeHtml([student.city, student.state, student.country].filter(Boolean).join(', ') || '—')}</td></tr>`).join('')}</tbody></table></div>` : '<div class="section-roster-empty"><strong>No active students</strong><p>Guardian contacts will appear when this section has students.</p></div>'}`;
}

function renderSectionReports(target, report = null) {
  target.innerHTML = `<div class="section-panel-heading"><div><h2>Reports & analytics</h2><p>Attendance, assignment completion, and published exam performance.</p></div><div class="section-inline-tools"><select class="input" data-report-days><option value="7">7 days</option><option value="30" selected>30 days</option><option value="90">90 days</option></select><button class="btn primary" type="button" data-load-section-report>Generate report</button></div></div>${report ? `<div class="section-stat-grid"><article><span>Active students</span><strong>${report.summary.students}</strong></article><article><span>Attendance rate</span><strong>${report.summary.attendanceRate === null ? '—' : `${report.summary.attendanceRate}%`}</strong></article><article><span>Submissions</span><strong>${report.summary.submissions} / ${report.summary.expectedSubmissions}</strong></article><article><span>Exam average</span><strong>${report.summary.examAverage === null ? '—' : `${report.summary.examAverage}%`}</strong></article></div><div class="section-inline-tools"><button class="btn ghost" type="button" data-export-section-report>Export student report CSV</button><button class="btn ghost" type="button" data-print-section-report>Print / Save as PDF</button></div><div class="section-roster-table-wrap"><table class="section-roster-table"><thead><tr><th>Student / USN</th><th>Attendance</th><th>Assignments</th><th>Published exam average</th></tr></thead><tbody>${report.students.map(student => `<tr><td>${escapeHtml(student.name)}<small>${escapeHtml(student.studentId)}</small></td><td>${student.attendanceRate === null ? '—' : `${student.attendanceRate}%`} · ${student.attendance.present} present, ${student.attendance.absent} absent, ${student.attendance.unmarked} unmarked</td><td>${student.assignmentCompletion === null ? '—' : `${student.assignmentCompletion}%`}</td><td>${student.examAverage === null ? '—' : `${student.examAverage}%`}</td></tr>`).join('')}</tbody></table></div>` : '<div class="section-roster-empty"><strong>Generate a section report</strong><p>Choose a date range to calculate attendance and academic progress.</p></div>'}`;
  if (report) { target.dataset.report = JSON.stringify(report); target.querySelector('[data-report-days]').value = String(report.days); }
}

async function renderSectionActivity(target, events = null) {
  target.innerHTML = `<div class="section-panel-heading"><div><h2>Section activity & audit</h2><p>Administrative actions recorded for this school, class, and section.</p></div><button class="btn ghost" type="button" data-refresh-section-activity>Refresh</button></div>${events ? events.length ? `<div class="section-roster-table-wrap"><table class="section-roster-table"><thead><tr><th>When</th><th>Actor role</th><th>Action</th><th>Outcome</th><th>Details</th></tr></thead><tbody>${events.map(item => `<tr><td>${new Date(item.createdAt).toLocaleString()}</td><td>${escapeHtml(item.actorRole)}</td><td>${escapeHtml(item.action)}</td><td>${escapeHtml(item.outcome)}</td><td>${escapeHtml(item.details)}</td></tr>`).join('')}</tbody></table></div>` : '<div class="section-roster-empty"><strong>No scoped activity recorded yet</strong><p>New section changes will appear here.</p></div>' : '<p>Loading activity…</p>'}`;
}

async function refreshSectionWorkspace(tab = sectionManagementView.querySelector('[data-section-tab].active')?.dataset.sectionTab || 'students', extraQuery = {}) {
  const query = tab === 'attendance' ? { date: activeAttendanceDate || localIsoDate(new Date()), ...extraQuery } : extraQuery;
  activeSectionWorkspace = await requestStudentApi(`/api/section-management/section${sectionScopeQuery(query)}`);
  activeSectionWorkspace.students = activeSectionWorkspace.students.map(mongoStudentToRosterRecord);
  renderSectionWorkspace(tab);
}

async function handleSectionWorkspaceClick(event) {
  const tab = event.target.closest('[data-section-tab]');
  if (tab) return renderSectionWorkspace(tab.dataset.sectionTab);
  if (event.target.closest('[data-dashboard]')) return navigateAppView('dashboard');
  if (event.target.closest('[data-all-classes]')) return navigateAppView('all-classes');
  if (event.target.closest('[data-section-back]')) return navigateAppView('sections', activeSectionContext.classId);
 if (event.target.closest('[data-add-student]')) {
    if (activeSectionWorkspace.stats.availableSeats <= 0) {
      showAppToast(`You can't add a student. ${activeSectionWorkspace.course} Section ${activeSectionWorkspace.section} is already full.`);
      return;
    }
    resetStudentFormFields(activeSectionContext.classId);
    openFormModal(activeSectionContext.classId);
    return;
  }
  const saveAttendance = event.target.closest('[data-save-attendance]');
  if (saveAttendance) {
    const changedStudentIds = [...sectionAttendancePendingIds];
    if (!changedStudentIds.length) return;
    const date = sectionManagementView.querySelector('[data-attendance-date]')?.value || activeAttendanceDate;
    const feedback = sectionManagementView.querySelector('[data-attendance-feedback]');
    try { await saveSectionAttendanceEntries(getSectionAttendanceEntries(), changedStudentIds, date, feedback, [...sectionManagementView.querySelectorAll('[data-attendance-toggle]')]); }
    catch (error) { showAppToast(error.message || 'Attendance was not saved.'); }
    return;
  }
  const markAll = event.target.closest('[data-mark-all-present]');
  if (markAll) {
    const toggles = [...sectionManagementView.querySelectorAll('[data-attendance-toggle]')];
    const changed = toggles.filter(toggle => !toggle.checked);
    if (!changed.length) { const feedback = sectionManagementView.querySelector('[data-attendance-feedback]'); if (feedback) feedback.textContent = 'All students are already marked present.'; return; }
    const date = sectionManagementView.querySelector('[data-attendance-date]')?.value || activeAttendanceDate;
    const feedback = sectionManagementView.querySelector('[data-attendance-feedback]');
    const changedStudentIds = changed.map(toggle => toggle.name.slice('attendance-'.length));
    changed.forEach(toggle => {
      const studentId = toggle.name.slice('attendance-'.length);
      sectionAttendanceState.set(studentId, 'Present');
      sectionAttendancePendingIds.add(studentId);
      syncSectionAttendanceToggle(toggle, 'Present');
    });
    updateSectionAttendanceCounts(calculateSectionAttendanceCounts());
    markAll.disabled = true;
    try { await saveSectionAttendanceEntries(getSectionAttendanceEntries(), changedStudentIds, date, feedback, toggles); }
    catch (error) { showAppToast(error.message || 'Attendance was not saved.'); }
    finally { markAll.disabled = false; }
    return;
  }
  const copyMonday = event.target.closest('[data-copy-monday]');
  if (copyMonday) {
    copyMonday.disabled = true;
    try {
      const result = await requestStudentApi(`/api/section-management/timetable/copy-monday${sectionScopeQuery()}`, {
        method: 'POST',
        body: JSON.stringify(activeSectionContext),
      });
      await refreshSectionWorkspace('timetable');
      showAppToast(result.message);
    } catch (error) {
      showAppToast(error.message || 'Could not copy Monday’s timetable.');
      copyMonday.disabled = false;
    }
    return;
  }
  const edit = event.target.closest('.section-edit-student');
  if (edit) return editStudent(edit.dataset.studentId);
  const restore = event.target.closest('.section-restore-student');
  if (restore) {
    const student = activeSectionWorkspace.archivedStudents.find(item => item.id === restore.dataset.studentId);
    if (!student || !confirm(`Restore ${student.full_name} to the active roster?`)) return;
    try { await updateStudentInMongoDB(student._mongoId, rosterRecordToMongoStudent(student, 'active')); await refreshSectionWorkspace('students'); }
    catch (error) { showAppToast(error.message || 'Could not restore student.'); }
    return;
  }
  const archive = event.target.closest('.section-archive-student');
  if (archive) {
    const student = activeSectionWorkspace.students.find(item => item.id === archive.dataset.studentId);
    if (!student || !confirm(`Move ${student.full_name} to Leaved Students?`)) return;
    try { await updateStudentInMongoDB(student._mongoId, rosterRecordToMongoStudent(student, 'leaved')); saveAllStudents(loadAllStudents().filter(item => item.id !== student.id)); await refreshSectionWorkspace(); }
    catch (error) { showAppToast(error.message || 'Could not archive student.'); }
    return;
  }
  const toggle = event.target.closest('[data-toggle-subject]');
  const editSubject = event.target.closest('[data-edit-subject]');
  if (editSubject) {
    const subject = activeSectionWorkspace.subjects.find(item => String(item._id) === editSubject.dataset.editSubject);
    const form = sectionManagementView.querySelector('[data-section-subject-form]');
    if (!subject || !form) return;
    form.elements.subjectId.value = subject._id;
    form.elements.code.value = subject.code;
    form.elements.code.disabled = true;
    form.elements.name.value = subject.name;
    form.elements.teacherId.value = subject.teacherId || '';
    form.querySelector('[data-subject-submit]').textContent = 'Save subject';
    form.querySelector('[data-cancel-subject-edit]').hidden = false;
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  const cancelSubjectEdit = event.target.closest('[data-cancel-subject-edit]');
  if (cancelSubjectEdit) { const form = cancelSubjectEdit.closest('form'); form.reset(); form.elements.code.disabled = false; form.querySelector('[data-subject-submit]').textContent = 'Add subject'; cancelSubjectEdit.hidden = true; return; }
  if (toggle) { try { await requestStudentApi(`/api/section-management/subjects/${toggle.dataset.toggleSubject}${sectionScopeQuery()}`, { method: 'PATCH', body: JSON.stringify({ active: toggle.dataset.active !== 'true' }) }); await refreshSectionWorkspace('subjects'); } catch (error) { showAppToast(error.message); } return; }
  const removeTeacher = event.target.closest('[data-remove-teacher]');
  if (removeTeacher && confirm('Remove this teacher assignment?')) { try { await requestStudentApi(`/api/teacher-assignments/${removeTeacher.dataset.removeTeacher}`, { method: 'DELETE' }); await refreshSectionWorkspace('teachers'); } catch (error) { showAppToast(error.message); } return; }
  const removePeriod = event.target.closest('[data-remove-timetable]');
  if (removePeriod && confirm('Remove this timetable period?')) { try { await requestStudentApi(`/api/section-management/timetable/${removePeriod.dataset.removeTimetable}${sectionScopeQuery()}`, { method: 'DELETE' }); await refreshSectionWorkspace('timetable'); } catch (error) { showAppToast(error.message); } return; }
  const editPeriod = event.target.closest('[data-edit-timetable]');
  if (editPeriod) {
    const form = sectionManagementView.querySelector('[data-section-timetable-form]');
    if (!form) return;
    form.dataset.editId = editPeriod.dataset.editTimetable;
    form.elements.day.value = editPeriod.dataset.day;
    form.elements.period.value = editPeriod.dataset.period;
    form.elements.subjectCode.value = editPeriod.dataset.subject;
    form.elements.teacherId.value = editPeriod.dataset.teacher;
    form.elements.startTime.value = editPeriod.dataset.start;
    form.elements.endTime.value = editPeriod.dataset.end;
    form.elements.room.value = editPeriod.dataset.room;
    form.querySelector('[data-timetable-submit]').textContent = 'Save changes';
    form.querySelector('[data-cancel-timetable-edit]').hidden = false;
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  const cancelTimetableEdit = event.target.closest('[data-cancel-timetable-edit]');
  if (cancelTimetableEdit) { const form = cancelTimetableEdit.closest('form'); form.reset(); delete form.dataset.editId; form.querySelector('[data-timetable-submit]').textContent = 'Add period'; cancelTimetableEdit.hidden = true; return; }
  const editExam = event.target.closest('[data-edit-exam]');
  if (editExam) {
    const id = editExam.dataset.editExam;
    try { const resultData = await requestStudentApi(`/api/section-management/examinations/${id}/results${sectionScopeQuery()}`); const exam = activeSectionWorkspace.examinations.find(item => item._id === id); if (exam) exam.results = resultData.results; renderSectionExams(activeSectionWorkspace, sectionManagementView.querySelector('[data-section-panel]'), id); }
    catch (error) { showAppToast(error.message || 'Could not load exam results.'); }
    return;
  }
  const publish = event.target.closest('[data-publish-exam]');
  if (publish) { try { await requestStudentApi(`/api/section-management/examinations/${publish.dataset.publishExam}/publish${sectionScopeQuery()}`, { method: 'PATCH', body: JSON.stringify({ published: publish.dataset.published !== 'true' }) }); await refreshSectionWorkspace('exams'); } catch (error) { showAppToast(error.message); } }
  const documentButton = event.target.closest('[data-section-document]');
  if (documentButton) { try { const response = await fetch(`/api/section-management/items/${encodeURIComponent(documentButton.dataset.sectionDocument)}/document${sectionScopeQuery()}`, { headers: { Authorization: `Bearer ${sessionStorage.getItem('authToken') || ''}` } }); if (!response.ok) throw new Error('Could not open this section document.'); const blob = await response.blob(); const url = URL.createObjectURL(blob); const opened = window.open(url, '_blank', 'noopener'); if (!opened) showAppToast('Allow pop-ups to view this document.'); setTimeout(() => URL.revokeObjectURL(url), 60000); } catch (error) { showAppToast(error.message); } return; }
  if (event.target.closest('[data-load-section-report]')) { const days = sectionManagementView.querySelector('[data-report-days]')?.value || '30'; try { const report = await requestStudentApi(`/api/section-management/reports${sectionScopeQuery({ days })}`); renderSectionReports(sectionManagementView.querySelector('[data-section-panel]'), report); } catch (error) { showAppToast(error.message); } return; }
  if (event.target.closest('[data-export-section-report]')) { exportSectionReport(sectionManagementView.querySelector('[data-section-panel]')); return; }
  if (event.target.closest('[data-print-section-report]')) { printSectionReport(sectionManagementView.querySelector('[data-section-panel]')); return; }
  if (event.target.closest('[data-refresh-section-activity]')) { try { const { events } = await requestStudentApi(`/api/section-management/activity${sectionScopeQuery()}`); renderSectionActivity(sectionManagementView.querySelector('[data-section-panel]'), events); } catch (error) { showAppToast(error.message); } }
}

async function handleSectionWorkspaceSubmit(event) {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  const message = form.querySelector('[data-section-form-message]');
  const showError = error => { if (message) message.textContent = error.message || 'Could not save changes.'; else showAppToast(error.message); };
  if (form.matches('[data-section-lunch-form]')) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(form));
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    try {
      const result = await requestStudentApi('/api/campus-settings/lunch', { method: 'PATCH', body: JSON.stringify(values) });
      campusSettingsCache = { ...campusSettingsCache, ...result.settings };
      try { localStorage.setItem('campus_settings_cache', JSON.stringify(campusSettingsCache)); }
      catch (error) { console.warn('Campus lunch time could not be cached locally:', error); }
      renderSectionTimetable(activeSectionWorkspace, sectionManagementView.querySelector('[data-section-panel]'));
      showAppToast(result.message);
    } catch (error) { showError(error); }
    finally { if (submit.isConnected) submit.disabled = false; }
    return;
  }
  if (form.matches('[data-section-teacher-form]')) {
    event.preventDefault(); const values = new FormData(form);
    try { const teacherId = values.get('teacherId'); const current = activeSectionWorkspace.teachers.find(item => String(item.teacherId) === String(teacherId)); await requestStudentApi('/api/teacher-assignments', { method: 'POST', body: JSON.stringify({ ...activeSectionContext, teacherId, subjects: current?.subjects || [], isClassTeacher: values.has('isClassTeacher') }) }); await refreshSectionWorkspace('teachers'); }
    catch (error) { showError(error); } return;
  }
  if (form.matches('[data-section-subject-form]')) {
    event.preventDefault(); const values = Object.fromEntries(new FormData(form));
    const subjectId = values.subjectId;
    delete values.subjectId;
    try {
      if (subjectId) await requestStudentApi(`/api/section-management/subjects/${encodeURIComponent(subjectId)}${sectionScopeQuery()}`, { method: 'PATCH', body: JSON.stringify({ name: values.name, teacherId: values.teacherId }) });
      else await requestStudentApi('/api/section-management/subjects', { method: 'POST', body: JSON.stringify({ ...activeSectionContext, ...values }) });
      await refreshSectionWorkspace('subjects');
    }
    catch (error) { showError(error); } return;
  }
  if (form.matches('[data-section-timetable-form]')) {
    event.preventDefault(); const values = Object.fromEntries(new FormData(form));
    const editId = form.dataset.editId;
    try {
      if (editId) await requestStudentApi(`/api/section-management/timetable/${encodeURIComponent(editId)}${sectionScopeQuery()}`, { method: 'PATCH', body: JSON.stringify({ ...values, period: Number(values.period) }) });
      else await requestStudentApi('/api/section-management/timetable', { method: 'POST', body: JSON.stringify({ ...activeSectionContext, ...values, period: Number(values.period) }) });
      await refreshSectionWorkspace('timetable');
    }
    catch (error) { showError(error); } return;
  }
  if (form.matches('[data-section-exam-form]')) {
    event.preventDefault(); const values = new FormData(form); const selected = values.getAll('examSubject');
    const subjects = selected.map(code => ({ code, maxMarks: Number(values.get(`max-${code}`)), passingMarks: Number(values.get(`pass-${code}`)) }));
    try { await requestStudentApi('/api/section-management/examinations', { method: 'POST', body: JSON.stringify({ ...activeSectionContext, title: values.get('title'), examDate: values.get('examDate'), subjects }) }); await refreshSectionWorkspace('exams'); }
    catch (error) { showError(error); } return;
  }
  if (form.matches('[data-exam-results-form]')) {
    event.preventDefault(); const values = new FormData(form); const examination = activeSectionWorkspace.examinations.find(item => item._id === form.dataset.examId);
    const results = activeSectionWorkspace.students.map(student => ({ studentId: student.id, scores: examination.subjects.map(subject => ({ code: subject.code, marks: Number(values.get(`${student.id}:${subject.code}`)) })) }));
    try {
      const examId = form.dataset.examId;
      await requestStudentApi(`/api/section-management/examinations/${examId}/results${sectionScopeQuery()}`, { method: 'PUT', body: JSON.stringify({ results }) });
      await refreshSectionWorkspace('exams');
      const saved = await requestStudentApi(`/api/section-management/examinations/${examId}/results${sectionScopeQuery()}`);
      const selectedExam = activeSectionWorkspace.examinations.find(item => item._id === examId);
      if (selectedExam) selectedExam.results = saved.results;
      renderSectionExams(activeSectionWorkspace, sectionManagementView.querySelector('[data-section-panel]'), examId);
      showAppToast('Marks saved. Totals and percentages are now shown.');
    }
    catch (error) { showError(error); }
    return;
  }
  if (form.matches('[data-section-assignment-form]') || form.matches('[data-section-announcement-form]')) {
    event.preventDefault(); const values = Object.fromEntries(new FormData(form)); const type = form.matches('[data-section-assignment-form]') ? 'assignment' : 'announcement';
    try { await requestStudentApi('/api/section-management/work', { method: 'POST', body: JSON.stringify({ ...activeSectionContext, ...values, type }) }); await refreshSectionWorkspace(type === 'assignment' ? 'assignments' : 'announcements'); }
    catch (error) { showError(error); } return;
  }
  if (form.matches('[data-section-document-form]')) {
    event.preventDefault(); const file = form.elements.file.files[0];
    if (!file || file.size > 1_048_576 || !['application/pdf','image/png','image/jpeg','image/webp'].includes(file.type)) { showError(new Error('Choose a supported PDF or image up to 1 MB.')); return; }
    try { const documentData = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result || '')); reader.onerror = () => reject(new Error('Could not read the selected file.')); reader.readAsDataURL(file); }); const values = Object.fromEntries(new FormData(form)); delete values.file; await requestStudentApi('/api/section-management/work', { method: 'POST', body: JSON.stringify({ ...activeSectionContext, ...values, type: 'document', documentName: file.name, documentType: file.type, documentData }) }); await refreshSectionWorkspace('documents'); }
    catch (error) { showError(error); } return;
  }
  if (form.matches('[data-submission-feedback]')) {
    event.preventDefault(); const values = Object.fromEntries(new FormData(form));
    try { await requestStudentApi(`/api/section-management/assignments/${form.dataset.workId}/submissions/${form.dataset.submissionId}${sectionScopeQuery()}`, { method: 'PATCH', body: JSON.stringify(values) }); await refreshSectionWorkspace('assignments'); }
    catch (error) { showError(error); }
  }
}

function exportSectionReport(panel) {
  try {
    const report = JSON.parse(panel?.dataset.report || 'null');
    if (!report) throw new Error('Generate a report before exporting it.');
    const rows = [['Student ID','Name','Email','Gender','Attendance rate','Present','Absent','Unmarked','Late','Assignment completion','Exam average']];
    for (const student of report.students) rows.push([student.studentId,student.name,student.email,student.gender,student.attendanceRate ?? '',student.attendance.present,student.attendance.absent,student.attendance.unmarked,student.attendance.late,student.assignmentCompletion ?? '',student.examAverage ?? '']);
    const csv = rows.map(row => row.map(value => `"${String(value ?? '').replace(/"/g,'""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = `${report.course.replace(/\W+/g,'-')}-section-${report.section}-report.csv`; link.click(); URL.revokeObjectURL(url);
  } catch (error) { showAppToast(error.message); }
}

function printSectionReport(panel) {
  const report = panel?.dataset.report;
  if (!report) return;
  const printWindow = window.open('', '_blank');
  if (!printWindow) { showAppToast('Allow pop-ups to print or save the report as PDF.'); return; }
  printWindow.opener = null;
  const title = `Section report · ${activeSectionContext.course} · Section ${activeSectionContext.section}`;
  const content = panel.innerHTML;
  printWindow.document.write(`<!doctype html><html><head><title>${escapeHtml(title)}</title><meta charset="utf-8"><style>body{font:14px Arial,sans-serif;color:#263447;margin:28px}h2{margin:0 0 8px}button,select{display:none!important}.section-stat-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:18px 0}.section-stat-grid article{padding:12px;border:1px solid #ccd5df;border-radius:8px}.section-stat-grid span,.section-stat-grid strong{display:block}.section-stat-grid strong{font-size:22px;margin-top:6px}.section-roster-table{width:100%;border-collapse:collapse;margin-top:14px}.section-roster-table th,.section-roster-table td{border:1px solid #ccd5df;padding:8px;text-align:left}.section-roster-table small{display:block;color:#64748b}@media print{body{margin:12mm}}</style></head><body><h1>${escapeHtml(title)}</h1><p>Generated ${new Date().toLocaleString()}</p>${content}</body></html>`);
  printWindow.document.close();
  printWindow.focus();
  printWindow.setTimeout(() => { printWindow.print(); printWindow.close(); }, 250);
}

window.addEventListener('popstate', event => {
  if (!getPortalUser()) {
    portalRedirecting = false;
    expirePortalSession();
    return;
  }
  restoreAppHistoryState(event.state);
});

window.addEventListener('pageshow', event => {
  if (!getPortalUser()) {
    if (event.persisted) portalRedirecting = false;
    expirePortalSession();
  }
});

function isStudentProfileForUser(student, user) {
  if (!student || !user) return false;
  if (user.studentId && String(student.id) === String(user.studentId)) return true;
  return Boolean(user.email && String(student.email || '').toLowerCase() === String(user.email).toLowerCase());
}

function readClassData(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? value : [];
  } catch { return []; }
}

function writeClassData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
  void persistCampusData(key, value);
}

function escapeClassText(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
}

function populateCountryOptions() {
  if (!fieldCountry) return;
  const names = new Intl.DisplayNames(['en'], { type: 'region' });
  const excludedCodes = new Set(['EU', 'EZ', 'UN', 'XA', 'XB', 'XU', 'XV', 'XZ', 'QO']);
  const countryNames = [];
  for (let first = 65; first <= 90; first++) {
    for (let second = 65; second <= 90; second++) {
      const code = String.fromCharCode(first, second);
      const name = names.of(code);
      if (name && name.toUpperCase() !== code && !/unknown region/i.test(name) && !excludedCodes.has(code)) countryNames.push(name);
    }
  }
  const uniqueNames = [...new Set(countryNames)].sort((a, b) => a.localeCompare(b, 'en'));
  fieldCountry.replaceChildren(new Option('Choose a country', ''));
  uniqueNames.forEach(name => fieldCountry.add(new Option(name, name)));
  fieldCountry.value = 'India';
}

function localIsoDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function formatDobForDisplay(isoDate) {
  const match = String(isoDate || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : '';
}

let dobCalendarMonth = new Date();
dobCalendarMonth.setFullYear(dobCalendarMonth.getFullYear() - 10);
let activeDateDisplay = null;
let activeDateValue = null;
function renderDobCalendar() {
  if (!dobCalendar) return;
  const year = dobCalendarMonth.getFullYear();
  const month = dobCalendarMonth.getMonth();
  const todayIso = localIsoDate(new Date());
  const monthNames = Array.from({ length: 12 }, (_, index) => new Intl.DateTimeFormat('en', { month: 'long' }).format(new Date(2020, index, 1)));
  const monthOptions = monthNames.map((name, index) => `<option value="${index}" ${index === month ? 'selected' : ''}>${name}</option>`).join('');
  const allowFuture = activeDateValue?.name === 'dueDate' || activeDateValue?.hasAttribute('data-allow-future');
  const lastYear = new Date().getFullYear() + (allowFuture ? 20 : 0);
  const yearOptions = Array.from({ length: lastYear - 1899 + 1 }, (_, index) => lastYear - index)
    .map(value => `<option value="${value}" ${value === year ? 'selected' : ''}>${value}</option>`).join('');
  const weekdayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => `<span class="dob-weekday">${day}</span>`).join('');
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const dayCount = new Date(year, month + 1, 0).getDate();
  const blankCells = Array.from({ length: offset }, () => '<span class="dob-day blank" aria-hidden="true"></span>').join('');
  const dayCells = Array.from({ length: dayCount }, (_, index) => {
    const day = index + 1;
    const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const selected = activeDateValue?.value === iso;
    const isToday = todayIso === iso;
    return `<button class="dob-day ${selected ? 'selected' : ''} ${isToday ? 'today' : ''}" type="button" data-dob-date="${iso}" ${!allowFuture && iso > todayIso ? 'disabled' : ''}>${day}</button>`;
  }).join('');
  dobCalendar.innerHTML = `<div class="dob-calendar-head"><button type="button" data-dob-month="-1" aria-label="Previous month">‹</button><select id="dobMonth" aria-label="Month">${monthOptions}</select><select id="dobYear" aria-label="Year">${yearOptions}</select><button type="button" data-dob-month="1" aria-label="Next month">›</button></div><div class="dob-calendar-grid dob-weekdays">${weekdayLabels}</div><div class="dob-calendar-grid dob-days">${blankCells}${dayCells}</div>`;
}

function openDobCalendar(display) {
  const wrap = display?.closest('.date-input-wrap');
  const valueInput = wrap?.querySelector('.date-value');
  if (!dobCalendar || !display || !valueInput) return;
  activeDateDisplay = display;
  activeDateValue = valueInput;
  if (valueInput.value) {
    const [year, month] = valueInput.value.split('-').map(Number);
    dobCalendarMonth = new Date(year, month - 1, 1);
  } else {
    const now = new Date();
    dobCalendarMonth = new Date(now.getFullYear() - (valueInput === fieldDob ? 10 : 0), now.getMonth(), 1);
  }
  if (dobCalendar.parentElement !== document.body) document.body.appendChild(dobCalendar);
  renderDobCalendar();
  dobCalendar.hidden = false;
  display.setAttribute('aria-expanded', 'true');
  const rect = display.getBoundingClientRect();
  const calendarHeight = 330;
  const top = window.innerHeight - rect.bottom < calendarHeight ? Math.max(8, rect.top - calendarHeight - 6) : rect.bottom + 6;
  dobCalendar.style.top = `${top}px`;
  dobCalendar.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - 320))}px`;
}

function closeDobCalendar() {
  if (dobCalendar) dobCalendar.hidden = true;
  activeDateDisplay?.setAttribute('aria-expanded', 'false');
  activeDateDisplay = null;
  activeDateValue = null;
}

document.addEventListener('click', event => {
  const display = event.target.closest?.('.date-picker-display');
  if (display) {
    if (!dobCalendar.hidden && activeDateDisplay === display) closeDobCalendar();
    else openDobCalendar(display);
    return;
  }
  if (event.target.closest?.('#dobCalendar')) return;
  closeDobCalendar();
});
dobCalendar?.addEventListener('click', event => {
  const monthButton = event.target.closest('[data-dob-month]');
  if (monthButton) {
    dobCalendarMonth.setMonth(dobCalendarMonth.getMonth() + Number(monthButton.dataset.dobMonth));
    renderDobCalendar();
    return;
  }
  const dayButton = event.target.closest('[data-dob-date]');
  if (!dayButton || dayButton.disabled || !activeDateValue || !activeDateDisplay) return;

  const selectedDate = dayButton.dataset.dobDate;
  if (!selectedDate) return;
  activeDateValue.value = selectedDate;
  activeDateDisplay.value = formatDobForDisplay(selectedDate);
  activeDateValue.dispatchEvent(new Event('input', { bubbles: true }));
  activeDateValue.dispatchEvent(new Event('change', { bubbles: true }));
  closeDobCalendar();
});
dobCalendar?.addEventListener('change', event => {
  if (event.target.id === 'dobMonth') dobCalendarMonth.setMonth(Number(event.target.value));
  if (event.target.id === 'dobYear') dobCalendarMonth.setFullYear(Number(event.target.value));
  renderDobCalendar();
});
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeDobCalendar(); });
window.addEventListener('resize', closeDobCalendar);
window.addEventListener('scroll', closeDobCalendar, true);

let appToastTimer;
const featureFormOrigins = new WeakMap();
function showAppToast(message) {
  if (message === null || message === undefined) return;
  let toast = document.getElementById('appToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'appToast';
    toast.className = 'app-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body?.appendChild(toast);
  }
  if (!toast) return;
  toast.replaceChildren(document.createTextNode(String(message)));
  toast.classList.add('show');
  clearTimeout(appToastTimer);
  appToastTimer = setTimeout(() => toast.classList.remove('show'), 3800);
}

function showMessageWindow(message, title = 'Message') {
  const windowEl = document.getElementById('messageWindow');
  const titleEl = document.getElementById('messageWindowTitle');
  const textEl = document.getElementById('messageWindowText');
  const closeButton = document.getElementById('messageWindowClose');
  if (!windowEl || !titleEl || !textEl || !closeButton) return;
  titleEl.textContent = String(title);
  textEl.textContent = String(message ?? '');
  windowEl.hidden = false;
  document.body.classList.add('has-message-window');
  closeButton.focus();
}

function closeMessageWindow() {
  const windowEl = document.getElementById('messageWindow');
  if (!windowEl || windowEl.hidden) return;
  windowEl.hidden = true;
  document.body.classList.remove('has-message-window');
}

document.getElementById('messageWindowClose')?.addEventListener('click', closeMessageWindow);
document.getElementById('messageWindow')?.addEventListener('click', event => {
  if (event.target.id === 'messageWindow') closeMessageWindow();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeMessageWindow();
});
window.alert = showMessageWindow;

function openFeatureFormWindow(form) {
  if (!form) return;
  if (classDashboard?.dataset.sidebarModuleOrigin) {
    form.hidden = false;
    form.classList.add('sidebar-feature-form-open');
    return;
  }
  const moduleWorkspace = classDashboard?.querySelector('.class-features-grid');
  if (moduleWorkspace) {
    moduleWorkspace.hidden = true;
    moduleWorkspace.classList.remove('module-window-open');
  }
  classDashboard?.querySelectorAll('[data-open-module]').forEach(button => button.classList.remove('selected'));
  if (!featureFormOrigins.has(form) && form.parentNode) {
    const marker = document.createComment('feature-form-origin');
    form.parentNode.insertBefore(marker, form);
    featureFormOrigins.set(form, marker);
  }
  document.body.appendChild(form);
  form.hidden = false;
  form.classList.add('form-window-open');
  document.body.classList.add('has-feature-form');
  if (!form.querySelector('.form-window-head')) {
    const titles = { assignment: 'Post class assignment', notice: 'Publish class announcement', timetable: 'Add timetable period' };
    const head = document.createElement('div');
    head.className = 'form-window-head';
    head.innerHTML = `<div><span class="section-eyebrow">${escapeClassText(classDashboard?.dataset.currentClass || 'CLASS')}</span><h3>${titles[form.dataset.classForm] || 'Class form'}</h3></div><button class="module-window-close" type="button" data-close-form="${form.id}" aria-label="Close form">×</button>`;
    form.insertBefore(head, form.firstChild);
  }
}

function closeFeatureFormWindow(form) {
  if (!form) return;
  if (classDashboard?.dataset.sidebarModuleOrigin) {
    form.hidden = true;
    form.classList.remove('sidebar-feature-form-open');
    return;
  }
  form.hidden = true;
  form.classList.remove('form-window-open');
  document.body.classList.remove('has-feature-form');
  const marker = featureFormOrigins.get(form);
  if (marker?.parentNode) {
    marker.parentNode.insertBefore(form, marker);
    marker.remove();
  }
  featureFormOrigins.delete(form);
}

function makeClassRecordId() {
  return window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function downloadClassReport(type) {
  const cls = classDashboard?.dataset.currentClass;
  const user = getPortalUser() || {};
  if (!cls) return;
  let headers = ['Class', 'Record'];
  let records = [];
  const classStudents = loadAllStudents().filter(student => student.class === cls);
  const students = user.role === 'student' ? classStudents.filter(student => isStudentProfileForUser(student, user)) : classStudents;
  const ownsStudent = id => user.role !== 'student' || String(students[0]?.id) === String(id);
  if (type === 'roster') { headers = ['Student ID','Student name','Email','Class','Father','Father phone','Mother','Mother phone']; records = students.map(item => [item.id,item.full_name,item.email,item.class,item.father_name,item.father_phone,item.mother_name,item.mother_phone]); }
  if (type === 'attendance') {
    headers = ['Student ID','Student name','Section','Total classes','Classes attended','Classes absent','Attendance percentage'];
    const attendanceRecords = loadAttendance().filter(record => record.className === cls);
    records = students.map(student => {
      const entries = attendanceRecords.map(record => (record.students || []).find(item => String(item.studentId) === String(student.id))).filter(Boolean);
      const attended = entries.filter(item => item.status === 'Present').length;
      const absent = entries.filter(item => item.status === 'Absent').length;
      const total = entries.filter(item => item.status === 'Present' || item.status === 'Absent').length;
      return [student.id,student.full_name,student.section || 'A',total,attended,absent,total ? `${((attended / total) * 100).toFixed(1)}%` : '0.0%'];
    });
  }
  if (type === 'marks') {
    const marks = loadMarks();
    const markEntries = Object.entries(marks).filter(([key]) => parseMarksStorageKey(key).classId === cls);
    const maxUnits = Math.max(1, ...markEntries.map(([,record]) => Math.max(0, Number(record.config?.unitCount) || 0, (record.studentScores && Object.values(record.studentScores).reduce((max, score) => Math.max(max, (score.units || []).length), 0)) || 0)));
    const maxTerminals = Math.max(1, ...markEntries.map(([,record]) => Math.max(0, Number(record.config?.terminalCount) || 0, (record.studentScores && Object.values(record.studentScores).reduce((max, score) => Math.max(max, (score.terminals || []).length), 0)) || 0)));
    headers = ['Student ID','Student name','Section','Subject',...Array.from({ length: maxUnits }, (_, index) => `Unit ${index + 1}`),...Array.from({ length: maxTerminals }, (_, index) => `Terminal ${index + 1}`),'Final exam','Total scored','Total max','Percentage'];
    records = markEntries.flatMap(([key,record]) => {
      const { section, subject } = parseMarksStorageKey(key);
      const max = record.config?.maxMarks || {};
      const unitMax = Number(max.unit) || 20;
      const terminalMax = Number(max.terminal) || 80;
      const finalMax = Number(max.finalExam) || 100;
      return Object.entries(record.studentScores || {}).filter(([id]) => ownsStudent(id)).map(([id,score]) => {
        const units = Array.from({ length: maxUnits }, (_, index) => score.units?.[index] ?? '');
        const terminals = Array.from({ length: maxTerminals }, (_, index) => score.terminals?.[index] ?? '');
        const finalExam = score.finalExam ?? '';
        const scored = [...units,...terminals,finalExam].filter(value => value !== '').reduce((sum, value) => sum + (Number(value) || 0), 0);
        const totalMax = (unitMax * maxUnits) + (terminalMax * maxTerminals) + finalMax;
        return [id,students.find(student => String(student.id) === String(id))?.full_name || '',students.find(student => String(student.id) === String(id))?.section || section,subject,...units,...terminals,finalExam,scored.toFixed(1).replace(/\.0$/, ''),totalMax.toFixed(1).replace(/\.0$/, ''),`${totalMax ? ((scored / totalMax) * 100).toFixed(1) : '0.0'}%`];
      });
    });
    records.push(...readClassData('school_assessment_scores').filter(item => item.classId === cls && ownsStudent(item.studentId)).map(item => [item.studentId,item.studentName,'',item.assessmentTitle,...Array(maxUnits).fill(''),...Array(maxTerminals).fill(''),item.score,'','','']));
  }
  if (type === 'fees') { headers = ['Student ID','Student name','Fee','Amount due','Amount paid','Balance','Due date','Receipt ID','Payment date']; records = readClassData('school_class_fees').filter(item => item.classId === cls && ownsStudent(item.studentId)).map(item => [item.studentId,item.studentName,item.label,item.amountDue,item.amountPaid,Math.max(0,Number(item.amountDue)-Number(item.amountPaid)),item.dueDate,item.receiptNo || '',item.paidAt || '']); }
  if (type === 'assignments') { headers = ['Title','Subject','Due date','Instructions','Completed submissions']; records = readClassData('school_assignments').filter(item => item.classId === cls).map(item => [item.title,item.subject,item.dueDate,item.description,Object.keys(item.submissions || {}).length]); }
  const csv = [headers, ...records].map(row => row.map(value => `"${String(value ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const blob = new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${cls.replace(/[^a-z0-9_-]/gi, '_')}-${type}-report.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}

function safeClassUrl(value) {
  try { const url = new URL(value); return ['http:', 'https:'].includes(url.protocol) ? url.href : '#'; }
  catch { return '#'; }
}

function renderWelcomeDashboard(students = loadAllStudents()) {
  const user = getPortalUser() || { name: 'Guest', role: 'student' };
  const role = user.role || 'student';
  const leaveNav = document.querySelector('[data-sidebar-module="leave-applications"]');
  if (leaveNav) leaveNav.hidden = !['admin', 'teacher'].includes(role);
  document.querySelectorAll('[data-sidebar-module="school-management"], [data-sidebar-module="support"]').forEach(item => { item.hidden = role !== 'admin'; });
  const teacherAssignmentsNav = document.querySelector('[data-sidebar-module="teacher-assignments"]');
  if (teacherAssignmentsNav) teacherAssignmentsNav.hidden = role !== 'admin';
  const correctionsNav = document.querySelector('[data-sidebar-module="correction-requests"]');
  if (correctionsNav) correctionsNav.hidden = role !== 'admin';
  const auditLogsNav = document.querySelector('[data-sidebar-module="audit-logs"]');
  if (auditLogsNav) auditLogsNav.hidden = role !== 'admin';
  const studentSupportNav = document.querySelector('[data-sidebar-module="student-support"]');
  if (studentSupportNav) studentSupportNav.hidden = !['admin', 'teacher'].includes(role);
  const recoveryNav = document.querySelector('[data-sidebar-module="recovery"]');
  if (recoveryNav) recoveryNav.hidden = role !== 'admin';
  const fullName = String(user.name || '').trim();
  const firstName = (fullName || user.email || '').trim().split(/\s+/)[0];
  const roleNames = { student: 'Student Portal', teacher: 'Teacher Portal', admin: 'Admin Portal' };
  const roleMessages = {
    student: 'Welcome to your student dashboard. Choose a class to view the available records and learning information.',
    teacher: 'Welcome to your teacher dashboard. Choose a class to manage attendance, subjects, and marks.',
    admin: 'Welcome to your admin dashboard. Choose a class to manage student profiles and academic records.'
  };
  const portalModules = {
    admin: [
      ['▣', 'Student records', 'Enroll, update and review student profiles.', 'Administration'],
      ['✓', 'Attendance oversight', 'Review attendance activity and class history.', 'Administration'],
      ['✎', 'Academic setup', 'Manage subjects, marks and classroom work.', 'Administration'],
      ['◷', 'Class operations', 'Publish announcements and maintain timetables.', 'Administration'],
      ['◈', 'Data security', 'Review access controls and audit events.', 'Protection']
    ],
    teacher: [
      ['✓', 'Attendance', 'Record attendance and review class sessions.', 'Teaching'],
      ['▤', 'Subjects & marks', 'Maintain subjects and enter student results.', 'Teaching'],
      ['✎', 'Assignments', 'Post work and follow class submissions.', 'Teaching'],
      ['◷', 'Class updates', 'Share announcements and view timetables.', 'Teaching']
    ],
    student: [
      ['◎', 'My profile', 'View the student record linked to your account.', 'My learning'],
      ['✎', 'Assignments', 'Check due work and mark tasks complete.', 'My learning'],
      ['▣', 'Announcements', 'Read updates shared by your class.', 'My learning'],
      ['◷', 'Timetable', 'See your weekly class schedule.', 'My learning']
    ]
  };
  const kicker = document.getElementById('welcomeKicker');
  const title = document.getElementById('welcomeTitle');
  const message = document.getElementById('welcomeMessage');
  const greeting = document.getElementById('userGreeting');
  const roleLabel = document.getElementById('userRole');
  const date = document.getElementById('dashboardDate');
  const stats = document.getElementById('dashboardStats');
  const moduleOverview = document.querySelector('.module-overview');
  const dashboardEmptyState = document.querySelector('.dashboard-empty-state');
  const dashboardSectionTitle = document.querySelector('#dashboardHome .dashboard-section-head h2');
  const dashboardSectionDescription = document.querySelector('#dashboardHome .dashboard-section-head p');
  const sidebarHint = document.querySelector('.sidebar-hint');
  const securityDashboard = document.getElementById('adminSecurityDashboard');
  if (securityDashboard) securityDashboard.hidden = role !== 'admin';
  const progressReportsGrid = document.getElementById('progressReportsGrid');
  if (progressReportsGrid) progressReportsGrid.hidden = role === 'admin';
  if (kicker) kicker.textContent = roleNames[role] || 'Campus Portal';
  if (title) {
    title.textContent = role === 'admin'
      ? fullName ? `Welcome back, ${fullName}!` : 'Welcome to the Admin Portal'
      : firstName ? `Welcome back, ${firstName}!` : `Welcome to the ${roleNames[role] || 'Campus Portal'}`;
  }
  if (message) {
    if (role === 'admin') {
      const campusName = String(loadCampusSettings().name || '').trim();
      const schoolName = String(user.schoolName || '').trim();
      const institution = campusName && campusName !== 'Students Record'
        ? `${campusName}'s`
        : schoolName ? `${schoolName}'s` : 'your college’s';
      message.textContent = `Welcome to ${institution} Student Record Portal. Manage campus records and review access controls and audit activity from one secure workspace.`;
    } else {
      message.textContent = roleMessages[role] || roleMessages.student;
    }
  }
  if (greeting) greeting.textContent = firstName || 'Welcome';
  if (roleLabel) roleLabel.textContent = roleNames[role] || 'Portal';
  if (moduleOverview) moduleOverview.innerHTML = (portalModules[role] || portalModules.student).map(([icon, name, description, scope]) => `<article class="module-overview-card"><span class="module-overview-icon">${icon}</span><div><h3>${name}</h3><p>${description}</p></div><span class="module-scope">${scope}</span></article>`).join('');
  if (dashboardSectionTitle) dashboardSectionTitle.textContent = ({ admin: 'Administration workspace', teacher: 'Teaching workspace', student: 'My learning space' })[role] || 'Campus workspace';
  if (dashboardSectionDescription) dashboardSectionDescription.textContent = ({ admin: 'Manage campus records and review activity across classes.', teacher: 'Choose a class to take attendance, manage learning, and share updates.', student: 'Your class, assignments, notices, and schedule are gathered here.' })[role] || roleMessages.student;
  if (dashboardEmptyState) dashboardEmptyState.innerHTML = `<div class="empty-state-icon">${role === 'student' ? '◎' : '←'}</div><div><h3>${role === 'student' ? 'Your class space is ready' : role === 'teacher' ? 'Choose a class to teach' : 'Your campus workspace is ready'}</h3><p>${role === 'student' ? 'Your assigned class is available in My class. Open it to see your profile, assignments, attendance, notices, and timetable.' : role === 'teacher' ? 'Select a class from the sidebar to manage attendance, marks, assignments, announcements, and the timetable.' : 'Select a class from the sidebar to manage student profiles, attendance, subjects, marks, and classroom modules.'}</p>${role === 'student' ? '<button class="student-open-class" type="button" data-open-own-class>Open my class</button>' : ''}</div>`;
  if (sidebarHint) sidebarHint.textContent = role === 'student' ? 'Only the class linked to your student account is shown.' : role === 'teacher' ? 'Choose a class to open its teaching tools.' : 'Choose a class to manage its student records and academic tools.';
  if (date) date.textContent = new Intl.DateTimeFormat('en-IN', { dateStyle: 'full' }).format(new Date());
  if (stats) {
    const attendanceRecords = loadAttendance();
    const subjectData = loadSubjects();
    const subjectCount = Object.values(subjectData).reduce((sum, items) => sum + (Array.isArray(items) ? items.length : 0), 0);
    const studentProfile = role === 'student' ? students.find(student => isStudentProfileForUser(student, user)) : null;
    const attendanceCount = role === 'student'
      ? (studentProfile ? attendanceRecords.filter(record => (record.students || []).some(entry => String(entry.studentId) === String(studentProfile.id))).length : 0)
      : attendanceRecords.length;
    const assignmentCount = readClassData('school_assignments').length;
    const noticeCount = readClassData('school_class_notices').length;
    const cards = role === 'student'
      ? [
          ['My student profile', studentProfile ? 'Linked' : 'Not linked', 'Matched by account email'],
          ['My class', studentProfile ? (classes.find(item => item.id === studentProfile.class)?.label || studentProfile.class) : '—', 'Ask your administrator to link your profile'],
          ['My attendance', attendanceCount, 'Saved attendance sessions'],
          ['My subjects', studentProfile ? (subjectData[studentProfile.class] || []).length : 0, 'Subjects in your class']
        ]
      : role === 'teacher' ? [
          ['Teaching classes', classes.length, 'Classes available to teachers'],
          ['Attendance sessions', attendanceCount, 'Sessions recorded'],
          ['Assignments', assignmentCount, 'Class work posted'],
          ['Announcements', noticeCount, 'Class updates published']
        ] : [
          ['Total students', students.length, 'Student profiles in this browser'],
          ['Classes', classes.length, 'Nursery through Class 12'],
          ['Attendance sessions', attendanceCount, 'Saved attendance records'],
          ['Subjects', subjectCount, 'Subjects set up across classes']
        ];
    stats.innerHTML = cards.map(([label, value, note]) => `<article class="dashboard-stat"><span>${label}</span><strong>${value}</strong><small>${note}</small></article>`).join('');
    renderAdminDashboardWidgets(role);
    if (role === 'admin') void renderAdminSecurityDashboard();
  }
}

async function renderAdminSecurityDashboard() {
  const activity = document.getElementById('securityActivityList');
  const controls = document.getElementById('securityControlsList');
  if (!activity || !controls || getPortalUser()?.role !== 'admin') return;
  const statusBadge = document.getElementById('securityDashboardStatus');
  try {
    const data = await requestStudentApi('/api/security/overview');
    const metrics = data.metrics || {};
    document.getElementById('securityEvents24h').textContent = String(metrics.totalEvents ?? 0);
    document.getElementById('securityFailedSignIns').textContent = String(metrics.failedSignIns ?? 0);
    document.getElementById('securitySuccessfulSignIns').textContent = String(metrics.successfulSignIns ?? 0);
    document.getElementById('securityUserCount').textContent = String(metrics.users ?? 0);
    const hasIssue = (data.controls || []).some(item => /unavailable|needs configuration/i.test(item.status));
    statusBadge.textContent = hasIssue ? 'Review required' : 'Controls active';
    statusBadge.classList.toggle('has-warning', hasIssue);
    statusBadge.classList.toggle('is-secure', !hasIssue);
    controls.innerHTML = (data.controls || []).map(item => {
      const issue = /unavailable|needs configuration/i.test(item.status);
      return `<div class="security-control-row"><span class="security-control-indicator ${issue ? 'is-warning' : ''}">${issue ? '!' : '✓'}</span><div><strong>${adminEscapeHtml(item.name)}</strong><small>${adminEscapeHtml(item.status)}</small></div></div>`;
    }).join('');
    const actionLabels = {
      'auth.login': 'Sign-in attempt',
      'auth.password-change': 'Password changed',
      'student.create': 'Student profile created',
      'student.update': 'Student profile updated',
      'student.delete': 'Student profile deleted',
      'leave.submit': 'Leave application submitted',
      'leave.approved': 'Leave application accepted',
      'leave.rejected': 'Leave application declined',
    };
    const events = data.recentEvents || [];
    activity.innerHTML = events.length ? events.map(event => {
      const failed = event.outcome === 'failure';
      const action = actionLabels[event.action] || event.action;
      const date = event.createdAt ? new Date(event.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'Time unavailable';
      return `<article class="security-activity-item"><span class="security-activity-dot ${failed ? 'is-warning' : ''}">${failed ? '!' : '✓'}</span><div><strong>${adminEscapeHtml(action)}</strong><small>${adminEscapeHtml(event.details || event.actorRole || 'System event')}</small></div><time>${adminEscapeHtml(date)}</time></article>`;
    }).join('') : '<div class="security-empty-state"><span>◈</span><strong>No audit events recorded yet</strong><p>Sign-ins and student or leave changes will appear here.</p></div>';
    const updated = document.getElementById('securityLastUpdated');
    if (updated) updated.textContent = `Updated ${new Date(data.generatedAt || Date.now()).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`;
  } catch (error) {
    statusBadge.textContent = 'Overview unavailable';
    statusBadge.classList.add('has-warning');
    controls.innerHTML = `<p class="security-load-error">${adminEscapeHtml(error.message || 'Security overview could not be loaded.')}</p>`;
    activity.innerHTML = '<div class="security-empty-state"><p>Audit activity is temporarily unavailable.</p></div>';
  }
}

function adminEscapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

function renderAdminDashboardWidgets(role) {
  const chart = document.getElementById('adminEnrollmentChart');
  const attendance = document.getElementById('adminAttendanceSnapshot');
  const alerts = document.getElementById('adminSmartAlerts');
  if (!chart || !attendance || !alerts) return;
  const roster = loadAllStudents();
  const attendanceRecords = loadAttendance();
  const subjectData = loadSubjects();
  const totalSubjects = Object.values(subjectData).reduce((sum, list) => sum + (Array.isArray(list) ? list.length : 0), 0);
  const enrollment = classes.map(item => ({
    label: item.label,
    count: roster.filter(student => String(student.class) === String(item.id)).length
  }));
  const nonEmpty = enrollment.filter(item => item.count > 0);
  if (!nonEmpty.length) {
    chart.innerHTML = '<p class="admin-empty-note">No student records yet. Add students to see enrollment by class.</p>';
  } else {
    const shown = nonEmpty.slice(0, 8);
    const max = Math.max(1, ...shown.map(item => item.count));
    chart.innerHTML = shown.map(item => `<div class="admin-bar-item" title="${adminEscapeHtml(item.label)}: ${item.count} students"><div class="admin-bar" style="height:${Math.max(6, Math.round(item.count / max * 88))}px"></div><small>${adminEscapeHtml(item.label)}</small></div>`).join('');
  }
  if (attendanceRecords.length) {
    const present = attendanceRecords.reduce((sum, record) => sum + (record.students || []).filter(entry => String(entry.status || '').toLowerCase() === 'present').length, 0);
    const marked = attendanceRecords.reduce((sum, record) => sum + (record.students || []).length, 0);
    const rate = marked ? Math.round(present / marked * 100) : 0;
    attendance.innerHTML = `<div class="admin-attendance-ring" style="--attendance-rate:${rate}%"><span>${rate}%</span></div><strong>${attendanceRecords.length} attendance session${attendanceRecords.length === 1 ? '' : 's'} recorded</strong><p>${present} present marks out of ${marked} recorded student marks.</p>`;
  } else {
    attendance.innerHTML = '<div class="admin-empty-icon">◷</div><strong>No attendance records yet</strong><p>Open a class to record attendance and track participation.</p>';
  }
  const missingEmail = roster.filter(student => !String(student.email || '').trim()).length;
  const reminders = [];
  if (!roster.length) reminders.push(['info', 'No student records yet', 'Start by adding students to your class lists.']);
  if (!attendanceRecords.length) reminders.push(['warning', 'Attendance has not been recorded', 'Take attendance in a class to start tracking participation.']);
  if (missingEmail) reminders.push(['warning', `${missingEmail} student profile${missingEmail === 1 ? '' : 's'} missing email`, 'Review student details and complete contact information.']);
  if (roster.length && attendanceRecords.length && !missingEmail) reminders.push(['success', 'Your records are up to date', `${roster.length} student profiles, ${attendanceRecords.length} attendance sessions and ${totalSubjects} subjects are available.`]);
  alerts.innerHTML = reminders.slice(0, 3).map(([type, title, detail]) => `<div class="admin-alert-row ${type}"><span>${type === 'warning' ? '!' : type === 'success' ? '✓' : 'i'}</span><div><strong>${title}</strong><small>${detail}</small></div></div>`).join('');
}

async function populateAssignmentSections(classId) {
  const select = classDashboard?.querySelector('[data-assignment-section]');
  if (!select) return;
  const selected = select.value;
  try {
    const { sections = [] } = await requestStudentApi(`/api/students/sections?course=${encodeURIComponent(classes.find(item => item.id === classId)?.label || '')}`);
    if (classDashboard.dataset.currentClass !== classId || !select.isConnected) return;
    select.innerHTML = `<option value="">All sections</option>${sections.map(item => `<option value="${escapeClassText(item.section)}">${escapeClassText(item.section)}</option>`).join('')}`;
    if (sections.some(item => item.section === selected)) select.value = selected;
  } catch (error) {
    showAppToast(error.message || 'Could not load active sections for assignments.');
  }
}

function renderLegacyAssignmentPhotoLinks(assignmentId, items) {
  const submissions = [...new Map(items
    .filter(item => item?.attachmentName && item.studentId)
    .map(item => [String(item.studentId), item])).values()];
  if (!submissions.length) return '';
  return submissions.map(item => `<button class="feature-small-btn" type="button" data-legacy-assignment-photo="${escapeClassText(assignmentId)}" data-student-id="${escapeClassText(item.studentId)}">View ${escapeClassText(item.studentId)} photo</button>`).join('');
}

function showClassDashboard(classId) {
  const cls = classes.find(item => item.id === classId);
  if (!cls || !dashboardHome || !classDashboard) return;
  if (formModal?.classList.contains('show')) closeForm();
  const user = getPortalUser();
  if (!user) return;
  const role = user.role || 'student';
  if (role === 'student' && !loadAllStudents().some(student => student.class === cls.id && isStudentProfileForUser(student, user))) return;
  const classStudents = loadAllStudents().filter(student => student.class === cls.id);
  const students = role === 'student'
    ? classStudents.filter(student => isStudentProfileForUser(student, user))
    : classStudents;
  const classmates = role === 'student'
    ? classStudents.filter(student => !isStudentProfileForUser(student, user) && String(student.full_name || '').trim())
      .sort((a, b) => String(a.full_name).localeCompare(String(b.full_name)))
    : [];
  const attendance = loadAttendance().filter(record => record.className === cls.id && (role !== 'student' || (record.students || []).some(entry => String(entry.studentId) === String(students[0]?.id))));
  const allSubjects = loadSubjects();
  const studentSection = students[0]?.section || 'A';
  const selectedSection = activeSectionContext?.classId === cls.id ? activeSectionContext.section : '';
  const subjects = role === 'student'
    ? allSubjects[`${cls.id}::${studentSection}`] || allSubjects[cls.id] || []
    : selectedSection
      ? allSubjects[`${cls.id}::${selectedSection}`] || allSubjects[cls.id] || []
      : [...new Set(Object.entries(allSubjects).filter(([key]) => key.startsWith(`${cls.id}::`)).flatMap(([, items]) => items || []))];
  const assignments = readClassData('school_assignments').filter(item => item.classId === cls.id);
  const notices = readClassData('school_class_notices').filter(item => item.classId === cls.id);
  const timetable = readClassData('school_timetable').filter(item => item.classId === cls.id);
  const canManage = role === 'admin' || role === 'teacher';
  const studentEmail = (user.email || user.studentId || '').toLowerCase();
  const myAssignments = assignments.filter(item => item.submissions?.[studentEmail]?.status !== 'complete');
  const studentMarks = role === 'student' && students[0] ? subjects.map(subject => {
    const record = getScopedMarksRecord(loadMarks(), cls.id, studentSection, subject);
    const scores = record?.studentScores?.[students[0].id];
    if (!scores) return '';
    const units = (scores.units || []).map(Number);
    const terminals = (scores.terminals || []).map(Number);
    const values = [...units, ...terminals, Number(scores.finalExam)];
    const hasMarks = values.some(value => Number.isFinite(value) && value > 0) || [ ...(scores.units || []), ...(scores.terminals || []), scores.finalExam ].some(value => value !== '' && value !== null && value !== undefined);
    if (!hasMarks) return '';
    const config = record.config || { unitCount: 1, terminalCount: 1, maxMarks: { unit: 20, terminal: 80, finalExam: 100 } };
    const total = values.reduce((sum, value) => sum + (Number.isFinite(value) ? value : 0), 0);
    const maximum = (Number(config.maxMarks?.unit) || 0) * (Number(config.unitCount) || (scores.units || []).length)
      + (Number(config.maxMarks?.terminal) || 0) * (Number(config.terminalCount) || (scores.terminals || []).length)
      + (Number(config.maxMarks?.finalExam) || 0);
    const percentage = maximum ? Math.min(100, total / maximum * 100) : 0;
    return `<article class="student-result-card"><span>${escapeClassText(subject)}</span><strong>${total} <small>/ ${maximum}</small></strong><div class="student-result-meter"><i style="width:${percentage}%"></i></div><small>${percentage.toFixed(1)}%</small></article>`;
  }).filter(Boolean).join('') : '';
  const classActions = role === 'admin' ? [
    ['roster', 'Student directory', 'Review and manage enrolled profiles'],
    ['add-student', 'Add student', 'Create a student profile'],
    ['attendance', 'Take attendance', 'Record today’s class'],
    ['attendance-records', 'Attendance history', 'Review saved sessions'],
    ['subjects', 'Subjects & marks', 'Manage academic results'],
    ['open:assignmentSection', 'Assignments & homework', 'Post and review class work'],
    ['open:announcementSection', 'Class announcements', 'Publish class updates'],
    ['open:timetableSection', 'Weekly timetable', 'Manage periods and rooms'],
    ['left-students', 'Leaved students', 'Review inactive student records'],
    ...[['progressSection','Student progress','Attendance, marks, and task completion'],['assessmentsSection','Assessments & exams','Schedule assessments and enter scores'],['feesSection','Fees & payments','Track dues and payments'],['resourcesSection','Learning materials','Share class resources and links'],['behaviourSection','Achievements & follow-up','Record milestones and follow-up'],['parentContactSection','Parent communication','Guardian contacts and communication log'],['classCalendarSection','Class calendar','Events, exams, and due dates'],['reportsSection','Class reports','Download class summaries']].map(([id,title,desc]) => [`open:${id}`,title,desc])
  ] : role === 'teacher' ? [
    ['roster', 'Class directory', 'View enrolled student profiles'],
    ['attendance', 'Take attendance', 'Record today’s class'],
    ['attendance-records', 'Attendance history', 'Review saved sessions'],
    ['subjects', 'Subjects & marks', 'Enter and review results'],
    ['open:assignmentSection', 'Assignments & homework', 'Post and review class work'],
    ['open:announcementSection', 'Class announcements', 'Publish class updates'],
    ['open:timetableSection', 'Weekly timetable', 'View and manage periods'],
    ...[['progressSection','Student progress','Attendance, marks, and task completion'],['assessmentsSection','Assessments & exams','Schedule assessments and enter scores'],['feesSection','Fees & payments','View class payment records'],['resourcesSection','Learning materials','Share class resources and links'],['behaviourSection','Achievements & follow-up','Record milestones and follow-up'],['parentContactSection','Parent communication','Guardian contacts and communication log'],['classCalendarSection','Class calendar','Events, exams, and due dates'],['reportsSection','Class reports','Download class summaries']].map(([id,title,desc]) => [`open:${id}`,title,desc])
  ] : [
    ['roster', 'My student profile', 'View your linked student record'],
    ['open:leaveApplicationSection', 'Leave application', 'Submit a leave request with supporting proof'],
    ['open:courseSection', 'My course', 'View your class and subjects'],
    ['attendance-records', 'My attendance', 'Review your attendance history'],
    ['open:classmatesSection', 'Classmates', 'See the names of students in your class'],
    ['open:assignmentSection', 'Assignments & homework', 'Check due work and progress'],
    ['open:resultsSection', 'My results', 'View your subject marks'],
    ['open:announcementSection', 'Class announcements', 'Read updates from your class'],
    ['open:timetableSection', 'Weekly timetable', 'View your class schedule'],
    ...[['progressSection','My progress','Review your learning summary'],['assessmentsSection','Assessments & exams','See assessment scores'],['feesSection','Fees & payments','Review your fee records'],['resourcesSection','Learning materials','Open shared class resources'],['behaviourSection','Achievements & follow-up','View your class records'],['classCalendarSection','Class calendar','Upcoming events and due dates'],['reportsSection','My reports','Download your class summaries']].map(([id,title,desc]) => [`open:${id}`,title,desc])
  ];
  const actionSymbols = {
    roster: '▤', 'add-student': '＋', attendance: '✓', 'attendance-records': '▥',
    subjects: '▦', 'open:assignmentSection': '✎', 'open:announcementSection': '◉',
    'open:timetableSection': '◷', 'open:resultsSection': '▧', 'left-students': '↶', 'open:progressSection': '◉',
    'open:assessmentsSection': '✎', 'open:feesSection': '₹', 'open:resourcesSection': '▣',
    'open:behaviourSection': '★', 'open:parentContactSection': '♧', 'open:classCalendarSection': '▦', 'open:reportsSection': '▤', 'open:classmatesSection': '♧', 'open:courseSection': '▣', 'open:leaveApplicationSection': '▤'
  };
  const classActionsHtml = classActions.map(([action, title, detail], index) => {
    const symbol = actionSymbols[action] || '◆';
    const contents = `<span class="class-action-symbol" aria-hidden="true">${symbol}</span><span class="class-action-number">${String(index + 1).padStart(2, '0')}</span><b>${title}</b><small>${detail}</small>`;
    return action.startsWith('open:')
      ? `<button type="button" data-open-module="${action.slice(5)}">${contents}</button>`
      : `<button type="button" data-class-action="${action}">${contents}</button>`;
  }).join('');
  classDashboard.dataset.currentClass = cls.id;
  classDashboard.innerHTML = `
    <div class="class-dashboard-head">
      <button class="back-dashboard choose-class-btn" type="button" data-class-action="overview"><span aria-hidden="true">▦</span> Choose Another Class</button>
      <div class="class-title-row"><div class="icon c-${cls.group}">${cls.id.length <= 2 ? cls.id.toUpperCase() : cls.id.slice(0, 2).toUpperCase()}</div><div><span class="welcome-kicker">CLASS WORKSPACE</span><h2>${cls.label}</h2><p>${roleNamesForDashboard(role)} · Overview and next steps</p></div></div>
    </div>
    <div class="dashboard-stats class-stats">
      <article class="dashboard-stat"><span>${role === 'student' ? 'Classmates' : 'Enrolled students'}</span><strong>${role === 'student' ? classStudents.length : students.length}</strong><small>Student profiles in ${cls.label}</small></article>
      <article class="dashboard-stat"><span>Subjects</span><strong>${subjects.length}</strong><small>Subjects configured</small></article>
      <article class="dashboard-stat"><span>Attendance sessions</span><strong>${attendance.length}</strong><small>Saved for this class</small></article>
      <article class="dashboard-stat"><span>Assignments</span><strong>${assignments.length}</strong><small>${role === 'student' ? `${myAssignments.length} to complete` : 'Class work posted'}</small></article>
    </div>
    <div class="class-dashboard-grid class-dashboard-toolkit-grid">
      <section class="dashboard-panel class-toolbox"><div class="dashboard-section-head"><div><span class="section-eyebrow">${role === 'admin' ? 'ADMINISTRATION' : role === 'teacher' ? 'TEACHING TOOLS' : 'STUDENT MODULES'}</span><h3>${role === 'student' ? 'My class modules' : 'What would you like to do?'}</h3><p>${role === 'admin' ? 'Manage campus records and class activity.' : role === 'teacher' ? 'Run class activities and support student learning.' : 'Open your learning tools and personal records.'}</p></div></div><div class="class-action-grid">${classActionsHtml}</div></section>
    </div>
    <section class="dashboard-panel class-roster-panel" id="classRosterPanel">
      ${role === 'admin'
        ? `<div class="dashboard-section-head"><div><span class="section-eyebrow">PEOPLE</span><h3>Student records</h3><p>Choose a section to review, add, edit, or archive student profiles.</p></div><button class="feature-add" type="button" data-class-action="roster">Open sections →</button></div>`
        : `<div class="dashboard-section-head"><div><span class="section-eyebrow">PEOPLE</span><h3>Student directory</h3><p>${students.length} ${students.length === 1 ? 'student' : 'students'} enrolled in ${cls.label}.</p></div></div>${students.length ? `<div class="roster-table-wrap"><table class="roster-table"><thead><tr><th>Student</th><th>Student ID</th><th>Email</th><th>Class</th></tr></thead><tbody>${students.map(student => `<tr><td><span class="roster-avatar">${escapeClassText((student.full_name || 'S').trim().slice(0,1).toUpperCase())}</span><strong>${escapeClassText(student.full_name || 'Unnamed student')}</strong></td><td>${escapeClassText(student.id || '—')}</td><td>${escapeClassText(student.email || '—')}</td><td><span class="roster-class-tag">${escapeClassText(cls.label)}</span></td></tr>`).join('')}</tbody></table></div>` : '<div class="roster-empty"><span>＋</span><div><strong>No student profiles in this class yet</strong></div></div>'}`}
    </section>
    <div class="class-features-grid">
      <section class="dashboard-panel feature-panel" id="assignmentSection">
        <div class="dashboard-section-head"><div><h3>Assignments & homework</h3><p>Class tasks, subjects, and due dates.</p></div>${canManage ? '<button class="feature-add" type="button" data-toggle-form="assignmentForm">＋ Add assignment</button>' : ''}</div>
        ${assignments.length ? `<div class="feature-list">${assignments.sort((a,b)=>(a.dueDate||'').localeCompare(b.dueDate||'')).map(item => {
          const status = item.submissions?.[studentEmail]?.status;
          const isComplete = role === 'student' && status === 'complete';
          return `<article class="feature-row"><div class="feature-row-main"><span class="feature-tag">${escapeClassText(item.subject || 'General')}</span><h4>${escapeClassText(item.title)}</h4><p>${escapeClassText(item.description || 'No extra instructions.')}</p><small>${item.section ? `Section ${escapeClassText(item.section)} · ` : 'All sections · '}Due ${escapeClassText(item.dueDate || 'No due date')} · Posted ${escapeClassText(item.createdAt || '')}</small>${canManage ? `<div class="legacy-submission-photos" data-submission-list="${escapeClassText(item.id)}">${renderLegacyAssignmentPhotoLinks(item.id, Object.values(item.submissions || {}))}<button class="feature-small-btn" type="button" data-load-assignment-submissions="${escapeClassText(item.id)}">Review submitted photos</button></div>` : ''}</div><div class="feature-row-actions">${role === 'student' ? `<span class="feature-status ${isComplete ? 'complete' : ''}">${isComplete ? 'Completed' : 'To do'}</span><label class="assignment-photo-picker">Assignment photo<input type="file" accept="image/png,image/jpeg,image/webp" data-assignment-photo="${escapeClassText(item.id)}"></label><button class="feature-small-btn" type="button" data-complete-assignment="${escapeClassText(item.id)}">${isComplete ? 'Replace photo' : 'Submit assignment'}</button>` : `<span class="feature-status">${Object.keys(item.submissions || {}).length} completed</span>`}${canManage && (role === 'admin' || item.createdByEmail === studentEmail) ? `<button class="feature-delete" type="button" aria-label="Delete assignment" data-delete-assignment="${escapeClassText(item.id)}">Delete</button>` : ''}</div></article>`;
        }).join('')}</div>` : '<div class="feature-empty">No assignments have been posted for this class yet.</div>'}
        ${canManage ? `<form class="feature-form" id="assignmentForm" data-class-form="assignment" hidden><label>Assignment title<input name="title" required maxlength="100" placeholder="e.g. Chapter 3 worksheet"></label><label>Subject<select name="subject" required>${subjects.length ? subjects.map(subject => `<option>${escapeClassText(subject)}</option>`).join('') : '<option value="General">General</option>'}</select></label><label>Section<select name="section" data-assignment-section><option value="">All sections</option>${['A','B','C','D'].map(section => `<option value="${section}">${section}</option>`).join('')}</select></label><label>Due date<div class="date-input-wrap"><input class="input dob-display date-picker-display" type="text" placeholder="DD/MM/YYYY" autocomplete="off" readonly required aria-haspopup="dialog" aria-expanded="false" /><input class="date-value" name="dueDate" type="hidden" /></div></label><label class="wide-field">Instructions<textarea name="description" rows="3" maxlength="1000" placeholder="What should students complete?"></textarea></label><div class="form-actions"><button class="btn primary" type="submit">Post assignment</button><button class="btn ghost" type="button" data-close-form="assignmentForm">Cancel</button></div></form>` : ''}
      </section>
      <section class="dashboard-panel feature-panel" id="announcementSection">
        <div class="dashboard-section-head"><div><h3>Class announcements</h3><p>Updates shared with this class.</p></div>${canManage ? '<button class="feature-add" type="button" data-toggle-form="noticeForm">＋ Add notice</button>' : ''}</div>
        ${notices.length ? `<div class="feature-list">${notices.slice().sort((a,b)=>(b.createdAt||'').localeCompare(a.createdAt||'')).map(item => `<article class="notice-row"><div><h4>${escapeClassText(item.title)}</h4><p>${escapeClassText(item.body)}</p><small>Posted ${escapeClassText(item.createdAt || '')} by ${escapeClassText(item.createdBy || 'Class teacher')}</small></div>${canManage && (role === 'admin' || item.createdByEmail === studentEmail) ? `<button class="feature-delete" type="button" data-delete-notice="${escapeClassText(item.id)}">Delete</button>` : ''}</article>`).join('')}</div>` : '<div class="feature-empty">No announcements yet.</div>'}
        ${canManage ? `<form class="feature-form" id="noticeForm" data-class-form="notice" hidden><label>Notice title<input name="title" required maxlength="100" placeholder="e.g. Parent meeting"></label><label class="wide-field">Message<textarea name="body" rows="3" required maxlength="1000" placeholder="Share the update with this class"></textarea></label><div class="form-actions"><button class="btn primary" type="submit">Publish notice</button><button class="btn ghost" type="button" data-close-form="noticeForm">Cancel</button></div></form>` : ''}
      </section>
      <section class="dashboard-panel feature-panel timetable-panel" id="timetableSection">
        <div class="dashboard-section-head"><div><h3>Weekly timetable</h3><p>Class schedule by day and period.</p></div>${canManage ? '<button class="feature-add" type="button" data-toggle-form="timetableForm">＋ Add period</button>' : ''}</div>
        ${timetable.length ? `<div class="timetable-list">${timetable.slice().sort((a,b)=>['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].indexOf(a.day)-['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].indexOf(b.day)||(a.startTime||'').localeCompare(b.startTime||'')).map(item => `<article class="timetable-row"><span class="timetable-day">${escapeClassText(item.day)}</span><strong>${escapeClassText(item.startTime)}–${escapeClassText(item.endTime)}</strong><span>${escapeClassText(item.subject)}</span><small>${escapeClassText(item.room || 'Room not set')}</small>${canManage && (role === 'admin' || item.createdByEmail === studentEmail) ? `<button class="feature-delete" type="button" data-delete-period="${escapeClassText(item.id)}">Remove</button>` : ''}</article>`).join('')}</div>` : '<div class="feature-empty">No timetable periods have been added.</div>'}
        ${canManage ? `<form class="feature-form" id="timetableForm" data-class-form="timetable" hidden><label>Day<select name="day" required>${['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].map(day => `<option>${day}</option>`).join('')}</select></label><label>Subject<select name="subject" required>${subjects.length ? subjects.map(subject => `<option>${escapeClassText(subject)}</option>`).join('') : '<option value="General">General</option>'}</select></label><label>Start<input name="startTime" type="time" required></label><label>End<input name="endTime" type="time" required></label><label>Room / link<input name="room" maxlength="60" placeholder="Room 12"></label><div class="form-actions"><button class="btn primary" type="submit">Save period</button><button class="btn ghost" type="button" data-close-form="timetableForm">Cancel</button></div></form>` : ''}
      </section>
      ${role === 'student' ? `<section class="dashboard-panel feature-panel" id="courseSection"><div class="dashboard-section-head"><div><span class="section-eyebrow">MY COURSE</span><h3>${escapeClassText(cls.label)}</h3><p>Your class information and enrolled subjects.</p></div><button class="module-window-close" type="button" data-close-module aria-label="Close module">×</button></div><div class="student-course-summary"><div><span>Class</span><strong>${escapeClassText(cls.label)}</strong></div><div><span>Students</span><strong>${classStudents.length}</strong></div><div><span>Subjects</span><strong>${subjects.length}</strong></div></div><div class="student-course-subjects">${subjects.length ? subjects.map(subject => `<span>${escapeClassText(subject)}</span>`).join('') : '<p>No subjects have been added to your class yet.</p>'}</div></section>` : ''}
      ${role === 'student' ? `<section class="dashboard-panel feature-panel" id="classmatesSection"><div class="dashboard-section-head"><div><span class="section-eyebrow">PEOPLE</span><h3>Classmates</h3></div><button class="module-window-close" type="button" data-close-module aria-label="Close module">×</button></div>${classmates.length ? `<div class="classmates-directory" role="list">${classmates.map(student => { const name = String(student.full_name).trim(); return `<article class="classmate-directory-row" role="listitem"><span class="roster-avatar" aria-hidden="true">${escapeClassText(name.slice(0, 1).toUpperCase())}</span><strong>${escapeClassText(name)}</strong></article>`; }).join('')}</div>` : '<p class="classmates-empty">No classmates are listed yet.</p>'}</section>` : ''}
      ${role === 'student' ? `<section class="dashboard-panel feature-panel" id="resultsSection"><div class="dashboard-section-head"><div><h3>My academic results</h3><p>Your saved marks by subject.</p></div></div>${studentMarks ? `<div class="student-results-grid">${studentMarks}</div>` : '<div class="feature-empty">No marks have been published for your subjects yet.</div>'}</section>` : ''}
      ${renderClassExtraModules(cls, role, students)}
    </div>`;
  classDashboard.classList.toggle('student-dashboard-layout', role === 'student');
  if (role === 'student') {
    installStudentDashboardLayout({ user, cls, student: students[0], assignments, notices, timetable, attendance, subjects });
  }
  dashboardHome.hidden = true;
  if (allClassesView) allClassesView.hidden = true;
  classDashboard.hidden = false;
  if (canManage) void populateAssignmentSections(cls.id);
  const moduleWorkspace = classDashboard.querySelector('.class-features-grid');
  if (moduleWorkspace) {
    moduleWorkspace.hidden = true;
    moduleWorkspace.querySelectorAll('.feature-panel').forEach(panel => { panel.hidden = true; });
  }
  overviewNav?.classList.remove('active');
  document.querySelectorAll('.class-nav-item').forEach(button => button.classList.toggle('selected', button.dataset.classSelect === cls.id));
}

function roleNamesForDashboard(role) {
  return ({ student: 'Student portal', teacher: 'Teacher portal', admin: 'Admin portal' })[role] || 'Campus portal';
}

function installStudentDashboardLayout({ user, cls, student, assignments, notices, timetable, attendance, subjects }) {
  const dashboard = classDashboard;
  if (!dashboard || !student) return;
  dashboard.classList.add('student-dashboard-layout');
  const campus = loadCampusSettings();
  const studentName = String(student.full_name || user.name || 'Student');
  const firstName = studentName.trim().split(/\s+/)[0];
  const email = String(student.email || user.email || '');
  const studentKey = email.toLowerCase() || String(student.id || '').toLowerCase();
  const allAttendance = attendance.flatMap(record => (record.students || [])
    .filter(entry => String(entry.studentId) === String(student.id))
    .map(entry => ({ ...entry, date: record.date, time: record.time }))
  ).sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
  const attended = allAttendance.filter(record => record.status === 'Present').length;
  const attendanceRate = allAttendance.length ? Math.round(attended / allAttendance.length * 100) : 0;
  const markPercentages = subjects.flatMap(subject => {
    const record = getScopedMarksRecord(loadMarks(), cls.id, student.section || 'A', subject);
    const score = record?.studentScores?.[student.id];
    if (!score) return [];
    const config = record.config || { unitCount: (score.units || []).length, terminalCount: (score.terminals || []).length, maxMarks: { unit: 20, terminal: 80, finalExam: 100 } };
    const units = (score.units || []).map(Number);
    const terminals = (score.terminals || []).map(Number);
    const values = [...units, ...terminals, Number(score.finalExam)];
    const total = values.reduce((sum, value) => sum + (Number.isFinite(value) ? value : 0), 0);
    const maximum = (Number(config.maxMarks?.unit) || 0) * (Number(config.unitCount) || units.length)
      + (Number(config.maxMarks?.terminal) || 0) * (Number(config.terminalCount) || terminals.length)
      + (Number(config.maxMarks?.finalExam) || 0);
    const hasScore = [...(score.units || []), ...(score.terminals || []), score.finalExam].some(value => value !== '' && value !== null && value !== undefined);
    return hasScore && maximum > 0 ? [total / maximum * 100] : [];
  });
  const averageMarks = markPercentages.length ? Math.round(markPercentages.reduce((sum, value) => sum + value, 0) / markPercentages.length) : 0;
  const completedAssignments = assignments.filter(item => item.submissions?.[studentKey]?.status === 'complete').length;
  const pendingAssignments = Math.max(0, assignments.length - completedAssignments);
  const assignmentRate = assignments.length ? Math.round(completedAssignments / assignments.length * 100) : 0;
  const ownPhoto = String(student.photo || user.profilePhoto || '');
  const photoMarkup = ownPhoto.startsWith('data:image/')
    ? `<img src="${ownPhoto}" alt="${escapeClassText(studentName)}" />`
    : `<span>${escapeClassText(studentName.trim().slice(0, 1).toUpperCase())}</span>`;
  const dayLabel = value => {
    if (!value) return 'Date pending';
    const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
    return Number.isNaN(date.getTime()) ? escapeClassText(value) : new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' }).format(date);
  };
  const sortedAssignments = assignments.slice().sort((a, b) => String(a.dueDate || '9999').localeCompare(String(b.dueDate || '9999')));
  const assignmentRows = sortedAssignments.slice(0, 5).map(item => {
    const isDone = item.submissions?.[studentKey]?.status === 'complete';
    return `<article class="student-task-row"><div class="student-task-subject">${escapeClassText(item.subject || 'Class work')}</div><div class="student-task-title"><strong>${escapeClassText(item.title || 'Assignment')}</strong><small>Due ${dayLabel(item.dueDate)}</small></div><span class="student-task-status ${isDone ? 'is-done' : ''}">${isDone ? 'Submitted' : 'To do'}</span></article>`;
  }).join('');
  const sortedHistory = allAttendance.slice(-7);
  const chartPoints = sortedHistory.map((record, index) => {
    const x = sortedHistory.length === 1 ? 190 : 26 + index * (328 / (sortedHistory.length - 1));
    const y = record.status === 'Present' ? 25 : 104;
    return `${x},${y}`;
  });
  const chartPath = chartPoints.length ? `M ${chartPoints.join(' L ')}` : '';
  const chartMarkup = sortedHistory.length
    ? `<svg class="student-attendance-chart" viewBox="0 0 380 130" role="img" aria-label="Attendance history across the last ${sortedHistory.length} sessions"><path class="chart-gridline" d="M20 25H365M20 65H365M20 105H365"/><path class="chart-line" d="${chartPath}"/>${chartPoints.map(point => { const [x, y] = point.split(','); return `<circle cx="${x}" cy="${y}" r="4"/>`; }).join('')}</svg><div class="student-chart-labels">${sortedHistory.map(record => `<span>${dayLabel(record.date)}</span>`).join('')}</div>`
    : '<div class="student-chart-empty">Attendance trends will appear after your teacher records class sessions.</div>';
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const offset = (monthStart.getDay() + 6) % 7;
  const eventDates = new Set([
    ...readClassData('school_class_calendar').filter(item => item.classId === cls.id).map(item => String(item.date || '').slice(0, 10)),
    ...assignments.map(item => String(item.dueDate || '').slice(0, 10))
  ].filter(value => /^\d{4}-\d{2}-\d{2}$/.test(value)));
  const calendarCells = [
    ...Array(offset).fill('<span class="student-calendar-day is-blank"></span>'),
    ...Array.from({ length: daysInMonth }, (_, index) => {
      const day = index + 1;
      const key = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      return `<span class="student-calendar-day ${day === now.getDate() ? 'is-today' : ''} ${eventDates.has(key) ? 'has-event' : ''}">${day}</span>`;
    })
  ].join('');
  const upcomingEvents = [
    ...assignments.map(item => ({ date: item.dueDate, title: item.title, kind: 'Assignment due' })),
    ...readClassData('school_class_calendar').filter(item => item.classId === cls.id).map(item => ({ date: item.date, title: item.title, kind: item.type || 'Class event' }))
  ].filter(item => item.date && String(item.date).slice(0, 10) >= localIsoDate(new Date())).sort((a, b) => String(a.date).localeCompare(String(b.date))).slice(0, 3);
  const campusLogo = isCampusLogoDataUrl(campus.logoData)
    ? `<img src="${escapeClassText(campus.logoData)}" alt="" />`
    : escapeClassText(String(campus.name || 'C').trim().slice(0, 1).toUpperCase());

  const nav = document.createElement('aside');
  nav.className = 'student-portal-nav';
  nav.setAttribute('aria-label', 'Student portal navigation');
  const establishmentYear = formatEstablishmentYear(campus.establishmentYear);
  const schoolRange = establishmentYear
    ? `Established ${escapeClassText(establishmentYear)} · Nursery → Class 12`
    : 'Nursery → Class 12';
  nav.innerHTML = `<div class="student-nav-brand"><span class="student-nav-logo">${campusLogo}</span><span><strong>${escapeClassText(campus.name || 'Campus')}</strong><small>${schoolRange}</small></span></div><span class="student-nav-section-label">LEARNING</span><nav><button class="student-nav-link is-active" type="button" data-student-home><span>⌂</span>Dashboard</button><button class="student-nav-link" type="button" data-open-module="courseSection"><span>▣</span>My course</button><button class="student-nav-link" type="button" data-open-module="assignmentSection"><span>▤</span>Assignments</button><button class="student-nav-link" type="button" data-open-module="classmatesSection"><span>♧</span>Classmates</button><button class="student-nav-link" type="button" data-class-action="attendance-records"><span>◷</span>Attendance</button><button class="student-nav-link" type="button" data-open-module="resultsSection"><span>▧</span>Results</button><button class="student-nav-link" type="button" data-open-module="timetableSection"><span>▦</span>Timetable</button><button class="student-nav-link" type="button" data-open-module="announcementSection"><span>◉</span>Announcements</button><button class="student-nav-link" type="button" data-open-module="resourcesSection"><span>▣</span>Learning materials</button><button class="student-nav-link" type="button" data-open-module="feesSection"><span>₹</span>Payments</button><button class="student-nav-link" type="button" data-open-module="leaveApplicationSection"><span>▤</span>Leave application</button><button class="student-nav-link" type="button" data-open-profile><span>◎</span>My profile</button></nav><div class="student-nav-help"><span>✦</span><strong>Need help?</strong><small>Contact your campus office for account or course support.</small></div>`;

  const shortcuts = document.createElement('section');
  shortcuts.className = 'student-shortcut-grid';
  shortcuts.setAttribute('aria-label', 'Quick student modules');
  shortcuts.innerHTML = `<button class="student-shortcut shortcut-teal" type="button" data-open-module="classmatesSection"><span class="student-shortcut-icon">♧</span><strong>Classmates</strong><small>${classmatesCountText(classStudentsForStudent(student, cls.id))}</small></button><button class="student-shortcut shortcut-blue" type="button" data-open-module="assignmentSection"><span class="student-shortcut-icon">▤</span><strong>Assignments</strong><small>${pendingAssignments} waiting</small></button><button class="student-shortcut shortcut-pink" type="button" data-open-module="resultsSection"><span class="student-shortcut-icon">▧</span><strong>My results</strong><small>${markPercentages.length} subjects scored</small></button><button class="student-shortcut shortcut-purple" type="button" data-open-module="timetableSection"><span class="student-shortcut-icon">◷</span><strong>Timetable</strong><small>${timetable.length} periods</small></button>`;

  const progress = document.createElement('section');
  progress.className = 'student-progress-board';
  progress.innerHTML = `<article class="student-progress-chart-card"><div class="student-board-heading"><div><span class="student-board-eyebrow">MY ATTENDANCE</span><h3>Learning rhythm</h3></div><span>${allAttendance.length} sessions</span></div>${chartMarkup}</article><article class="student-progress-rings-card"><div class="student-board-heading"><div><span class="student-board-eyebrow">PROGRESS SNAPSHOT</span><h3>How am I doing?</h3></div></div><div class="student-rings"><div class="student-ring-item"><span class="student-ring" style="--ring-value:${attendanceRate}%"><strong>${allAttendance.length ? `${attendanceRate}%` : '—'}</strong></span><b>Attendance</b></div><div class="student-ring-item"><span class="student-ring ring-blue" style="--ring-value:${averageMarks}%"><strong>${markPercentages.length ? `${averageMarks}%` : '—'}</strong></span><b>Marks</b></div></div></article>`;

  const tasks = document.createElement('section');
  tasks.className = 'student-assignment-board';
  tasks.innerHTML = `<div class="student-board-heading"><div><span class="student-board-eyebrow">KEEP MOVING</span><h3>Assignments</h3></div><button type="button" data-open-module="assignmentSection">View all →</button></div>${assignmentRows ? `<div class="student-task-list">${assignmentRows}</div>` : '<div class="student-chart-empty">No assignments have been posted for your class yet.</div>'}`;

  const rail = document.createElement('aside');
  rail.className = 'student-dashboard-rail';
  rail.innerHTML = `<section class="student-profile-card"><div class="student-profile-cover"></div><div class="student-profile-details"><div class="student-profile-photo">${photoMarkup}</div><h3>${escapeClassText(studentName)}</h3><p>${escapeClassText(email || 'Student account')}</p><dl><div><dt>Student ID</dt><dd>${escapeClassText(student.id || '—')}</dd></div><div><dt>Class</dt><dd>${escapeClassText(cls.label)}</dd></div>${establishmentYear ? `<div><dt>Established</dt><dd>${escapeClassText(establishmentYear)}</dd></div>` : ''}</dl><button type="button" class="student-profile-button" data-open-profile>View profile</button></div></section><section class="student-calendar-card"><div class="student-calendar-heading"><div><span class="student-board-eyebrow">YOUR SCHEDULE</span><h3>${escapeClassText(new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(now))}</h3></div><button type="button" aria-label="Open class calendar" data-open-module="classCalendarSection">→</button></div><div class="student-calendar-grid"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span>${calendarCells}</div><div class="student-upcoming-list">${upcomingEvents.length ? upcomingEvents.map(event => `<div><span>${dayLabel(event.date)}</span><p><small>${escapeClassText(event.kind)}</small><strong>${escapeClassText(event.title || 'Class event')}</strong></p></div>`).join('') : '<p class="student-no-events">No upcoming events or due dates.</p>'}</div></section>`;

  dashboard.prepend(nav, shortcuts, progress, tasks);
  dashboard.append(rail);
}

function classStudentsForStudent(student, classId) {
  return loadAllStudents().filter(item => item.class === classId && String(item.id) !== String(student.id));
}

function classmatesCountText(classmates) {
  return `${classmates.length} ${classmates.length === 1 ? 'classmate' : 'classmates'}`;
}

function renderClassExtraModules(cls, role, students) {
  const user = getPortalUser() || {};
  const canManage = ['admin', 'teacher'].includes(role);
  const isStudent = role === 'student';
  const ownStudent = isStudent ? students[0] : null;
  const studentOptions = students.map(student => `<option value="${escapeClassText(student.id)}">${escapeClassText(student.full_name || student.id)} · ${escapeClassText(student.id)}</option>`).join('');
  const ownOptions = ownStudent ? `<option value="${escapeClassText(ownStudent.id)}">${escapeClassText(ownStudent.full_name || ownStudent.id)}</option>` : '';
  const visibleStudentOptions = isStudent ? ownOptions : studentOptions;
  const rows = (key) => readClassData(key).filter(item => item.classId === cls.id);
  const panel = (id, title, description, content) => `<section class="dashboard-panel feature-panel extra-feature-panel" id="${id}"><div class="dashboard-section-head"><div><h3>${title}</h3><p>${description}</p></div><button class="module-window-close" type="button" data-close-module aria-label="Close module">×</button></div>${content}</section>`;
  const field = (label, name, type = 'text', placeholder = '') => `<label>${label}<input name="${name}" type="${type}" ${type === 'date' ? '' : 'maxlength="120"'} ${placeholder ? `placeholder="${placeholder}"` : ''} required></label>`;
  const selectStudent = `<label>Student<select name="studentId" required>${visibleStudentOptions || '<option value="">No student profiles available</option>'}</select></label>`;

  const assessments = rows('school_assessments');
  const scores = rows('school_assessment_scores').filter(score => !isStudent || String(score.studentId) === String(ownStudent?.id));
  const assessmentModule = panel('assessmentsSection', 'Assessments & exams', 'Plan assessments and record scores for this class.', `${canManage ? `<form class="feature-form extra-module-form" data-extra-form="assessment"><label>Assessment title<input name="title" required maxlength="100" placeholder="e.g. Unit test 1"></label><label>Subject<select name="subject" required>${(loadSubjects()[cls.id] || []).map(subject => `<option>${escapeClassText(subject)}</option>`).join('') || '<option>General</option>'}</select></label>${field('Assessment date','date','date')}${field('Maximum marks','maxMarks','number','100')}<div class="form-actions"><button class="btn primary" type="submit">Add assessment</button></div></form>${assessments.length ? `<form class="feature-form extra-module-form" data-extra-form="score"><label>Assessment<select name="assessmentId" required>${assessments.map(item => `<option value="${escapeClassText(item.id)}">${escapeClassText(item.title)}</option>`).join('')}</select></label>${selectStudent}${field('Score','score','number','Marks earned')}<div class="form-actions"><button class="btn primary" type="submit">Save score</button></div></form>` : ''}` : ''}<div class="feature-list">${assessments.map(item => { const itemScores = scores.filter(score => score.assessmentId === item.id); return `<article class="feature-row"><div class="feature-row-main"><span class="feature-tag">${escapeClassText(item.subject)}</span><h4>${escapeClassText(item.title)}</h4><small>${escapeClassText(item.date)} · Maximum ${escapeClassText(item.maxMarks)} marks · ${itemScores.length} scores entered</small>${itemScores.map(score => `<p>${escapeClassText(score.studentName)}: ${escapeClassText(score.score)} / ${escapeClassText(item.maxMarks)}</p>`).join('')}</div></article>`; }).join('') || '<div class="feature-empty">No assessments have been set for this class.</div>'}</div>`);

  const feeRecords = rows('school_class_fees').filter(item => !isStudent || String(item.studentId) === String(ownStudent?.id));
  const feesModule = panel('feesSection', 'Fees & payments', 'Keep a class-level record of fees due and payments received.', `${role === 'admin' ? `<form class="feature-form extra-module-form" data-extra-form="fee">${selectStudent}${field('Fee / term','label','text','e.g. Term 1 tuition')}${field('Amount due (₹)','amountDue','number','0')}${field('Amount paid (₹)','amountPaid','number','0')}${field('Due date','dueDate','date')}<div class="form-actions"><button class="btn primary" type="submit">Save fee record</button></div></form>` : ''}<div class="feature-list">${feeRecords.map(item => `<article class="feature-row"><div class="feature-row-main"><h4>${escapeClassText(item.label)}</h4><p>${escapeClassText(item.studentName)} · ₹${escapeClassText(item.amountPaid)} paid of ₹${escapeClassText(item.amountDue)}</p><small>Due ${escapeClassText(item.dueDate)} · Balance ₹${Math.max(0, Number(item.amountDue) - Number(item.amountPaid)).toFixed(2)}${item.receiptNo ? ` · Receipt ${escapeClassText(item.receiptNo)} issued ${escapeClassText(item.paidAt)}` : ''}</small></div></article>`).join('') || '<div class="feature-empty">No fee records for this class yet.</div>'}</div>`);

  const resources = rows('school_class_resources');
  const resourcesModule = panel('resourcesSection', 'Learning materials', 'Share worksheets, reading, and links with the class.', `${canManage ? `<form class="feature-form extra-module-form" data-extra-form="resource">${field('Resource title','title','text','e.g. Fractions practice')}${field('Resource link','url','url','https://')}<label>Type<select name="category"><option>Worksheet</option><option>Reading</option><option>Video</option><option>Other</option></select></label><label class="wide-field">Description<textarea name="description" rows="2" maxlength="500"></textarea></label><div class="form-actions"><button class="btn primary" type="submit">Share resource</button></div></form>` : ''}<div class="feature-list">${resources.map(item => `<article class="feature-row"><div class="feature-row-main"><span class="feature-tag">${escapeClassText(item.category)}</span><h4>${escapeClassText(item.title)}</h4><p>${escapeClassText(item.description)}</p><a href="${escapeClassText(safeClassUrl(item.url))}" target="_blank" rel="noopener noreferrer">Open learning material ↗</a></div></article>`).join('') || '<div class="feature-empty">No learning materials have been shared.</div>'}</div>`);

  const behavior = rows('school_class_behaviour').filter(item => !isStudent || (String(item.studentId) === String(ownStudent?.id) && item.type === 'Achievement'));
  const behaviourModule = panel('behaviourSection', 'Achievements & follow-up', 'Recognize achievements and record supportive follow-up notes.', `${canManage ? `<form class="feature-form extra-module-form" data-extra-form="behaviour">${selectStudent}<label>Record type<select name="type"><option>Achievement</option><option>Follow-up</option></select></label><label class="wide-field">Note<textarea name="note" rows="3" maxlength="700" required placeholder="Write a respectful, factual note"></textarea></label>${field('Date','date','date')}<div class="form-actions"><button class="btn primary" type="submit">Save record</button></div></form>` : ''}<div class="feature-list">${behavior.map(item => `<article class="feature-row"><div class="feature-row-main"><span class="feature-tag">${escapeClassText(item.type)}</span><h4>${escapeClassText(item.studentName)}</h4><p>${escapeClassText(item.note)}</p><small>${escapeClassText(item.date)}</small></div></article>`).join('') || '<div class="feature-empty">No achievements or follow-up records yet.</div>'}</div>`);

  const parentNotes = rows('school_parent_contacts');
  const parentModule = panel('parentContactSection', 'Parent communication', 'View guardian contacts and keep a brief class communication log.', `${canManage ? `<form class="feature-form extra-module-form" data-extra-form="parent">${selectStudent}<label>Guardian<select name="guardian" required><option>Father</option><option>Mother</option><option>Other guardian</option></select></label><label>Contact method<select name="method"><option>Phone call</option><option>Email</option><option>In person</option><option>Message</option></select></label>${field('Date','date','date')}<label class="wide-field">Summary<textarea name="summary" rows="2" maxlength="500" required placeholder="Brief, appropriate summary of the contact"></textarea></label><div class="form-actions"><button class="btn primary" type="submit">Save contact log</button></div></form>` : ''}<div class="feature-list">${(isStudent ? [] : students.map(student => ({ student, guardian: 'Father', name: student.father_name, phone: student.father_phone })).concat(students.map(student => ({ student, guardian: 'Mother', name: student.mother_name, phone: student.mother_phone }))).filter(item => item.name || item.phone).map(item => `<article class="feature-row"><div class="feature-row-main"><h4>${escapeClassText(item.student.full_name)} · ${item.guardian}</h4><p>${escapeClassText(item.name || 'Guardian')} · ${escapeClassText(item.phone || 'No phone recorded')}</p></div></article>`)).join('')}${parentNotes.map(item => `<article class="notice-row"><div><h4>${escapeClassText(item.studentName)} · ${escapeClassText(item.guardian)}</h4><p>${escapeClassText(item.summary)}</p><small>${escapeClassText(item.date)} · ${escapeClassText(item.method)}</small></div></article>`).join('') || (isStudent ? '<div class="feature-empty">Parent communication is managed by campus teachers.</div>' : '<div class="feature-empty">No communication notes have been logged.</div>')}</div>`);

  const calendarItems = [
    ...rows('school_class_calendar').map(item => ({ ...item, calendarType: item.type || 'Class event' })),
    ...rows('school_assignments').map(item => ({ ...item, date: item.dueDate, calendarType: 'Assignment due' })),
    ...rows('school_class_notices').map(item => ({ ...item, date: String(item.createdAt || '').slice(0,10), calendarType: 'Announcement' })),
    ...rows('school_timetable').map(item => ({ ...item, date: item.day, title: item.subject, description: `${item.startTime || ''}–${item.endTime || ''}${item.room ? ` · ${item.room}` : ''}`, calendarType: 'Weekly timetable' }))
  ].filter(item => item.date).sort((a,b) => String(a.date).localeCompare(String(b.date)));
  const calendarModule = panel('classCalendarSection', 'Class calendar', 'See upcoming class events, assignment due dates, and announcements.', `${canManage ? `<form class="feature-form extra-module-form" data-extra-form="calendar">${field('Event title','title','text','e.g. Science exhibition')}${field('Date','date','date')}<label>Event type<select name="type"><option>Class event</option><option>Exam</option><option>Holiday</option><option>Trip</option></select></label><label class="wide-field">Details<textarea name="description" rows="2" maxlength="500"></textarea></label><div class="form-actions"><button class="btn primary" type="submit">Add calendar event</button></div></form>` : ''}<div class="feature-list">${calendarItems.map(item => `<article class="feature-row"><div class="feature-row-main"><span class="feature-tag">${escapeClassText(item.calendarType)}</span><h4>${escapeClassText(item.title)}</h4><small>${escapeClassText(item.date)}${item.description ? ` · ${escapeClassText(item.description)}` : ''}</small></div></article>`).join('') || '<div class="feature-empty">No class events or due dates are scheduled.</div>'}</div>`);

  const progressRows = students.map(student => {
    const ownAttendance = loadAttendance().flatMap(record => (record.className === cls.id ? record.students || [] : [])).filter(entry => String(entry.studentId) === String(student.id));
    const present = ownAttendance.filter(entry => entry.status === 'Present').length;
    const attendanceRate = ownAttendance.length ? Math.round(present / ownAttendance.length * 100) : null;
    const assignmentItems = rows('school_assignments');
    const completed = assignmentItems.filter(item => item.submissions?.[String(student.email || student.id).toLowerCase()]?.status === 'complete').length;
    const legacyMarks = Object.entries(loadMarks()).filter(([key]) => parseMarksStorageKey(key).classId === cls.id).flatMap(([, record]) => {
      const mark = record.studentScores?.[student.id];
      if (!mark) return [];
      const config = record.config || {};
      const earned = [...(mark.units || []), ...(mark.terminals || []), mark.finalExam].map(Number).filter(Number.isFinite).reduce((sum, value) => sum + value, 0);
      const maximum = (Number(config.maxMarks?.unit) || 0) * ((Number(config.unitCount) || (mark.units || []).length))
        + (Number(config.maxMarks?.terminal) || 0) * ((Number(config.terminalCount) || (mark.terminals || []).length))
        + (Number(config.maxMarks?.finalExam) || 0);
      return maximum > 0 ? [earned / maximum * 100] : [];
    });
    const scoreItems = rows('school_assessment_scores').filter(item => String(item.studentId) === String(student.id));
    const assessmentAverage = scoreItems.length ? `${Math.round(scoreItems.reduce((total, item) => { const assessment = assessments.find(entry => entry.id === item.assessmentId); return total + (assessment ? Number(item.score) / Number(assessment.maxMarks || 1) * 100 : 0); }, 0) / scoreItems.length)}% average across ${scoreItems.length} assessments` : 'No assessment scores';
    const markAverage = legacyMarks.length ? `${Math.round(legacyMarks.reduce((sum, value) => sum + value, 0) / legacyMarks.length)}% across ${legacyMarks.length} subjects` : 'No subject marks';
    return `<article class="feature-row"><div class="feature-row-main"><h4>${escapeClassText(student.full_name)}</h4><p>Attendance: ${attendanceRate === null ? 'No records' : `${attendanceRate}% (${present}/${ownAttendance.length})`} · Assignments: ${completed}/${assignmentItems.length} complete</p><small>Subjects: ${markAverage} · Assessments: ${assessmentAverage}</small></div></article>`;
  }).join('');
  const progressModule = panel('progressSection', 'Student progress', 'A quick view of attendance, marks, and assignment completion.', `${progressRows || '<div class="feature-empty">No student profiles are available.</div>'}`);

  const reportModule = panel('reportsSection', 'Class reports', 'Download class summaries for records, attendance, marks, fees, or assignments.', `<div class="class-report-actions">${[['roster','Student directory'],['attendance','Attendance summary'],['marks','Marks sheet'],['fees','Fee ledger'],['assignments','Assignment tracker']].map(([type,label]) => `<button class="feature-add" type="button" data-download-report="${type}">Download ${label} CSV</button>`).join('')}</div><p class="settings-help">Reports contain records for ${escapeClassText(cls.label)} only. Student accounts can download their own class records.</p>`);
  const leaveModule = isStudent ? panel('leaveApplicationSection', 'Leave applications', 'Submit a leave request with supporting proof and review your submissions.', `<form class="feature-form" id="leaveApplicationForm"><label>From<input name="fromDate" type="date" required></label><label>To<input name="toDate" type="date" required></label><label class="wide-field">Reason<textarea name="reason" rows="3" maxlength="1000" required placeholder="Explain why you need leave"></textarea></label><label class="wide-field">Proof (PDF, PNG, JPG, or WebP; max 1 MB)<input name="proof" type="file" accept="application/pdf,image/png,image/jpeg,image/webp" required></label><div class="form-actions"><button class="btn primary" type="submit">Submit leave application</button></div><p id="leaveApplicationStatus" role="status"></p></form><div id="myLeaveApplications" class="feature-list"><p>Loading your applications…</p></div>`) : '';

  return `${progressModule}${assessmentModule}${feesModule}${resourcesModule}${behaviourModule}${role === 'student' ? '' : parentModule}${calendarModule}${reportModule}${leaveModule}`;
}

function handleClassDashboardAction(action) {
  if (action === 'overview') {
    classDashboard.dataset.currentClass = '';
    navigateAppView('all-classes');
    return;
  }
  if (action === 'assignments') {
    document.getElementById('assignmentSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  if (action === 'assignment') {
    const form = document.getElementById('assignmentForm');
    if (form) { form.hidden = false; form.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    return;
  }
  if (action === 'roster') {
    document.getElementById('classRosterPanel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  const cls = classes.find(item => item.id === classDashboard.dataset.currentClass);
  if (!cls) return;
  classModal.dataset.currentClass = cls.id;
  classLabel.textContent = cls.label;
  if (action === 'add-student') {
    // Open directly over the workspace; do not leave the legacy class modal underneath.
    openAddForm?.click();
    return;
  }
  if (action === 'attendance') openAttendanceModal(cls.id);
  if (action === 'attendance-records') showAttendanceRecords();
  if (action === 'subjects') openSubjectsModal();
  if (action === 'left-students') showLeftStudents();
}

function openClassModule(moduleId) {
  const workspace = classDashboard?.querySelector('.class-features-grid');
  const selectedModule = document.getElementById(moduleId);
  if (!workspace || !selectedModule) return;
  workspace.hidden = false;
  workspace.classList.add('module-window-open');
  workspace.querySelectorAll('.feature-panel').forEach(panel => { panel.hidden = panel !== selectedModule; });
  let closeButton = selectedModule.querySelector('[data-close-module]');
  if (!closeButton) {
    closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.className = 'module-window-close';
    closeButton.dataset.closeModule = '';
    closeButton.setAttribute('aria-label', 'Close module');
    closeButton.textContent = '×';
    selectedModule.querySelector('.dashboard-section-head')?.appendChild(closeButton);
  }
  classDashboard.querySelectorAll('[data-open-module]').forEach(button => button.classList.toggle('selected', button.dataset.openModule === moduleId));
}

function returnToSidebarModuleChooser() {
  const module = classDashboard?.dataset.sidebarModuleOrigin;
  if (!module) return false;
  delete classDashboard.dataset.sidebarModuleOrigin;
  renderSidebarModule(module);
  return true;
}

// Class Modal Logic
function openClassModal(classId, label) {
  applyRolePermissions();
  classModal.classList.add('show');
  classModal.setAttribute('aria-hidden', 'false');
  classModalTitle.textContent = `${label}`;
  classLabel.textContent = label;
  classModal.dataset.currentClass = classId;
  classSearch.value = '';
  renderClassStudents(classId, '');
}

function applyRolePermissions() {
  const role = getPortalUser()?.role || 'student';
  if (openAddForm) openAddForm.hidden = role !== 'admin';
  if (importAdmissionsBtn) importAdmissionsBtn.hidden = role !== 'admin';
  if (document.getElementById('adminExcelActions')) document.getElementById('adminExcelActions').hidden = role !== 'admin';
  if (attendanceBtn) attendanceBtn.hidden = !['admin', 'teacher'].includes(role);
  if (viewAttendanceBtn) viewAttendanceBtn.hidden = role === 'student';
  if (viewLeftStudentsBtn) viewLeftStudentsBtn.hidden = role !== 'admin';
  if (subjectsBtn) subjectsBtn.hidden = role === 'student';
}

importAdmissionsBtn?.addEventListener("click", () => admissionsExcelInput?.click());
admissionsExcelInput?.addEventListener("change", async event => {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file) return;
  try {
    await importAdmissionsExcel(file);
  } catch (error) {
    showAppToast(error.message || "Could not import admissions.");
  }
});

downloadAdmissionTemplate?.addEventListener("click", async () => {
  try {
    const token = sessionStorage.getItem("authToken");
    const response = await fetch("/api/excel-import/templates/admissions", {
      headers: { Authorization: `Bearer ${token || ""}` }
    });
    if (!response.ok) {
      const details = await response.json().catch(() => ({}));
      throw new Error(details.message || `Could not download the admission Excel form (${response.status}).`);
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Student-Admission-Data-Template.xlsx";
    link.click();
    URL.revokeObjectURL(url);
  } catch (error) {
    showAppToast(error.message || "Could not download the template.");
  }
});

uploadAdmissionExcelHome?.addEventListener("click", () => admissionsExcelHomeInput?.click());
admissionsExcelHomeInput?.addEventListener("change", async event => {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file) return;
  try {
    await importAdmissionsExcel(file);
  } catch (error) {
    showAppToast(error.message || "Could not upload admissions.");
  }
});

function hideClassModal() {
  classModal.classList.remove('show'); 
  classModal.setAttribute('aria-hidden', 'true'); 
  classModal.dataset.currentClass = '';
}

function renderClassStudents(classId, filter) {
  const user = getPortalUser();
  if (!user) return;
  const allClassStudents = loadAllStudents().filter(s => s.class === classId && (user.role !== 'student' || isStudentProfileForUser(s, user)));
  
  if (classTotalCount) {
    classTotalCount.textContent = `Total Students: ${allClassStudents.length}`;
  }

  studentList.innerHTML = '';
  const f = (filter || '').trim().toLowerCase();

  const filtered = allClassStudents.filter(s => {
    if (!f) return true;
    return (s.full_name && s.full_name.toLowerCase().includes(f)) || (String(s.id).toLowerCase().includes(f));
  });

  filtered.sort((a, b) => {
    return String(a.id).localeCompare(String(b.id), undefined, { numeric: true, sensitivity: 'base' });
  });

  if (filtered.length === 0) {
    const li = document.createElement('li'); 
    li.className = 'student-item';
    li.innerHTML = `<div class="thumb">—</div><div class="info"><div class="name">No students found</div><div class="meta">Click "Add Student" to create one</div></div>`;
    studentList.appendChild(li);
    return;
  }

  filtered.forEach(st => {
    const li = document.createElement('li'); 
    li.className = 'student-item';
    const canManageStudent = user.role === 'admin';
    const initials = st.full_name ? st.full_name.split(' ').map(n => n[0]).slice(0, 2).join('') : 'ST';
    const avatarHtml = st.photo 
      ? `<img src="${st.photo}" alt="${st.full_name}" />`
      : initials;

    li.innerHTML = `
      <div class="thumb">${avatarHtml}</div>
      <div class="info">
          <div class="name" data-id="${st.id}">${st.full_name}</div>
          <div class="meta">ID: ${st.id} • Class ${st.class}</div>
      </div>
      ${canManageStudent ? `<div class="actions"><button class="edit-btn" data-id="${st.id}">Edit</button><button class="delete-btn" data-id="${st.id}">Delete</button></div>` : ''}
    `;
    studentList.appendChild(li);

    li.querySelector('.name').addEventListener('click', (ev) => {
      openDetailModal(ev.target.dataset.id);
    });

    li.querySelector(".edit-btn").addEventListener("click", () => {
      editStudent(st.id);
    });

    li.querySelector(".delete-btn").addEventListener("click", async () => {
      if (!confirm(`Move ${st.full_name} to Leaved Students?`)) return;
      let all = loadAllStudents();
      const studentToDelete = all.find(s => String(s.id) === String(st.id));
      if (!studentToDelete) return;

      if (studentToDelete._mongoId) {
        try {
          await updateStudentInMongoDB(
            studentToDelete._mongoId,
            rosterRecordToMongoStudent(studentToDelete, 'leaved')
          );
        } catch (error) {
          showAppToast(error.message || 'Could not archive student in MongoDB.');
          return;
        }
      }

      all = all.filter(s => String(s.id) !== String(st.id));
      saveAllStudents(all);

      const leftList = loadLeftStudents();
      studentToDelete.left_at = new Date().toISOString();
      leftList.push(studentToDelete);
      saveLeftStudents(leftList);

      renderClassStudents(classId, classSearch.value);
      renderCards(globalSearch.value);
    });
  });
}

// Student Form Logic
function editStudent(id) {
  if (getPortalUser()?.role !== 'admin') return;
  const all = loadAllStudents();
  const st = all.find(s => String(s.id) === String(id));
  if (!st) return;

  const originalIdField = document.getElementById("originalStudentId");
  if (originalIdField) originalIdField.value = st.id;

  document.getElementById("studentId").value = st.id;
  setStudentSectionValue(st.section || '');
  document.getElementById("field_name").value = st.full_name || '';
  document.getElementById("field_email").value = st.email || '';
  document.getElementById("field_gender").value = st.gender || 'Male';
  document.getElementById("field_dob").value = st.date_of_birth || '';
  if (fieldDobDisplay) fieldDobDisplay.value = formatDobForDisplay(fieldDob.value);
  document.getElementById("field_blood").value = st.blood_group || '';
  document.getElementById("field_father").value = st.father_name || '';
  document.getElementById("field_mother").value = st.mother_name || '';
  document.getElementById("field_father_phone").value = st.father_phone || '';
  document.getElementById("field_mother_phone").value = st.mother_phone || '';
  document.getElementById("field_city").value = st.city || '';
  document.getElementById("field_state").value = st.state || '';
  document.getElementById("field_postal").value = st.postal_code || '';
  const savedCountry = st.country || 'India';
  if (fieldCountry && !Array.from(fieldCountry.options).some(option => option.value === savedCountry)) fieldCountry.add(new Option(savedCountry, savedCountry));
  if (fieldCountry) fieldCountry.value = savedCountry;
  document.getElementById("field_notes").value = st.notes || '';

  if (st.photo) {
    studentPhotoData.value = st.photo;
    photoPreview.src = st.photo;
    photoPreviewContainer.style.display = "flex";
    photoPreviewContainer.style.alignItems = "center";
  } else {
    studentPhotoData.value = "";
    if (field_photo) field_photo.value = "";
    photoPreviewContainer.style.display = "none";
  }

  document.getElementById("formTitle").innerText = "Edit Student";
  openFormModal(st.class);
}

function resetStudentFormFields(classId = '') {
  const originalIdField = document.getElementById('originalStudentId');
  if (originalIdField) originalIdField.value = '';
  const studentIdInput = document.getElementById('studentId');
  if (studentIdInput) studentIdInput.value = '';

  studentForm?.reset();
  if (fieldDob) fieldDob.value = '';
  if (fieldDobDisplay) fieldDobDisplay.value = '';
  closeDobCalendar();

  if (studentPhotoData) studentPhotoData.value = '';
  if (field_photo) field_photo.value = '';
  if (photoPreview) photoPreview.src = '';
  if (photoPreviewContainer) photoPreviewContainer.style.display = 'none';

  if (field_class && classId) field_class.value = classId;
  const sectionField = document.getElementById('field_section');
  if (sectionField) setStudentSectionValue(activeSectionContext?.classId === classId ? activeSectionContext.section : '');
  if (fieldCountry) fieldCountry.value = 'India';
}

function setStudentSectionValue(section) {
  const sectionField = document.getElementById('field_section');
  if (!sectionField) return;
  if (section && ![...sectionField.options].some(option => option.value === section)) {
    const option = document.createElement('option');
    option.value = section;
    option.textContent = `Section ${section}`;
    sectionField.appendChild(option);
  }
  sectionField.value = section;
}

async function populateStudentSections(classId) {
  const sectionField = document.getElementById('field_section');
  const cls = classes.find(item => item.id === classId);
  if (!sectionField || !cls) return;
  const selected = sectionField.value;
  const { sections } = await requestStudentApi(`/api/students/sections?course=${encodeURIComponent(cls.label)}`);
  sectionField.innerHTML = '<option value="">Choose section</option>';
  sections.forEach(item => {
    const option = document.createElement('option');
    option.value = item.section;
    option.textContent = `Section ${item.section}`;
    sectionField.appendChild(option);
  });
  sectionField.value = sections.some(item => item.section === selected) ? selected : '';
}

function openFormModal(classId) {
  if (getPortalUser()?.role !== 'admin') return;
  const cls = classes.find(item => item.id === classId);
  formModal.dataset.classTheme = cls?.group || 'primary';
  formModal.classList.add('show');
  formModal.setAttribute('aria-hidden', 'false');
  formMsg.textContent = '';
  field_class.value = classId;

  const originalIdField = document.getElementById('originalStudentId');
  if (!originalIdField || !originalIdField.value) {
    resetStudentFormFields(classId);
    document.getElementById('formTitle').innerText = `Add Student — ${studentCourseLabel(classId)}`;
  }
  populateStudentSections(classId).catch(error => showAppToast(error.message || 'Could not load class sections.'));

  setTimeout(() => {
    document.getElementById('field_name')?.focus();
  }, 200);
}

function closeForm() {
  formModal.classList.remove('show');
  formModal.setAttribute('aria-hidden', 'true');
  resetStudentFormFields();
}
saveStudent.addEventListener('click', async () => {
  if (getPortalUser()?.role !== 'admin') return;
  const originalIdEl = document.getElementById('originalStudentId');
  const originalId = originalIdEl ? originalIdEl.value : '';
  const isNewStudent = !originalId;
  const userEnteredId = document.getElementById('studentId').value.trim();
  const targetClass = document.getElementById('field_class').value;
  const targetSection = document.getElementById('field_section').value;

  const assignedId = userEnteredId ? userEnteredId : generateStudentId(targetClass);

  const payload = {
    id: assignedId,
    photo: studentPhotoData.value || '',
    full_name: document.getElementById('field_name').value.trim(),
    email: document.getElementById('field_email').value.trim().toLowerCase(),
    gender: document.getElementById('field_gender').value,
    date_of_birth: document.getElementById('field_dob').value,
    blood_group: document.getElementById('field_blood').value.trim(),
    father_name: document.getElementById('field_father').value.trim(),
    mother_name: document.getElementById('field_mother').value.trim(),
    father_phone: document.getElementById('field_father_phone').value.trim(),
    mother_phone: document.getElementById('field_mother_phone').value.trim(),
    city: document.getElementById('field_city').value.trim(),
    state: document.getElementById('field_state').value.trim(),
    postal_code: document.getElementById('field_postal').value.trim(),
    country: document.getElementById('field_country').value.trim(),
    notes: document.getElementById('field_notes').value.trim(),
    class: targetClass,
    section: targetSection,
    created_at: new Date().toISOString()
  };

  if (!payload.section) {
    formMsg.textContent = 'Please choose a section (A to D).';
    formMsg.classList.add('error');
    return;
  }
  if (!payload.full_name) {
    formMsg.textContent = 'Please enter full name';
    formMsg.classList.add('error');
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
    formMsg.textContent = 'Enter a valid student email address to save this record.';
    formMsg.classList.add('error');
    return;
  }

  const all = loadAllStudents();

  if (originalId !== payload.id && all.some(s => String(s.id) === String(payload.id))) {
    formMsg.textContent = `ID "${payload.id}" is already in use by another student!`;
    formMsg.classList.add('error');
    return;
  }

  if (originalId) {
    const idx = all.findIndex(s => String(s.id) === String(originalId));
    if (idx >= 0) {
      all[idx] = { ...all[idx], ...payload };
    } else {
      all.push(payload);
    }
  } else {
    all.push(payload);
  }

  const existingRecord = originalId
    ? loadAllStudents().find(student => String(student.id) === String(originalId))
    : null;
  const mongoPayload = rosterRecordToMongoStudent(payload);
  let savedMongoStudent;
  try {
    savedMongoStudent = existingRecord?._mongoId
      ? await updateStudentInMongoDB(existingRecord._mongoId, mongoPayload)
      : await saveStudentToMongoDB(mongoPayload);
    payload._mongoId = savedMongoStudent._id;
    payload.status = savedMongoStudent.status || 'active';
    const savedIndex = all.findIndex(student => String(student.id) === String(payload.id));
    if (savedIndex >= 0) all[savedIndex] = { ...all[savedIndex], ...payload };
  } catch (error) {
    formMsg.textContent = error.message || 'Could not save student to MongoDB.';
    formMsg.classList.remove('success');
    formMsg.classList.add('error');
    return;
  }

  saveAllStudents(all);
  formMsg.textContent = isNewStudent ? 'Student data saved to MongoDB.' : 'Student details updated in MongoDB.';
  formMsg.classList.remove('error');
  formMsg.classList.add('success');

  setTimeout(() => {
    closeForm();
    renderCards(globalSearch.value);
    if (activeSectionContext?.classId === payload.class) showSectionRoster(payload.class, payload.section);
    if (classModal.classList.contains('show')) renderClassStudents(payload.class, '');
    if (!classDashboard.hidden && classDashboard.dataset.currentClass === payload.class) showClassDashboard(payload.class);
    showMessageWindow(isNewStudent
      ? `${payload.full_name} was added successfully to ${studentCourseLabel(payload.class)}.`
      : `${payload.full_name}'s details were updated successfully.`, isNewStudent ? 'Student added' : 'Student updated');
  }, 400);
});



// Attendance Management
async function populateClassSectionSelect(select, classId, preferredSection = '') {
  const course = classes.find(item => item.id === classId)?.label;
  if (!select || !course) return;
  const { sections } = await requestStudentApi(`/api/students/sections?course=${encodeURIComponent(course)}`);
  select.innerHTML = '';
  sections.forEach(item => {
    const option = document.createElement('option');
    option.value = item.section;
    option.textContent = `Section ${item.section}`;
    select.appendChild(option);
  });
  select.value = sections.some(item => item.section === preferredSection) ? preferredSection : (sections[0]?.section || '');
}

async function loadClassSectionRoster(classId, section) {
  const course = classes.find(item => item.id === classId)?.label;
  if (!course || !section) return [];
  const { students } = await requestStudentApi(`/api/students?course=${encodeURIComponent(course)}&section=${encodeURIComponent(section)}`);
  const roster = students.map(mongoStudentToRosterRecord);
  const cached = loadAllStudents().filter(student => !(student.class === classId && student.section === section));
  saveAllStudents([...cached, ...roster]);
  return roster;
}

function renderAttendanceStudents(students, existingEntries = []) {
  attendanceStudentList.innerHTML = '';
  if (!students.length) {
    attendanceStudentList.innerHTML = '<p class="attendance-empty">No students are enrolled in this class.</p>';
    updateAttendanceCounts();
    return;
  }
  students.forEach((student, index) => {
    const name = String(student.full_name || 'Unnamed student');
    const entry = existingEntries.find(item => String(item.studentId) === String(student.id) || item.student === name);
    const selectedStatus = entry?.status || 'Present';
    const row = document.createElement('article');
    row.className = 'att-take-row';
    row.dataset.studentId = student.id;
    row.dataset.studentName = name.toLowerCase();
    row.dataset.studentSearch = `${name} ${student.id || ''}`.toLowerCase();
    row.innerHTML = `
      <div class="att-student-meta"><span class="att-roster-number">${String(index + 1).padStart(2, '0')}</span><span class="att-roster-avatar" aria-hidden="true">${escapeClassText(name.trim().slice(0, 1).toUpperCase())}</span><div><span class="att-student-name">${escapeClassText(name)}</span><small class="att-student-id">${escapeClassText(student.id || '')}</small></div></div>
      <div class="att-status-control"><label class="att-switch ${selectedStatus === 'Present' ? 'is-present' : ''}"><input class="att-status-toggle" type="checkbox" role="switch" aria-label="Attendance for ${escapeClassText(name)}" ${selectedStatus === 'Present' ? 'checked' : ''}><span class="att-switch-track" aria-hidden="true"></span><span class="att-switch-label">${selectedStatus === 'Present' ? 'Present' : 'Absent'}</span></label></div>`;
    attendanceStudentList.appendChild(row);
  });
  updateAttendanceCounts();
}

function updateAttendanceCounts() {
  const rows = [...document.querySelectorAll('#attendanceStudentList .att-take-row')];
  const tally = rows.reduce((counts, row) => {
    const toggle = row.querySelector('.att-status-toggle');
    const status = toggle?.checked ? 'Present' : 'Absent';
    const label = row.querySelector('.att-switch-label');
    const control = row.querySelector('.att-switch');
    if (label) label.textContent = status;
    control?.classList.toggle('is-present', status === 'Present');
    if (status === 'Present') counts.present++;
    else counts.absent++;
    return counts;
  }, { present: 0, absent: 0, unmarked: 0 });
  const rosterCount = document.getElementById('attendanceRosterCount');
  if (rosterCount) rosterCount.textContent = `${rows.length} ${rows.length === 1 ? 'student' : 'students'}`;
  const presentCount = document.getElementById('attendancePresentCount');
  const absentCount = document.getElementById('attendanceAbsentCount');
  if (presentCount) presentCount.textContent = `${tally.present} present`;
  if (absentCount) absentCount.textContent = `${tally.absent} absent`;
}

function filterAttendanceStudents() {
  const query = (document.getElementById('attendanceStudentSearch')?.value || '').trim().toLowerCase();
  document.querySelectorAll('#attendanceStudentList .att-take-row').forEach(row => {
    row.hidden = Boolean(query && !row.dataset.studentSearch.includes(query));
  });
}

document.getElementById('attendanceStudentSearch')?.addEventListener('input', filterAttendanceStudents);
document.getElementById('markAllPresent')?.addEventListener('click', () => {
  document.querySelectorAll('#attendanceStudentList .att-status-toggle').forEach(toggle => { toggle.checked = true; });
  updateAttendanceCounts();
});

function openAttendanceModal(classId) {
  if (!['admin', 'teacher'].includes(getPortalUser()?.role)) return;
  classModal.dataset.currentClass = classId;
  const className = classes.find(item => item.id === classId)?.label || classId;
  if (classLabel) classLabel.textContent = className;
  attendanceModal.classList.add("show");
  if (attendanceModalTitle) attendanceModalTitle.textContent = `Take Attendance — ${className}`;
  
  attendanceRecordId.value = "";

  const today = new Date();
  attendanceDate.value = localIsoDate(today);
  document.getElementById('attendanceDateDisplay').value = formatDobForDisplay(attendanceDate.value);

  const hours = String(today.getHours()).padStart(2, "0");
  const minutes = String(today.getMinutes()).padStart(2, "0");
  attendanceTime.value = `${hours}:${minutes}`;
  const search = document.getElementById('attendanceStudentSearch');
  if (search) search.value = '';
  const preferredSection = activeSectionContext?.classId === classId ? activeSectionContext.section : (classModal.dataset.currentSection || 'A');
  populateClassSectionSelect(attendanceSectionSelect, classId, preferredSection).then(() => refreshAttendanceRoster(classId)).catch(error => {
    attendanceStudentList.innerHTML = `<p class="attendance-empty">${escapeClassText(error.message || 'Could not load section roster.')}</p>`;
  });
}

async function refreshAttendanceRoster(classId, existingEntries = []) {
  const section = attendanceSectionSelect?.value || 'A';
  classModal.dataset.currentSection = section;
  if (attendanceModalTitle) attendanceModalTitle.textContent = `${attendanceRecordId.value ? 'Edit' : 'Take'} Attendance — ${studentCourseLabel(classId)} · Section ${section}`;
  const students = await loadClassSectionRoster(classId, section);
  renderAttendanceStudents(students, existingEntries);
  filterAttendanceStudents();
}

attendanceSectionSelect?.addEventListener('change', () => {
  const classId = classModal.dataset.currentClass;
  if (classId) refreshAttendanceRoster(classId).catch(error => showAppToast(error.message || 'Could not load this section.'));
});

window.editAttendance = async function(recordId) {
  if (!['admin', 'teacher'].includes(getPortalUser()?.role)) return;
  const records = loadAttendance();
  const record = records.find(r => r.id === recordId);
  if (!record) return alert("Record not found");

  attendanceRecordsModal.classList.remove("show");
  classModal.dataset.currentClass = record.className;
  const className = classes.find(item => item.id === record.className)?.label || record.className;
  if (classLabel) classLabel.textContent = className;
  attendanceModal.classList.add("show");

  attendanceRecordId.value = record.id;
  attendanceDate.value = record.date;
  document.getElementById('attendanceDateDisplay').value = formatDobForDisplay(attendanceDate.value);
  attendanceTime.value = record.time;

  const search = document.getElementById('attendanceStudentSearch');
  if (search) search.value = '';
  await populateClassSectionSelect(attendanceSectionSelect, record.className, record.section || 'A');
  if (attendanceModalTitle) attendanceModalTitle.textContent = `Edit Attendance — ${className} · Section ${attendanceSectionSelect.value}`;
  await refreshAttendanceRoster(record.className, record.students || []);
};

attendanceStudentList?.addEventListener('change', event => {
  if (event.target.matches('.att-status-toggle')) {
    updateAttendanceCounts();
  }
});

saveAttendanceBtn.addEventListener("click", () => {
  if (!['admin', 'teacher'].includes(getPortalUser()?.role)) return;
  const records = loadAttendance();
  const attendanceData = [];
  const allRows = document.querySelectorAll("#attendanceStudentList .att-take-row");
  allRows.forEach(row => {
    const studentNameEl = row.querySelector(".att-student-name");
    const studentId = row.dataset.studentId;
    const statusToggle = row.querySelector('.att-status-toggle');

    if (studentNameEl && statusToggle) {
      attendanceData.push({
        studentId: studentId,
        student: studentNameEl.textContent.trim(),
        status: statusToggle.checked ? 'Present' : 'Absent'
      });
    }
  });

  const editingId = attendanceRecordId.value ? parseInt(attendanceRecordId.value, 10) : null;
  const currentClass = classModal.dataset.currentClass;
  const currentSection = attendanceSectionSelect?.value || 'A';

  if (editingId) {
    const idx = records.findIndex(r => r.id === editingId);
    if (idx !== -1) {
      records[idx].date = attendanceDate.value;
      records[idx].time = attendanceTime.value;
      records[idx].section = currentSection;
      records[idx].students = attendanceData;
    }
  } else {
    records.push({
      id: Date.now(),
      className: currentClass,
      section: currentSection,
      date: attendanceDate.value,
      time: attendanceTime.value,
      students: attendanceData
    });
  }

  saveAttendanceData(records);
  renderProgressDashboard();
  alert(editingId ? "Attendance Updated Successfully!" : "Attendance Saved Successfully!");
  attendanceModal.classList.remove("show");
  attendanceRecordId.value = "";
  returnToSidebarModuleChooser();
});

function showAttendanceRecords() {
  attendanceRecordsModal.classList.add("show");
  const records = loadAttendance();
  const currentClass = classModal.dataset.currentClass;
  const currentSection = classModal.dataset.currentSection || attendanceSectionSelect?.value || 'A';
  const user = getPortalUser();
  if (!user) return;
  const ownProfile = user.role === 'student' ? loadAllStudents().find(student => isStudentProfileForUser(student, user)) : null;
  let classRecords = currentClass
    ? records.filter(r => r.className === currentClass && (r.section || 'A') === currentSection)
    : records;
  if (user.role === 'student') {
    classRecords = ownProfile ? classRecords
      .filter(record => (record.students || []).some(entry => String(entry.studentId) === String(ownProfile.id)))
      .map(record => ({ ...record, students: (record.students || []).filter(entry => String(entry.studentId) === String(ownProfile.id)) })) : [];
  }

  attendanceRecordsList.innerHTML = "";

  if (classRecords.length === 0) {
    attendanceRecordsList.innerHTML = "<p style='color:var(--muted);'>No attendance records found for this class.</p>";
    return;
  }

  const totalConducted = classRecords.length;
  const studentStats = {};

  classRecords.forEach(rec => {
    (rec.students || []).forEach(st => {
      const key = st.studentId || st.student;
      if (!studentStats[key]) {
        studentStats[key] = {
          name: st.student,
          id: st.studentId || '',
          attended: 0
        };
      }
      if (st.status === "Present") {
        studentStats[key].attended += 1;
      }
    });
  });

  const summaryCard = document.createElement("div");
  summaryCard.className = "att-overall-summary";

  let summaryStudentsHtml = "";
  Object.values(studentStats).forEach(s => {
    const percentage = totalConducted > 0 ? ((s.attended / totalConducted) * 100).toFixed(1) : 0;
    summaryStudentsHtml += `
      <div class="att-summary-row">
        <div>
          <span class="att-summary-name">${s.name}</span>
          ${s.id ? `<small class="att-student-id" style="margin-left:6px;">(${s.id})</small>` : ''}
        </div>
        <div class="att-summary-metric">
          <strong>${s.attended} / ${totalConducted} attended</strong>
          <span class="att-summary-pct ${percentage >= 75 ? 'pct-good' : 'pct-low'}">${percentage}%</span>
        </div>
      </div>
    `;
  });

  summaryCard.innerHTML = `
    <div class="att-summary-header">
      <div>
        <h3 style="margin:0 0 4px 0; font-size:16px;">${user.role === 'student' ? 'My Attendance Summary' : 'Class Attendance Summary'}</h3>
        <p style="margin:0; font-size:13px; color:var(--muted);">Total Sessions Conducted: <strong>${totalConducted}</strong></p>
      </div>
    </div>
    <div class="att-summary-body">
      ${summaryStudentsHtml}
    </div>
  `;
  attendanceRecordsList.appendChild(summaryCard);

  const logsHeading = document.createElement("h4");
  logsHeading.style.margin = "20px 0 10px 0";
  logsHeading.style.color = "#374151";
  logsHeading.textContent = "Session History";
  attendanceRecordsList.appendChild(logsHeading);

  classRecords.slice().reverse().forEach(record => {
    const card = document.createElement("div");
    card.className = "attendance-record-card";

    const presentCount = (record.students || []).filter(s => s.status === "Present").length;
    const totalStudentsInSession = (record.students || []).length;
    const sessionPct = totalStudentsInSession > 0 ? ((presentCount / totalStudentsInSession) * 100).toFixed(0) : 0;

    let studentItems = "";
    if (record.students && record.students.length > 0) {
      studentItems = record.students.map(s => {
        const isPresent = s.status === "Present";
        return `
          <div class="att-row">
            <div>
              <span class="att-name">${s.student}</span>
              ${s.studentId ? `<small class="att-student-id" style="margin-left:6px;">(${s.studentId})</small>` : ''}
            </div>
            <span class="att-badge ${isPresent ? 'present' : 'absent'}">${s.status}</span>
          </div>
        `;
      }).join("");
    } else {
      studentItems = `<div style="color:var(--muted); font-size:13px;">No student entries recorded.</div>`;
    }

    card.innerHTML = `
      <div class="att-card-head">
        <div>
          <strong>${record.className}</strong>
          <span class="att-timestamp" style="margin-left: 8px;">${record.date} at ${record.time}</span>
          <div style="font-size:12px; color:var(--muted); margin-top:3px;">
            Present: <strong>${presentCount}/${totalStudentsInSession}</strong> (${sessionPct}%)
          </div>
        </div>
        <div>
          ${user.role === 'student' ? '' : `<button class="edit-btn" data-edit-attendance="${escapeClassText(record.id)}">Edit</button>`}
        </div>
      </div>
      <div class="att-student-list">
        ${studentItems}
      </div>
    `;

    attendanceRecordsList.appendChild(card);
  });
}

// Leaved Students Management
function showLeftStudents() {
  if (getPortalUser()?.role !== 'admin') return;
  const currentClass = classModal.dataset.currentClass;
  leftStudentsModalTitle.textContent = `Leaved Students — ${classLabel.textContent}`;
  leftStudentsModal.classList.add("show");
  renderLeftStudents(currentClass);
}

function renderLeftStudents(classId) {
  const leftStudents = loadLeftStudents().filter(s => s.class === classId);
  leftStudentList.innerHTML = "";

  if (leftStudents.length === 0) {
    const li = document.createElement("li");
    li.className = "student-item";
    li.innerHTML = `
      <div class="thumb">—</div>
      <div class="info">
        <div class="name">No leaved students</div>
        <div class="meta">Any student deleted from this class will appear here.</div>
      </div>
    `;
    leftStudentList.appendChild(li);
    return;
  }

  leftStudents.forEach(st => {
    const li = document.createElement("li");
    li.className = "student-item";
    const initials = st.full_name ? st.full_name.split(' ').map(n => n[0]).slice(0, 2).join('') : 'ST';

    li.innerHTML = `
      <div class="thumb">${initials}</div>
      <div class="info">
        <div class="name">${st.full_name}</div>
        <div class="meta">ID: ${st.id} • Left on: ${st.left_at ? new Date(st.left_at).toLocaleDateString() : '—'}</div>
      </div>
      <div class="actions">
        <button class="recover-btn" data-id="${st.id}">Recover</button>
      </div>
    `;

    li.querySelector(".recover-btn").addEventListener("click", () => {
      recoverStudent(st.id, classId);
    });

    leftStudentList.appendChild(li);
  });
}

async function recoverStudent(studentId, classId) {
  let leftList = loadLeftStudents();
  const st = leftList.find(s => String(s.id) === String(studentId));

  if (!st) return;

  if (confirm(`Recover ${st.full_name} back to ${classLabel.textContent}?`)) {
    if (st._mongoId) {
      try {
        await updateStudentInMongoDB(
          st._mongoId,
          rosterRecordToMongoStudent(st, 'active')
        );
      } catch (error) {
        showAppToast(error.message || 'Could not recover student in MongoDB.');
        return;
      }
    }
    leftList = leftList.filter(s => String(s.id) !== String(studentId));
    saveLeftStudents(leftList);

    let all = loadAllStudents();
    delete st.left_at;
    st.status = 'active';
    all.push(st);
    saveAllStudents(all);

    renderLeftStudents(classId);
    renderClassStudents(classId, classSearch.value);
    renderCards(globalSearch.value);
  }
}

// Student Detail Modal
function openDetailModal(studentId) {
  const all = loadAllStudents();
  const st = all.find(s => String(s.id) === String(studentId));
  if (!st) return alert('Student not found');

  detailModal.classList.add('show');
  detailModal.setAttribute('aria-hidden', 'false');
  detailBody.innerHTML = '';

  if (st.photo) {
    const photoImg = document.createElement("img");
    photoImg.src = st.photo;
    photoImg.className = "student-detail-photo";
    detailBody.appendChild(photoImg);
  }

  const grid = document.createElement('div'); 
  grid.className = 'detail-grid';
  const items = [
    ['Full name', st.full_name],
    ['Student ID', st.id],
    ['Student email', st.email || '—'],
    ['Gender', st.gender],
    ['Date of birth', st.date_of_birth || '—'],
    ['Class', st.class],
    ['Blood group', st.blood_group || '—'],
    ['Father', `${st.father_name || '—'} • ${st.father_phone || ''}`],
    ['Mother', `${st.mother_name || '—'} • ${st.mother_phone || ''}`],
    ['City / State', `${st.city || '—'}, ${st.state || ''}`],
    ['Country', st.country || '—'],
    ['Notes', st.notes || '—'],
    ['Admission', st.created_at ? new Date(st.created_at).toLocaleDateString() : '—']
  ];

  items.forEach(([k, v]) => {
    const d = document.createElement('div'); 
    d.className = 'detail-item';
    d.innerHTML = `<div class="detail-key">${k}</div><div class="detail-val">${v}</div>`;
    grid.appendChild(d);
  });
  detailBody.appendChild(grid);
}

// Subjects & Marks Management
function openSubjectsModal() {
  if (!['admin', 'teacher'].includes(getPortalUser()?.role)) return;
  const currentClass = classModal.dataset.currentClass;
  subjectsModalTitle.textContent = `Subjects — ${classLabel.textContent}`;
  subjectsModal.classList.add("show");
  const preferredSection = activeSectionContext?.classId === currentClass ? activeSectionContext.section : (classModal.dataset.currentSection || 'A');
  populateClassSectionSelect(subjectsSectionSelect, currentClass, preferredSection).then(() => {
    classModal.dataset.currentSection = subjectsSectionSelect.value;
    return loadClassSectionRoster(currentClass, subjectsSectionSelect.value);
  }).then(() => {
    renderSubjectsList(currentClass, subjectsSectionSelect.value);
  }).catch(error => {
    subjectsListContainer.innerHTML = `<p class="section-load-error">${escapeClassText(error.message || 'Could not load class sections.')}</p>`;
  });
}

subjectsSectionSelect?.addEventListener('change', () => {
  const classId = classModal.dataset.currentClass;
  if (!classId) return;
  classModal.dataset.currentSection = subjectsSectionSelect.value;
  loadClassSectionRoster(classId, subjectsSectionSelect.value)
    .then(() => renderSubjectsList(classId, subjectsSectionSelect.value))
    .catch(error => showAppToast(error.message || 'Could not load this section.'));
});

function subjectsStorageKey(classId, section) {
  return `${classId}::${section}`;
}

function marksStorageKey(classId, section, subjectName) {
  return `${classId}::${section}::${subjectName}`;
}

function renderSubjectsList(classId, section = subjectsSectionSelect?.value || 'A') {
  const allSubjects = loadSubjects();
  const key = subjectsStorageKey(classId, section);
  const classSubjects = allSubjects[key] || [...(allSubjects[classId] || ["English", "Mathematics", "Science", "Social Science"])];
  if (!allSubjects[key]) {
    allSubjects[key] = classSubjects;
    saveSubjects(allSubjects);
  }

  classModal.dataset.currentSection = section;
  subjectsModalTitle.textContent = `Subjects — ${studentCourseLabel(classId)} · Section ${section}`;
  subjectsListContainer.innerHTML = "";

  if (classSubjects.length === 0) {
    subjectsListContainer.innerHTML = "<p style='color:var(--muted);'>No subjects added yet. Add one above.</p>";
    return;
  }

  classSubjects.forEach((sub, index) => {
    const card = document.createElement("div");
    card.className = "subject-card";
    const allMarks = loadMarks();
    const markRecord = getScopedMarksRecord(allMarks, classId, section, sub);
    const classSize = loadAllStudents().filter(student => student.class === classId && (student.section || 'A') === section).length;
    const scoredCount = Object.values(markRecord?.studentScores || {}).filter(score => [...(score.units || []), ...(score.terminals || []), score.finalExam].some(value => value !== '' && value !== undefined && value !== null)).length;
    const subjectName = document.createElement('strong');
    subjectName.className = 'subject-name';
    subjectName.textContent = sub;
    const subjectProgress = document.createElement('small');
    subjectProgress.className = 'subject-progress';
    subjectProgress.textContent = `${scoredCount} of ${classSize} students scored`;
    const subjectInfo = document.createElement('div');
    subjectInfo.className = 'subject-info';
    subjectInfo.append(subjectName, subjectProgress);
    const actions = document.createElement('div');
    actions.className = 'subject-actions';
    actions.innerHTML = `<button class="btn action-marks" type="button">Open gradebook</button><button class="btn action-edit" type="button" aria-label="Edit ${escapeClassText(sub)}">Edit</button><button class="btn action-delete" type="button" aria-label="Delete ${escapeClassText(sub)}">Delete</button>`;
    card.append(subjectInfo, actions);

    card.querySelector(".action-marks").addEventListener("click", () => {
      void openMarksModal(sub, classId, section);
    });

    card.querySelector(".action-edit").addEventListener("click", () => {
      const newName = prompt("Edit subject name:", sub);
      if (newName && newName.trim() && newName.trim() !== sub) {
        classSubjects[index] = newName.trim();
        allSubjects[key] = classSubjects;
        saveSubjects(allSubjects);
        const allMarks = loadMarks();
        const oldMarkKey = marksStorageKey(classId, section, sub);
        const newMarkKey = marksStorageKey(classId, section, newName.trim());
        const legacyMarkKey = `${classId}_${sub}`;
        const source = allMarks[oldMarkKey] || allMarks[legacyMarkKey];
        if (source && !allMarks[newMarkKey]) {
          const sectionStudentIds = new Set(loadAllStudents()
            .filter(student => student.class === classId && (student.section || 'A') === section)
            .map(student => String(student.id)));
          allMarks[newMarkKey] = {
            ...source,
            studentScores: Object.fromEntries(Object.entries(source.studentScores || {}).filter(([studentId]) => sectionStudentIds.has(String(studentId)))),
          };
          if (allMarks[legacyMarkKey]?.studentScores) {
            sectionStudentIds.forEach(studentId => delete allMarks[legacyMarkKey].studentScores[studentId]);
            if (!Object.keys(allMarks[legacyMarkKey].studentScores).length) delete allMarks[legacyMarkKey];
          }
        }
        delete allMarks[oldMarkKey];
        saveMarks(allMarks);
        renderSubjectsList(classId, section);
      }
    });

    card.querySelector(".action-delete").addEventListener("click", () => {
      if (confirm(`Delete "${sub}" and its marks records?`)) {
        classSubjects.splice(index, 1);
        allSubjects[key] = classSubjects;
        saveSubjects(allSubjects);
        const allMarks = loadMarks();
        delete allMarks[marksStorageKey(classId, section, sub)];
        saveMarks(allMarks);
        renderSubjectsList(classId, section);
      }
    });

    subjectsListContainer.appendChild(card);
  });
}

if (addSubjectBtn) {
  addSubjectBtn.addEventListener("click", () => {
    const currentClass = classModal.dataset.currentClass;
    const section = subjectsSectionSelect?.value || 'A';
    const name = newSubjectName.value.trim();
    if (!name) return alert("Please enter a subject name.");

    const allSubjects = loadSubjects();
    const key = subjectsStorageKey(currentClass, section);
    const classSubjects = allSubjects[key] || [...(allSubjects[currentClass] || [])];

    if (classSubjects.some(s => s.toLowerCase() === name.toLowerCase())) {
      return alert("This subject already exists in this class.");
    }

    classSubjects.push(name);
    allSubjects[key] = classSubjects;
    saveSubjects(allSubjects);

    newSubjectName.value = "";
    renderSubjectsList(currentClass, section);
  });
}

async function openMarksModal(subjectName, classId, section = 'A') {
  currentActiveSubject = subjectName;
  marksModal.dataset.classId = classId;
  marksModal.dataset.section = section;
  const marksStatus = document.getElementById("marksImportStatus");
  if (marksStatus) {
    marksStatus.hidden = true;
    marksStatus.textContent = "";
    marksStatus.classList.remove("error");
  }
  try {
    await loadClassSectionRoster(classId, section);
  } catch (error) {
    showAppToast(error.message || 'Could not load marks roster.');
    return;
  }
  subjectsModal.classList.remove("show");
  marksModal.classList.add("show");
  marksModalTitle.textContent = `${subjectName} — Marks Sheet (${studentCourseLabel(classId)} · Section ${section})`;

  const allMarks = loadMarks();
  const subjectKey = marksStorageKey(classId, section, subjectName);
  const record = allMarks[subjectKey] || allMarks[`${classId}_${subjectName}`] || {
    config: { unitCount: 1, terminalCount: 1, maxMarks: { unit: 20, terminal: 80, finalExam: 100 } },
    studentScores: {}
  };

  currentExamConfig = {
    unitCount: Math.max(1, Number(record.config?.unitCount) || 1),
    terminalCount: Math.max(1, Number(record.config?.terminalCount) || 1),
    maxMarks: {
      unit: Number(record.config?.maxMarks?.unit) || 20,
      terminal: Number(record.config?.maxMarks?.terminal) || 80,
      finalExam: Number(record.config?.maxMarks?.finalExam) || 100,
    },
  };

  maxUnitTest.value = currentExamConfig.maxMarks.unit || 20;
  maxTerminal.value = currentExamConfig.maxMarks.terminal || 80;
  maxFinal.value = currentExamConfig.maxMarks.finalExam || 100;
  const search = document.getElementById('marksStudentSearch');
  if (search) search.value = '';

  const sectionStudentIds = new Set(loadAllStudents()
    .filter(student => student.class === classId && (student.section || 'A') === section)
    .map(student => String(student.id)));
  const scopedScores = Object.fromEntries(Object.entries(record.studentScores || {}).filter(([studentId]) => sectionStudentIds.has(String(studentId))));
  renderDynamicMarksTable(classId, section, scopedScores);
}

function renderDynamicMarksTable(classId, section, studentScores) {
  const students = loadAllStudents().filter(s => s.class === classId && (s.section || 'A') === section);
  students.sort((a, b) => String(a.id).localeCompare(String(b.id), undefined, { numeric: true, sensitivity: 'base' }));

  let headerHtml = `
    <tr>
      <th style="min-width: 150px;">Student</th>
  `;

  for (let i = 1; i <= currentExamConfig.unitCount; i++) {
    headerHtml += `
      <th class="th-col-header">
        UT ${i}<small>/ ${currentExamConfig.maxMarks.unit}</small>
        ${currentExamConfig.unitCount > 1 && i === currentExamConfig.unitCount ? `<button type="button" class="del-col-btn" title="Remove this Test" data-remove-marks-column="unit">✕</button>` : ''}
      </th>
    `;
  }

  for (let i = 1; i <= currentExamConfig.terminalCount; i++) {
    headerHtml += `
      <th class="th-col-header">
        Term ${i}<small>/ ${currentExamConfig.maxMarks.terminal}</small>
        ${currentExamConfig.terminalCount > 1 && i === currentExamConfig.terminalCount ? `<button type="button" class="del-col-btn" title="Remove this Terminal" data-remove-marks-column="terminal">✕</button>` : ''}
      </th>
    `;
  }

  headerHtml += `
      <th class="th-col-header">Final Exam<small>/ ${currentExamConfig.maxMarks.finalExam}</small></th>
      <th class="th-col-header">Total Scored / Max</th>
      <th class="th-col-header">Percentage</th>
    </tr>
  `;
  marksTableHead.innerHTML = headerHtml;

  marksTableBody.innerHTML = "";

  if (students.length === 0) {
    const totalCols = 1 + currentExamConfig.unitCount + currentExamConfig.terminalCount + 3;
    marksTableBody.innerHTML = `<tr><td colspan="${totalCols}" style="text-align:center; color:var(--muted);">No students enrolled in this class.</td></tr>`;
    updateMarksSummary();
    return;
  }

  students.forEach(st => {
    const scores = studentScores[st.id] || { units: [], terminals: [], finalExam: '' };
    const row = document.createElement("tr");
    row.dataset.studentId = st.id;

    let cellsHtml = `
      <td><div class="gradebook-student"><span class="gradebook-avatar" aria-hidden="true">${escapeClassText(String(st.full_name || 'S').trim().slice(0, 1).toUpperCase())}</span><div><strong>${escapeClassText(st.full_name || 'Unnamed student')}</strong><small>${escapeClassText(st.id || '')}</small></div></div></td>
    `;

    for (let i = 0; i < currentExamConfig.unitCount; i++) {
      const val = (scores.units && scores.units[i] !== undefined) ? scores.units[i] : '';
      cellsHtml += `
        <td>
          <input type="number" class="marks-input score-unit" data-index="${i}" value="${val}" min="0" placeholder="0" />
        </td>
      `;
    }

    for (let i = 0; i < currentExamConfig.terminalCount; i++) {
      const val = (scores.terminals && scores.terminals[i] !== undefined) ? scores.terminals[i] : '';
      cellsHtml += `
        <td>
          <input type="number" class="marks-input score-terminal" data-index="${i}" value="${val}" min="0" placeholder="0" />
        </td>
      `;
    }

    const finalVal = scores.finalExam !== undefined ? scores.finalExam : '';
    cellsHtml += `
      <td>
        <input type="number" class="marks-input score-final" value="${finalVal}" min="0" placeholder="0" />
      </td>
      <td>
        <span class="marks-total-badge total-display">0 / 0</span>
      </td>
      <td>
        <span class="marks-pct-badge pct-display">0%</span>
      </td>
    `;

    row.innerHTML = cellsHtml;
    row.dataset.studentSearch = `${st.full_name || ''} ${st.id || ''}`.toLowerCase();

    row.querySelectorAll("input").forEach(input => {
      input.addEventListener("input", (e) => {
        validateAndClampMax(e.target);
        calculateDynamicRow(row);
      });
      input.setAttribute('inputmode', 'decimal');
    });

    marksTableBody.appendChild(row);
    calculateDynamicRow(row);
  });
  filterMarksStudents();
  updateMarksSummary();
}

function filterMarksStudents() {
  const query = (document.getElementById('marksStudentSearch')?.value || '').trim().toLowerCase();
  document.querySelectorAll('#marksTableBody tr[data-student-search]').forEach(row => {
    row.hidden = Boolean(query && !row.dataset.studentSearch.includes(query));
  });
}

function updateMarksSummary() {
  const rows = [...document.querySelectorAll('#marksTableBody tr[data-student-id]')];
  const entered = rows.filter(row => [...row.querySelectorAll('.marks-input')].some(input => input.value !== ''));
  const percentages = entered.map(row => parseFloat(row.querySelector('.pct-display')?.textContent) || 0);
  const classScore = entered.reduce((sum, row) => sum + [...row.querySelectorAll('.marks-input')].reduce((rowSum, input) => rowSum + (Number(input.value) || 0), 0), 0);
  const totalMax = (Number(maxUnitTest.value) * currentExamConfig.unitCount)
    + (Number(maxTerminal.value) * currentExamConfig.terminalCount)
    + Number(maxFinal.value);
  const count = document.getElementById('marksStudentCount');
  const enteredCount = document.getElementById('marksEnteredCount');
  const average = document.getElementById('marksAverage');
  if (count) count.textContent = String(rows.length);
  if (enteredCount) enteredCount.textContent = `${entered.length} / ${rows.length}`;
  if (average) average.textContent = entered.length ? `${(percentages.reduce((sum, value) => sum + value, 0) / entered.length).toFixed(1)}%` : '—';
  if (marksClassTotal) marksClassTotal.textContent = `${classScore.toFixed(1).replace(/\.0$/, '')} / ${(totalMax * entered.length).toFixed(1).replace(/\.0$/, '')}`;
}

document.getElementById('marksStudentSearch')?.addEventListener('input', filterMarksStudents);
document.getElementById('marksTableBody')?.addEventListener('keydown', event => {
  if (event.key !== 'Enter' || !event.target.matches('.marks-input')) return;
  event.preventDefault();
  const inputs = [...document.querySelectorAll('#marksTableBody .marks-input:not(:disabled)')];
  const nextInput = inputs[inputs.indexOf(event.target) + 1];
  nextInput?.focus();
});

function validateAndClampMax(input) {
  const uMax = parseFloat(maxUnitTest.value) || 0;
  const tMax = parseFloat(maxTerminal.value) || 0;
  const fMax = parseFloat(maxFinal.value) || 0;

  let currentAllowedMax = 100;
  if (input.classList.contains("score-unit")) currentAllowedMax = uMax;
  else if (input.classList.contains("score-terminal")) currentAllowedMax = tMax;
  else if (input.classList.contains("score-final")) currentAllowedMax = fMax;

  let val = parseFloat(input.value);
  if (val > currentAllowedMax) {
    input.value = currentAllowedMax;
  } else if (val < 0) {
    input.value = 0;
  }
}

function calculateDynamicRow(row) {
  const uMax = parseFloat(maxUnitTest.value) || 0;
  const tMax = parseFloat(maxTerminal.value) || 0;
  const fMax = parseFloat(maxFinal.value) || 0;

  const totalMax = (uMax * currentExamConfig.unitCount) +
                   (tMax * currentExamConfig.terminalCount) + 
                   fMax;

  let totalScore = 0;
  let hasAnyScore = false;

  row.querySelectorAll(".score-unit").forEach(inp => {
    if (inp.value !== '') hasAnyScore = true;
    totalScore += (parseFloat(inp.value) || 0);
  });

  row.querySelectorAll(".score-terminal").forEach(inp => {
    if (inp.value !== '') hasAnyScore = true;
    totalScore += (parseFloat(inp.value) || 0);
  });

  const finalInput = row.querySelector(".score-final");
  if (finalInput?.value !== '') hasAnyScore = true;
  totalScore += (parseFloat(finalInput.value) || 0);

  let percentage = 0;
  if (hasAnyScore && totalMax > 0) {
    percentage = ((totalScore / totalMax) * 100);
    if (percentage > 100) percentage = 100;
  }
  const formattedPct = hasAnyScore ? percentage.toFixed(1) : '';

  const totalDisplay = row.querySelector(".total-display");
  const pctDisplay = row.querySelector(".pct-display");

  if (totalDisplay) totalDisplay.textContent = `${totalScore} / ${totalMax}`;
  if (pctDisplay) {
    pctDisplay.textContent = hasAnyScore ? `${formattedPct}%` : '\u2014';
    if (!hasAnyScore) {
      pctDisplay.className = "marks-pct-badge";
      pctDisplay.style.background = "";
      pctDisplay.style.color = "";
    } else if (percentage >= 75) {
      pctDisplay.className = "marks-pct-badge pct-good";
    } else if (percentage >= 40) {
      pctDisplay.className = "marks-pct-badge";
      pctDisplay.style.background = "#fef9c3";
      pctDisplay.style.color = "#854d0e";
    } else {
      pctDisplay.className = "marks-pct-badge pct-low";
    }
  }
  updateMarksSummary();
}

if (addUnitTestColBtn) {
  addUnitTestColBtn.addEventListener("click", () => {
    currentExamConfig.unitCount += 1;
    refreshTablePreservingInputs();
  });
}

if (addTerminalColBtn) {
  addTerminalColBtn.addEventListener("click", () => {
    currentExamConfig.terminalCount += 1;
    refreshTablePreservingInputs();
  });
}

window.removeLastTest = function(type) {
  const label = type === 'unit' ? `UT ${currentExamConfig.unitCount}` : `Term ${currentExamConfig.terminalCount}`;
  if (!confirm(`Are you sure you want to remove ${label}?`)) {
    return;
  }
  if (type === 'unit' && currentExamConfig.unitCount > 1) {
    currentExamConfig.unitCount -= 1;
  } else if (type === 'terminal' && currentExamConfig.terminalCount > 1) {
    currentExamConfig.terminalCount -= 1;
  }
  refreshTablePreservingInputs();
};

function refreshTablePreservingInputs() {
  const currentClass = marksModal.dataset.classId || classModal.dataset.currentClass;
  const section = marksModal.dataset.section || 'A';
  const tempScores = {};
  document.querySelectorAll("#marksTableBody tr").forEach(row => {
    const sId = row.dataset.studentId;
    if (sId) {
      const units = [];
      row.querySelectorAll(".score-unit").forEach(inp => units.push(inp.value));
      const terminals = [];
      row.querySelectorAll(".score-terminal").forEach(inp => terminals.push(inp.value));
      tempScores[sId] = {
        units,
        terminals,
        finalExam: row.querySelector(".score-final").value
      };
    }
  });

  renderDynamicMarksTable(currentClass, section, tempScores);
}

[maxUnitTest, maxTerminal, maxFinal].forEach(elem => {
  if (elem) {
    elem.addEventListener("input", () => {
      currentExamConfig.maxMarks = {
        unit: Number(maxUnitTest.value),
        terminal: Number(maxTerminal.value),
        finalExam: Number(maxFinal.value),
      };
      refreshTablePreservingInputs();
    });
  }
});

if (saveMarksBtn) {
  saveMarksBtn.addEventListener('click', async () => {
    if (!['admin', 'teacher'].includes(getPortalUser()?.role)) return;
    const classId = marksModal.dataset.classId;
    const section = marksModal.dataset.section || 'A';
    const unitMax = Number(maxUnitTest.value);
    const terminalMax = Number(maxTerminal.value);
    const finalMax = Number(maxFinal.value);
    if (![unitMax, terminalMax, finalMax].every(value => Number.isFinite(value) && value > 0)) {
      showAppToast('Maximum marks for each exam must be greater than zero.');
      return;
    }

    const studentScores = {};
    for (const row of document.querySelectorAll('#marksTableBody tr[data-student-id]')) {
      const units = [...row.querySelectorAll('.score-unit')].map(input => input.value);
      const terminals = [...row.querySelectorAll('.score-terminal')].map(input => input.value);
      const finalExam = row.querySelector('.score-final')?.value || '';
      const allScores = [
        ...units.map(value => [value, unitMax]),
        ...terminals.map(value => [value, terminalMax]),
        [finalExam, finalMax],
      ];
      if (allScores.some(([value, max]) => value !== '' && (!Number.isFinite(Number(value)) || Number(value) < 0 || Number(value) > max))) {
        showAppToast('Enter marks within each exam’s maximum score before saving.');
        return;
      }
      studentScores[row.dataset.studentId] = { units, terminals, finalExam };
    }

    currentExamConfig.maxMarks = { unit: unitMax, terminal: terminalMax, finalExam: finalMax };
    document.querySelectorAll('#marksTableBody tr[data-student-id]').forEach(calculateDynamicRow);
    updateMarksSummary();
    const allMarks = loadMarks();
    allMarks[marksStorageKey(classId, section, currentActiveSubject)] = {
      config: currentExamConfig,
      studentScores,
    };
    const legacyKey = `${classId}_${currentActiveSubject}`;
    if (allMarks[legacyKey]?.studentScores) {
      Object.keys(studentScores).forEach(studentId => delete allMarks[legacyKey].studentScores[studentId]);
      if (!Object.keys(allMarks[legacyKey].studentScores).length) delete allMarks[legacyKey];
    }
    saveMarks(allMarks);
    renderSubjectsList(classId, section);
    saveMarksBtn.disabled = true;
    try {
      await persistCampusDataNow('school_marks', allMarks);
      renderDynamicMarksTable(classId, section, studentScores);
      showAppToast('Marks and calculations saved.');
    } catch (error) {
      showAppToast(`Marks are saved on this device, but could not sync: ${error.message || 'Please try again.'}`);
    } finally {
      saveMarksBtn.disabled = false;
    }
  });
}

importMarksBtn?.addEventListener("click", () => marksExcelInput?.click());
marksExcelInput?.addEventListener("change", async event => {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file) return;
  try {
    const parsed = await parseExcelFile(file);
    applyMarksExcelRows(parsed.rows || []);
  } catch (error) {
    showAppToast(error.message || "Could not import marks.");
  }
});

downloadMarksTemplate?.addEventListener("click", async () => {
  try {
    const classId = marksModal.dataset.classId;
    const section = marksModal.dataset.section || "A";
    const course = studentCourseLabel(classId);
    const subject = currentActiveSubject;
    const token = sessionStorage.getItem("authToken");
    const query = new URLSearchParams({
      course,
      section,
      subject,
      unitCount: String(currentExamConfig.unitCount),
      terminalCount: String(currentExamConfig.terminalCount),
    });
    const response = await fetch(`/api/excel-import/templates/marks?${query}`, {
      headers: { Authorization: `Bearer ${token || ""}` }
    });
    if (!response.ok) {
      const details = await response.json().catch(() => ({}));
      throw new Error(details.message || `Could not download the marks Excel form (${response.status}).`);
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const safeCourse = course.replace(/[^a-z0-9_-]+/gi, "-").replace(/^-+|-+$/g, "") || "Class";
    const safeSubject = subject.replace(/[^a-z0-9_-]+/gi, "-").replace(/^-+|-+$/g, "") || "Subject";
    const safeSection = section.replace(/[^a-z0-9_-]+/gi, "-").replace(/^-+|-+$/g, "") || "A";
    link.download = `${safeSubject}-${safeCourse}-Section-${safeSection}-Marks-Template.xlsx`;
    link.click();
    URL.revokeObjectURL(url);
  } catch (error) {
    showAppToast(error.message || "Could not download the marks template.");
  }
});
// Navigation handlers between Subjects and Marks modals
if (subjectsBtn) subjectsBtn.addEventListener("click", openSubjectsModal);
if (closeSubjectsModal) closeSubjectsModal.addEventListener("click", () => {
  subjectsModal.classList.remove("show");
  returnToSidebarModuleChooser();
});
if (subjectsModalClose) subjectsModalClose.addEventListener("click", () => {
  subjectsModal.classList.remove("show");
  returnToSidebarModuleChooser();
});

if (closeMarksModal) closeMarksModal.addEventListener("click", () => {
  marksModal.classList.remove("show");
  returnToSidebarModuleChooser();
});
if (marksModalClose) marksModalClose.addEventListener("click", () => {
  marksModal.classList.remove("show");
  returnToSidebarModuleChooser();
});

if (backToSubjectsBtn) {
  backToSubjectsBtn.addEventListener("click", () => {
    marksModal.classList.remove("show");
    subjectsModal.classList.add("show");
  });
}

// UI Event Listeners
if (openAddForm) {
  openAddForm.addEventListener('click', () => {
    const cls = classModal.dataset.currentClass || '1';
    const origId = document.getElementById("originalStudentId");
    if (origId) origId.value = "";
    document.getElementById("studentId").value = "";
    openFormModal(cls);
  });
}

if (attendanceBtn) {
  attendanceBtn.addEventListener("click", () => {
    openAttendanceModal(classModal.dataset.currentClass);
  });
}

if (viewAttendanceBtn) {
  viewAttendanceBtn.addEventListener("click", showAttendanceRecords);
}

if (viewLeftStudentsBtn) {
  viewLeftStudentsBtn.addEventListener("click", showLeftStudents);
}

if (closeLeftStudentsModal) {
  closeLeftStudentsModal.addEventListener("click", () => leftStudentsModal.classList.remove("show"));
}

if (leftStudentsClose) {
  leftStudentsClose.addEventListener("click", () => leftStudentsModal.classList.remove("show"));
}

if (closeFormModal) closeFormModal.addEventListener('click', closeForm);
if (cancelForm) cancelForm.addEventListener('click', closeForm);

if (closeClassModal) closeClassModal.addEventListener('click', hideClassModal);
if (classModalClose) classModalClose.addEventListener('click', hideClassModal);

if (closeDetailModal) closeDetailModal.addEventListener('click', () => detailModal.classList.remove('show'));
if (detailClose) detailClose.addEventListener('click', () => detailModal.classList.remove('show'));

if (closeAttendanceModal) closeAttendanceModal.addEventListener('click', () => {
  attendanceModal.classList.remove('show');
  returnToSidebarModuleChooser();
});
if (closeRecordsModal) {
  closeRecordsModal.addEventListener('click', () => attendanceRecordsModal.classList.remove('show'));
}

if (refreshBtn) refreshBtn.addEventListener('click', async () => {
  const user = getPortalUser();
  if (!user || !['admin', 'teacher'].includes(user.role)) return;
  const marksWereOpen = Boolean(marksModal?.classList.contains('show'));
  const marksClassId = marksModal?.dataset.classId || '';
  const marksSection = marksModal?.dataset.section || 'A';
  const marksSubject = currentActiveSubject;
  refreshBtn.disabled = true;
  refreshBtn.setAttribute('aria-busy', 'true');
  refreshBtn.textContent = 'Refreshing…';
  try {
    const results = await Promise.allSettled([syncCampusDataFromMongoDB(), syncStudentsFromMongoDB(), fetchCampusSettingsFromApi()]);
    if (!getPortalUser()) return;
    populateCountryOptions();
    renderCards(globalSearch?.value || '');
    if (marksWereOpen && marksClassId && marksSubject) {
      await openMarksModal(marksSubject, marksClassId, marksSection);
    } else {
      restoreAppHistoryState(window.history.state);
    }
    const failure = results.find(result => result.status === 'rejected');
    if (failure) showAppToast(failure.reason?.message || 'Some portal data could not be refreshed.');
  } catch (error) {
    if (getPortalUser()) showAppToast(error.message || 'Could not refresh portal data.');
  } finally {
    refreshBtn.disabled = false;
    refreshBtn.removeAttribute('aria-busy');
    refreshBtn.textContent = 'Refresh';
  }
});
if (globalSearch) globalSearch.addEventListener('input', (event) => {
  if (getPortalUser()?.role !== 'student') return renderCards(event.target.value);
  const query = event.target.value.trim().toLowerCase();
  document.querySelectorAll('.student-shortcut').forEach(card => { card.hidden = Boolean(query && !card.textContent.toLowerCase().includes(query)); });
  document.querySelectorAll('.student-task-row').forEach(row => { row.hidden = Boolean(query && !row.textContent.toLowerCase().includes(query)); });
  document.querySelectorAll('.student-portal-nav .student-nav-link').forEach(link => {
    link.hidden = Boolean(query && !link.textContent.toLowerCase().includes(query) && !link.hasAttribute('data-student-home'));
  });
});
if (classSearch) classSearch.addEventListener('input', (e) => renderClassStudents(classModal.dataset.currentClass, e.target.value));
if (classNav) classNav.addEventListener('click', (event) => {
  const button = event.target.closest('[data-class-select]');
  if (button) {
    navigateAppView(getPortalUser()?.role === 'admin' ? 'sections' : 'class', button.dataset.classSelect);
  }
});
if (classDashboard) classDashboard.addEventListener('click', async (event) => {
  const studentNavLink = event.target.closest('.student-portal-nav .student-nav-link');
  if (studentNavLink) {
    classDashboard.querySelectorAll('.student-portal-nav .student-nav-link').forEach(link => link.classList.toggle('is-active', link === studentNavLink));
  }
  if (event.target.closest('[data-add-student]')) {
    if (activeSectionWorkspace.stats.availableSeats <= 0) {
      showAppToast(`You can't add a student. ${activeSectionWorkspace.course} Section ${activeSectionWorkspace.section} is already full.`);
      return;
    }
    resetStudentFormFields(activeSectionContext.classId);
    openFormModal(activeSectionContext.classId);
    return;
  }
  const closeModule = event.target.closest('[data-close-module]');
  if (closeModule) {
    if (returnToSidebarModuleChooser()) return;
    const workspace = classDashboard.querySelector('.class-features-grid');
    if (workspace) { workspace.hidden = true; workspace.classList.remove('module-window-open'); }
    classDashboard.querySelectorAll('[data-open-module]').forEach(button => button.classList.remove('selected'));
    return;
  }
  const moduleButton = event.target.closest('[data-open-module]');
  if (moduleButton) {
    openClassModule(moduleButton.dataset.openModule);
    if (moduleButton.dataset.openModule === 'leaveApplicationSection') void renderMyLeaveApplications();
    return;
  }
  const reportButton = event.target.closest('[data-download-report]');
  if (reportButton) { downloadClassReport(reportButton.dataset.downloadReport); return; }
  const editStudentButton = event.target.closest('[data-edit-student]');
  if (editStudentButton) { editStudent(editStudentButton.dataset.editStudent); return; }
  const deleteStudentButton = event.target.closest('[data-delete-student]');
  if (deleteStudentButton) {
    if (getPortalUser()?.role !== 'admin') return;
    const studentId = deleteStudentButton.dataset.deleteStudent;
    const allStudents = loadAllStudents();
    const student = allStudents.find(item => String(item.id) === String(studentId));
    if (!student || !confirm(`Move ${student.full_name} to Leaved Students?`)) return;
    if (student._mongoId) {
      try {
        await updateStudentInMongoDB(
          student._mongoId,
          rosterRecordToMongoStudent(student, 'leaved')
        );
      } catch (error) {
        showAppToast(error.message || 'Could not archive student in MongoDB.');
        return;
      }
    }
    saveAllStudents(allStudents.filter(item => String(item.id) !== String(studentId)));
    const leftStudents = loadLeftStudents();
    leftStudents.push({ ...student, left_at: new Date().toISOString() });
    saveLeftStudents(leftStudents);
    renderCards(globalSearch.value);
    showClassDashboard(classDashboard.dataset.currentClass);
    showAppToast('Student moved to Leaved Students.');
    return;
  }
  const toggle = event.target.closest('[data-toggle-form]');
  if (toggle) {
    openFeatureFormWindow(document.getElementById(toggle.dataset.toggleForm));
    return;
  }
  const close = event.target.closest('[data-close-form]');
  if (close) {
    const form = document.getElementById(close.dataset.closeForm);
    if (form) closeFeatureFormWindow(form);
    return;
  }
  const loadSubmissions = event.target.closest('[data-load-assignment-submissions]');
  if (loadSubmissions) {
    loadSubmissions.disabled = true;
    try {
      const assignmentId = loadSubmissions.dataset.loadAssignmentSubmissions;
      const { submissions = [] } = await requestStudentApi(`/api/campus-data/assignments/${encodeURIComponent(assignmentId)}/submissions`);
      const list = loadSubmissions.closest('.legacy-submission-photos');
      if (list) {
        const links = renderLegacyAssignmentPhotoLinks(assignmentId, submissions);
        list.innerHTML = `${links || '<span>No photos submitted yet.</span>'}<button class="feature-small-btn" type="button" data-load-assignment-submissions="${escapeClassText(assignmentId)}">Refresh submissions</button>`;
      }
    } catch (error) {
      loadSubmissions.disabled = false;
      showAppToast(error.message || 'Could not load assignment submissions.');
    }
    return;
  }
  const complete = event.target.closest('[data-complete-assignment]');
  if (complete) {
    const user = getPortalUser();
    if (user?.role !== 'student') return;
    const assignmentId = complete.dataset.completeAssignment;
    const file = complete.closest('.feature-row')?.querySelector('[data-assignment-photo]')?.files?.[0];
    if (!file) {
      showAppToast('Choose an assignment photo before submitting.');
      return;
    }
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 1048576) {
      showAppToast('Choose a PNG, JPG, or WebP image up to 1 MB.');
      return;
    }
    complete.disabled = true;
    try {
      const attachmentData = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Could not read the selected photo.'));
        reader.onerror = () => reject(new Error('Could not read the selected photo.'));
        reader.readAsDataURL(file);
      });
      await requestStudentApi(`/api/campus-data/assignments/${encodeURIComponent(assignmentId)}/complete`, {
        method: 'POST',
        body: JSON.stringify({
          attachmentName: file?.name || '',
          attachmentType: file?.type || '',
          attachmentData,
        }),
      });
      await syncCampusDataFromMongoDB();
    } catch (error) {
      complete.disabled = false;
      showAppToast(error.message || 'Could not save assignment completion.');
      return;
    }
    return showClassDashboard(classDashboard.dataset.currentClass);
  }
  const removeType = ['assignment', 'notice', 'period'].find(type => event.target.closest(`[data-delete-${type}]`));
  if (removeType) {
    if (!['admin', 'teacher'].includes(getPortalUser()?.role)) return;
    const removeButton = event.target.closest(`[data-delete-${removeType}]`);
    const key = { assignment: 'school_assignments', notice: 'school_class_notices', period: 'school_timetable' }[removeType];
    const id = removeButton.dataset[`delete${removeType[0].toUpperCase()}${removeType.slice(1)}`];
    const user = getPortalUser() || {};
    const records = readClassData(key);
    const record = records.find(item => String(item.id) === String(id));
    if (!record || (user.role !== 'admin' && record.createdByEmail !== user.email)) return alert('You can remove only records you created.');
    writeClassData(key, records.filter(item => String(item.id) !== String(id)));
    return showClassDashboard(classDashboard.dataset.currentClass);
  }
  const button = event.target.closest('[data-class-action]');
  if (button) {
    if (getPortalUser()?.role === 'admin' && ['roster', 'add-student'].includes(button.dataset.classAction)) {
      navigateAppView('sections', classDashboard.dataset.currentClass);
      return;
    }
    if (button.dataset.classAction === 'assignment') {
      const form = document.getElementById('assignmentForm');
      if (form) { form.hidden = false; form.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    } else handleClassDashboardAction(button.dataset.classAction);
  }
});
if (classDashboard) classDashboard.addEventListener('submit', async event => {
  const form = event.target.closest('#leaveApplicationForm');
  if (!form) return;
  event.preventDefault();
  const status = form.querySelector('#leaveApplicationStatus');
  const submit = form.querySelector('[type="submit"]');
  const values = new FormData(form);
  const file = values.get('proof');
  if (!(file instanceof File) || !file.size || file.size > 1024 * 1024 || !['application/pdf', 'image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
    status.textContent = 'Choose a PDF or image proof smaller than 1 MB.';
    return;
  }
  submit.disabled = true;
  status.textContent = 'Submitting leave application…';
  try {
    const proofData = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Could not read the selected proof file.'));
      reader.readAsDataURL(file);
    });
    const response = await requestStudentApi('/api/leave-applications', {
      method: 'POST',
      body: JSON.stringify({ reason: values.get('reason'), fromDate: values.get('fromDate'), toDate: values.get('toDate'), proofName: file.name, proofType: file.type, proofData })
    });
    status.textContent = response.message || 'Leave application submitted.';
    form.reset();
    await renderMyLeaveApplications();
  } catch (error) {
    status.textContent = error.message || 'Could not submit your leave application.';
  } finally {
    submit.disabled = false;
  }
});
document.addEventListener('click', (event) => {
  const closeButton = event.target.closest('[data-close-form]');
  if (!closeButton) return;
  const form = document.getElementById(closeButton.dataset.closeForm);
  if (!form?.classList.contains('form-window-open')) return;
  event.preventDefault();
  event.stopPropagation();
  closeFeatureFormWindow(form);
});

document.addEventListener('submit', (event) => {
  const form = event.target.closest('[data-class-form]');
  if (!form) return;
  event.preventDefault();
  const cls = classDashboard.dataset.currentClass;
  const user = getPortalUser() || {};
  const values = Object.fromEntries(new FormData(form).entries());
  const common = { id: makeClassRecordId(), classId: cls, createdAt: new Date().toISOString(), createdBy: user.name || 'Teacher', createdByEmail: (user.email || '').toLowerCase() };

  if (form.dataset.classForm === 'assignment') {
    const records = readClassData('school_assignments');
    records.push({ ...common, ...values, submissions: {} });
    writeClassData('school_assignments', records);
  } else if (form.dataset.classForm === 'notice') {
    const records = readClassData('school_class_notices');
    records.push({ ...common, ...values });
    writeClassData('school_class_notices', records);
  } else if (form.dataset.classForm === 'timetable') {
    if (values.startTime >= values.endTime) return alert('The period end time must be later than its start time.');
    const records = readClassData('school_timetable');
    records.push({ ...common, ...values });
    writeClassData('school_timetable', records);
  }
  const moduleByForm = { assignment: 'assignmentSection', notice: 'announcementSection', timetable: 'timetableSection' };
  const submittedFormType = form.dataset.classForm;
  renderProgressDashboard();
  closeFeatureFormWindow(form);
  showClassDashboard(cls);
  if (moduleByForm[submittedFormType]) openClassModule(moduleByForm[submittedFormType]);
});

document.addEventListener('submit', event => {
  const form = event.target.closest('[data-extra-form]');
  if (!form) return;
  event.preventDefault();
  const user = getPortalUser() || {};
  const role = user.role;
  const cls = classDashboard?.dataset.currentClass;
  if (!cls) return;
  const kind = form.dataset.extraForm;
  if (kind === 'fee' && role !== 'admin') return;
  if (kind !== 'fee' && !['admin','teacher'].includes(role)) return;
  const values = Object.fromEntries(new FormData(form).entries());
  const allStudents = loadAllStudents().filter(student => student.class === cls);
  const student = allStudents.find(item => String(item.id) === String(values.studentId));
  const common = { id: makeClassRecordId(), classId: cls, createdAt: new Date().toISOString(), createdBy: user.name || 'Teacher', createdByEmail: String(user.email || '').toLowerCase() };
  const push = (key, record) => { const items = readClassData(key); items.push({ ...common, ...record }); writeClassData(key, items); };
  const requiredStudent = ['fee','behaviour','parent'].includes(kind);
  if (requiredStudent && !student) return showAppToast('Select a student before saving this record.');

  if (kind === 'assessment') {
    const maximum = Number(values.maxMarks);
    if (!Number.isFinite(maximum) || maximum <= 0) return showAppToast('Enter a valid maximum mark greater than zero.');
    push('school_assessments', { ...values, maxMarks: maximum });
  } else if (kind === 'score') {
    const assessment = readClassData('school_assessments').find(item => item.classId === cls && item.id === values.assessmentId);
    const score = Number(values.score);
    if (!assessment || !student) return showAppToast('Choose an assessment and student.');
    if (!Number.isFinite(score) || score < 0 || score > Number(assessment.maxMarks)) return showAppToast(`Score must be between 0 and ${assessment.maxMarks}.`);
    const scores = readClassData('school_assessment_scores');
    const existing = scores.findIndex(item => item.classId === cls && item.assessmentId === assessment.id && String(item.studentId) === String(student.id));
    const scoreRecord = { ...common, assessmentId: assessment.id, assessmentTitle: assessment.title, studentId: student.id, studentName: student.full_name, score };
    if (existing >= 0) scores[existing] = { ...scores[existing], ...scoreRecord, id: scores[existing].id };
    else scores.push(scoreRecord);
    writeClassData('school_assessment_scores', scores);
    renderProgressDashboard();
  } else if (kind === 'fee') {
    const due = Number(values.amountDue), paid = Number(values.amountPaid);
    if (!Number.isFinite(due) || !Number.isFinite(paid) || due <= 0 || paid < 0 || paid > due) return showAppToast('Enter a valid fee amount. Amount paid cannot exceed the amount due.');
    push('school_class_fees', { ...values, studentName: student.full_name, amountDue: due, amountPaid: paid, receiptNo: paid > 0 ? `RCP-${Date.now().toString(36).toUpperCase()}` : '', paidAt: paid > 0 ? new Date().toISOString().slice(0,10) : '' });
  } else if (kind === 'resource') {
    const url = safeClassUrl(values.url);
    if (url === '#') return showAppToast('Enter a valid link beginning with http:// or https://.');
    push('school_class_resources', { ...values, url });
  } else if (kind === 'behaviour') {
    push('school_class_behaviour', { ...values, studentName: student.full_name });
  } else if (kind === 'parent') {
    const guardianName = values.guardian === 'Father' ? student.father_name : values.guardian === 'Mother' ? student.mother_name : 'Other guardian';
    const guardianPhone = values.guardian === 'Father' ? student.father_phone : values.guardian === 'Mother' ? student.mother_phone : '';
    push('school_parent_contacts', { ...values, studentName: student.full_name, guardianName: guardianName || values.guardian, guardianPhone });
  } else if (kind === 'calendar') {
    push('school_class_calendar', values);
  } else return;

  const moduleByKind = { assessment: 'assessmentsSection', score: 'assessmentsSection', fee: 'feesSection', resource: 'resourcesSection', behaviour: 'behaviourSection', parent: 'parentContactSection', calendar: 'classCalendarSection' };
  renderProgressDashboard();
  showClassDashboard(cls);
  openClassModule(moduleByKind[kind]);
  showAppToast(({ assessment: 'Assessment added.', score: 'Assessment score saved.', fee: 'Fee record saved.', resource: 'Learning material shared.', behaviour: 'Student record saved.', parent: 'Parent contact logged.', calendar: 'Class calendar event added.' })[kind]);
});
if (overviewNav) {
  overviewNav.addEventListener("click", () => {
    navigateAppView('dashboard');
  });
}

// Keep the All Classes page filtered by the global search field.
document.getElementById('global-search')?.addEventListener('input', event => {
  if (allClassesView && !allClassesView.hidden) renderCards(event.target.value || '');
});

// Sidebar modules render inside the main dashboard content area.
// Module actions remain available as buttons within that page.
async function fetchLeaveApplications() {
  return requestStudentApi('/api/leave-applications');
}

function leaveDate(value) {
  return value ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
}

async function showLeaveProof(id, name, container) {
  const token = sessionStorage.getItem('authToken');
  const response = await fetch(`/api/leave-applications/${encodeURIComponent(id)}/proof`, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) throw new Error('Could not load the attached proof.');
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  container.replaceChildren();
  container.hidden = false;
  container.dataset.objectUrl = url;
  if (blob.type === 'application/pdf') {
    const frame = document.createElement('iframe');
    frame.src = url;
    frame.title = `Leave proof: ${name || 'attached document'}`;
    frame.className = 'leave-proof-frame';
    container.appendChild(frame);
  } else {
    const image = document.createElement('img');
    image.src = url;
    image.alt = `Leave proof: ${name || 'attached image'}`;
    image.className = 'leave-proof-image';
    container.appendChild(image);
  }
}

async function renderTeacherLeaveApplications(view) {
  view.querySelectorAll('[data-proof-preview]').forEach(preview => {
    if (preview.dataset.objectUrl) URL.revokeObjectURL(preview.dataset.objectUrl);
  });
  view.innerHTML = `<div class="module-page-heading"><div><span class="module-page-eyebrow">TEACHER WORKSPACE</span><h1>Leave applications</h1><p>Submit your own leave request and review student requests for your assigned sections.</p></div><span class="module-page-symbol">▤</span></div><section class="module-record-panel"><h2>My leave requests</h2><form id="teacherLeaveForm" class="school-support-form"><div class="school-account-facts"><label>From<input name="fromDate" type="date" required></label><label>To<input name="toDate" type="date" required></label></div><label>Reason<textarea name="reason" rows="3" maxlength="1000" required></textarea></label><button class="btn primary" type="submit">Submit leave request</button><p id="teacherLeaveFormStatus" role="status"></p></form><div id="teacherLeaveHistory" class="module-records-list"><p>Loading your requests…</p></div></section><section class="module-record-panel"><h2>Student leave applications</h2><div id="leaveApplicationsList" class="module-records-list"><p>Loading leave applications…</p></div></section>`;
  const list = view.querySelector('#leaveApplicationsList');
  try {
    const [{ applications = [] }, { applications: teacherApplications = [] }] = await Promise.all([fetchLeaveApplications(), requestStudentApi('/api/leave-applications/teacher')]);
    list.innerHTML = applications.length ? applications.map(item => `<article class="module-record-item leave-application-item"><div class="leave-application-copy"><h3>${escapeHtml(item.studentName)} · ${escapeHtml(item.usn)}</h3><p><strong>Section:</strong> ${escapeHtml(item.section)} · <strong>Leave:</strong> ${leaveDate(item.fromDate)} – ${leaveDate(item.toDate)}</p><p>${escapeHtml(item.reason)}</p><small>${escapeHtml(item.status || 'Pending')} · Submitted ${leaveDate(item.createdAt)}</small><div class="leave-proof-preview" data-proof-preview hidden></div></div><div class="leave-application-actions"><button class="module-primary-action" type="button" data-leave-proof="${escapeHtml(item._id)}" data-proof-name="${escapeHtml(item.proofName)}">View proof</button><button class="module-primary-action leave-accept" type="button" data-leave-decision="Approved" data-application-id="${escapeHtml(item._id)}" ${item.status !== 'Pending' ? 'disabled' : ''}>Accept</button><button class="module-primary-action leave-decline" type="button" data-leave-decision="Rejected" data-application-id="${escapeHtml(item._id)}" ${item.status !== 'Pending' ? 'disabled' : ''}>Decline</button></div></article>`).join('') : '<div class="module-record-empty"><strong>No leave applications yet</strong><p>Student submissions will appear here.</p></div>';
    view.querySelector('#teacherLeaveHistory').innerHTML = teacherApplications.length ? teacherApplications.map(item => `<article class="module-record-item"><div><h3>${leaveDate(item.fromDate)} – ${leaveDate(item.toDate)}</h3><p>${escapeHtml(item.reason)}</p><small>${escapeHtml(item.status)} · Submitted ${leaveDate(item.createdAt)}${item.reviewRemarks ? ` · ${escapeHtml(item.reviewRemarks)}` : ''}</small></div></article>`).join('') : '<p class="module-record-empty">You have not submitted a leave request.</p>';
  } catch (error) {
    list.innerHTML = `<p class="module-error">${escapeHtml(error.message || 'Could not load leave applications.')}</p>`;
  }
  view.querySelector('#teacherLeaveForm').addEventListener('submit', async event => {
    event.preventDefault(); const form=event.currentTarget; const button=form.querySelector('[type="submit"]'); const status=view.querySelector('#teacherLeaveFormStatus'); button.disabled=true; status.textContent='Submitting…';
    try { const result=await requestStudentApi('/api/leave-applications/teacher',{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(form)))}); status.textContent=result.message; form.reset(); await renderTeacherLeaveApplications(view); }
    catch(error){status.textContent=error.message||'Could not submit the leave request.';}
    finally{button.disabled=false;}
  });
  list.querySelectorAll('[data-leave-proof]').forEach(button => button.addEventListener('click', async () => {
    button.disabled = true;
    try {
      const preview = button.closest('.leave-application-item')?.querySelector('[data-proof-preview]');
      if (!preview) return;
      if (!preview.hidden) { preview.hidden = true; preview.replaceChildren(); if (preview.dataset.objectUrl) URL.revokeObjectURL(preview.dataset.objectUrl); delete preview.dataset.objectUrl; return; }
      await showLeaveProof(button.dataset.leaveProof, button.dataset.proofName, preview);
    }
    catch (error) { showAppToast(error.message); }
    finally { button.disabled = false; }
  }));
  list.querySelectorAll('[data-leave-decision]').forEach(button => button.addEventListener('click', async () => {
    button.disabled = true;
    try {
      const remarks = prompt('Add a remark for the student (optional):', '');
      if (remarks === null) { button.disabled = false; return; }
      await requestStudentApi(`/api/leave-applications/${encodeURIComponent(button.dataset.applicationId)}/status`, {
        method: 'PATCH', body: JSON.stringify({ status: button.dataset.leaveDecision, remarks })
      });
      await renderTeacherLeaveApplications(view);
    } catch (error) {
      button.disabled = false;
      showAppToast(error.message || 'Could not save your decision.');
    }
  }));
}

async function renderAdminAcceptedLeaveApplications(view) {
  view.querySelectorAll('[data-proof-preview]').forEach(preview => {
    if (preview.dataset.objectUrl) URL.revokeObjectURL(preview.dataset.objectUrl);
  });
  view.innerHTML = `<div class="module-page-heading"><div><span class="module-page-eyebrow">ADMIN WORKSPACE</span><h1>Leave applications</h1><p>Review every student application and accept or reject teacher leave requests.</p></div><span class="module-page-symbol">✓</span></div><section class="module-record-panel"><h2>Student leave applications</h2><div id="acceptedLeaveApplicationsList" class="module-records-list"><p>Loading student applications…</p></div></section><section class="module-record-panel"><h2>Teacher leave requests</h2><div id="teacherLeaveRequestsList" class="module-records-list"><p>Loading teacher requests…</p></div></section>`;
  const list = view.querySelector('#acceptedLeaveApplicationsList');
  try {
    const [{ applications = [] }, { applications: teacherApplications = [] }] = await Promise.all([fetchLeaveApplications(), requestStudentApi('/api/leave-applications/teacher')]);
    list.innerHTML = applications.length ? applications.map(item => `<article class="module-record-item leave-application-item"><div class="leave-application-copy"><h3>${escapeHtml(item.studentName)} · ${escapeHtml(item.usn)}</h3><p><strong>Section:</strong> ${escapeHtml(item.section)} · <strong>Leave:</strong> ${leaveDate(item.fromDate)} – ${leaveDate(item.toDate)}</p><p>${escapeHtml(item.reason)}</p><small>${escapeHtml(item.status)} · Updated ${leaveDate(item.updatedAt)}${item.reviewRemarks ? ` · Teacher remark: ${escapeHtml(item.reviewRemarks)}` : ''}</small><div class="leave-proof-preview" data-proof-preview hidden></div></div><button class="module-primary-action" type="button" data-leave-proof="${escapeHtml(item._id)}" data-proof-name="${escapeHtml(item.proofName)}">View proof</button></article>`).join('') : '<div class="module-record-empty"><strong>No student leave applications</strong><p>New student submissions will appear here.</p></div>';
    const teacherList=view.querySelector('#teacherLeaveRequestsList');
    teacherList.innerHTML=teacherApplications.length?teacherApplications.map(item=>`<article class="module-record-item"><div><h3>${escapeHtml(item.teacherName)} · ${escapeHtml(item.employeeId||'No employee ID')}</h3><p><strong>Leave:</strong> ${leaveDate(item.fromDate)} – ${leaveDate(item.toDate)}</p><p>${escapeHtml(item.reason)}</p><small>${escapeHtml(item.status)}${item.reviewRemarks?` · ${escapeHtml(item.reviewRemarks)}`:''}</small></div><div class="leave-application-actions"><button class="module-primary-action leave-accept" type="button" data-teacher-leave-status="Approved" data-teacher-leave-id="${escapeHtml(item._id)}" ${item.status!=='Pending'?'disabled':''}>Approve</button><button class="module-primary-action leave-decline" type="button" data-teacher-leave-status="Rejected" data-teacher-leave-id="${escapeHtml(item._id)}" ${item.status!=='Pending'?'disabled':''}>Decline</button></div></article>`).join(''):'<p class="module-record-empty">No teacher leave requests yet.</p>';
  } catch (error) {
    list.innerHTML = `<p class="module-error">${escapeHtml(error.message || 'Could not load accepted leave applications.')}</p>`;
  }
  list.querySelectorAll('[data-leave-proof]').forEach(button => button.addEventListener('click', async () => {
    button.disabled = true;
    try {
      const preview = button.closest('.leave-application-item')?.querySelector('[data-proof-preview]');
      if (!preview) return;
      if (!preview.hidden) { preview.hidden = true; preview.replaceChildren(); if (preview.dataset.objectUrl) URL.revokeObjectURL(preview.dataset.objectUrl); delete preview.dataset.objectUrl; return; }
      await showLeaveProof(button.dataset.leaveProof, button.dataset.proofName, preview);
    } catch (error) { showAppToast(error.message); }
    finally { button.disabled = false; }
  }));
  view.querySelectorAll('[data-teacher-leave-status]').forEach(button=>button.addEventListener('click',async()=>{button.disabled=true;try{const remarks=prompt('Add a remark for the teacher (optional):','');if(remarks===null){button.disabled=false;return}await requestStudentApi(`/api/leave-applications/teacher/${encodeURIComponent(button.dataset.teacherLeaveId)}/status`,{method:'PATCH',body:JSON.stringify({status:button.dataset.teacherLeaveStatus,remarks})});await renderAdminAcceptedLeaveApplications(view)}catch(error){button.disabled=false;showAppToast(error.message||'Could not review teacher leave request.')}}));
}

async function renderMyLeaveApplications() {
  const list = document.getElementById('myLeaveApplications');
  if (!list) return;
  list.querySelectorAll('[data-proof-preview]').forEach(preview => {
    if (preview.dataset.objectUrl) URL.revokeObjectURL(preview.dataset.objectUrl);
  });
  list.innerHTML = '<p>Loading your applications…</p>';
  try {
    const { applications = [] } = await fetchLeaveApplications();
    list.innerHTML = applications.length ? applications.map(item => {
      const decisionMessage = item.status === 'Approved'
        ? 'Your leave application has been accepted by your teacher.'
        : item.status === 'Rejected' ? 'Your leave application has been declined by your teacher.' : '';
      return `<article class="feature-row"><div class="feature-row-main"><h4>${leaveDate(item.fromDate)} – ${leaveDate(item.toDate)}</h4><p>${escapeHtml(item.reason)}</p><small>${escapeHtml(item.status || 'Pending')} · Section ${escapeHtml(item.section)} · USN ${escapeHtml(item.usn)}</small>${decisionMessage ? `<p class="leave-decision-notice ${item.status === 'Rejected' ? 'is-declined' : ''}" role="status">${decisionMessage}</p>` : ''}${item.reviewRemarks ? `<p class="leave-decision-remark">Teacher remark: ${escapeHtml(item.reviewRemarks)}</p>` : ''}<div class="leave-proof-preview" data-proof-preview hidden></div></div><button class="feature-add" type="button" data-leave-proof="${escapeHtml(item._id)}" data-proof-name="${escapeHtml(item.proofName)}">View proof</button></article>`;
    }).join('') : '<div class="feature-empty">You have not submitted a leave application yet.</div>';
    list.querySelectorAll('[data-leave-proof]').forEach(button => button.addEventListener('click', async () => {
      try {
        const preview = button.closest('.feature-row')?.querySelector('[data-proof-preview]');
        if (!preview) return;
        if (!preview.hidden) { preview.hidden = true; preview.replaceChildren(); if (preview.dataset.objectUrl) URL.revokeObjectURL(preview.dataset.objectUrl); delete preview.dataset.objectUrl; return; }
        await showLeaveProof(button.dataset.leaveProof, button.dataset.proofName, preview);
      }
      catch (error) { showAppToast(error.message); }
    }));
  } catch (error) {
    list.innerHTML = `<p class="module-error">${escapeHtml(error.message || 'Could not load your applications.')}</p>`;
  }
}

function startLeaveDecisionNotifications() {
  let checking = false;
  const check = async () => {
    if (checking || document.visibilityState === 'hidden' || getPortalUser()?.role !== 'student') return;
    checking = true;
    try {
      const { applications = [] } = await fetchLeaveApplications();
      const key = `leaveDecisionStatusSeen:${getPortalUser()?.id || getPortalUser()?.studentId || 'student'}`;
      let previous = {};
      try { previous = JSON.parse(sessionStorage.getItem(key) || '{}'); } catch { previous = {}; }
      const changed = applications.filter(item => ['Approved', 'Rejected'].includes(item.status) && previous[item._id] !== item.status);
      sessionStorage.setItem(key, JSON.stringify(Object.fromEntries(applications.map(item => [item._id, item.status]))));
      if (changed.length) {
        const outcomes = [...new Set(changed.map(item => item.status === 'Approved' ? 'accepted' : 'declined'))];
        const notice = changed.length === 1
          ? `Your leave application has been ${outcomes[0]} by your teacher.`
          : `Your teacher updated ${changed.length} leave applications (${outcomes.join(' and ')}). Open Leave applications to review them.`;
        showAppToast(notice);
        if (document.getElementById('myLeaveApplications')) await renderMyLeaveApplications();
      }
    } catch (error) {
      console.warn('Could not check leave application decisions:', error.message);
    } finally {
      checking = false;
    }
  };
  void check();
  window.setInterval(check, 30000);
}

async function renderPortalNotifications(view) {
  view.innerHTML = `<div class="module-page-heading notification-page-heading"><div><span class="module-page-eyebrow">PORTAL ACTIVITY</span><h1>Notifications</h1><p>Each update has a title and a separate description of what changed.</p></div><span class="module-page-symbol">◉</span></div><section class="module-record-panel notification-page-panel"><div class="module-record-header"><div><h2>Recent changes</h2><p>Select an update to open its related class or request.</p></div></div><div id="portalNotificationList"><p>Loading notifications…</p></div></section>`;
  try {
    const { notifications = [] } = await requestStudentApi('/api/portals/notifications');
    const list = view.querySelector('#portalNotificationList');
    list.innerHTML = notifications.length ? `<div class="module-records-list notification-page-list">${notifications.map(item => `<button class="school-support-ticket portal-notification notification-page-item" type="button" data-notification-module="${escapeClassText(item.target?.module || '')}" data-notification-course="${escapeClassText(item.target?.course || '')}" data-notification-section="${escapeClassText(item.target?.section || '')}"><span class="notification-page-copy"><span class="notification-page-heading-row"><strong class="notification-page-title">${escapeClassText(item.title)}</strong><span class="notification-page-change-badge">CHANGE</span></span><span class="notification-page-message"><strong>What changed:</strong> ${escapeClassText(item.message)}</span><small class="notification-page-time">${item.createdAt ? new Date(item.createdAt).toLocaleString() : ''}</small></span><span class="notification-page-arrow" aria-hidden="true">›</span></button>`).join('')}</div>` : '<p class="module-record-empty">No recent notifications.</p>';
    list.addEventListener('click', event => {
      const notification = event.target.closest('[data-notification-module]');
      if (!notification) return;
      const course = notification.dataset.notificationCourse;
      const section = notification.dataset.notificationSection;
      if (course && section) {
        const cls = classes.find(item => item.label === course || item.id === course);
        if (cls) { navigateAppView('section-roster', cls.id, section); return; }
      }
      const module = notification.dataset.notificationModule;
      if (module) renderSidebarModule(module);
    });
  } catch (error) {
    view.querySelector('#portalNotificationList').innerHTML = `<p class="module-error">${escapeClassText(error.message)}</p>`;
  }
}

async function renderCorrectionRequests(view) {
  view.innerHTML = `<div class="module-page-heading"><div><span class="module-page-eyebrow">STUDENT SERVICES</span><h1>Correction requests</h1><p>Review profile and attendance corrections submitted by students.</p></div><span class="module-page-symbol">✎</span></div><section class="module-record-panel"><div id="correctionRequestList"><p>Loading correction requests…</p></div></section>`;
  try {
    const { requests = [] } = await requestStudentApi('/api/portals/admin/corrections');
    const list = view.querySelector('#correctionRequestList');
    list.innerHTML = requests.length ? `<div class="module-records-list">${requests.map(item => {
      const fieldLabel = item.field === 'attendance'
        ? `Attendance · ${item.attendanceDate ? new Date(item.attendanceDate).toLocaleDateString() : 'Date unavailable'}`
        : `Profile · ${item.field}`;
      const requestedValue = escapeClassText(item.requestedValue);
      const explanation = escapeClassText(item.explanation || 'No explanation provided.');
      const reviewData = `data-review-correction="${escapeClassText(item._id)}" data-requested-field="${escapeClassText(item.field)}" data-requested-value="${requestedValue}" data-request-explanation="${explanation}" data-student-id="${escapeClassText(item.studentId)}"`;
      return `<article class="school-support-ticket correction-request-card"><div class="correction-request-copy"><strong>${escapeClassText(fieldLabel)}</strong><p><b>Student ID:</b> ${escapeClassText(item.studentId)}</p><p class="correction-request-value"><b>Requested value (this is applied):</b> ${requestedValue}</p><p class="correction-request-explanation"><b>Explanation (not applied):</b> ${explanation}</p><small>${item.createdAt ? new Date(item.createdAt).toLocaleString() : ''} · ${escapeClassText(item.status)}</small></div>${item.status === 'pending' ? `<div class="teacher-assignment-actions"><button class="btn primary" type="button" ${reviewData} data-next-status="approved">Approve value</button><button class="btn danger" type="button" data-review-correction="${escapeClassText(item._id)}" data-next-status="declined">Decline</button></div>` : ''}</article>`;
    }).join('')}</div>` : '<p class="module-record-empty">No correction requests yet.</p>';
    list.addEventListener('click', async event => {
      const button = event.target.closest('[data-review-correction]');
      if (!button) return;
      if (button.dataset.nextStatus === 'approved') {
        const target = button.dataset.requestedField === 'attendance' ? 'attendance record' : 'official profile';
        const confirmed = confirm(`Apply this value to the student's ${target}?\n\nStudent ID: ${button.dataset.studentId}\nField: ${button.dataset.requestedField}\nValue that will be saved: ${button.dataset.requestedValue}\n\nStudent explanation (not applied): ${button.dataset.requestExplanation || 'No explanation provided.'}`);
        if (!confirmed) return;
      }
      button.disabled = true;
      try {
        const result = await requestStudentApi(`/api/portals/admin/corrections/${encodeURIComponent(button.dataset.reviewCorrection)}`, { method: 'PATCH', body: JSON.stringify({ status: button.dataset.nextStatus }) });
        showAppToast(result.message);
        await renderCorrectionRequests(view);
      } catch (error) {
        showAppToast(error.message || 'Could not review this request.');
        button.disabled = false;
      }
    });
  } catch (error) {
    view.querySelector('#correctionRequestList').innerHTML = `<p class="module-error">${escapeClassText(error.message)}</p>`;
  }
}

async function renderStudentSupportQueue(view) {
  view.innerHTML = `<div class="module-page-heading"><div><span class="module-page-eyebrow">STUDENT SERVICES</span><h1>Student support</h1><p>Review and respond to student messages. Responses are saved for the student and staff.</p></div><span class="module-page-symbol">?</span></div><section class="module-record-panel"><div id="studentSupportQueue"><p>Loading student requests…</p></div></section>`;
  try {
    const { tickets = [] } = await requestStudentApi('/api/portals/support/tickets');
    const list = view.querySelector('#studentSupportQueue');
    list.innerHTML = tickets.length ? `<div class="module-records-list">${tickets.map(ticket => `<article class="school-support-ticket"><div><strong>${escapeClassText(ticket.subject)}</strong><p>${escapeClassText(ticket.requesterName)}${ticket.studentId ? ` · ${escapeClassText(ticket.studentId)}` : ''}${ticket.course ? ` · ${escapeClassText(ticket.course)}-${escapeClassText(ticket.section)}` : ''}</p><p>${escapeClassText(ticket.message)}</p><form data-student-support-ticket data-ticket-id="${escapeClassText(ticket._id)}" class="school-support-form"><label>Status<select name="status"><option value="open" ${ticket.status === 'open' ? 'selected' : ''}>Open</option><option value="in_progress" ${ticket.status === 'in_progress' ? 'selected' : ''}>In progress</option><option value="resolved" ${ticket.status === 'resolved' ? 'selected' : ''}>Resolved</option></select></label><label>Response<textarea name="response" maxlength="2000">${escapeClassText(ticket.response || '')}</textarea></label><button class="btn primary" type="submit">Save response</button></form><small>Received ${ticket.createdAt ? new Date(ticket.createdAt).toLocaleString() : ''}</small></div></article>`).join('')}</div>` : '<p class="module-record-empty">No student support requests yet.</p>';
    list.addEventListener('submit', async event => {
      const form = event.target.closest('[data-student-support-ticket]');
      if (!form) return;
      event.preventDefault();
      const button = form.querySelector('[type="submit"]');
      button.disabled = true;
      try {
        const result = await requestStudentApi(`/api/portals/support/tickets/${encodeURIComponent(form.dataset.ticketId)}`, { method: 'PATCH', body: JSON.stringify(Object.fromEntries(new FormData(form))) });
        showAppToast(result.message);
        await renderStudentSupportQueue(view);
      } catch (error) {
        showAppToast(error.message || 'Could not save this response.');
        button.disabled = false;
      }
    });
  } catch (error) {
    view.querySelector('#studentSupportQueue').innerHTML = `<p class="module-error">${escapeClassText(error.message)}</p>`;
  }
}

async function renderRecoveryBin(view) {
  view.innerHTML = `<div class="module-page-heading"><div><span class="module-page-eyebrow">DATA RECOVERY</span><h1>Deleted records</h1><p>Restore records removed from class lists, subjects, timetables, or admin modules.</p></div><span class="module-page-symbol">↶</span></div><section class="module-record-panel"><div id="recoveryItems"><p>Loading deleted records…</p></div></section>`;
  try {
    const { items = [] } = await requestStudentApi('/api/campus-data/recovery');
    const list = view.querySelector('#recoveryItems');
    list.innerHTML = items.length ? `<div class="module-records-list">${items.map(item => {
      const value = item.value && typeof item.value === 'object' ? item.value : {};
      const sourceLabels = {
        student: `Student · ${value.name || value.full_name || value.studentId || item.recordId}`,
        'class-section': `Class section · ${value.course || ''} · Section ${value.section || ''}`,
        'teacher-assignment': `Teacher assignment · ${value.course || ''} ${value.section || ''}`,
        'timetable-entry': `Timetable · ${value.course || ''} ${value.section || ''} · ${value.day || ''} period ${value.period || ''}`,
        'module-record': `Module record · ${item.key}`,
      };
      const name = sourceLabels[item.source] || value.title || value.name || value.subject || item.objectKey || item.recordId || item.key;
      const detail = ['module-record', 'student', 'class-section', 'teacher-assignment', 'timetable-entry'].includes(item.source) ? 'Deleted portal record' : `Class data · ${item.key}`;
      return `<article class="school-support-ticket"><div><strong>${escapeClassText(name)}</strong><p>${escapeClassText(detail)}</p><small>Deleted ${item.deletedAt ? new Date(item.deletedAt).toLocaleString() : ''}</small></div><button class="btn primary" type="button" data-restore-item="${escapeClassText(item._id)}">Restore</button></article>`;
    }).join('')}</div>` : '<p class="module-record-empty">The recovery bin is empty.</p>';
    list.addEventListener('click', async event => {
      const button = event.target.closest('[data-restore-item]');
      if (!button) return;
      button.disabled = true;
      try {
        const result = await requestStudentApi(`/api/campus-data/recovery/${encodeURIComponent(button.dataset.restoreItem)}/restore`, { method: 'PATCH', body: JSON.stringify({}) });
        showAppToast(result.message);
        await renderRecoveryBin(view);
      } catch (error) {
        showAppToast(error.message || 'Could not restore this record.');
        button.disabled = false;
        return;
      }
      try {
        await syncCampusDataFromMongoDB();
      } catch (error) {
        showAppToast(`Record restored, but portal data could not refresh: ${error.message}`);
      }
    });
  } catch (error) {
    view.querySelector('#recoveryItems').innerHTML = `<p class="module-error">${escapeClassText(error.message)}</p>`;
  }
}

async function renderSidebarModule(module) {
  const user = getPortalUser();
  if (!user) return;
  if (module === 'settings' && user.role === 'student') {
    showAppToast('School settings are available to campus staff.');
    return;
  }
  const labels = {
    students: ['Students', 'Browse and manage student records.', 'Student directory', 'Review enrolled students and update profiles.'],
    attendance: ['Attendance', 'Track daily attendance and review previous sessions.', 'Attendance overview', 'Choose a class to record attendance or review attendance history.'],
    subjects: ['Subjects', 'Organize subjects and academic setup.', 'Subject management', 'Manage subjects and marks for your classes.'],
    assignments: ['Assignments', 'Create and review classwork.', 'Assignments & homework', 'Keep class tasks organized and review submitted work.'],
    marks: ['Marks & Assessment', 'Manage assessments, exams, and student progress.', 'Assessment workspace', 'Review marks, schedule assessments, and track progress.'],
    fees: ['Fees', 'Review fee status and payment records.', 'Fee management', 'Track dues and payment activity by class.'],
    'class-management': ['Class Management', 'Manage class rosters and classroom operations.', 'Class directory', 'Choose a class to manage its student profiles and class details.'],
    announcements: ['Announcements', 'Publish important updates for students and teachers.', 'Class announcements', 'Choose a class to review or publish announcements.'],
    reports: ['Reports', 'Review class activity and academic summaries.', 'Reports & insights', 'Choose a class to view available records and reports.'],
    'leave-applications': ['Leave applications', 'Review student leave requests and supporting documents.', 'Student requests', 'Review the section, USN, leave dates, and uploaded proof.'],
    'school-management': ['School account', 'Review your school registration and subscription details.', 'School profile', 'View your school code, approval status, and plan.'],
    'teacher-assignments': ['Teacher management', 'Manage teacher profiles, portal access, classes, and subjects.', 'Teaching access', 'Maintain a teacher directory and assign authorized class and subject combinations.'],
    'correction-requests': ['Profile corrections', 'Review student requests to update protected record details.', 'Student services', 'Review and resolve student profile correction requests.'],
    'audit-logs': ['Audit logs', 'Review read-only security and account activity for this school.', 'Data protection', 'Filter events and move through the school audit trail.'],
    support: ['Support', 'Contact the platform team and follow your support requests.', 'Help desk', 'Send a support request and track its status.'],
    'student-support': ['Student support', 'Review student messages and save a response for future reference.', 'Student services', 'Track and respond to student support requests.'],
    notifications: ['Notifications', 'Review recent changes and actionable updates.', 'Portal activity', 'See updates from your classes and portal.'],
    recovery: ['Recovery', 'Restore deleted class records and module entries.', 'Data recovery', 'Deleted records are retained until restored.'],
    settings: ['Settings', 'Manage campus information and portal preferences.', 'Campus settings', 'Update your institution profile and portal configuration.']
  };
  const info = labels[module];
  if (!info) return;
  const content = document.querySelector('.dashboard-content');
  if (!content) return;
  if (dashboardHome) dashboardHome.hidden = true;
  if (allClassesView) allClassesView.hidden = true;
  if (classDashboard) classDashboard.hidden = true;
  let view = document.getElementById('sidebarModuleView');
  if (!view) {
    view = document.createElement('section');
    view.id = 'sidebarModuleView';
    view.className = 'sidebar-module-view';
    content.appendChild(view);
  }
  view.hidden = false;
  if (module === 'leave-applications') {
    if (user.role === 'teacher') renderTeacherLeaveApplications(view);
    else if (user.role === 'admin') renderAdminAcceptedLeaveApplications(view);
    else showAppToast('Leave applications are available to campus staff.');
    return;
  }
  if (module === 'school-management') {
    view.innerHTML = `<div class="module-page-heading"><div><span class="module-page-eyebrow">SCHOOL ADMINISTRATION</span><h1>School account</h1><p>Your school's tenant identity and current subscription.</p></div><span class="module-page-symbol">▦</span></div><section class="module-record-panel" id="schoolAccountDetails"><p>Loading school account…</p></section>`;
    try {
      const { school } = await requestStudentApi('/api/schools/mine');
      const card = view.querySelector('#schoolAccountDetails');
      card.innerHTML = `<article class="school-account-summary"><div><span class="section-eyebrow">REGISTERED SCHOOL</span><h2>${escapeHtml(school.name)}</h2><p>School code: <strong>${escapeHtml(school.slug)}</strong></p></div><span class="school-status-pill ${school.status}">${escapeHtml(school.status)}</span></article><div class="school-account-facts"><div><small>Plan</small><strong>${escapeHtml(school.subscription?.plan || 'trial')}</strong></div><div><small>Subscription</small><strong>${escapeHtml(school.subscription?.status || 'trial')}</strong></div><div><small>Renewal date</small><strong>${school.subscription?.renewalDate ? escapeHtml(new Date(school.subscription.renewalDate).toLocaleDateString()) : 'Not set'}</strong></div></div><p class="settings-help">Use your school code when signing in if the platform has multiple active schools. Contact platform support for registration or subscription changes.</p>`;
    } catch (error) { view.querySelector('#schoolAccountDetails').innerHTML = `<p class="module-error">${escapeHtml(error.message)}</p>`; }
    return;
  }
  if (module === 'support') {
    renderSchoolSupport(view);
    return;
  }
  if (module === 'student-support') {
    await renderStudentSupportQueue(view);
    return;
  }
  if (module === 'notifications') {
    await renderPortalNotifications(view);
    return;
  }
  if (module === 'recovery') {
    await renderRecoveryBin(view);
    return;
  }
  if (module === 'teacher-assignments') {
    await renderTeacherAssignments(view);
    return;
  }
  if (module === 'correction-requests') {
    await renderCorrectionRequests(view);
    return;
  }
  if (module === 'audit-logs') {
    await renderAuditLogs(view);
    return;
  }
  // Students opens only the student list, not the class dashboard.
  if (module === 'students') {
    if (user.role === 'admin') {
      navigateAppView('all-classes');
      return;
    }
    renderStudentsList(view);
    return;
  }
  const symbol = ({students:'♟',attendance:'✓',subjects:'▤',assignments:'✎',marks:'▥',fees:'₹','class-management':'▦',announcements:'◉',reports:'▧',settings:'⚙'})[module] || '▦';

  if (module === 'settings') {
    const currentUser = getPortalUser();
    if (currentUser?.role !== 'admin') {
      const branding = loadCampusSettings();
      const logo = isCampusLogoDataUrl(branding.logoData)
        ? `<img src="${escapeClassText(branding.logoData)}" alt="" />`
        : escapeClassText(String(branding.name || 'Students Record').trim().slice(0, 1).toUpperCase());
      view.innerHTML = `
        <div class="module-page-heading"><div><span class="module-page-eyebrow">SCHOOL INFORMATION</span><h1>School profile</h1><p>School branding shared across the student and teacher portals.</p></div><span class="module-page-symbol">${symbol}</span></div>
        <section class="settings-inline-card">
          <div class="settings-current-branding"><span class="settings-current-logo">${logo}</span><span><strong>${escapeClassText(branding.name || 'Students Record')}</strong><small>${formatEstablishmentYear(branding.establishmentYear) ? `Established ${escapeClassText(formatEstablishmentYear(branding.establishmentYear))} · ` : ''}Nursery → Class 12</small></span></div>
          ${branding.tagline ? `<p class="settings-current-tagline">${escapeClassText(branding.tagline)}</p>` : ''}
        </section>`;
      return;
    }
    view.innerHTML = `
      <div class="module-page-heading"><div><span class="module-page-eyebrow">ADMIN WORKSPACE</span><h1>Settings</h1><p>Manage campus information and portal preferences.</p></div><span class="module-page-symbol">${symbol}</span></div>
      <section class="settings-inline-card">
        <div class="settings-inline-heading"><div class="settings-inline-icon">⚙</div><div><h2>School branding and settings</h2><p>Saved school details and logo are shared across admin, teacher, and student portals.</p></div></div>
        <div class="settings-current-branding" aria-label="Current school branding"><span class="settings-current-logo" id="settingsCampusLogo">S</span><span><strong id="settingsCampusName">Students Record</strong><small id="settingsCampusRange">Nursery → Class 12</small></span></div>
        <form id="inlineCampusSettingsForm" class="settings-inline-form" autocomplete="off">
          <div class="settings-inline-grid">
            <label>School name<input name="name" maxlength="80" required placeholder="e.g. Green Valley Public School"></label>
            <label>Establishment year<input name="establishmentYear" type="number" min="1800" max="2100" step="1" inputmode="numeric" placeholder="e.g. 1998"></label>
            <label>Campus contact email<input name="email" type="email" maxlength="120" placeholder="office@example.edu"></label>
            <label>Campus phone<input name="phone" maxlength="30" placeholder="Office contact number"></label>
            <label>Website<input name="website" type="url" maxlength="180" placeholder="https://www.example.edu"></label>
            <label>Principal / head of campus<input name="principal" maxlength="100" placeholder="Name"></label>
            <label>Campus hours<input name="hours" maxlength="100" placeholder="Mon–Fri, 8:00 AM–4:00 PM"></label>
            <label>Campus tagline<input name="tagline" maxlength="160" placeholder="A short welcome or campus statement"></label>
            <label class="settings-full-width">Campus address<textarea name="address" rows="3" maxlength="300" placeholder="Full campus address"></textarea></label>
            <label>Student support email<input name="supportEmail" type="email" maxlength="120" placeholder="support@example.edu"></label>
            <label>Student support phone<input name="supportPhone" maxlength="30" placeholder="Support contact number"></label>
            <label class="settings-full-width">Portal welcome message<textarea name="portalWelcome" rows="3" maxlength="500" placeholder="Message shown to students and teachers"></textarea></label>
            <label class="settings-full-width">School logo<input name="logoFile" id="inlineCampusLogo" type="file" accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"><small>PNG, JPG, JPEG, or WebP, up to 1 MB.</small><img id="inlineCampusLogoPreview" class="inline-campus-logo-preview" alt="Selected school logo preview" hidden></label>
          </div>
          <div class="settings-inline-actions"><button type="button" id="cancelCampusSettings" class="settings-reset-btn">Cancel</button><button type="submit" class="settings-save-btn">Save Changes</button></div>
          <p id="inlineSettingsStatus" class="settings-inline-status" role="status" aria-live="polite">Loading campus settings…</p>
        </form>
      </section>`;

    const form = view.querySelector('#inlineCampusSettingsForm');
    const status = view.querySelector('#inlineSettingsStatus');
    const logoInput = view.querySelector('#inlineCampusLogo');
    const logoPreview = view.querySelector('#inlineCampusLogoPreview');
    const saveButton = form.querySelector('[type="submit"]');
    form.elements.establishmentYear.max = String(new Date().getFullYear());
    let currentLogoData = '';
    let logoReadPending = false;
    let logoReader = null;
    const cancelButton = view.querySelector('#cancelCampusSettings');
    const fillForm = settings => {
      for (const field of ['name','establishmentYear','email','phone','website','principal','hours','tagline','address','supportEmail','supportPhone','portalWelcome']) {
        if (form.elements[field]) form.elements[field].value = settings[field] || '';
      }
      currentLogoData = isCampusLogoDataUrl(settings.logoData) ? settings.logoData : '';
      logoInput.value = '';
      if (currentLogoData) { logoPreview.src = currentLogoData; logoPreview.hidden = false; }
      else { logoPreview.removeAttribute('src'); logoPreview.hidden = true; }
    };
    fetchCampusSettingsFromApi().then(fillForm).then(() => {
      status.textContent = 'Campus settings loaded from MongoDB.';
      status.classList.remove('error');
    }).catch(error => {
      status.textContent = error.message || 'Could not load campus settings.';
      status.classList.add('error');
    });
    logoInput.addEventListener('change', () => {
      const file = logoInput.files?.[0];
      if (!file) return;
      if (file.size > 1024 * 1024 || !['image/png','image/jpeg','image/webp'].includes(file.type)) {
        logoInput.value = '';
        status.textContent = 'Choose a PNG, JPG, JPEG, or WebP image smaller than 1 MB.';
        status.classList.add('error');
        return;
      }
      if (logoReader) {
        logoReader.abort();
        logoReader = null;
      }
      logoReadPending = true;
      saveButton.disabled = true;
      const reader = new FileReader();
      logoReader = reader;
      reader.addEventListener('load', () => {
        if (logoReader !== reader) return;
        logoReader = null;
        currentLogoData = String(reader.result || '');
        logoPreview.src = currentLogoData;
        logoPreview.hidden = !currentLogoData;
        logoReadPending = false;
        saveButton.disabled = false;
        status.textContent = 'Logo preview ready. Save changes to publish it to the portals.';
        status.classList.remove('error');
      });
      reader.addEventListener('error', () => {
        if (logoReader !== reader) return;
        logoReader = null;
        logoInput.value = '';
        logoReadPending = false;
        saveButton.disabled = false;
        status.textContent = 'Could not read that image. Choose another logo file.';
        status.classList.add('error');
      });
      reader.readAsDataURL(file);
    });
    cancelButton.addEventListener('click', () => {
      const pendingReader = logoReader;
      logoReader = null;
      pendingReader?.abort();
      fillForm(campusSettingsCache);
      logoReadPending = false;
      saveButton.disabled = false;
      status.textContent = 'Changes canceled. Saved school settings restored.';
      status.classList.remove('error');
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const token = sessionStorage.getItem('authToken');
      if (!token) { status.textContent = 'Your session has expired. Please sign in again.'; status.classList.add('error'); return; }
      const settings = {};
      for (const field of ['name','establishmentYear','email','phone','website','principal','hours','tagline','address','supportEmail','supportPhone','portalWelcome']) settings[field] = String(form.elements[field]?.value || '').trim();
      if (!settings.name || settings.name.length > 80) {
        status.textContent = 'Enter a school name of 1 to 80 characters.';
        status.classList.add('error');
        return;
      }
      if (settings.establishmentYear && !/^(18\d{2}|19\d{2}|20\d{2})$/.test(settings.establishmentYear) || (settings.establishmentYear && Number(settings.establishmentYear) > new Date().getFullYear())) {
        status.textContent = `Enter a valid four-digit establishment year from 1800 to ${new Date().getFullYear()}.`;
        status.classList.add('error');
        return;
      }
      settings.logoData = currentLogoData;
      if (settings.website && !/^https?:\/\//i.test(settings.website)) { status.textContent = 'Website must begin with http:// or https://.'; status.classList.add('error'); return; }
      const submit = form.querySelector('[type="submit"]');
      submit.disabled = true;
      status.textContent = 'Saving school branding and settings…';
      status.classList.remove('error');
      try {
        const response = await fetch('/api/campus-settings', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify(settings)
        });
        const data = await response.json().catch(() => ({}));
        if (response.status === 401) { expirePortalSession(); throw new Error('Your session expired. Please sign in again, then reopen Settings.'); }
        if (!response.ok) throw new Error(data.message || 'Could not save campus settings.');
        campusSettingsCache = data.settings || settings;
        applyCampusSettings();
        if (getPortalUser()?.role === 'admin') renderWelcomeDashboard();
        fillForm(campusSettingsCache);
        status.textContent = 'School branding saved and applied to all portals.';
        status.classList.remove('error');
      } catch (error) {
        status.textContent = error.message || 'Unable to connect to the server.';
        status.classList.add('error');
      } finally { submit.disabled = false; }
    });
    return;
  }

  if (['attendance', 'subjects', 'assignments', 'reports'].includes(module)) {
    const enrolledStudents = loadAllStudents();
    const classOptions = classes.map(cls => {
      const className = cls.label || cls.name || 'Class';
      const studentCount = enrolledStudents.filter(student => student.class === cls.id).length;
      return `<option value="${escapeHtml(cls.id)}">${escapeHtml(className)} · ${studentCount} ${studentCount === 1 ? 'student' : 'students'}</option>`;
    }).join('');
    const chooserCopy = {
      attendance: ['Ready to take attendance?', 'Choose a class below to open its attendance register.', 'Select a class', 'Pick the class you are recording attendance for.', 'Continue to attendance'],
      subjects: ['Manage class subjects', 'Choose a class to view and manage its subjects.', 'Select a class', 'Pick the class whose subjects you want to manage.', 'Open subjects'],
      assignments: ['Manage class assignments', 'Choose a class to create or review assignments.', 'Select a class', 'Pick the class for its assignments and homework.', 'Open assignments'],
      reports: ['View class reports', 'Choose a class to view its records and reports.', 'Select a class', 'Pick the class whose reports you want to view.', 'Open reports']
    }[module];
    view.innerHTML = `
      <div class="module-page-heading"><div><span class="module-page-eyebrow">ADMIN WORKSPACE</span><h1>${info[0]}</h1><p>${info[1]}</p></div><span class="module-page-symbol">${symbol}</span></div>
      <section class="module-overview-card"><div class="module-overview-icon">${symbol}</div><div class="module-overview-copy"><h2>${chooserCopy[0]}</h2><p>${chooserCopy[1]}</p></div><span class="attendance-today-badge">${new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</span></section>
      <form id="attendanceClassForm" class="attendance-class-form">
        <div class="attendance-form-heading"><div><span class="attendance-step">STEP 01</span><h2>${chooserCopy[2]}</h2><p>${chooserCopy[3]}</p></div><span class="attendance-class-count">${classes.length} ${classes.length === 1 ? 'class' : 'classes'}</span></div>
        ${classes.length ? `<label class="attendance-select-label" for="attendanceClassSelect">Class</label><select id="attendanceClassSelect" class="attendance-class-select" name="classId" required><option value="" selected disabled>Select a class</option>${classOptions}</select>` : '<p class="module-empty">No classes are available yet.</p>'}
        <div class="attendance-form-footer"><span><span aria-hidden="true">✓</span> ${module === 'attendance' ? 'Attendance will be recorded for today' : `Continue to ${info[0].toLowerCase()} for the selected class`}</span><button class="attendance-submit-btn" type="submit" ${classes.length ? '' : 'disabled'}>${chooserCopy[4]} <span aria-hidden="true">→</span></button></div>
      </form>`;

    view.querySelector('#attendanceClassForm')?.addEventListener('submit', event => {
      event.preventDefault();
      const classId = new FormData(event.currentTarget).get('classId');
      const cls = classes.find(item => item.id === classId);
      if (!cls) return;
      view.hidden = true;
      showClassDashboard(cls.id);
      classDashboard.dataset.sidebarModuleOrigin = module;
      if (module === 'attendance') {
        openAttendanceModal(cls.id);
      } else if (module === 'subjects') {
        classModal.dataset.currentClass = cls.id;
        classLabel.textContent = cls.label || cls.name || 'Class';
        openSubjectsModal();
      } else {
        openClassModule(module === 'assignments' ? 'assignmentSection' : 'reportsSection');
      }
    });
    return;
  }

  const availableClasses = classes.map(cls =>
    `<button class="module-class-card" type="button" data-module-class="${String(cls.id).replace(/"/g, '&quot;')}"><span class="module-class-badge">${String(cls.label || cls.name || 'Class').slice(0, 2).toUpperCase()}</span><span><strong>${String(cls.label || cls.name || 'Class')}</strong><small>Open ${info[0].toLowerCase()}</small></span><span class="module-card-arrow">→</span></button>`
  ).join('');
  view.innerHTML = `<div class="module-page-heading"><div><span class="module-page-eyebrow">ADMIN WORKSPACE</span><h1>${info[0]}</h1><p>${info[1]}</p></div><span class="module-page-symbol">${symbol}</span></div><section class="module-overview-card"><div class="module-overview-icon">${symbol}</div><div class="module-overview-copy"><h2>${info[2]}</h2><p>${info[3]}</p></div><p class="module-hint">Select a class below to continue.</p></section><div class="module-section-heading"><div><h2>Choose a class</h2><p>Open the ${info[0].toLowerCase()} workspace for a class.</p></div><span>${classes.length} classes</span></div><div class="module-class-grid">${availableClasses || '<p class="module-empty">No classes are available yet.</p>'}</div>`;
  view.querySelectorAll('[data-module-class]').forEach(card => card.addEventListener('click', async () => {
    const cls = classes.find(item => item.id === card.dataset.moduleClass);
    if (!cls) return;
    if (module === 'class-management') { view.hidden = true; if (getPortalUser()?.role === 'admin') navigateAppView('sections', cls.id); else { showClassDashboard(cls.id); openClassModal(cls.id, cls.label); } return; }
    if (module === 'subjects') { view.hidden = true; showClassDashboard(cls.id); openSubjectsModal(); return; }
    renderModuleRecordsPage(module, cls);
  }));
}

async function renderTeacherAssignments(view) {
  const defaultSubjects = ['English', 'Mathematics', 'Science', 'Social Science', 'Hindi', 'Computer Science'];
  const allConfiguredSubjects = [...new Set([
    ...defaultSubjects,
    ...Object.values(loadSubjects()).flat().map(s => s === 'Mathematices' ? 'Mathematics' : s)
  ])];

  view.innerHTML = `
    <div class="module-page-heading"><div><span class="module-page-eyebrow">TEACHER MANAGEMENT</span><h1>Teacher management</h1><p>Manage teacher profiles, portal access, multi-subject specializations, and 1-to-1 class teacher roles.</p></div><span class="module-page-symbol">♙</span></div>
    <section class="module-record-panel">
      <h2 id="teacherProfileHeading">Add teacher</h2>
      <form id="teacherProfileForm" class="teacher-profile-form">
        <input type="hidden" name="originalEmail">
        <div class="teacher-profile-grid">
          <label>Full name<input name="name" required maxlength="100"></label>
          <label>Email address<input name="email" type="email" required maxlength="254"></label>
          <label>Employee ID (Default)<input name="employeeId" maxlength="40" required></label>
          <label>Phone number<input name="phone" maxlength="30"></label>
          <label>Qualification<input name="qualification" maxlength="160" placeholder="B.Ed., M.Sc."></label>
          <label>Joining date<input name="joiningDate" type="date"></label>
          <label>Portal access<select name="accountStatus"><option value="active">Active</option><option value="inactive">Inactive</option></select></label>
          <label class="teacher-profile-password">Initial password / reset password<input name="password" type="password" minlength="12" autocomplete="new-password" placeholder="At least 12 characters"></label>
          <div class="teacher-profile-password">
            <span style="display:block;font-size:12px;font-weight:700;color:#636c7d;margin-bottom:8px;">Subjects teacher can teach (select multiple or add custom)</span>
            <div id="teacherSubjectCheckboxes" style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
              ${allConfiguredSubjects.map(sub => `<label style="display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border:1px solid #dce6f2;border-radius:8px;background:#f8fbff;font-weight:600;cursor:pointer;"><input type="checkbox" name="specSubject" value="${escapeHtml(sub)}" style="width:auto;"> ${escapeHtml(sub)}</label>`).join('')}
            </div>
            <div style="display:flex;gap:8px;max-width:420px;">
              <input type="text" id="customTeacherSubjectInput" placeholder="Other subject not in list..." style="flex:1;">
              <button type="button" class="btn ghost" id="addCustomTeacherSubjectBtn">+ Add</button>
            </div>
          </div>
        </div>
        <div class="module-record-actions"><button class="btn primary" type="submit">Save teacher</button><button class="btn ghost" type="button" data-cancel-teacher-edit hidden>Cancel edit</button></div>
        <p id="teacherProfileStatus" role="status"></p>
      </form>
    </section>
    <section class="module-record-panel"><div class="module-section-heading"><div><h2>Teacher directory</h2><p>Search by name, employee ID, email, or subject.</p></div><input id="teacherDirectorySearch" type="search" placeholder="Search teachers" aria-label="Search teachers"></div><div id="teacherDirectoryList"><p>Loading teachers…</p></div></section>
    <section class="module-record-panel">
      <h2>Class and subject assignment</h2>
      <form id="teacherAssignmentForm" class="school-support-form">
        <label>Active teacher<select name="teacherId" required><option value="">Choose a teacher</option></select></label>
        <div class="school-account-facts">
          <label>Class<select name="course" required>${classes.map(item => `<option value="${escapeHtml(item.label)}">${escapeHtml(item.label)}</option>`).join('')}</select></label>
          <label>Section<select name="section" required></select></label>
        </div>
        <label>Subjects for this section (comma separated)<input name="subjects" maxlength="1200" placeholder="Auto-filled from teacher's subjects or edit here"></label>
        <label class="teacher-class-lead"><input name="isClassTeacher" type="checkbox" value="true"> Class teacher for this section (strict 1-to-1: one teacher per class, one class per teacher)</label>
        <p id="classTeacherRuleHint" style="margin:0;font-size:12px;color:#71809a;"></p>
        <button class="btn primary" type="submit">Save assignment</button>
        <p id="teacherAssignmentStatus" role="status"></p>
      </form>
    </section>
    <section class="module-record-panel"><h2>Current assignments, workload, timetable, and history</h2><div id="teacherAssignmentList"><p>Loading assignments…</p></div></section>`;

  const profileForm = view.querySelector('#teacherProfileForm');
  const profileStatus = view.querySelector('#teacherProfileStatus');
  const profileHeading = view.querySelector('#teacherProfileHeading');
  const cancelEdit = view.querySelector('[data-cancel-teacher-edit]');
  const subjectBoxContainer = view.querySelector('#teacherSubjectCheckboxes');
  profileForm.elements.password.required = true;
  const directory = view.querySelector('#teacherDirectoryList');
  const directorySearch = view.querySelector('#teacherDirectorySearch');
  const form = view.querySelector('#teacherAssignmentForm');
  const status = view.querySelector('#teacherAssignmentStatus');
  const ruleHint = view.querySelector('#classTeacherRuleHint');
  const list = view.querySelector('#teacherAssignmentList');
  const assignmentSectionSelect = form.elements.section;
  const assignmentSubmit = form.querySelector('[type="submit"]');

  const [teachersResult, assignmentsResult] = await Promise.allSettled([
    requestStudentApi('/api/auth/teacher-accounts'),
    requestStudentApi('/api/teacher-assignments')
  ]);
  if (teachersResult.status !== 'fulfilled' || assignmentsResult.status !== 'fulfilled') {
    const error = teachersResult.reason || assignmentsResult.reason;
    list.innerHTML = `<p class="module-error">${escapeHtml(error.message || 'Could not load teaching assignments.')}</p>`;
    return;
  }
  let teachers = teachersResult.value.accounts || [];
  const teacherSelect = form.elements.teacherId;
  let assignments = assignmentsResult.value.assignments || [];
  const teacherHistory = assignmentsResult.value.teacherHistory || {};
  const loadAssignmentSections = async () => {
    const course = classes.find(item => item.label === form.elements.course.value);
    if (!course) return;
    assignmentSubmit.disabled = true;
    assignmentSectionSelect.replaceChildren();
    try {
      await populateClassSectionSelect(assignmentSectionSelect, course.id);
      status.textContent = '';
    } catch (error) {
      status.textContent = error.message || 'Could not load sections for this class.';
    } finally {
      assignmentSubmit.disabled = !assignmentSectionSelect.value;
    }
  };
  await loadAssignmentSections();

  const computeNextEmployeeId = () => {
    const maxNum = teachers.reduce((max, t) => {
      const m = /^ID_(\d+)$/i.exec(String(t.employeeId || '').trim());
      const n = m ? parseInt(m[1], 10) : 0;
      return n > max ? n : max;
    }, 0);
    return `ID_${maxNum + 1}`;
  };

  const setCheckedSubjects = (subjectNames = []) => {
    const normalized = subjectNames.map(s => s.trim()).filter(Boolean);
    normalized.forEach(name => {
      const exists = [...subjectBoxContainer.querySelectorAll('input[name="specSubject"]')].some(cb => cb.value.toLowerCase() === name.toLowerCase());
      if (!exists) {
        const lbl = document.createElement('label');
        lbl.style.cssText = 'display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border:1px solid #dce6f2;border-radius:8px;background:#f8fbff;font-weight:600;cursor:pointer;';
        lbl.innerHTML = `<input type="checkbox" name="specSubject" value="${escapeHtml(name)}" style="width:auto;" checked> ${escapeHtml(name)}`;
        subjectBoxContainer.appendChild(lbl);
      }
    });
    subjectBoxContainer.querySelectorAll('input[name="specSubject"]').forEach(cb => {
      cb.checked = normalized.some(n => n.toLowerCase() === cb.value.toLowerCase());
    });
  };

  view.querySelector('#addCustomTeacherSubjectBtn').addEventListener('click', () => {
    const input = view.querySelector('#customTeacherSubjectInput');
    const val = input.value.trim();
    if (!val) return;
    const current = [...subjectBoxContainer.querySelectorAll('input[name="specSubject"]:checked')].map(cb => cb.value);
    setCheckedSubjects([...current, val]);
    input.value = '';
  });

  const updateClassTeacherEligibility = () => {
    const selectedTeacherId = teacherSelect.value;
    const selectedCourse = form.elements.course.value;
    const selectedSection = form.elements.section.value;
    const leadCheckbox = form.elements.isClassTeacher;

    const sectionLead = assignments.find(a => a.course === selectedCourse && a.section === selectedSection && a.isClassTeacher);
    const teacherLead = assignments.find(a => String(a.teacherId) === String(selectedTeacherId) && a.isClassTeacher);

    if (sectionLead && String(sectionLead.teacherId) !== String(selectedTeacherId)) {
      leadCheckbox.checked = false;
      leadCheckbox.disabled = true;
      ruleHint.textContent = `Locked: ${selectedCourse}-${selectedSection} already has ${sectionLead.teacher?.name || 'a teacher'} as class teacher.`;
      ruleHint.style.color = '#b91c1c';
    } else if (teacherLead && (teacherLead.course !== selectedCourse || teacherLead.section !== selectedSection)) {
      leadCheckbox.checked = false;
      leadCheckbox.disabled = true;
      ruleHint.textContent = `Locked: ${teacherLead.teacher?.name || 'This teacher'} is already class teacher of ${teacherLead.course}-${teacherLead.section}.`;
      ruleHint.style.color = '#b91c1c';
    } else {
      leadCheckbox.disabled = false;
      ruleHint.textContent = 'Available: Neither this class-section nor this teacher has another class teacher role.';
      ruleHint.style.color = '#15803d';
    }
  };

  teacherSelect.addEventListener('change', () => {
    const t = teachers.find(item => String(item._id) === String(teacherSelect.value));
    if (t?.specialization && !form.elements.subjects.value.trim()) {
      form.elements.subjects.value = t.specialization;
    }
    updateClassTeacherEligibility();
  });
  form.elements.course.addEventListener('change', async () => {
    await loadAssignmentSections();
    updateClassTeacherEligibility();
  });
  form.elements.section.addEventListener('change', updateClassTeacherEligibility);

  const fillTeacherSelect = () => {
    teacherSelect.innerHTML = '<option value="">Choose a teacher</option>' + teachers.filter(item => (item.accountStatus || 'active') === 'active').map(teacher => `<option value="${escapeHtml(teacher._id)}">${escapeHtml(teacher.name)} · ${escapeHtml(teacher.employeeId || teacher.email)}</option>`).join('');
    updateClassTeacherEligibility();
  };
  fillTeacherSelect();

  const resetProfileForm = () => {
    profileForm.reset();
    profileForm.elements.originalEmail.value = '';
    profileForm.elements.employeeId.value = computeNextEmployeeId();
    setCheckedSubjects([]);
    profileForm.elements.password.required = true;
    profileHeading.textContent = 'Add teacher';
    profileForm.querySelector('[type="submit"]').textContent = 'Save teacher';
    cancelEdit.hidden = true;
    profileStatus.textContent = '';
  };
  profileForm.elements.employeeId.value = computeNextEmployeeId();

  const drawDirectory = () => {
    const query = directorySearch.value.trim().toLowerCase();
    const filtered = teachers.filter(teacher => {
      const assigned = assignments.filter(item => String(item.teacherId) === String(teacher._id));
      const searchable = [teacher.name, teacher.employeeId, teacher.email, teacher.specialization, teacher.qualification, ...assigned.flatMap(item => item.subjects || [])].join(' ').toLowerCase();
      return !query || searchable.includes(query);
    });
    directory.innerHTML = filtered.length ? `<div class="teacher-directory-list">${filtered.map(teacher => { const assigned=assignments.filter(item=>String(item.teacherId)===String(teacher._id)); const subjectCount=new Set(assigned.flatMap(item=>item.subjects||[])).size; const timetableCount=new Set(assigned.flatMap(item=>item.timetable||[]).map(item=>String(item._id))).size; const events=teacherHistory[String(teacher._id)]||[]; return `<article class="teacher-directory-card"><div class="teacher-directory-main"><div class="teacher-directory-heading"><strong>${escapeHtml(teacher.name)}</strong><span class="support-ticket-status ${(teacher.accountStatus||'active')}">${escapeHtml(teacher.accountStatus||'active')}</span></div><p>${escapeHtml(teacher.employeeId||'No employee ID')} · ${escapeHtml(teacher.email)}</p><small>${escapeHtml(teacher.phone||'No phone')} · ${escapeHtml(teacher.qualification||'Qualification not set')} · ${escapeHtml(teacher.specialization||'Specialization not set')}</small><small>${teacher.joiningDate?`Joined ${new Date(teacher.joiningDate).toLocaleDateString()}`:'Joining date not set'} · ${assigned.length} section${assigned.length===1?'':'s'} · ${subjectCount} subject${subjectCount===1?'':'s'} · ${timetableCount} timetable period${timetableCount===1?'':'s'}</small><small>${assigned.map(item=>`${escapeHtml(item.course)}-${escapeHtml(item.section)}${item.isClassTeacher?' (Class teacher)':''}`).join(' · ')||'No sections assigned'}</small>${events.length?`<details><summary>Assignment history (${events.length})</summary><ul>${events.map(item=>`<li>${new Date(item.createdAt).toLocaleString()} · ${escapeHtml(item.course)}-${escapeHtml(item.section)} · ${escapeHtml(item.details||item.action)}</li>`).join('')}</ul></details>`:''}</div><div class="teacher-directory-actions"><button class="btn ghost" type="button" data-edit-teacher="${escapeHtml(teacher._id)}">Edit profile / reset password</button><button class="btn ${teacher.accountStatus==='inactive'?'primary':'danger'}" type="button" data-toggle-teacher="${escapeHtml(teacher._id)}" data-next-status="${teacher.accountStatus==='inactive'?'active':'inactive'}">${teacher.accountStatus==='inactive'?'Activate':'Deactivate'}</button></div></article>`;}).join('')}</div>` : '<p class="module-record-empty">No teachers match this search.</p>';
  };
  const draw = () => {
    fillTeacherSelect();
    drawDirectory();
    list.innerHTML = assignments.length ? `<div class="teacher-assignment-list">${assignments.map(item => `<article class="school-support-ticket"><div><strong>${escapeHtml(item.teacher?.name||'Teacher')} · ${escapeHtml(item.course)}-${escapeHtml(item.section)}${item.isClassTeacher?' · Class teacher':''}</strong><p>${escapeHtml(item.teacher?.employeeId||item.teacher?.email||'')}</p><small>${escapeHtml((item.subjects||[]).join(', ')||'Class teacher / general section access')} · ${escapeHtml(item.timetable?.length||0)} timetable periods</small>${item.timetable?.length?`<details><summary>View timetable</summary><ul>${item.timetable.map(slot=>`<li>${escapeHtml(slot.day)} · Period ${escapeHtml(slot.period)} · ${escapeHtml(slot.subjectCode)} · ${escapeHtml(slot.startTime)}–${escapeHtml(slot.endTime)} · ${escapeHtml(slot.room||'Room not set')}</li>`).join('')}</ul></details>`:''}${item.history?.length?`<details><summary>Assignment history</summary><ul>${item.history.map(change=>`<li>${new Date(change.createdAt).toLocaleString()} · ${escapeHtml(change.details||change.action)}</li>`).join('')}</ul></details>`:''}</div><button class="btn ghost" type="button" data-remove-teacher-assignment="${escapeHtml(item._id)}">Remove</button></article>`).join('')}</div>` : '<p class="module-record-empty">No teacher assignments yet.</p>';
  };
  draw();
  directorySearch.addEventListener('input', drawDirectory);
  profileForm.addEventListener('submit', async event => {
    event.preventDefault();
    const submit = profileForm.querySelector('[type="submit"]'); submit.disabled = true; profileStatus.textContent = 'Saving teacher profile…';
    const values = Object.fromEntries(new FormData(profileForm));
    delete values.specSubject;
    const selectedSpecs = [...subjectBoxContainer.querySelectorAll('input[name="specSubject"]:checked')].map(cb => cb.value);
    values.specialization = selectedSpecs.join(', ');
    if (!values.password) delete values.password;
    try {
      const result = await requestStudentApi('/api/auth/teacher-accounts', { method: 'POST', body: JSON.stringify(values) });
      const refreshed = await requestStudentApi('/api/auth/teacher-accounts'); teachers = refreshed.accounts || [];
      const freshAssignments = await requestStudentApi('/api/teacher-assignments'); assignments = freshAssignments.assignments || [];
      resetProfileForm();
      profileStatus.textContent = result.message || 'Teacher profile saved.';
      draw();
    } catch (error) { profileStatus.textContent = error.message || 'Could not save teacher profile.'; }
    finally { submit.disabled = false; }
  });
  cancelEdit.addEventListener('click', resetProfileForm);
  directory.addEventListener('click', async event => {
    const edit = event.target.closest('[data-edit-teacher]');
    const toggle = event.target.closest('[data-toggle-teacher]');
    if (edit) {
      const teacher = teachers.find(item => String(item._id) === edit.dataset.editTeacher); if (!teacher) return;
      for (const key of ['name','email','employeeId','phone','qualification','accountStatus']) profileForm.elements[key].value = teacher[key] || (key==='accountStatus'?'active':'');
      setCheckedSubjects(String(teacher.specialization || '').split(',').map(s => s.trim()).filter(Boolean));
      profileForm.elements.joiningDate.value = teacher.joiningDate ? String(teacher.joiningDate).slice(0,10) : '';
      profileForm.elements.originalEmail.value = teacher.email; profileForm.elements.password.value=''; profileForm.elements.password.required=false;
      profileHeading.textContent = `Edit ${teacher.name}`; profileForm.querySelector('[type="submit"]').textContent='Save changes'; cancelEdit.hidden=false; profileStatus.textContent='Leave password blank to keep the current password.'; profileForm.scrollIntoView({behavior:'smooth',block:'center'}); return;
    }
    if (toggle) {
      toggle.disabled=true;
      try { await requestStudentApi(`/api/auth/teacher-accounts/${encodeURIComponent(toggle.dataset.toggleTeacher)}/status`,{method:'PATCH',body:JSON.stringify({status:toggle.dataset.nextStatus})}); const refreshed=await requestStudentApi('/api/auth/teacher-accounts'); teachers=refreshed.accounts||[]; draw(); }
      catch(error){ toggle.disabled=false; profileStatus.textContent=error.message||'Could not update teacher access.'; }
    }
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const button = form.querySelector('[type="submit"]'); button.disabled = true; status.textContent = 'Saving…';
    const values = Object.fromEntries(new FormData(form));
    values.subjects = values.subjects.split(',').map(value => value.trim()).filter(Boolean);
    values.isClassTeacher = form.elements.isClassTeacher.checked;
    try {
      await requestStudentApi('/api/teacher-assignments', { method: 'POST', body: JSON.stringify(values) });
      status.textContent = 'Assignment saved.'; form.elements.subjects.value = ''; form.elements.isClassTeacher.checked=false;
      const latest = await requestStudentApi('/api/teacher-assignments'); assignments = latest.assignments || []; draw();
    } catch (error) { status.textContent = error.message || 'Could not save assignment.'; }
    finally { button.disabled = false; }
  });
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
}

document.querySelectorAll('[data-sidebar-module]').forEach(button => {
  button.addEventListener('click', () => {
    const module = button.dataset.sidebarModule;
    document.querySelectorAll('.sidebar-module-link').forEach(item => item.classList.toggle('active', item === button));
    if (module === 'all-classes') {
      navigateAppView('all-classes');
      return;
    }
    renderSidebarModule(module);
  });
});

const mobileSidebarToggle = document.getElementById('mobileSidebarToggle');
const mobileSidebarBackdrop = document.getElementById('mobileSidebarBackdrop');
function setMobileSidebarOpen(isOpen) {
  document.body.classList.toggle('mobile-sidebar-open', isOpen);
  mobileSidebarBackdrop.hidden = !isOpen;
  mobileSidebarToggle.setAttribute('aria-expanded', String(isOpen));
  mobileSidebarToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
  mobileSidebarToggle.querySelector('span').textContent = isOpen ? '×' : '☰';
}
mobileSidebarToggle?.addEventListener('click', () => {
  setMobileSidebarOpen(!document.body.classList.contains('mobile-sidebar-open'));
});
mobileSidebarBackdrop?.addEventListener('click', () => setMobileSidebarOpen(false));
document.querySelectorAll('[data-sidebar-module], #overviewNav').forEach(item => {
  item.addEventListener('click', () => setMobileSidebarOpen(false));
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && document.body.classList.contains('mobile-sidebar-open')) {
    setMobileSidebarOpen(false);
    mobileSidebarToggle.focus();
  }
});

document.addEventListener('click', event => {
  if (!event.target.closest('[data-open-own-class]')) return;
  const user = getPortalUser();
  if (user?.role !== 'student') return;
  const profile = loadAllStudents().find(student => isStudentProfileForUser(student, user));
  if (profile?.class) showClassDashboard(profile.class);
  else showAppToast('Your student record is not linked to a class yet. Please contact the administrator.');
});
if (signOutBtn) signOutBtn.addEventListener('click', expirePortalSession);

// Dismiss modals on backdrop click
[classModal, formModal, detailModal, attendanceModal, attendanceRecordsModal, leftStudentsModal, subjectsModal, marksModal].forEach(m => {
  if (m) {
    m.addEventListener('click', (ev) => {
      if (ev.target !== m) return;
      if (m === formModal) closeForm();
      else {
        m.classList.remove('show');
        if ([attendanceModal, subjectsModal, marksModal].includes(m)) returnToSidebarModuleChooser();
      }
    });
  }
});

// Dashboard quick actions reuse the existing class tools rather than duplicating workflows.
document.querySelectorAll('[data-admin-action]').forEach(button => {
  button.addEventListener('click', () => {
    const action = button.dataset.adminAction;
    if (action === 'accounts') {
      if (managePortalAccountsBtn && !managePortalAccountsBtn.hidden) managePortalAccountsBtn.click();
      else showAppToast('Portal account management is available to administrators.');
      return;
    }
    const user = getPortalUser();
    if (!user || user.role === 'student') {
      showAppToast('This action is available to campus administrators and teachers.');
      return;
    }
    const targetClass = classes[0];
    if (!targetClass) {
      showAppToast('No classes are available yet.');
      return;
    }
    openClassModal(targetClass.id, targetClass.label);
    if (action === 'student') openAddForm?.click();
    if (action === 'attendance') attendanceBtn?.click();
    if (action === 'subjects') subjectsBtn?.click();
  });
});

// App Startup
(async function init() {
  const portalUser = getPortalUser();
  if (!portalUser) {
    expirePortalSession();
    return;
  }
  if (portalUser.role === 'teacher') { window.location.replace('/teacher-portal/teacher.html'); return; }
  if (portalUser.role === 'student') { window.location.replace('/student-portal/student.html'); return; }
  let initialAppState = window.history.state?.[APP_HISTORY_STATE_KEY];
  if (!initialAppState) {
    setAppHistoryState('dashboard', undefined, undefined, true);
    initialAppState = { view: 'dashboard' };
  }
  if (dashboardHome) dashboardHome.hidden = false;
  if (allClassesView) allClassesView.hidden = true;
  if (classDashboard) classDashboard.hidden = true;
  document.getElementById('sidebarModuleView')?.setAttribute('hidden', '');
  const studentPortal = portalUser.role === 'student';
  document.body.classList.toggle('student-portal-no-sidebar', studentPortal);
  document.body.classList.toggle('teacher-portal-shell', portalUser.role === 'teacher');
  document.body.classList.toggle('admin-portal-shell', portalUser.role === 'admin');
  document.documentElement.classList.toggle('student-document-scroll', studentPortal);
  initPortalAccountTools();
  initAdminSettings();
  applyCampusSettings();
  const campusSettingsPromise = fetchCampusSettingsFromApi().then(() => {
    const activeUser = getPortalUser();
    const activeState = window.history.state?.[APP_HISTORY_STATE_KEY];
    if (activeUser?.role === 'admin') renderWelcomeDashboard();
    if (activeUser?.role === 'teacher' && activeState?.view === 'class' && classDashboard?.dataset.currentClass) {
      showClassDashboard(classDashboard.dataset.currentClass);
    }
    return true;
  }).catch(error => {
    if (getPortalUser()) {
      console.error('Unable to load shared school branding:', error);
      showAppToast(error.message || 'Unable to load school branding.');
    }
    return false;
  });
  if ((portalUser.role === 'student' || portalUser.role === 'teacher') && globalSearch) globalSearch.hidden = true;
  if (portalUser.role === 'admin' && globalSearch) globalSearch.hidden = true;
  if ((portalUser.role === 'student' || portalUser.role === 'teacher') && refreshBtn) refreshBtn.hidden = true;
  if (portalUser.role === 'admin' && refreshBtn) refreshBtn.hidden = false;
  if (!Array.isArray(loadAllStudents())) saveAllStudents([]);
  if (portalUser.role === 'admin' || portalUser.role === 'teacher') {
    populateCountryOptions();
    // Paint the cached portal immediately. Refresh from MongoDB after the first frame.
    renderCards();
    restoreAppHistoryState(initialAppState);
    void (async () => {
      try {
        await syncCampusDataFromMongoDB();
      } catch (error) {
        console.error('Unable to synchronize campus records from MongoDB:', error);
        if (getPortalUser()) showAppToast(error.message || 'Unable to synchronize campus records.');
      }
      try {
        await syncStudentsFromMongoDB();
      } catch (error) {
        console.error('Unable to synchronize students from MongoDB:', error);
        if (getPortalUser()) showAppToast(error.message || 'Unable to synchronize student records.');
      }
      if (!getPortalUser()) return;
      populateCountryOptions();
      renderCards(globalSearch?.value || '');
      const activeState = window.history.state?.[APP_HISTORY_STATE_KEY];
      if (activeState?.view === 'class' && classDashboard?.dataset.currentClass === activeState.classId) {
        showClassDashboard(activeState.classId);
      }
    })();
  } else {
    dashboardHome.hidden = true;
    classDashboard.hidden = false;
    populateCountryOptions();
    const cachedProfile = loadAllStudents().find(student => isStudentProfileForUser(student, portalUser));
    if (cachedProfile?.class) {
      renderCards();
      setAppHistoryState('class', cachedProfile.class, undefined, true);
      showClassDashboard(cachedProfile.class);
    } else {
      classDashboard.innerHTML = '<div class="dashboard-empty-state"><p role="status" aria-live="polite">Loading your student portal…</p></div>';
    }
    // Refresh the dashboard in the background; never hide a usable cached view while waiting.
    void Promise.allSettled([syncCampusDataFromMongoDB(), syncStudentProfileFromMongoDB()]).then(results => {
      if (!getPortalUser()) return;
      populateCountryOptions();
      const failures = results.filter(result => result.status === 'rejected');
      failures.forEach(result => console.error('Student portal background refresh failed:', result.reason));
      renderCards();
      const profile = loadAllStudents().find(student => isStudentProfileForUser(student, getPortalUser()));
      if (profile?.class) {
        setAppHistoryState('class', profile.class, undefined, true);
        showClassDashboard(profile.class);
      } else {
        classDashboard.hidden = false;
        classDashboard.innerHTML = '<div class="dashboard-empty-state"><h2>Student profile unavailable</h2><p>Your student dashboard could not be loaded. Please try again or contact your campus administrator.</p></div>';
      }
      if (failures.length && !cachedProfile) showAppToast(failures[0].reason?.message || 'Unable to refresh your student portal.');
    });
  }
  if (portalUser.role === 'student') startLeaveDecisionNotifications();
})();
