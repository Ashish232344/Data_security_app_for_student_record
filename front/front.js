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

// DOM Elements
const classesGrid = document.getElementById('classesGrid');
const classNav = document.getElementById('classNav');
const dashboardHome = document.getElementById('dashboardHome');
const allClassesView = document.getElementById('allClassesView');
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
const newSubjectName = document.getElementById("newSubjectName");
const addSubjectBtn = document.getElementById("addSubjectBtn");
const subjectsListContainer = document.getElementById("subjectsListContainer");

const marksModal = document.getElementById("marksModal");
const closeMarksModal = document.getElementById("closeMarksModal");
const marksModalClose = document.getElementById("marksModalClose");
const marksModalTitle = document.getElementById("marksModalTitle");
const backToSubjectsBtn = document.getElementById("backToSubjectsBtn");
const maxUnitTest = document.getElementById("maxUnitTest");
const maxTerminal = document.getElementById("maxTerminal");
const maxFinal = document.getElementById("maxFinal");
const marksTableBody = document.getElementById("marksTableBody");
const saveMarksBtn = document.getElementById("saveMarksBtn");
const addUnitTestColBtn = document.getElementById("addUnitTestColBtn");
const addTerminalColBtn = document.getElementById("addTerminalColBtn");
const marksTableHead = document.getElementById("marksTableHead");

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
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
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
    !remoteIds.has(String(student.id))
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
    const issued = [...(studentData.accounts || []), ...(teacherData.accounts || [])]
      .sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
    if (!issued.length) {
      portalAccountList.innerHTML = '<li class="portal-account-empty">No student or teacher portal credentials have been issued yet.</li>';
      return;
    }
    portalAccountList.innerHTML = issued.map(account => {
      const key = account.role === 'student' ? account.studentId : account.email;
      const roleLabel = account.role === 'student' ? 'Student' : 'Teacher';
      const caption = account.role === 'student' ? `Student ID: ${escapeClassText(account.studentId || '—')}` : escapeClassText(account.email || '');
      const changed = account.passwordChangedAt ? new Date(account.passwordChangedAt).toLocaleDateString() : 'Date unavailable';
      return `<li class="portal-account-item"><div><strong>${escapeClassText(account.name || 'Campus user')} · ${roleLabel}</strong><small>${caption}</small><small>Password last changed: ${escapeClassText(changed)}</small></div><div class="portal-account-actions"><button type="button" class="portal-account-edit" data-edit-portal-account="${escapeClassText(key || '')}" data-account-role="${account.role}">Edit / reset password</button><button type="button" data-revoke-portal-account="${escapeClassText(key || '')}" data-account-role="${account.role}">Remove access</button></div></li>`;
    }).join('');
  } catch (error) {
    portalAccountMessage.textContent = error.message || 'Could not load portal accounts.';
    portalAccountList.innerHTML = '<li class="portal-account-empty">Unable to load issued credentials.</li>';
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
    if (password.length < 6) { portalAccountMessage.textContent = 'Set a password with at least 6 characters.'; return; }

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
      portalAccountMessage.textContent = `Enter a new password to update ${role} credentials. Passwords are stored as secure hashes.`;
      return;
    }
    const button = event.target.closest('[data-revoke-portal-account]');
    if (!button || getPortalUser()?.role !== 'admin') return;
    const role = button.dataset.accountRole;
    const key = button.dataset.revokePortalAccount;
    if (role === 'student') {
      try {
        const data = await requestStudentApi(`/api/auth/student-accounts/${encodeURIComponent(key)}`, { method: 'DELETE' });
        const legacyAccounts = loadPortalAccounts().filter(account =>
          !(account.role === 'student' && String(account.studentId) === key)
        );
        savePortalAccounts(legacyAccounts);
        portalAccountMessage.textContent = data.message || 'Student portal access removed.';
        await renderPortalAccounts();
      } catch (error) {
        portalAccountMessage.textContent = error.message || 'Could not remove student portal access.';
      }
      return;
    }
    try {
      const data = await requestStudentApi(`/api/auth/teacher-accounts/${encodeURIComponent(key)}`, { method: 'DELETE' });
      savePortalAccounts(loadPortalAccounts().filter(account => !(account.role === 'teacher' && String(account.email || '').toLowerCase() === key.toLowerCase())));
      portalAccountMessage.textContent = data.message || 'Teacher portal access removed.';
      void renderPortalAccounts();
    } catch (error) {
      portalAccountMessage.textContent = error.message || 'Could not remove teacher portal access.';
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
    : classes.filter(item => students.some(student => student.class === item.id));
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
    const classId = key.split('_')[0];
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
  setValue('progressClassesNote', ownStudent ? 'Your enrolled class' : 'Classes with enrollments');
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
      navigateAppView('class', c.id);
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

function setAppHistoryState(view, classId, replace = false) {
  const state = {
    ...(window.history.state && typeof window.history.state === 'object' ? window.history.state : {}),
    [APP_HISTORY_STATE_KEY]: { view, ...(classId ? { classId } : {}) }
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
  if (appState?.view === 'all-classes') {
    showAllClassesPage();
    return;
  }
  showDashboardPage();
}

function navigateAppView(view, classId) {
  const user = getPortalUser();
  if (!user) return;
  setAppHistoryState(view, classId);
  if (view === 'class') {
    if (classDashboard) delete classDashboard.dataset.sidebarModuleOrigin;
    showClassDashboard(classId);
  } else if (view === 'all-classes') {
    showAllClassesPage();
  } else {
    showDashboardPage();
  }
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
  let toast = document.getElementById('appToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'appToast';
    toast.className = 'app-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  toast.textContent = message;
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
  if (type === 'attendance') { headers = ['Date','Time','Student ID','Student name','Status']; records = loadAttendance().filter(record => record.className === cls).flatMap(record => (record.students || []).filter(item => ownsStudent(item.studentId)).map(item => [record.date,record.time,item.studentId,item.studentName,item.status])); }
  if (type === 'marks') {
    headers = ['Student ID','Student name','Subject','Marks record'];
    const marks = loadMarks();
    records = Object.entries(marks).filter(([key]) => key.startsWith(`${cls}_`)).flatMap(([key,record]) => Object.entries(record.studentScores || {}).filter(([id]) => ownsStudent(id)).map(([id,score]) => [id,students.find(student => String(student.id) === String(id))?.full_name || '',key.slice(cls.length + 1),JSON.stringify(score)]));
    records.push(...readClassData('school_assessment_scores').filter(item => item.classId === cls && ownsStudent(item.studentId)).map(item => [item.studentId,item.studentName,item.assessmentTitle,`${item.score}`]));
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
      ['◷', 'Class operations', 'Publish announcements and maintain timetables.', 'Administration']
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
      message.textContent = `Welcome to ${institution} Student Record Portal. Manage students, attendance, classes, and academic records all in one place.`;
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
  const subjects = loadSubjects()[cls.id] || [];
  const assignments = readClassData('school_assignments').filter(item => item.classId === cls.id);
  const notices = readClassData('school_class_notices').filter(item => item.classId === cls.id);
  const timetable = readClassData('school_timetable').filter(item => item.classId === cls.id);
  const canManage = role === 'admin' || role === 'teacher';
  const studentEmail = (user.email || user.studentId || '').toLowerCase();
  const myAssignments = assignments.filter(item => item.submissions?.[studentEmail]?.status !== 'complete');
  const studentMarks = role === 'student' && students[0] ? subjects.map(subject => {
    const record = loadMarks()[`${cls.id}_${subject}`];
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
    'open:behaviourSection': '★', 'open:parentContactSection': '♧', 'open:classCalendarSection': '▦', 'open:reportsSection': '▤', 'open:classmatesSection': '♧', 'open:courseSection': '▣'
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
      <div class="dashboard-section-head"><div><span class="section-eyebrow">PEOPLE</span><h3>Student directory</h3><p>${students.length} ${students.length === 1 ? 'student' : 'students'} enrolled in ${cls.label}.</p></div>${role === 'admin' ? '<button class="feature-add" type="button" data-class-action="add-student">＋ Add student</button>' : ''}</div>
      ${students.length ? `<div class="roster-table-wrap"><table class="roster-table"><thead><tr><th>Student</th><th>Student ID</th><th>Email</th><th>Class</th>${role === 'admin' ? '<th>Actions</th>' : ''}</tr></thead><tbody>${students.map(student => `<tr><td><span class="roster-avatar">${escapeClassText((student.full_name || 'S').trim().slice(0,1).toUpperCase())}</span><strong>${escapeClassText(student.full_name || 'Unnamed student')}</strong></td><td>${escapeClassText(student.id || '—')}</td><td>${escapeClassText(student.email || '—')}</td><td><span class="roster-class-tag">${escapeClassText(cls.label)}</span></td>${role === 'admin' ? `<td class="roster-actions"><button class="roster-edit" type="button" data-edit-student="${escapeClassText(student.id)}"><span aria-hidden="true">✎</span> Edit</button><button class="roster-delete" type="button" data-delete-student="${escapeClassText(student.id)}"><span aria-hidden="true">⌫</span> Delete</button></td>` : ''}</tr>`).join('')}</tbody></table></div>` : '<div class="roster-empty"><span>＋</span><div><strong>No student profiles in this class yet</strong><small>Add the first profile to start taking attendance and entering marks.</small></div></div>'}
    </section>
    <div class="class-features-grid">
      <section class="dashboard-panel feature-panel" id="assignmentSection">
        <div class="dashboard-section-head"><div><h3>Assignments & homework</h3><p>Class tasks, subjects, and due dates.</p></div>${canManage ? '<button class="feature-add" type="button" data-toggle-form="assignmentForm">＋ Add assignment</button>' : ''}</div>
        ${assignments.length ? `<div class="feature-list">${assignments.sort((a,b)=>(a.dueDate||'').localeCompare(b.dueDate||'')).map(item => {
          const status = item.submissions?.[studentEmail]?.status;
          const isComplete = role === 'student' && status === 'complete';
          return `<article class="feature-row"><div class="feature-row-main"><span class="feature-tag">${escapeClassText(item.subject || 'General')}</span><h4>${escapeClassText(item.title)}</h4><p>${escapeClassText(item.description || 'No extra instructions.')}</p><small>Due ${escapeClassText(item.dueDate || 'No due date')} · Posted ${escapeClassText(item.createdAt || '')}</small></div><div class="feature-row-actions">${role === 'student' ? `<span class="feature-status ${isComplete ? 'complete' : ''}">${isComplete ? 'Completed' : 'To do'}</span>${!isComplete ? `<button class="feature-small-btn" type="button" data-complete-assignment="${escapeClassText(item.id)}">Mark complete</button>` : ''}` : `<span class="feature-status">${Object.keys(item.submissions || {}).length} completed</span>`}${canManage && (role === 'admin' || item.createdByEmail === studentEmail) ? `<button class="feature-delete" type="button" aria-label="Delete assignment" data-delete-assignment="${escapeClassText(item.id)}">Delete</button>` : ''}</div></article>`;
        }).join('')}</div>` : '<div class="feature-empty">No assignments have been posted for this class yet.</div>'}
        ${canManage ? `<form class="feature-form" id="assignmentForm" data-class-form="assignment" hidden><label>Assignment title<input name="title" required maxlength="100" placeholder="e.g. Chapter 3 worksheet"></label><label>Subject<select name="subject" required>${subjects.length ? subjects.map(subject => `<option>${escapeClassText(subject)}</option>`).join('') : '<option value="General">General</option>'}</select></label><label>Due date<div class="date-input-wrap"><input class="input dob-display date-picker-display" type="text" placeholder="DD/MM/YYYY" autocomplete="off" readonly required aria-haspopup="dialog" aria-expanded="false" /><input class="date-value" name="dueDate" type="hidden" /></div></label><label class="wide-field">Instructions<textarea name="description" rows="3" maxlength="1000" placeholder="What should students complete?"></textarea></label><div class="form-actions"><button class="btn primary" type="submit">Post assignment</button><button class="btn ghost" type="button" data-close-form="assignmentForm">Cancel</button></div></form>` : ''}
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
    const record = loadMarks()[`${cls.id}_${subject}`];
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
  nav.innerHTML = `<div class="student-nav-brand"><span class="student-nav-logo">${campusLogo}</span><span><strong>${escapeClassText(campus.name || 'Campus')}</strong><small>${schoolRange}</small></span></div><span class="student-nav-section-label">LEARNING</span><nav><button class="student-nav-link is-active" type="button" data-student-home><span>⌂</span>Dashboard</button><button class="student-nav-link" type="button" data-open-module="courseSection"><span>▣</span>My course</button><button class="student-nav-link" type="button" data-open-module="assignmentSection"><span>▤</span>Assignments</button><button class="student-nav-link" type="button" data-open-module="classmatesSection"><span>♧</span>Classmates</button><button class="student-nav-link" type="button" data-class-action="attendance-records"><span>◷</span>Attendance</button><button class="student-nav-link" type="button" data-open-module="resultsSection"><span>▧</span>Results</button><button class="student-nav-link" type="button" data-open-module="timetableSection"><span>▦</span>Timetable</button><button class="student-nav-link" type="button" data-open-module="announcementSection"><span>◉</span>Announcements</button><button class="student-nav-link" type="button" data-open-module="resourcesSection"><span>▣</span>Learning materials</button><button class="student-nav-link" type="button" data-open-module="feesSection"><span>₹</span>Payments</button><button class="student-nav-link" type="button" data-open-profile><span>◎</span>My profile</button></nav><div class="student-nav-help"><span>✦</span><strong>Need help?</strong><small>Contact your campus office for account or course support.</small></div>`;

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
    const legacyMarks = Object.entries(loadMarks()).filter(([key]) => key.startsWith(`${cls.id}_`)).flatMap(([, record]) => {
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

  return `${progressModule}${assessmentModule}${feesModule}${resourcesModule}${behaviourModule}${role === 'student' ? '' : parentModule}${calendarModule}${reportModule}`;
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
  if (attendanceBtn) attendanceBtn.hidden = !['admin', 'teacher'].includes(role);
  if (viewAttendanceBtn) viewAttendanceBtn.hidden = role === 'student';
  if (viewLeftStudentsBtn) viewLeftStudentsBtn.hidden = role !== 'admin';
  if (subjectsBtn) subjectsBtn.hidden = role === 'student';
}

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

function openFormModal(classId) {
  if (getPortalUser()?.role !== 'admin') return;
  const cls = classes.find(item => item.id === classId);
  formModal.dataset.classTheme = cls?.group || 'primary';
  formModal.classList.add('show');
  formModal.setAttribute('aria-hidden', 'false');
  formMsg.textContent = '';
  field_class.value = classId;

  const originalIdField = document.getElementById("originalStudentId");
  if (!originalIdField || !originalIdField.value) {
    studentForm.reset();
    fieldDob.value = '';
    if (fieldDobDisplay) fieldDobDisplay.value = '';
    closeDobCalendar();
    field_class.value = classId;
    if (fieldCountry) fieldCountry.value = 'India';
    document.getElementById("formTitle").innerText = `Add Student — ${classId}`;
  }

  setTimeout(() => {
    document.getElementById('field_name').focus();
  }, 200);
}

function closeForm() {
  formModal.classList.remove('show');
  formModal.setAttribute('aria-hidden', 'true');
}

saveStudent.addEventListener('click', async () => {
  if (getPortalUser()?.role !== 'admin') return;
  const originalIdEl = document.getElementById('originalStudentId');
  const originalId = originalIdEl ? originalIdEl.value : '';
  const isNewStudent = !originalId;
  const userEnteredId = document.getElementById('studentId').value.trim();
  const targetClass = document.getElementById('field_class').value;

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
    created_at: new Date().toISOString()
  };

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
    if (classModal.classList.contains('show')) renderClassStudents(payload.class, '');
    if (!classDashboard.hidden && classDashboard.dataset.currentClass === payload.class) showClassDashboard(payload.class);
    showMessageWindow(isNewStudent
      ? `${payload.full_name} was added successfully to ${studentCourseLabel(payload.class)}.`
      : `${payload.full_name}'s details were updated successfully.`, isNewStudent ? 'Student added' : 'Student updated');
  }, 400);
});



// Attendance Management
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
    const selectedStatus = entry?.status || '';
    const row = document.createElement('article');
    row.className = 'att-take-row';
    row.dataset.studentId = student.id;
    row.dataset.studentName = name.toLowerCase();
    row.dataset.studentSearch = `${name} ${student.id || ''}`.toLowerCase();
    row.innerHTML = `
      <div class="att-student-meta"><span class="att-roster-number">${String(index + 1).padStart(2, '0')}</span><span class="att-roster-avatar" aria-hidden="true">${escapeClassText(name.trim().slice(0, 1).toUpperCase())}</span><div><span class="att-student-name">${escapeClassText(name)}</span><small class="att-student-id">${escapeClassText(student.id || '')}</small></div></div>
      <div class="att-status-control">
        <select class="att-status-select" aria-label="Attendance status for ${escapeClassText(name)}">
          <option value="" ${!selectedStatus ? 'selected' : ''}>Mark status</option>
          <option value="Present" ${selectedStatus === 'Present' ? 'selected' : ''}>Present</option>
          <option value="Absent" ${selectedStatus === 'Absent' ? 'selected' : ''}>Absent</option>
        </select>
      </div>`;
    attendanceStudentList.appendChild(row);
  });
  updateAttendanceCounts();
}

function updateAttendanceCounts() {
  const rows = [...document.querySelectorAll('#attendanceStudentList .att-take-row')];
  const tally = rows.reduce((counts, row) => {
    const select = row.querySelector('.att-status-select');
    const status = select?.value;
    select?.classList.toggle('is-present', status === 'Present');
    select?.classList.toggle('is-absent', status === 'Absent');
    if (status === 'Present') counts.present++;
    else if (status === 'Absent') counts.absent++;
    else counts.unmarked++;
    return counts;
  }, { present: 0, absent: 0, unmarked: 0 });
  const rosterCount = document.getElementById('attendanceRosterCount');
  if (rosterCount) rosterCount.textContent = `${rows.length} ${rows.length === 1 ? 'student' : 'students'}`;
  const presentCount = document.getElementById('attendancePresentCount');
  const absentCount = document.getElementById('attendanceAbsentCount');
  const unmarkedCount = document.getElementById('attendanceUnmarkedCount');
  if (presentCount) presentCount.textContent = `${tally.present} present`;
  if (absentCount) absentCount.textContent = `${tally.absent} absent`;
  if (unmarkedCount) unmarkedCount.textContent = `${tally.unmarked} unmarked`;
}

function filterAttendanceStudents() {
  const query = (document.getElementById('attendanceStudentSearch')?.value || '').trim().toLowerCase();
  document.querySelectorAll('#attendanceStudentList .att-take-row').forEach(row => {
    row.hidden = Boolean(query && !row.dataset.studentSearch.includes(query));
  });
}

document.getElementById('attendanceStudentSearch')?.addEventListener('input', filterAttendanceStudents);
document.getElementById('markAllPresent')?.addEventListener('click', () => {
  document.querySelectorAll('#attendanceStudentList .att-status-select').forEach(select => { select.value = 'Present'; });
  updateAttendanceCounts();
});
document.getElementById('clearAttendanceMarks')?.addEventListener('click', () => {
  document.querySelectorAll('#attendanceStudentList .att-status-select').forEach(select => { select.value = ''; });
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
  const students = loadAllStudents().filter(s => s.class === classId);
  renderAttendanceStudents(students);
  filterAttendanceStudents();
}

window.editAttendance = function(recordId) {
  if (!['admin', 'teacher'].includes(getPortalUser()?.role)) return;
  const records = loadAttendance();
  const record = records.find(r => r.id === recordId);
  if (!record) return alert("Record not found");

  attendanceRecordsModal.classList.remove("show");
  classModal.dataset.currentClass = record.className;
  const className = classes.find(item => item.id === record.className)?.label || record.className;
  if (classLabel) classLabel.textContent = className;
  attendanceModal.classList.add("show");

  if (attendanceModalTitle) attendanceModalTitle.textContent = `Edit Attendance — ${className}`;
  
  attendanceRecordId.value = record.id;
  attendanceDate.value = record.date;
  document.getElementById('attendanceDateDisplay').value = formatDobForDisplay(attendanceDate.value);
  attendanceTime.value = record.time;

  const students = loadAllStudents().filter(s => s.class === record.className);
  const search = document.getElementById('attendanceStudentSearch');
  if (search) search.value = '';
  renderAttendanceStudents(students, record.students || []);
  filterAttendanceStudents();
};

attendanceStudentList?.addEventListener('change', event => {
  if (event.target.matches('.att-status-select')) {
    updateAttendanceCounts();
  }
});

saveAttendanceBtn.addEventListener("click", () => {
  if (!['admin', 'teacher'].includes(getPortalUser()?.role)) return;
  const records = loadAttendance();
  const attendanceData = [];
  const allRows = document.querySelectorAll("#attendanceStudentList .att-take-row");
  const unmarkedRows = [...allRows].filter(row => !row.querySelector('.att-status-select')?.value);
  if (unmarkedRows.length) {
    updateAttendanceCounts();
    return alert(`Mark attendance for all students before saving. ${unmarkedRows.length} still unmarked.`);
  }

  allRows.forEach(row => {
    const studentNameEl = row.querySelector(".att-student-name");
    const studentId = row.dataset.studentId;
    const statusSelect = row.querySelector('.att-status-select');

    if (studentNameEl && statusSelect?.value) {
      attendanceData.push({
        studentId: studentId,
        student: studentNameEl.textContent.trim(),
        status: statusSelect.value
      });
    }
  });

  const editingId = attendanceRecordId.value ? parseInt(attendanceRecordId.value, 10) : null;
  const currentClass = classModal.dataset.currentClass;

  if (editingId) {
    const idx = records.findIndex(r => r.id === editingId);
    if (idx !== -1) {
      records[idx].date = attendanceDate.value;
      records[idx].time = attendanceTime.value;
      records[idx].students = attendanceData;
    }
  } else {
    records.push({
      id: Date.now(),
      className: currentClass,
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
  const user = getPortalUser();
  if (!user) return;
  const ownProfile = user.role === 'student' ? loadAllStudents().find(student => isStudentProfileForUser(student, user)) : null;
  let classRecords = currentClass
    ? records.filter(r => r.className === currentClass)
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
          ${user.role === 'student' ? '' : `<button class="edit-btn" onclick="editAttendance(${record.id})">Edit</button>`}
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
  renderSubjectsList(currentClass);
}

function renderSubjectsList(classId) {
  const allSubjects = loadSubjects();
  const classSubjects = allSubjects[classId] || ["English", "Mathematics", "Science", "Social Science"];
  if (!allSubjects[classId]) {
    allSubjects[classId] = classSubjects;
    saveSubjects(allSubjects);
  }

  subjectsListContainer.innerHTML = "";

  if (classSubjects.length === 0) {
    subjectsListContainer.innerHTML = "<p style='color:var(--muted);'>No subjects added yet. Add one above.</p>";
    return;
  }

  classSubjects.forEach((sub, index) => {
    const card = document.createElement("div");
    card.className = "subject-card";
    const markRecord = loadMarks()[`${classId}_${sub}`];
    const classSize = loadAllStudents().filter(student => student.class === classId).length;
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
      openMarksModal(sub, classId);
    });

    card.querySelector(".action-edit").addEventListener("click", () => {
      const newName = prompt("Edit subject name:", sub);
      if (newName && newName.trim() && newName.trim() !== sub) {
        classSubjects[index] = newName.trim();
        allSubjects[classId] = classSubjects;
        saveSubjects(allSubjects);
        renderSubjectsList(classId);
      }
    });

    card.querySelector(".action-delete").addEventListener("click", () => {
      if (confirm(`Delete "${sub}" and its marks records?`)) {
        classSubjects.splice(index, 1);
        allSubjects[classId] = classSubjects;
        saveSubjects(allSubjects);
        renderSubjectsList(classId);
      }
    });

    subjectsListContainer.appendChild(card);
  });
}

if (addSubjectBtn) {
  addSubjectBtn.addEventListener("click", () => {
    const currentClass = classModal.dataset.currentClass;
    const name = newSubjectName.value.trim();
    if (!name) return alert("Please enter a subject name.");

    const allSubjects = loadSubjects();
    const classSubjects = allSubjects[currentClass] || [];

    if (classSubjects.some(s => s.toLowerCase() === name.toLowerCase())) {
      return alert("This subject already exists in this class.");
    }

    classSubjects.push(name);
    allSubjects[currentClass] = classSubjects;
    saveSubjects(allSubjects);

    newSubjectName.value = "";
    renderSubjectsList(currentClass);
  });
}

function openMarksModal(subjectName, classId) {
  currentActiveSubject = subjectName;
  marksModal.dataset.classId = classId;
  subjectsModal.classList.remove("show");
  marksModal.classList.add("show");
  marksModalTitle.textContent = `${subjectName} — Marks Sheet (${classLabel.textContent})`;

  const allMarks = loadMarks();
  const subjectKey = `${classId}_${subjectName}`;
  const record = allMarks[subjectKey] || {
    config: { unitCount: 1, terminalCount: 1, maxMarks: { unit: 20, terminal: 80, finalExam: 100 } },
    studentScores: {}
  };

  currentExamConfig = record.config || {
    unitCount: 1,
    terminalCount: 1,
    maxMarks: { unit: 20, terminal: 80, finalExam: 100 }
  };

  maxUnitTest.value = currentExamConfig.maxMarks.unit || 20;
  maxTerminal.value = currentExamConfig.maxMarks.terminal || 80;
  maxFinal.value = currentExamConfig.maxMarks.finalExam || 100;
  const search = document.getElementById('marksStudentSearch');
  if (search) search.value = '';

  renderDynamicMarksTable(classId, record.studentScores || {});
}

function renderDynamicMarksTable(classId, studentScores) {
  const students = loadAllStudents().filter(s => s.class === classId);
  students.sort((a, b) => String(a.id).localeCompare(String(b.id), undefined, { numeric: true, sensitivity: 'base' }));

  let headerHtml = `
    <tr>
      <th style="min-width: 150px;">Student</th>
  `;

  for (let i = 1; i <= currentExamConfig.unitCount; i++) {
    headerHtml += `
      <th class="th-col-header">
        UT ${i}<small>/ ${currentExamConfig.maxMarks.unit}</small>
        ${currentExamConfig.unitCount > 1 && i === currentExamConfig.unitCount ? `<button type="button" class="del-col-btn" title="Remove this Test" onclick="removeLastTest('unit')">✕</button>` : ''}
      </th>
    `;
  }

  for (let i = 1; i <= currentExamConfig.terminalCount; i++) {
    headerHtml += `
      <th class="th-col-header">
        Term ${i}<small>/ ${currentExamConfig.maxMarks.terminal}</small>
        ${currentExamConfig.terminalCount > 1 && i === currentExamConfig.terminalCount ? `<button type="button" class="del-col-btn" title="Remove this Terminal" onclick="removeLastTest('terminal')">✕</button>` : ''}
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
  const count = document.getElementById('marksStudentCount');
  const enteredCount = document.getElementById('marksEnteredCount');
  const average = document.getElementById('marksAverage');
  if (count) count.textContent = String(rows.length);
  if (enteredCount) enteredCount.textContent = `${entered.length} / ${rows.length}`;
  if (average) average.textContent = entered.length ? `${(percentages.reduce((sum, value) => sum + value, 0) / entered.length).toFixed(1)}%` : '—';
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

  row.querySelectorAll(".score-unit").forEach(inp => {
    totalScore += (parseFloat(inp.value) || 0);
  });

  row.querySelectorAll(".score-terminal").forEach(inp => {
    totalScore += (parseFloat(inp.value) || 0);
  });

  const finalInput = row.querySelector(".score-final");
  totalScore += (parseFloat(finalInput.value) || 0);

  let percentage = 0;
  if (totalMax > 0) {
    percentage = ((totalScore / totalMax) * 100);
    if (percentage > 100) percentage = 100;
  }
  const formattedPct = percentage.toFixed(1);

  const totalDisplay = row.querySelector(".total-display");
  const pctDisplay = row.querySelector(".pct-display");

  totalDisplay.textContent = `${totalScore} / ${totalMax}`;
  pctDisplay.textContent = `${formattedPct}%`;

  if (percentage >= 75) {
    pctDisplay.className = "marks-pct-badge pct-good";
  } else if (percentage >= 40) {
    pctDisplay.className = "marks-pct-badge";
    pctDisplay.style.background = "#fef9c3";
    pctDisplay.style.color = "#854d0e";
  } else {
    pctDisplay.className = "marks-pct-badge pct-low";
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
  if (type === 'unit' && currentExamConfig.unitCount > 1) {
    currentExamConfig.unitCount -= 1;
  } else if (type === 'terminal' && currentExamConfig.terminalCount > 1) {
    currentExamConfig.terminalCount -= 1;
  }
  refreshTablePreservingInputs();
};

function refreshTablePreservingInputs() {
  const currentClass = classModal.dataset.currentClass;
  const tempScores = {};
  document.querySelectorAll("#marksTableBody tr").forEach(row => {
    const sId = row.dataset.studentId;
    if (sId) {
      const units = [];
      row.querySelectorAll(".score-unit").forEach(inp => units.push(inp.value));
      const terminals = [];
      row.querySelectorAll(".score-terminal").forEach(inp => terminals.push(inp.value));
      tempScores[sId] = {
        units: units,
        terminals: terminals,
        finalExam: row.querySelector(".score-final").value
      };
    }
  });

  renderDynamicMarksTable(currentClass, tempScores);
}

[maxUnitTest, maxTerminal, maxFinal].forEach(elem => {
  if (elem) {
    elem.addEventListener("input", () => {
      document.querySelectorAll("#marksTableBody tr").forEach(row => {
        row.querySelectorAll("input").forEach(inp => validateAndClampMax(inp));
        calculateDynamicRow(row);
      });
    });
  }
});

if (saveMarksBtn) {
  saveMarksBtn.addEventListener("click", () => {
    if (!['admin', 'teacher'].includes(getPortalUser()?.role)) return;
    const currentClass = classModal.dataset.currentClass;
    const subjectKey = `${currentClass}_${currentActiveSubject}`;
    const allMarks = loadMarks();

    currentExamConfig.maxMarks = {
      unit: parseFloat(maxUnitTest.value) || 0,
      terminal: parseFloat(maxTerminal.value) || 0,
      finalExam: parseFloat(maxFinal.value) || 0
    };

    const studentScores = {};

    document.querySelectorAll("#marksTableBody tr").forEach(row => {
      const studentId = row.dataset.studentId;
      if (studentId) {
        const units = [];
        row.querySelectorAll(".score-unit").forEach(inp => units.push(inp.value));

        const terminals = [];
        row.querySelectorAll(".score-terminal").forEach(inp => terminals.push(inp.value));

        studentScores[studentId] = {
          units: units,
          terminals: terminals,
          finalExam: row.querySelector(".score-final").value
        };
      }
    });

    allMarks[subjectKey] = {
      config: currentExamConfig,
      studentScores: studentScores
    };

    saveMarks(allMarks);
    renderProgressDashboard();
    alert(`Marks for "${currentActiveSubject}" saved successfully!`);
    marksModal.classList.remove("show");
    subjectsModal.classList.add("show");
  });
}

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
  refreshBtn.disabled = true;
  refreshBtn.setAttribute('aria-busy', 'true');
  refreshBtn.textContent = 'Refreshing…';
  try {
    const results = await Promise.allSettled([syncCampusDataFromMongoDB(), syncStudentsFromMongoDB(), fetchCampusSettingsFromApi()]);
    if (!getPortalUser()) return;
    populateCountryOptions();
    renderCards(globalSearch?.value || '');
    restoreAppHistoryState(window.history.state);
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
    navigateAppView('class', button.dataset.classSelect);
  }
});
if (classDashboard) classDashboard.addEventListener('click', async (event) => {
  const studentNavLink = event.target.closest('.student-portal-nav .student-nav-link');
  if (studentNavLink) {
    classDashboard.querySelectorAll('.student-portal-nav .student-nav-link').forEach(link => link.classList.toggle('is-active', link === studentNavLink));
  }
  if (event.target.closest('[data-student-home]')) {
    const workspace = classDashboard.querySelector('.class-features-grid');
    if (workspace) { workspace.hidden = true; workspace.classList.remove('module-window-open'); }
    classDashboard.querySelectorAll('[data-open-module]').forEach(button => button.classList.remove('selected'));
    return;
  }
  if (event.target.closest('[data-open-profile]')) {
    adminProfileButton?.click();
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
  const complete = event.target.closest('[data-complete-assignment]');
  if (complete) {
    const user = getPortalUser();
    if (user?.role !== 'student') return;
    try {
      await requestStudentApi(`/api/campus-data/assignments/${encodeURIComponent(complete.dataset.completeAssignment)}/complete`, { method: 'POST', body: JSON.stringify({}) });
      await syncCampusDataFromMongoDB();
    } catch (error) {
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
    if (button.dataset.classAction === 'assignment') {
      const form = document.getElementById('assignmentForm');
      if (form) { form.hidden = false; form.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    } else handleClassDashboardAction(button.dataset.classAction);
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
function renderSidebarModule(module) {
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
  // Students opens only the student list, not the class dashboard.
  if (module === 'students') {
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
    if (module === 'class-management') { view.hidden = true; showClassDashboard(cls.id); openClassModal(cls.id, cls.label); return; }
    if (module === 'subjects') { view.hidden = true; showClassDashboard(cls.id); openSubjectsModal(); return; }
    renderModuleRecordsPage(module, cls);
  }));
}

async function renderStudentsList(view) {
  view.hidden = false;

  view.innerHTML = `
    <div class="module-page-heading">
      <div>
        <span class="module-page-eyebrow">STUDENT MANAGEMENT</span>
        <h1>Students</h1>
        <p>Browse, edit and manage students class by class.</p>
      </div>
      <span class="module-page-symbol">♙</span>
    </div>

    <div class="student-list-panel">
      <div class="student-list-toolbar">
        <div>
          <h2>Student directory</h2>
          <p id="studentCount">Loading students...</p>
        </div>
        <input id="studentSearch" class="student-search"
          type="search" placeholder="Search students or classes">
      </div>

      <div id="studentEditor" hidden></div>

      <div id="studentListStatus" class="student-list-status" role="status">
        Loading student records...
      </div>

      <div id="studentClassCards" class="student-class-grid"></div>
    </div>
  `;

  const status = view.querySelector("#studentListStatus");
  const cards = view.querySelector("#studentClassCards");
  const count = view.querySelector("#studentCount");
  const search = view.querySelector("#studentSearch");
  const editor = view.querySelector("#studentEditor");

  let students = [];

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]);
  }

  async function api(url, options = {}) {
    const token = sessionStorage.getItem("authToken");

    if (!token) {
      throw new Error("Your session has expired. Please sign in again.");
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        Authorization: `Bearer ${token}`,
        ...options.headers
      }
    });

    const data = await response.json().catch(() => ({}));

    if (response.status === 401) {
      expirePortalSession();
      throw new Error("Your session has expired. Please sign in again.");
    }

    if (!response.ok) {
      throw new Error(data.message || "The request failed.");
    }

    return data;
  }

  function renderRows() {
    const query = search.value.trim().toLowerCase();

    const filtered = students.filter(student =>
      [
        student.studentId,
        student.name,
        student.email,
        student.course
      ].some(value =>
        String(value ?? "").toLowerCase().includes(query)
      )
    );

    count.textContent =
      `${students.length} ${students.length === 1 ? "student" : "students"}`;

    if (students.length === 0) {
      status.hidden = false;
      status.textContent =
        "No students found. Add students through their class workspace.";
      cards.innerHTML = "";
      return;
    }

    const classNames = [
      "Nursery", "LKG", "UKG",
      ...Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`)
    ];

    const groups = classNames.map(className => ({
      className,
      students: filtered.filter(student => student.course === className)
    }));

    // Include existing records whose class names haven't been standardized yet.
    const otherClasses = [...new Set(
      filtered
        .map(student => student.course || "Unassigned")
        .filter(course => !classNames.includes(course))
    )];

    otherClasses.forEach(className => {
      groups.push({
        className,
        students: filtered.filter(student =>
          (student.course || "Unassigned") === className
        )
      });
    });

    const visibleGroups = groups.filter(group =>
      group.students.length > 0 ||
      (!query && classNames.includes(group.className))
    );

    status.hidden = true;

    cards.innerHTML = visibleGroups.map(group => `
      <section class="student-class-card">
        <div class="student-class-card-header">
          <div>
            <span class="student-class-eyebrow">CLASS DIRECTORY</span>
            <h3>${escapeHTML(group.className)}</h3>
          </div>
          <span class="student-class-count">
            ${group.students.length}
            ${group.students.length === 1 ? "student" : "students"}
          </span>
        </div>

        ${
          group.students.length
            ? `<div class="student-class-records">
                ${group.students.map(student => `
                  <article class="student-record">
                    <div class="student-avatar">
                      ${escapeHTML((student.name || "?").slice(0, 1).toUpperCase())}
                    </div>

                    <div class="student-record-details">
                      <strong>${escapeHTML(student.name)}</strong>
                      <span>${escapeHTML(student.studentId)}</span>
                      <span>${escapeHTML(student.email)}</span>
                    </div>

                    <div class="student-row-actions">
                      <button type="button"
                        class="student-edit-button"
                        data-edit-student="${escapeHTML(student._id)}">
                        Edit
                      </button>
                      <button type="button"
                        class="student-delete-button"
                        data-delete-student="${escapeHTML(student._id)}">
                        Delete
                      </button>
                    </div>
                  </article>
                `).join("")}
              </div>`
            : `<p class="student-class-empty">No students in this class yet.</p>`
        }
      </section>
    `).join("");

    if (query && filtered.length === 0) {
      cards.innerHTML = "";
      status.hidden = false;
      status.textContent = "No students or classes match your search.";
    }
  }

  async function loadStudents() {
    status.hidden = false;
    status.textContent = "Loading student records...";

    try {
      const data = await api("/api/students");
      const records = Array.isArray(data) ? data : data.students || [];
      students = records.filter(student => student.status !== "leaved");
      renderRows();
    } catch (error) {
      status.hidden = false;
      status.textContent = error.message;
      cards.innerHTML = "";
      count.textContent = "Unable to load students";
    }
  }

  function showEditor(student = null) {
    editor.hidden = false;
    const availableClasses = [
      "Nursery", "LKG", "UKG",
      ...Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`)
    ];
    if (student?.course && !availableClasses.includes(student.course)) {
      availableClasses.unshift(student.course);
    }

    editor.innerHTML = `
      <form id="studentEditorForm" class="student-editor-form">
        <h3>${student ? "Edit student" : "Add student"}</h3>

        <div class="student-editor-grid">
          <label>Student ID
            <input name="studentId" required maxlength="40"
              value="${escapeHTML(student?.studentId || "")}">
          </label>
          <label>Full name
            <input name="name" required maxlength="100"
              value="${escapeHTML(student?.name || "")}">
          </label>
          <label>Email
            <input name="email" required type="email" maxlength="150"
              value="${escapeHTML(student?.email || "")}">
          </label>
          <label>Class
            <select name="course" required>
              ${availableClasses.map(className => `
                <option value="${escapeHTML(className)}"
                  ${student?.course === className ? "selected" : ""}>
                  ${escapeHTML(className)}
                </option>
              `).join("")}
            </select>
          </label>
        </div>

        <p id="studentEditorError" class="student-list-status error"
          role="alert" hidden></p>

        <div class="student-editor-actions">
          <button type="button" id="cancelStudentEdit"
            class="student-edit-button">Cancel</button>
          <button type="submit" class="module-primary-action">
            ${student ? "Save changes" : "Add student"}
          </button>
        </div>
      </form>
    `;
    const editorForm = editor.querySelector('form');
    editor.querySelector("#cancelStudentEdit").addEventListener("click", () => {
      editor.hidden = true;
      editor.innerHTML = "";
    });

    editorForm.addEventListener("submit", async event => {
      event.preventDefault();

      const form = event.currentTarget;
      const errorBox = editor.querySelector("#studentEditorError");
      const submit = form.querySelector('[type="submit"]');
      const formData = new FormData(form);

      const payload = {
        studentId: formData.get("studentId").trim(),
        name: formData.get("name").trim(),
        email: formData.get("email").trim(),
        course: formData.get("course").trim()
      };

      submit.disabled = true;
      errorBox.hidden = true;

      try {
        const result = await api(
          student
            ? `/api/students/${encodeURIComponent(student._id)}`
            : "/api/students",
          {
            method: student ? "PUT" : "POST",
            body: JSON.stringify(payload)
          }
        );

        const rosterRecord = mongoStudentToRosterRecord(result.student);
        const rosterStudents = loadAllStudents().filter(item =>
          item._mongoId !== result.student._id &&
          (!student || String(item.id) !== String(student.studentId))
        );
        rosterStudents.push(rosterRecord);
        saveAllStudents(rosterStudents);

        editor.hidden = true;
        editor.innerHTML = "";
        await loadStudents();
      } catch (error) {
        errorBox.textContent = error.message;
        errorBox.hidden = false;
      } finally {
        submit.disabled = false;
      }
    });

    editor.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  search.addEventListener("input", renderRows);

  cards.addEventListener("click", async event => {
    const editButton = event.target.closest("[data-edit-student]");
    const deleteButton = event.target.closest("[data-delete-student]");

    if (editButton) {
      const student = students.find(item => item._id === editButton.dataset.editStudent);
      if (student) showEditor(student);
      return;
    }

    if (deleteButton) {
      const student = students.find(item => item._id === deleteButton.dataset.deleteStudent);
      if (!student) return;

      if (!confirm(`Delete student "${student.name}"? This cannot be undone.`)) {
        return;
      }

      try {
        await api(`/api/students/${encodeURIComponent(student._id)}`, {
          method: "DELETE"
        });
        saveAllStudents(
          loadAllStudents().filter(item => item._mongoId !== student._id)
        );
        await loadStudents();
      } catch (error) {
        status.hidden = false;
        status.textContent = error.message;
      }
    }
  });

  await loadStudents();
}

async function renderModuleRecordsPage(module, cls) {
  const view = document.getElementById('sidebarModuleView');
  if (!view) return;
  const info = {
    assignments: ['Assignments', 'Post and manage classwork'], marks: ['Marks & Assessment', 'Record assessment results and review progress'], fees: ['Fees', 'Track dues and payment status'], announcements: ['Announcements', 'Publish class updates'], reports: ['Reports', 'Review saved class records'], 'class-management': ['Class Management', 'Manage classroom operations']
  }[module] || ['Workspace', 'Manage class records'];
  const token = sessionStorage.getItem('authToken');
  view.hidden = false;
  view.innerHTML = `<div class="module-page-heading"><div><span class="module-page-eyebrow">${escapeHtml(cls.label)} WORKSPACE</span><h1>${escapeHtml(info[0])}</h1><p>${escapeHtml(info[1])}</p></div><span class="module-page-symbol">▦</span></div>
  <button type="button" class="module-back-button" id="moduleBackToClasses">← Choose another class</button>
  <section class="module-record-panel"><div class="module-record-header"><div><h2>${escapeHtml(cls.label)} records</h2><p>Records are saved in MongoDB and shared with authorized portal users.</p></div><button class="module-primary-action" id="showModuleRecordForm" type="button">＋ Add record</button></div>
  <form id="moduleRecordForm" class="module-record-form" hidden><div class="module-record-form-grid"><label>Title *<input name="title" required maxlength="140" placeholder="Enter title"></label><label>Status<select name="status"><option>Active</option><option>Pending</option><option>Completed</option><option>Paid</option><option>Unpaid</option><option>Published</option></select></label><label>Date<input name="date" type="date"></label><label>Amount (optional)<input name="amount" type="number" min="0" step="0.01" placeholder="0.00"></label><label class="module-record-full">Details<textarea name="details" rows="3" maxlength="2000" placeholder="Add useful details"></textarea></label></div><div class="module-record-actions"><button type="button" class="settings-reset-btn" id="cancelModuleRecord">Cancel</button><button type="submit" class="settings-save-btn">Save to MongoDB</button></div><p id="moduleRecordStatus" role="status"></p></form><div id="moduleRecordsList" class="module-records-list"><p>Loading records…</p></div></section>`;
  document.getElementById('moduleBackToClasses')?.addEventListener('click', () => renderSidebarModule(module));
  const form = document.getElementById('moduleRecordForm');
  document.getElementById('showModuleRecordForm')?.addEventListener('click', () => { form.hidden = !form.hidden; });
  document.getElementById('cancelModuleRecord')?.addEventListener('click', () => { form.reset(); form.hidden = true; });
  const list = document.getElementById('moduleRecordsList');
  async function loadRecords() {
    if (!token) { list.innerHTML = '<p class="module-error">Your session expired. Sign in again to continue.</p>'; return; }
    try {
      const response = await fetch(`/api/module-records?module=${encodeURIComponent(module)}&classId=${encodeURIComponent(cls.id)}`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) { expirePortalSession(); throw new Error('Your session expired. Sign in again to continue.'); }
      if (!response.ok) throw new Error(data.message || 'Could not load records.');
      if (!data.records?.length) { list.innerHTML = '<div class="module-record-empty"><strong>No records yet</strong><p>Add the first record for this class using the button above.</p></div>'; return; }
      list.innerHTML = data.records.map(record => `<article class="module-record-item"><div><h3>${escapeHtml(record.title)}</h3><p>${escapeHtml(record.details || 'No details added.')}</p><small>${escapeHtml(record.date || new Date(record.createdAt).toLocaleDateString())} · ${escapeHtml(record.status || 'Active')}${record.amount != null ? ` · ₹${Number(record.amount).toLocaleString('en-IN')}` : ''}</small></div><button type="button" class="module-delete-record" data-delete-record="${record._id}" aria-label="Delete ${escapeHtml(record.title)}">Delete</button></article>`).join('');
      list.querySelectorAll('[data-delete-record]').forEach(btn => btn.addEventListener('click', async () => {
        if (!confirm('Delete this record permanently?')) return;
        const response = await fetch(`/api/module-records/${encodeURIComponent(btn.dataset.deleteRecord)}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) { alert(result.message || 'Could not delete record.'); return; }
        loadRecords();
      }));
    } catch (error) { list.innerHTML = `<p class="module-error">${escapeHtml(error.message || 'Could not load records.')}</p>`; }
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const status = document.getElementById('moduleRecordStatus');
    const submit = form.querySelector('[type="submit"]');
    const body = Object.fromEntries(new FormData(form).entries());
    Object.assign(body, { module, classId: cls.id, className: cls.label });
    if (body.amount === '') body.amount = null;
    submit.disabled = true; status.textContent = 'Saving…';
    try {
      const response = await fetch('/api/module-records', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(body) });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) { expirePortalSession(); throw new Error('Your session expired. Sign in again.'); }
      if (!response.ok) throw new Error(data.message || 'Could not save record.');
      form.reset(); form.hidden = true; status.textContent = ''; await loadRecords();
    } catch (error) { status.textContent = error.message || 'Could not save record.'; status.classList.add('module-error'); }
    finally { submit.disabled = false; }
  });
  await loadRecords();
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
  let initialAppState = window.history.state?.[APP_HISTORY_STATE_KEY];
  if (!initialAppState) {
    setAppHistoryState('dashboard', undefined, true);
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
  if (portalUser.role === 'student' && globalSearch) globalSearch.hidden = true;
  if (portalUser.role === 'admin' && globalSearch) globalSearch.hidden = true;
  if (portalUser.role === 'student' && refreshBtn) refreshBtn.hidden = true;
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
      setAppHistoryState('class', cachedProfile.class, true);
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
        setAppHistoryState('class', profile.class, true);
        showClassDashboard(profile.class);
      } else {
        classDashboard.hidden = false;
        classDashboard.innerHTML = '<div class="dashboard-empty-state"><h2>Student profile unavailable</h2><p>Your student dashboard could not be loaded. Please try again or contact your campus administrator.</p></div>';
      }
      if (failures.length && !cachedProfile) showAppToast(failures[0].reason?.message || 'Unable to refresh your student portal.');
    });
  }
})();
