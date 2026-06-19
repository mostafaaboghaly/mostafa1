import { db } from './firebase-config.js';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

let currentProperties = [];

// Authentication
window.checkPassword = function() {
    const pwd = document.getElementById('password').value;
    const errorMsg = document.getElementById('login-error');
    
    if (pwd === '989') {
        // Correct password
        sessionStorage.setItem('admin_auth', 'true');
        document.getElementById('login-screen').classList.add('hidden');
        document.getElementById('admin-dashboard').classList.remove('hidden');
        renderAdminList();
    } else {
        errorMsg.style.display = 'block';
    }
}

window.logout = function() {
    sessionStorage.removeItem('admin_auth');
    location.reload();
}

// Check auth on load
document.addEventListener('DOMContentLoaded', () => {
    if (sessionStorage.getItem('admin_auth') === 'true') {
        document.getElementById('login-screen').classList.add('hidden');
        document.getElementById('admin-dashboard').classList.remove('hidden');
        renderAdminList();
    }
});

// Data Management
async function getProperties() {
    try {
        const propertiesCol = collection(db, 'properties');
        const propertySnapshot = await getDocs(propertiesCol);
        return propertySnapshot.docs.map(d => ({
            id: d.id,
            ...d.data()
        }));
    } catch (error) {
        console.error("Error fetching properties: ", error);
        return [];
    }
}

async function renderAdminList() {
    const list = document.getElementById('admin-list');
    list.innerHTML = '<p style="color: var(--text-muted); text-align: center;">جاري التحميل...</p>';
    
    currentProperties = await getProperties();
    
    list.innerHTML = '';
    
    if (currentProperties.length === 0) {
        list.innerHTML = '<p style="color: var(--text-muted); text-align: center;">لا توجد عقارات حالياً.</p>';
        return;
    }

    currentProperties.forEach(prop => {
        const item = document.createElement('div');
        item.className = 'admin-list-item';
        
        const typeLabel = prop.type === 'rent' ? '<span style="color:var(--success-color)">إيجار</span>' : '<span style="color:var(--primary-color)">بيع</span>';

        item.innerHTML = `
            <img src="${prop.image}" alt="Img" onerror="this.src='https://via.placeholder.com/60?text=x'">
            <div class="item-info">
                <h4 style="margin-bottom: 5px;">${prop.title}</h4>
                <div style="font-size: 0.85rem; color: var(--text-muted);">
                    ${typeLabel} | ${prop.price} جنيه
                </div>
            </div>
            <div class="item-actions">
                <button class="btn btn-primary" style="padding: 0.4rem 0.8rem; font-size: 0.9rem;" onclick="editProperty('${prop.id}')">تعديل</button>
                <button class="btn btn-danger" style="padding: 0.4rem 0.8rem; font-size: 0.9rem;" onclick="deleteProperty('${prop.id}')">حذف</button>
            </div>
        `;
        list.appendChild(item);
    });
}

window.saveProperty = async function(e) {
    e.preventDefault();
    
    const idField = document.getElementById('prop-id').value;
    const title = document.getElementById('prop-title').value;
    const type = document.getElementById('prop-type').value;
    const price = document.getElementById('prop-price').value;
    const image = document.getElementById('prop-image').value;
    const desc = document.getElementById('prop-desc').value;

    const saveBtn = e.target.querySelector('button[type="submit"]');
    const originalText = saveBtn.innerText;
    saveBtn.innerText = 'جاري الحفظ...';
    saveBtn.disabled = true;

    try {
        if (idField) {
            // Edit existing
            const propRef = doc(db, 'properties', idField);
            await updateDoc(propRef, { title, type, price, image, description: desc });
            alert('تم تعديل العقار بنجاح!');
        } else {
            // Add new
            await addDoc(collection(db, 'properties'), { title, type, price, image, description: desc });
            alert('تم إضافة العقار بنجاح!');
        }
        resetForm();
        renderAdminList();
    } catch (error) {
        console.error("Error saving document: ", error);
        alert('حدث خطأ أثناء الحفظ.');
    } finally {
        saveBtn.innerText = originalText;
        saveBtn.disabled = false;
    }
}

window.editProperty = function(id) {
    const prop = currentProperties.find(p => p.id === id);
    
    if (prop) {
        document.getElementById('prop-id').value = prop.id;
        document.getElementById('prop-title').value = prop.title;
        document.getElementById('prop-type').value = prop.type;
        document.getElementById('prop-price').value = prop.price;
        document.getElementById('prop-image').value = prop.image;
        document.getElementById('prop-desc').value = prop.description;

        document.getElementById('form-title').innerText = 'تعديل العقار';
        document.getElementById('cancel-btn').classList.remove('hidden');
        window.scrollTo(0, 0);
    }
}

window.deleteProperty = async function(id) {
    if (confirm('هل أنت متأكد من حذف هذا العقار؟')) {
        try {
            await deleteDoc(doc(db, 'properties', id));
            renderAdminList();
        } catch (error) {
            console.error("Error deleting document: ", error);
            alert('حدث خطأ أثناء الحذف.');
        }
    }
}

window.resetForm = function() {
    document.getElementById('property-form').reset();
    document.getElementById('prop-id').value = '';
    document.getElementById('form-title').innerText = 'إضافة عقار جديد';
    document.getElementById('cancel-btn').classList.add('hidden');
}
