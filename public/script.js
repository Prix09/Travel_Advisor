const API_BASE = '/api';
const TOKEN_KEY = 'token';
const USER_ID_KEY = 'userId';

// ---------------- LOGIN ----------------
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();
    if (res.ok) {
      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(USER_ID_KEY, data.userId);
      window.location.href = 'preferences.html';
    } else {
      alert(data.message || 'Login failed');
    }
  });
}

// ---------------- REGISTER ----------------
const registerForm = document.getElementById('registerForm');
if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;

    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });

    const data = await res.json();
    if (res.ok) {
      alert('Registered! Now login.');
      window.location.href = 'index.html';
    } else {
      alert(data.message || 'Registration failed');
    }
  });
}

// ---------------- PREFERENCES ----------------
const preferencesForm = document.getElementById('preferencesForm');
if (preferencesForm) {
  preferencesForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const interests = Array.from(document.querySelectorAll('input[name="interest"]:checked')).map(i => i.value);
    const distance = parseInt(document.getElementById('distance').value);
    const userId = localStorage.getItem(USER_ID_KEY);

    const res = await fetch(`${API_BASE}/preferences`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, interests, distance })
    });

    const data = await res.json();
    if (res.ok) {
      window.location.href = 'recommendations.html';
    } else {
      alert(data.message || 'Failed to save preferences');
    }
  });
}

// ---------------- RECOMMENDATIONS ----------------
const recList = document.getElementById('recommendationsList');
if (recList) {
  const userId = localStorage.getItem(USER_ID_KEY);
  fetch(`${API_BASE}/recommendations/${userId}`)
    .then(res => res.json())
    .then(data => {
      recList.innerHTML = '';
      if (data.length === 0) {
        recList.innerHTML = '<li>No places match your preferences</li>';
      } else {
        data.forEach(place => {
          const li = document.createElement('li');
          li.textContent = `${place.name} (${place.interest}, ${place.distance} km)`;
          recList.appendChild(li);
        });
      }
    });
}
