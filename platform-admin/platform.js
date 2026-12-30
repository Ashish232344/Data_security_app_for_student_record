const platformView = document.getElementById('platformView');
const pageTitle = document.getElementById('pageTitle');
const notice = document.getElementById('platformNotice');
const token = sessionStorage.getItem('authToken');
let currentView = 'overview';
let schoolRows = [];

function getSession() {
  try { return JSON.parse(sessionStorage.getItem('loggedInUser') || 'null'); }
  catch { return null; }
}

const session = getSession();
if (!token || session?.role !== 'platform_admin') {
  window.location.replace('/login/login.html?portal=platform_admin');
} else {
  document.getElementById('platformUserName').textContent = session.name || 'Platform Admin';
  void showView('overview');
}

async function api(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), Authorization: `Bearer ${token}`, ...options.headers },
  });
  const data = await response.json().catch(() => ({}));
  if (response.status === 401) {
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('loggedInUser');
    window.location.replace('/login/login.html?portal=platform_admin');
    throw new Error('Your platform session expired. Sign in again.');
  }
  if (!response.ok) throw new Error(data.message || 'The platform request failed.');
  return data;
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

function showNotice(message, isError = false) {
  notice.textContent = message;
  notice.classList.toggle('error', isError);
  notice.hidden = false;
  window.clearTimeout(showNotice.timer);
  showNotice.timer = window.setTimeout(() => { notice.hidden = true; }, 4500);
}

async function showView(view) {
  currentView = view;
  document.querySelectorAll('[data-view]').forEach(button => button.classList.toggle('active', button.dataset.view === view));
  const titles = { overview: 'Platform overview', requests: 'School registration requests', schools: 'Registered schools', support: 'Support queue', incidents: 'Security activity' };
  pageTitle.textContent = titles[view] || 'Platform';
  platformView.innerHTML = '<div class="platform-loading">Loading platform data…</div>';
  try {
    if (view === 'overview') await renderOverview();
    if (view === 'requests') await renderSchools('pending');
    if (view === 'schools') await renderSchools('all');
    if (view === 'support') await renderSupport();
    if (view === 'incidents') await renderIncidents();
  } catch (error) {
    platformView.innerHTML = `<section class="platform-section"><p class="platform-error">${escapeHtml(error.message || 'Could not load this page.')}</p><button class="platform-btn" type="button" data-retry>Retry</button></section>`;
  }
}

async function renderOverview() {
  const data = await api('/api/schools/platform/overview');
  const m = data.metrics;
  platformView.innerHTML = `<div class="platform-metrics">
    ${[['Registered schools',m.totalSchools],['Active',m.activeSchools],['Pending requests',m.pendingSchools],['Suspended',m.suspendedSchools],['Active students',m.activeStudents]].map(([label,value]) => `<article class="platform-metric"><small>${label}</small><strong>${Number(value || 0).toLocaleString()}</strong></article>`).join('')}
  </div><section class="platform-section"><div class="platform-section-head"><div><h2>Platform health</h2><p>Service state and aggregate account totals.</p></div><button class="platform-btn" type="button" data-view="schools">Manage schools →</button></div><div class="platform-system-grid"><article class="platform-system-card"><small>MongoDB</small><strong><span class="status-pill ${escapeHtml(data.system.database)}">${escapeHtml(data.system.database)}</span></strong></article><article class="platform-system-card"><small>Application uptime</small><strong>${Math.floor((data.system.uptimeSeconds || 0) / 3600)}h ${Math.floor(((data.system.uptimeSeconds || 0) % 3600) / 60)}m</strong></article><article class="platform-system-card"><small>Platform accounts</small><strong>${Number(m.totalAccounts || 0).toLocaleString()}</strong></article></div></section><section class="platform-section"><div class="platform-section-head"><div><h2>Next steps</h2><p>Review pending school registrations and support requests.</p></div></div><div class="platform-actions"><button class="platform-btn success" type="button" data-view="requests">Review ${m.pendingSchools || 0} pending school request${m.pendingSchools === 1 ? '' : 's'}</button><button class="platform-btn" type="button" data-view="support">Open support queue</button><button class="platform-btn" type="button" data-view="incidents">Review sign-in activity</button></div></section>`;
}

