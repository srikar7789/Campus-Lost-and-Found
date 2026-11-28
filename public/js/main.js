import { API_BASE, updateNavbar, authHeaders } from './api.js';

updateNavbar();

const itemsGrid = document.getElementById('itemsGrid');
const claimModal = document.getElementById('claimModal');

async function loadItems() {
  const res = await fetch(`${API_BASE}/items`);
  const items = await res.json();

  if (items.length === 0) {
    itemsGrid.innerHTML = '<p>No items reported yet.</p>';
    return;
  }

  itemsGrid.innerHTML = items.map(item => {
    let imgSrc = item.imageUrl || 'https://placehold.co/400x250?text=No+Image';
    if (imgSrc.includes('imgurl=')) {
      const match = imgSrc.match(/imgurl=([^&]+)/);
      if (match) imgSrc = decodeURIComponent(match[1]);
    }

    return `
      <article class="card">
        <div>
          <img src="${imgSrc}" alt="${item.title}" onerror="this.onerror=null; this.src='https://placehold.co/400x250?text=No+Image';" />
          <span class="badge ${item.status === 'resolved' ? 'resolved' : item.type}">
            ${item.status === 'resolved' ? 'Resolved' : item.type}
          </span>
          <span style="font-size:0.8rem; color:#64748b; float:right;">
            ${new Date(item.dateReported).toLocaleDateString()}
          </span>
          <h3 style="margin-top:0.5rem;">${item.title}</h3>
          <p style="font-size:0.85rem; color:#475569; margin:0.3rem 0;">
            <strong>Location:</strong> ${item.location} | <strong>Category:</strong> ${item.category}
          </p>
          <p style="font-size:0.9rem; margin-bottom:0.8rem;">${item.description}</p>
        </div>
        ${item.status !== 'resolved'
          ? `<button onclick="openClaim('${item._id}')">Claim This Item</button>`
          : `<button disabled style="background:#94a3b8; cursor:not-allowed;">Item Returned</button>`}
      </article>
    `;
  }).join('');
}

window.openClaim = (id) => {
  if (!localStorage.getItem('token')) {
    alert('Please login first to submit a claim.');
    window.location.href = 'login.html';
    return;
  }
  document.getElementById('claimItemId').value = id;
  claimModal.style.display = 'flex';
};

document.getElementById('closeModalBtn').addEventListener('click', () => {
  claimModal.style.display = 'none';
});

document.getElementById('submitClaimBtn').addEventListener('click', async () => {
  const itemId = document.getElementById('claimItemId').value;
  const proofDescription = document.getElementById('proofInput').value.trim();
  const contactInfo = document.getElementById('phoneInput').value.trim();

  if (!proofDescription || !contactInfo) {
    return alert('Please enter proof of ownership and your contact number.');
  }

  const res = await fetch(`${API_BASE}/claims`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ itemId, proofDescription, contactInfo })
  });

  const data = await res.json();
  alert(data.message);
  if (res.ok) {
    claimModal.style.display = 'none';
    document.getElementById('proofInput').value = '';
    document.getElementById('phoneInput').value = '';
  }
});

loadItems();