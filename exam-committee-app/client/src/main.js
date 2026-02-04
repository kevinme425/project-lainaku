import './style.css';
import { renderLogin } from './pages/Login.js';
import { renderAdminDashboard } from './pages/AdminDashboard.js';
import { renderSchoolDashboard } from './pages/SchoolDashboard.js';

const app = document.querySelector('#app');

function init() {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');

  if (!token || !userStr) {
    renderLogin(app, (user) => {
      navigate(user);
    });
  } else {
    const user = JSON.parse(userStr);
    navigate(user);
  }
}

function navigate(user) {
  if (user.role === 'admin') {
    renderAdminDashboard(app, user, logout);
  } else {
    renderSchoolDashboard(app, user, logout);
  }
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  init();
}

init();
