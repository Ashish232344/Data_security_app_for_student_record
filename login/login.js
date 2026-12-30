// script.js
// Client-only demo. For production use a server + hashed passwords + HTTPS.
// Set REDIRECT_URL to your actual landing page for logged-in users.

const REDIRECT_URL = '../front/front.html'; // <- change this
const PLATFORM_URL = '../platform-admin/platform.html';
const TEACHER_URL = '../teacher-portal/teacher.html';
const STUDENT_URL = '../student-portal/student.html';

// Elements
const formLogin = document.getElementById('form-login');
const formRegister = document.getElementById('form-register');
const formSchoolRegister = document.getElementById('form-school-register');
const authScreen = document.getElementById('authScreen');
const roleChooser = document.getElementById('roleChooser');
const backToRoles = document.getElementById('backToRoles');

const btnRegister = document.getElementById('btn-register');
const btnLogin = document.getElementById('btn-login');
const btnSchoolRegister = document.getElementById('btn-school-register');

const regMsg = document.getElementById('reg-msg');
const loginMsg = document.getElementById('login-msg');
const schoolRegMsg = document.getElementById('school-reg-msg');

const toggleLoginPw = document.getElementById('toggle-login-pw');
const toggleRegPw = document.getElementById('toggle-reg-pw');

const forgotLink = document.getElementById('forgot-password');
const adminAccountLink = document.getElementById('admin-account-link');
const backToAdminLogin = document.getElementById('back-to-admin-login');
const loginHeading = document.getElementById('login-heading');
const loginSubheading = document.getElementById('login-subheading');
const registerRole = document.getElementById('reg-role');
const registerRoleLabel = document.getElementById('register-role-label');
const authNote = document.getElementById('auth-note');
const loginIdentifierLabel = document.getElementById('login-identifier-label');
const schoolCodeField = document.getElementById('login-school-code');
const schoolRegistrationLink = document.getElementById('school-registration-link');
let selectedLoginRole = 'admin';
let isAuthenticating = false;

const portalCopy = {
  admin: ['Admin portal', 'Sign in with your administrator account.'],
  teacher: ['Teacher portal', 'Sign in to manage your classes and teaching tools.'],
  student: ['Student portal', 'Sign in to view your class, assignments, and academic records.']
};

if (schoolCodeField) schoolCodeField.value = localStorage.getItem('schoolSlug') || '';

