/* =========================================================
   ClassNova LMS v3 - Role-Separated Authentication
   ========================================================= */

function handleLogin(event, forcedRole = null) {
  if (event) event.preventDefault();
  const role = forcedRole || (document.getElementById('loginRole')?.value || 'student');
  const emailInput = document.getElementById('loginEmail')?.value.trim();

  const user = role === 'teacher'
    ? { name: 'Prof. Elena Cruz', email: emailInput || 'elena.cruz@classnova.edu', role: 'teacher', id: 'FAC-2026-014' }
    : { name: 'Alex Rivera', email: emailInput || 'alex.rivera@classnova.edu', role: 'student', id: 'STU-2026-108' };

  localStorage.setItem('cn_user', JSON.stringify(user));
  window.location.href = role === 'teacher' ? 'teacherpanel.html' : 'studentpage.html';
}

function handleSignup(event) {
  event.preventDefault();
  const name = document.getElementById('signupName').value.trim();
  const email = document.getElementById('signupEmail').value.trim();
  const role = document.getElementById('signupRole').value;

  const user = {
    name: name || 'New User',
    email: email || 'user@classnova.edu',
    role,
    id: role === 'teacher' ? 'FAC-2026-099' : 'STU-2026-299'
  };

  localStorage.setItem('cn_user', JSON.stringify(user));
  showToast('Account created! Redirecting...');
  setTimeout(() => {
    window.location.href = role === 'teacher' ? 'teacherpanel.html' : 'studentpage.html';
  }, 800);
}

function handlePasswordReset(event) {
  event.preventDefault();
  const email = document.getElementById('resetEmail').value.trim();
  showToast(`Password reset link sent to ${email}`);
  setTimeout(() => {
    window.location.href = 'login.html';
  }, 1400);
}

function logoutUser() {
  localStorage.removeItem('cn_user');
  window.location.href = 'login.html';
}
