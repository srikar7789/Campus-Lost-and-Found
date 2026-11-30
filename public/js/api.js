export const API_BASE = '/api';

export const getToken = () => localStorage.getItem('token');
export const getUser = () => JSON.parse(localStorage.getItem('user') || 'null');

export const authHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${getToken()}`
});

export function updateNavbar() {
  const user = getUser();
  const navLinks = document.getElementById('navLinks');
  if (!navLinks) return;

  const path = window.location.pathname;
  const isHome = path.endsWith('index.html') || path === '/';
  const isBrowse = path.endsWith('browse.html');
  const isDash = path.endsWith('dashboard.html');
  const isLogin = path.endsWith('login.html');

 if (user) {
    navLinks.innerHTML = `
      <a href="index.html" class="${isHome ? 'active' : ''}">Home</a>
      <a href="browse.html" class="${isBrowse ? 'active' : ''}">Browse Items</a>
      <a href="contact.html" class="${path.endsWith('contact.html') ? 'active' : ''}">Contact</a>
      <a href="dashboard.html" class="${isDash ? 'active' : ''}">My Dashboard (${user.name})</a>
      <button id="logoutBtn" class="logout-btn">Logout</button>
    `;
    document.getElementById('logoutBtn').addEventListener('click', () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = 'login.html';
    });
  } else {
   navLinks.innerHTML = `
    <a href="index.html" class="${isHome ? 'active' : ''}">Home</a>
    <a href="browse.html" class="${isBrowse ? 'active' : ''}">Browse Items</a>
    <a href="contact.html" class="${path.endsWith('contact.html') ? 'active' : ''}">Contact</a>
    <a href="login.html" class="${isLogin ? 'active' : ''}">Login / Register</a>
  `;
  }
}