async function renderSchools(status) {
  const queryStatus = status === 'pending' ? '?status=pending' : '';
  const { schools = [] } = await api(`/api/schools/platform/list${queryStatus}`);
  schoolRows = schools;
  platformView.innerHTML = `<section class="platform-section"><div class="platform-section-head"><div><h2>${status === 'pending' ? 'Awaiting approval' : 'School directory'}</h2><p>Student details are not available in the platform console; counts below are aggregated by school.</p></div><div class="platform-tools"><input id="schoolSearch" type="search" placeholder="Search school or code"><select id="schoolFilter"><option value="all">All statuses</option><option value="active">Active</option><option value="pending">Pending</option><option value="suspended">Suspended</option></select></div></div><div id="schoolTable" class="platform-table-wrap"></div></section>`;
  const filter = platformView.querySelector('#schoolFilter');
  if (status === 'pending') filter.value = 'pending';
  const draw = () => {
    const query = platformView.querySelector('#schoolSearch').value.trim().toLowerCase();
    const selected = filter.value;
    const visible = schoolRows.filter(school => (!query || `${school.name} ${school.slug} ${school.requestedAdminEmail}`.toLowerCase().includes(query)) && (selected === 'all' || school.status === selected));
    const table = platformView.querySelector('#schoolTable');
    table.innerHTML = visible.length ? `<table class="platform-table"><thead><tr><th>School</th><th>Registration contact</th><th>Status</th><th>Accounts / Students</th><th>Subscription</th><th>Actions</th></tr></thead><tbody>${visible.map(school => `<tr><td><strong>${escapeHtml(school.name)}</strong><small>Code: ${escapeHtml(school.slug)}</small><small>Registered ${new Date(school.createdAt).toLocaleDateString()}</small></td><td>${escapeHtml(school.requestedAdminName || '—')}<small>${escapeHtml(school.requestedAdminEmail || 'Bootstrap school')}</small></td><td><span class="status-pill ${escapeHtml(school.status)}">${escapeHtml(school.status)}</span></td><td>${Number(school.accountCount || 0)} accounts<small>${Number(school.studentCount || 0)} active students</small></td><td><form class="subscription-form" data-subscription="${school._id}"><select name="plan" aria-label="Plan"><option value="trial" ${school.subscription?.plan === 'trial' ? 'selected' : ''}>Trial</option><option value="starter" ${school.subscription?.plan === 'starter' ? 'selected' : ''}>Starter</option><option value="standard" ${school.subscription?.plan === 'standard' ? 'selected' : ''}>Standard</option><option value="enterprise" ${school.subscription?.plan === 'enterprise' ? 'selected' : ''}>Enterprise</option></select><select name="status" aria-label="Subscription status"><option value="trial" ${school.subscription?.status === 'trial' ? 'selected' : ''}>Trial</option><option value="active" ${school.subscription?.status === 'active' ? 'selected' : ''}>Active</option><option value="past_due" ${school.subscription?.status === 'past_due' ? 'selected' : ''}>Past due</option><option value="cancelled" ${school.subscription?.status === 'cancelled' ? 'selected' : ''}>Cancelled</option></select><button class="platform-btn" type="submit">Save</button></form></td><td><div class="platform-actions">${school.status === 'pending' ? `<button class="platform-btn success" type="button" data-approve="${school._id}">Approve</button>` : `<button class="platform-btn ${school.status === 'active' ? 'danger' : 'success'}" type="button" data-school-status="${school._id}" data-status="${school.status === 'active' ? 'suspended' : 'active'}">${school.status === 'active' ? 'Suspend' : 'Activate'}</button>`}</div></td></tr>`).join('')}</tbody></table>` : '<div class="platform-empty">No schools match this filter.</div>';
  };
  platformView.querySelector('#schoolSearch').addEventListener('input', draw);
  filter.addEventListener('change', draw);
  draw();
}

