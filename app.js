import { db } from './firebase-config.js';
import { collection, getDocs } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

// Fetch Properties
async function getProperties() {
    const propertiesCol = collection(db, 'properties');
    const propertySnapshot = await getDocs(propertiesCol);
    const propertyList = propertySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    }));
    return propertyList;
}

// Render Properties
async function renderProperties(filter = 'all') {
    const grid = document.getElementById('properties-grid');
    if (!grid) return; // If not on index.html

    grid.innerHTML = '<p style="text-align:center; grid-column: 1 / -1; color: var(--text-muted);">جاري التحميل...</p>';

    try {
        const properties = await getProperties();
        grid.innerHTML = ''; // clear current

        const filtered = properties.filter(p => filter === 'all' || p.type === filter);

        if (filtered.length === 0) {
            grid.innerHTML = '<p style="text-align:center; grid-column: 1 / -1; color: var(--text-muted);">لا توجد عقارات مطابقة للبحث.</p>';
            return;
        }

        filtered.forEach(prop => {
            const typeLabel = prop.type === 'rent' ? 'للإيجار' : 'للبيع';
            
            const card = document.createElement('div');
            card.className = 'property-card';
            card.innerHTML = `
                <div class="card-badge">${typeLabel}</div>
                <img src="${prop.image}" alt="${prop.title}" class="card-img" onerror="this.src='https://via.placeholder.com/800x600?text=بدون+صورة'">
                <div class="card-content">
                    <h3 class="card-title">${prop.title}</h3>
                    <div class="card-price">${prop.price} <span style="font-size:0.9rem; font-weight:400;">جنيه</span></div>
                    <p class="card-desc">${prop.description}</p>
                    <button class="btn btn-primary" style="width:100%;" onclick="alert('يرجى التواصل مع الإدارة للاستفسار عن هذا العقار.')">التفاصيل</button>
                </div>
            `;
            grid.appendChild(card);
        });
    } catch (error) {
        console.error("Error fetching properties: ", error);
        grid.innerHTML = '<p style="text-align:center; grid-column: 1 / -1; color: var(--danger-color);">حدث خطأ أثناء تحميل العقارات.</p>';
    }
}

// Filter function used by buttons
window.filterProperties = function(type) {
    // Update active button styles
    const buttons = document.querySelectorAll('button[onclick^="filterProperties"]');
    buttons.forEach(btn => {
        if(btn.getAttribute('onclick').includes(type)) {
            btn.className = 'btn btn-primary';
            btn.style.background = '';
        } else {
            btn.className = 'btn';
            btn.style.background = 'rgba(255,255,255,0.1)';
            btn.style.color = '#fff';
        }
    });

    renderProperties(type);
}

// Initial render
document.addEventListener('DOMContentLoaded', () => {
    renderProperties('all');
});
