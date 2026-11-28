import { API_BASE, getUser, authHeaders, updateNavbar } from './api.js';

const user = getUser();
if (!user) window.location.href = 'login.html';
updateNavbar();

const isAdmin = user.role === 'admin';
document.getElementById('dashHeading').textContent = isAdmin
  ? 'Admin Control Panel'
  : `Welcome, ${user.name}`;

if (isAdmin) {
  document.getElementById('adminStats').style.display = 'grid';
  document.getElementById('itemsTableTitle').textContent = 'All Campus Listings (Admin Management)';
}

// Compress and convert any uploaded image file to Base64
const compressImage = (file) => new Promise((resolve) => {
  const reader = new FileReader();
  reader.readAsDataURL(file);
  reader.onload = (event) => {
    const img = new Image();
    img.src = event.target.result;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const maxWidth = 600;
      const scale = Math.min(1, maxWidth / img.width);
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.8));
    };
  };
});

// Submit New Item
document.getElementById('reportForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const fileInput = document.getElementById('imageFile');
  const urlInput = document.getElementById('imageUrl');
  let imageUrl = urlInput ? urlInput.value.trim() : '';

  if (fileInput && fileInput.files.length > 0) {
    imageUrl = await compressImage(fileInput.files[0]);
  }

  const payload = {
    title: document.getElementById('title').value,
    type: document.getElementById('type').value,
    category: document.getElementById('category').value,
    location: document.getElementById('location').value,
    dateReported: document.getElementById('dateReported').value,
    imageUrl,
    description: document.getElementById('description').value
  };

  const res = await fetch(`${API_BASE}/items`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(payload)
  });

  if (res.ok) {
    alert('Item reported successfully!');
    e.target.reset();
    loadDashboardData();
  } else {
    const err = await res.json();
    alert(err.message);
  }
});

async function loadDashboardData() {
  // 1. Load Items
  const itemRes = await fetch(`${API_BASE}/items`);
  const allItems = await itemRes.json();

  if (isAdmin) {
    document.getElementById('statTotal').textContent = allItems.length;
    document.getElementById('statLost').textContent = allItems.filter(i => i.type === 'lost').length;
    document.getElementById('statFound').textContent = allItems.filter(i => i.type === 'found').length;
    document.getElementById('statResolved').textContent = allItems.filter(i => i.status === 'resolved').length;
  }

  const displayedItems = isAdmin ? allItems : allItems.filter(i => i.postedBy?._id === user.id);

  document.getElementById('myItemsTable').innerHTML = displayedItems.map(item => `
    <tr>
      <td>${item.title}</td>
      <td>${item.type.toUpperCase()}</td>
      <td>${item.location}</td>
      <td><strong>${item.status.toUpperCase()}</strong></td>
      <td style="display:flex; gap:0.4rem; align-items:center; flex-wrap:wrap;">
        ${item.status !== 'resolved' ? `<button class="success" onclick="markResolved('${item._id}')">Mark Resolved</button>` : ''}
        <label style="background:#2563eb; color:#fff; padding:0.55rem 0.85rem; border-radius:8px; cursor:pointer; font-size:0.9rem; font-weight:600; display:inline-block;">
          Add Photo
          <input type="file" accept="image/*" style="display:none;" onchange="uploadItemPhoto('${item._id}', this)" />
        </label>
        <button class="danger" onclick="deleteItem('${item._id}')">Delete</button>
      </td>
    </tr>
  `).join('');

  // 2. Load Claims
  const claimRes = await fetch(`${API_BASE}/claims`, { headers: authHeaders() });
  const claims = await claimRes.json();

  document.getElementById('claimsTable').innerHTML = claims.map(c => {
    const canApprove = isAdmin || c.item?.postedBy?._id === user.id;
    return `
      <tr>
        <td>${c.item ? c.item.title : 'Deleted Item'}</td>
        <td>${c.claimant.name}</td>
        <td>${c.proofDescription} <br><small>Phone: ${c.contactPhone}</small></td>
        <td><strong>${c.status.toUpperCase()}</strong></td>
        <td>
          ${canApprove && c.status === 'pending' ? `
            <button class="success" onclick="updateClaim('${c._id}', 'approved')">Approve</button>
            <button class="danger" onclick="updateClaim('${c._id}', 'rejected')">Reject</button>
          ` : '—'}
        </td>
      </tr>
    `;
  }).join('');
}

window.uploadItemPhoto = async (id, inputEl) => {
  if (!inputEl.files || inputEl.files.length === 0) return;

  const compressedImage = await compressImage(inputEl.files[0]);

  const res = await fetch(`${API_BASE}/items/${id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify({ imageUrl: compressedImage })
  });

  if (res.ok) {
    alert('Photo added successfully!');
    loadDashboardData();
  } else {
    const err = await res.json();
    alert(err.message || 'Failed to upload photo');
  }
};

window.updateClaim = async (id, status) => {
  await fetch(`${API_BASE}/claims/${id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify({ status })
  });
  loadDashboardData();
};

window.markResolved = async (id) => {
  await fetch(`${API_BASE}/items/${id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify({ status: 'resolved' })
  });
  loadDashboardData();
};

window.deleteItem = async (id) => {
  if (!confirm('Delete this listing?')) return;
  await fetch(`${API_BASE}/items/${id}`, {
    method: 'DELETE',
    headers: authHeaders()
  });
  loadDashboardData();
};

loadDashboardData();