async function renderSupport() {
  const { tickets = [] } = await api('/api/schools/platform/support');
  platformView.innerHTML = `<section class="platform-section"><div class="platform-section-head"><div><h2>Support requests</h2><p>Requests submitted by school administrators.</p></div></div>${tickets.length ? `<div class="platform-table-wrap"><table class="platform-table"><thead><tr><th>School</th><th>Request</th><th>Received</th><th>Status</th></tr></thead><tbody>${tickets.map(ticket => `<tr><td><strong>${escapeHtml(ticket.schoolName)}</strong></td><td><strong>${escapeHtml(ticket.subject)}</strong><small>${escapeHtml(ticket.message)}</small></td><td>${new Date(ticket.createdAt).toLocaleString()}</td><td><select data-ticket-status="${ticket._id}" aria-label="Ticket status"><option value="open" ${ticket.status === 'open' ? 'selected' : ''}>Open</option><option value="in_progress" ${ticket.status === 'in_progress' ? 'selected' : ''}>In progress</option><option value="resolved" ${ticket.status === 'resolved' ? 'selected' : ''}>Resolved</option></select></td></tr>`).join('')}</tbody></table></div>` : '<div class="platform-empty">No support requests yet.</div>'}</section>`;
}

async function renderIncidents() {
  const { incidents = [] } = await api('/api/schools/platform/incidents');
  platformView.innerHTML = `<section class="platform-section"><div class="platform-section-head"><div><h2>Recent failed sign-ins</h2><p>Failed-login metadata only. This view does not expose student records or account passwords.</p></div></div>${incidents.length ? incidents.map(item => `<article class="incident-row"><time>${new Date(item.time).toLocaleString()}</time><strong>${escapeHtml(item.schoolName)}</strong><small>${escapeHtml(item.actorRole)} sign-in rejected</small></article>`).join('') : '<div class="platform-empty">No failed sign-ins have been recorded.</div>'}</section>`;
}

document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => { void showView(button.dataset.view); }));
platformView.addEventListener('click', async event => {
  const viewButton = event.target.closest('[data-view]');
  if (viewButton) return showView(viewButton.dataset.view);
  if (event.target.closest('[data-retry]')) return showView(currentView);
  const approve = event.target.closest('[data-approve]');
  const status = event.target.closest('[data-school-status]');
  if (approve || status) {
    const button = approve || status;
    button.disabled = true;
    try {
      const id = approve ? approve.dataset.approve : status.dataset.schoolStatus;
      const result = approve
        ? await api(`/api/schools/platform/${id}/approve`, { method: 'POST', body: JSON.stringify({}) })
        : await api(`/api/schools/platform/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status: status.dataset.status }) });
      showNotice(result.message);
      await showView(currentView);
    } catch (error) { showNotice(error.message, true); button.disabled = false; }
  }
});

platformView.addEventListener('submit', async event => {
  const form = event.target.closest('[data-subscription]');
  if (!form) return;
  event.preventDefault();
  const button = form.querySelector('[type="submit"]');
  button.disabled = true;
  const values = Object.fromEntries(new FormData(form));
  try {
    const result = await api(`/api/schools/platform/${form.dataset.subscription}/subscription`, { method: 'PATCH', body: JSON.stringify(values) });
    showNotice(result.message);
    await showView(currentView);
  } catch (error) { showNotice(error.message, true); button.disabled = false; }
});

platformView.addEventListener('change', async event => {
  const select = event.target.closest('[data-ticket-status]');
  if (!select) return;
  select.disabled = true;
  try {
    const result = await api(`/api/schools/platform/support/${select.dataset.ticketStatus}`, { method: 'PATCH', body: JSON.stringify({ status: select.value }) });
    showNotice(result.message);
  } catch (error) { showNotice(error.message, true); await showView('support'); }
  finally { select.disabled = false; }
});

document.getElementById('signOut').addEventListener('click', () => {
  sessionStorage.removeItem('authToken');
  sessionStorage.removeItem('loggedInUser');
  window.location.replace('/login/login.html?portal=platform_admin');
});