function syncPortalButtons(role) {
  document.querySelectorAll('[data-choose-role]').forEach(button => {
    const isActive = button.dataset.chooseRole === role;
    button.classList.toggle('active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
}

function openPortalAuth(role) {
  if (isAuthenticating || !portalCopy[role]) return;
  selectedLoginRole = role;
  if (loginHeading) loginHeading.textContent = portalCopy[role][0];
  if (loginSubheading) loginSubheading.textContent = portalCopy[role][1];
  if (loginIdentifierLabel) {
    loginIdentifierLabel.textContent = role === 'student' ? 'Student ID' : 'Email';
  }
  if (schoolCodeField?.closest('label')) schoolCodeField.closest('label').hidden = role === 'platform_admin';
  document.getElementById('login-email').type = role === 'student' ? 'text' : 'email';
  document.getElementById('login-email').placeholder = role === 'student' ? 'Enter your student ID' : 'you@example.com';
  if (registerRole) registerRole.value = role;
  if (registerRoleLabel) {
    registerRoleLabel.textContent = role === 'student' ? 'Create a student portal account' : (role === 'teacher' ? 'Create a teacher portal account' : 'Create an admin portal account');
  }
  if (roleChooser) roleChooser.hidden = true;
  if (authScreen) authScreen.hidden = false;
  syncPortalButtons(role);
  switchTab('login');
  updateAdminSignupAvailability();
  loginMsg.textContent = '';
  loginMsg.className = 'msg';
}

document.querySelectorAll('[data-choose-role]').forEach(button => button.addEventListener('click', () => openPortalAuth(button.dataset.chooseRole)));
if (backToRoles) {
  backToRoles.addEventListener('click', () => {
    if (authScreen) authScreen.hidden = true;
    if (roleChooser) roleChooser.hidden = false;
    const cleanUrl = `${window.location.pathname}${window.location.hash}`;
    window.history.replaceState({}, '', cleanUrl);
  });
}

const directPortal = new URLSearchParams(window.location.search).get('portal');
if (portalCopy[directPortal]) openPortalAuth(directPortal);
else openPortalAuth('student');

adminAccountLink.addEventListener('click', event => {
  event.preventDefault();
  switchTab('register');
});
backToAdminLogin.addEventListener('click', event => {
  event.preventDefault();
  switchTab('login');
});

function switchTab(which) {
  if (which === 'register' && selectedLoginRole !== 'admin') return;
  const showLogin = which === 'login';
  formLogin.classList.toggle('active', showLogin);
  formRegister.classList.toggle('active', which === 'register');
  formSchoolRegister.classList.toggle('active', which === 'school-register');
  adminAccountLink.textContent = showLogin ? 'Create an admin account' : 'Back to admin login';
  adminAccountLink.hidden = selectedLoginRole !== 'admin' || !showLogin;
  if (schoolRegistrationLink) schoolRegistrationLink.hidden = selectedLoginRole !== 'admin' || !showLogin;
  clearMessages();
}

function clearMessages() {
  regMsg.textContent = ''; regMsg.className = 'msg';
  if (schoolRegMsg) { schoolRegMsg.textContent = ''; schoolRegMsg.className = 'msg'; }
  loginMsg.textContent = ''; loginMsg.className = 'msg';
}

function updateAdminSignupAvailability() {
  if (registerRole) registerRole.value = selectedLoginRole;
  const adminSetupAllowed = selectedLoginRole === 'admin';
  if (formRegister) formRegister.hidden = !adminSetupAllowed;
  if (btnRegister) {
    btnRegister.hidden = !adminSetupAllowed;
  }
  if (adminAccountLink) adminAccountLink.hidden = !adminSetupAllowed || !formLogin.classList.contains('active');
  if (schoolRegistrationLink) schoolRegistrationLink.hidden = !adminSetupAllowed || !formLogin.classList.contains('active');
  if (authNote) {
    authNote.textContent = selectedLoginRole === 'admin'
      ? 'Create the initial administrator account. If setup is complete, sign in with that account.'
      : (selectedLoginRole === 'student' ? 'This website will keep all the student data safe and secure.' : selectedLoginRole === 'platform_admin' ? 'Platform access is provisioned securely by the system operator.' : 'Teacher access is managed by your campus administrator.');
  }
}

// Toggle password visibility
function togglePw(inputId, btn) {
  const inp = document.getElementById(inputId);
  if (!inp) return;
  if (inp.type === 'password') { inp.type = 'text'; btn.textContent = '🙈'; }
  else { inp.type = 'password'; btn.textContent = '👁️'; }
}
if (toggleLoginPw) toggleLoginPw.addEventListener('click', () => togglePw('login-password', toggleLoginPw));
if (toggleRegPw) toggleRegPw.addEventListener('click', () => togglePw('reg-password', toggleRegPw));
const toggleSchoolRegPw = document.getElementById('toggle-school-reg-pw');
if (toggleSchoolRegPw) toggleSchoolRegPw.addEventListener('click', () => togglePw('school-reg-password', toggleSchoolRegPw));

schoolRegistrationLink?.addEventListener('click', event => { event.preventDefault(); switchTab('school-register'); });
document.getElementById('back-to-school-login')?.addEventListener('click', event => { event.preventDefault(); switchTab('login'); });

btnSchoolRegister?.addEventListener('click', async () => {
  const schoolName = document.getElementById('school-reg-name').value.trim();
  const adminName = document.getElementById('school-reg-admin').value.trim();
  const email = document.getElementById('school-reg-email').value.trim().toLowerCase();
  const password = document.getElementById('school-reg-password').value;
  if (!schoolName || !adminName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 12) {
    schoolRegMsg.textContent = 'Enter the school name, administrator name, valid email, and password of at least 12 characters.';
    schoolRegMsg.className = 'msg error';
    return;
  }
  btnSchoolRegister.disabled = true;
  schoolRegMsg.textContent = 'Submitting school registration…';
  schoolRegMsg.className = 'msg';
  try {
    const response = await fetch('/api/schools/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ schoolName, adminName, email, password }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || 'Could not submit the school registration.');
    if (data.school?.slug) localStorage.setItem('schoolSlug', data.school.slug);
    schoolRegMsg.textContent = `${data.message || 'Registration submitted.'}${data.school?.slug ? ` School code: ${data.school.slug}.` : ''}`;
    schoolRegMsg.className = 'msg success';
    document.getElementById('school-reg-name').value = '';
    document.getElementById('school-reg-admin').value = '';
    document.getElementById('school-reg-email').value = '';
    document.getElementById('school-reg-password').value = '';
  } catch (error) {
    schoolRegMsg.textContent = error.message || 'Unable to connect to the server.';
    schoolRegMsg.className = 'msg error';
  } finally {
    btnSchoolRegister.disabled = false;
  }
});

// --- Registration
btnRegister.addEventListener('click', async () => {
  if (selectedLoginRole !== 'admin') return;
  const name = document.getElementById('reg-name').value.trim();
  const schoolName = document.getElementById('reg-school-name').value.trim();
  const email = document.getElementById('reg-email').value.trim().toLowerCase();
  const password = document.getElementById('reg-password').value;

  if (!name || !schoolName || !email || !password) {
    regMsg.textContent = 'Enter the administrator name, school name, email, and password.';
    regMsg.classList.add('error');
    return;
  }
  if (schoolName.length > 120) {
    regMsg.textContent = 'School name must be 120 characters or fewer.';
    regMsg.className = 'msg error';
    return;
  }
  if (password.length < 12) {
    regMsg.textContent = 'Password must be at least 12 characters.';
    regMsg.classList.add('error');
    return;
  }

  btnRegister.disabled = true;
  regMsg.textContent = 'Creating administrator account...';
  regMsg.className = 'msg';

  try {
    const response = await fetch('/api/auth/register-admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, schoolName, email, password }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Could not create administrator account.');

    regMsg.textContent = data.message || 'Administrator account created. You can now sign in.';
    if (data.school?.slug) {
      localStorage.setItem('schoolSlug', data.school.slug);
      if (schoolCodeField) schoolCodeField.value = data.school.slug;
      regMsg.textContent = `${regMsg.textContent} School code: ${data.school.slug}`;
    }
    regMsg.className = 'msg success';
    document.getElementById('reg-name').value = '';
    document.getElementById('reg-school-name').value = '';
    document.getElementById('reg-email').value = '';
    document.getElementById('reg-password').value = '';
    updateAdminSignupAvailability();
    setTimeout(() => switchTab('login'), 800);
  } catch (error) {
    regMsg.textContent = error.message || 'Unable to connect to the server.';
    regMsg.className = 'msg error';
  } finally {
    btnRegister.disabled = false;
  }
});

// --- Login
formLogin.addEventListener("submit", async event => {
  event.preventDefault();
  if (isAuthenticating) return;

  const identifier = document
    .getElementById("login-email")
    .value.trim();

  const password = document
    .getElementById("login-password")
    .value;

  if (!identifier || !password) {
    loginMsg.textContent =
      selectedLoginRole === "student"
        ? "Enter your student ID and password."
        : "Enter your email and password.";
    loginMsg.className = "msg error";
    return;
  }

  isAuthenticating = true;
  document.querySelectorAll('[data-choose-role]').forEach(button => {
    button.disabled = true;
  });
  btnLogin.disabled = true;
  btnLogin.classList.add("is-loading");
  btnLogin.setAttribute("aria-busy", "true");
  btnLogin.textContent = "Signing in…";
  loginMsg.textContent = "Signing in securely…";
  loginMsg.className = "msg";

  try {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: selectedLoginRole === "student" ? identifier : identifier.toLowerCase(),
        password,
        role: selectedLoginRole,
        schoolSlug: schoolCodeField?.value.trim().toLowerCase() || localStorage.getItem('schoolSlug') || '',
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const message = response.status >= 500
        ? "The sign-in service is temporarily unavailable. Please try again shortly."
        : data.message || "Login failed. Check your details and try again.";
      throw new Error(message);
    }
    if (
      typeof data.token !== "string" ||
      !data.user ||
      data.user.role !== selectedLoginRole
    ) {
      throw new Error("The sign-in service returned an invalid session. Please try again.");
    }

    // Store the token for the current browser session.
    sessionStorage.setItem("authToken", data.token);
    sessionStorage.setItem("loggedInUser", JSON.stringify(data.user));
    if (data.user.schoolSlug) {
      localStorage.setItem('schoolSlug', data.user.schoolSlug);
      if (schoolCodeField) schoolCodeField.value = data.user.schoolSlug;
    }

    loginMsg.textContent = "Login successful.";
    loginMsg.className = "msg success";
    const destination = data.user.role === 'platform_admin' ? PLATFORM_URL : data.user.role === 'teacher' ? TEACHER_URL : data.user.role === 'student' ? STUDENT_URL : REDIRECT_URL;
    window.location.replace(destination);
  } catch (error) {
    loginMsg.textContent =
      error instanceof TypeError
        ? "Could not reach the sign-in service. Check your connection and try again."
        : error.message || "Unable to sign in. Please try again.";
    loginMsg.className = "msg error";
    isAuthenticating = false;
    document.querySelectorAll('[data-choose-role]').forEach(button => {
      button.disabled = false;
    });
    btnLogin.disabled = false;
    btnLogin.classList.remove("is-loading");
    btnLogin.removeAttribute("aria-busy");
    btnLogin.textContent = "Login";
  }
});

// Password reset is not available until a secure server-side recovery flow is configured.
forgotLink.addEventListener('click', (e) => {
  e.preventDefault();
  loginMsg.textContent = selectedLoginRole === 'admin'
    ? 'Admin password recovery is not available online. Contact your system administrator.'
    : selectedLoginRole === 'teacher'
      ? 'Contact your campus administrator to reset your teacher password.'
      : 'Contact your campus administrator to reset your student password.';
  loginMsg.className = 'msg';
});

// --- Convenience: create a hidden demo user only if you want—disabled by default
// If you want an initial sample, uncomment the block below.
// (function ensureDemo(){ /* ... */ })();
