// script.js
// Client-only demo. For production use a server + hashed passwords + HTTPS.
// Set REDIRECT_URL to your actual landing page for logged-in users.

const REDIRECT_URL = '../front/front.html'; // <- change this

// Elements
const formLogin = document.getElementById('form-login');
const formRegister = document.getElementById('form-register');
const authScreen = document.getElementById('authScreen');
const roleChooser = document.getElementById('roleChooser');
const backToRoles = document.getElementById('backToRoles');

const btnRegister = document.getElementById('btn-register');
const btnLogin = document.getElementById('btn-login');

const regMsg = document.getElementById('reg-msg');
const loginMsg = document.getElementById('login-msg');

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
let selectedLoginRole = 'admin';
let isAuthenticating = false;

const portalCopy = {
  admin: ['Admin portal', 'Sign in with your administrator account.'],
  teacher: ['Teacher portal', 'Sign in to manage your classes and teaching tools.'],
  student: ['Student portal', 'Sign in to view your class, assignments, and academic records.']
};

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
  formRegister.classList.toggle('active', !showLogin);
  adminAccountLink.textContent = showLogin ? 'Create an admin account' : 'Back to admin login';
  adminAccountLink.hidden = selectedLoginRole !== 'admin' || !showLogin;
  clearMessages();
}

function clearMessages() {
  regMsg.textContent = ''; regMsg.className = 'msg';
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
  if (authNote) {
    authNote.textContent = selectedLoginRole === 'admin'
      ? 'Create the initial administrator account. If setup is complete, sign in with that account.'
      : (selectedLoginRole === 'student' ? 'This website will keep all the student data safe and secure.' : 'Teacher access is managed by your campus administrator.');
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

    loginMsg.textContent = "Login successful.";
    loginMsg.className = "msg success";
    window.location.replace(REDIRECT_URL);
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
