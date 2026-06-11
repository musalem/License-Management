// --- State & Mock Data ---
let licenses = [];
let currentLang = 'en';
let isDarkTheme = false;

// --- i18n Dictionary ---
const translations = {
    en: {
        brandName: "MusaleM", developer: "by Mustafa Shaheen",
        navDashboard: "Dashboard", navLicenses: "Licenses", navSettings: "Settings",
        dashboardTitle: "License Dashboard", exportCsv: "Export CSV", newLicense: "+ New License",
        statTotal: "Total Customers", statActive: "Active Licenses", statExpired: "Expired Licenses", statRevenue: "Total Revenue",
        searchPlaceholder: "Search licenses...",
        colCustomer: "Customer", colSoftware: "Software", colTargetCode: "Target Code", colType: "Type", colStatus: "Status", colActions: "Actions",
        modalTitleNew: "Create License", btnCancel: "Cancel", btnSave: "Save Record",
        lblCustomerName: "Customer Name", lblPhone: "Phone Number", lblSoftware: "Software Name", lblPrice: "Purchase Price",
        lblDeviceDef: "Device Definition", lblTargetCode: "Target Code (Auto-generated)", lblLicenseType: "License Type", lblContractDate: "Contract Date",
        optPermanent: "Permanent", optAnnual: "Annual Subscription", opt30: "30 Days", opt60: "60 Days", opt90: "90 Days", opt180: "180 Days",
        msgSuccess: "Record saved successfully!", msgDuplicate: "Error: Target Code already exists!",
    },
    ar: {
        brandName: "مسلَّم", developer: "بواسطة مصطفى شاهين",
        navDashboard: "لوحة القيادة", navLicenses: "التراخيص", navSettings: "الإعدادات",
        dashboardTitle: "إدارة التراخيص", exportCsv: "تصدير CSV", newLicense: "+ ترخيص جديد",
        statTotal: "إجمالي العملاء", statActive: "التراخيص النشطة", statExpired: "التراخيص المنتهية", statRevenue: "إجمالي الإيرادات",
        searchPlaceholder: "البحث في التراخيص...",
        colCustomer: "العميل", colSoftware: "البرنامج", colTargetCode: "الكود المستهدف", colType: "النوع", colStatus: "الحالة", colActions: "إجراءات",
        modalTitleNew: "إنشاء ترخيص", btnCancel: "إلغاء", btnSave: "حفظ السجل",
        lblCustomerName: "اسم العميل", lblPhone: "رقم الهاتف", lblSoftware: "اسم البرنامج", lblPrice: "سعر الشراء",
        lblDeviceDef: "تعريف الجهاز", lblTargetCode: "الكود المستهدف (تلقائي)", lblLicenseType: "نوع الترخيص", lblContractDate: "تاريخ العقد",
        optPermanent: "دائم", optAnnual: "اشتراك سنوي", opt30: "30 يوم", opt60: "60 يوم", opt90: "90 يوم", opt180: "180 يوم",
        msgSuccess: "تم حفظ السجل بنجاح!", msgDuplicate: "خطأ: الكود المستهدف موجود مسبقاً!",
    }
};

// --- Core Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    setupEventListeners();
    updateDashboardStats();
    renderTable();
});

// --- Theme & i18n ---
function initTheme() {
    const btn = document.getElementById('themeToggle');
    btn.addEventListener('click', () => {
        isDarkTheme = !isDarkTheme;
        document.body.classList.toggle('dark-theme', isDarkTheme);
    });
}

function toggleLanguage() {
    currentLang = currentLang === 'en' ? 'ar' : 'en';
    document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = currentLang;
    
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[currentLang][key]) el.textContent = translations[currentLang][key];
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (translations[currentLang][key]) el.placeholder = translations[currentLang][key];
    });

    document.getElementById('langToggle').textContent = currentLang === 'en' ? 'عربي' : 'English';
    renderTable(); // Re-render to update dynamic badges if needed
}

// --- Critical Business Logic ---
document.getElementById('deviceDef').addEventListener('input', (e) => {
    const val = e.target.value.trim();
    const targetInput = document.getElementById('targetCode');
    
    if (!val) {
        targetInput.value = '';
        return;
    }
    
    // Extract first 8 chars before the first "-"
    const parts = val.split('-');
    const extracted = parts[0].substring(0, 8);
    targetInput.value = extracted;
});

function calculateExpiryAndStatus(contractDateStr, type) {
    if (type === 'Permanent') return { expiryDate: 'Permanent', status: 'Permanent' };
    
    const startDate = new Date(contractDateStr);
    const daysMap = { '30 Days': 30, '60 Days': 60, '90 Days': 90, '180 Days': 180, 'Annual': 365 };
    
    if (daysMap[type]) {
        startDate.setDate(startDate.getDate() + daysMap[type]);
    }
    
    const today = new Date();
    const isExpired = startDate < today;
    
    return {
        expiryDate: startDate.toISOString().split('T')[0],
        status: isExpired ? 'Expired' : 'Active'
    };
}

// --- Form & Modal Logic ---
const modal = document.getElementById('licenseModal');
const form = document.getElementById('licenseForm');

function setupEventListeners() {
    document.getElementById('langToggle').addEventListener('click', toggleLanguage);
    document.getElementById('newRecordBtn').addEventListener('click', () => {
        form.reset();
        modal.classList.add('active');
    });
    document.getElementById('closeModal').addEventListener('click', () => modal.classList.remove('active'));
    document.getElementById('cancelBtn').addEventListener('click', () => modal.classList.remove('active'));
    
    form.addEventListener('submit', handleFormSubmit);
    
    // Search
    document.getElementById('searchBar').addEventListener('input', (e) => {
        renderTable(e.target.value.toLowerCase());
    });
}

function handleFormSubmit(e) {
    e.preventDefault();
    
    const targetCode = document.getElementById('targetCode').value;
    
    // Duplicate Protection
    if (licenses.some(l => l.targetCode === targetCode)) {
        showToast(translations[currentLang].msgDuplicate, 'error');
        return;
    }

    const type = document.getElementById('licenseType').value;
    const contractDate = document.getElementById('contractDate').value;
    const { expiryDate, status } = calculateExpiryAndStatus(contractDate, type);

    const newRecord = {
        id: Date.now(),
        customerName: document.getElementById('customerName').value,
        phone: document.getElementById('phoneNumber').value,
        softwareName: document.getElementById('softwareName').value,
        price: parseFloat(document.getElementById('purchasePrice').value),
        deviceDef: document.getElementById('deviceDef').value,
        targetCode: targetCode,
        type: type,
        contractDate: contractDate,
        expiryDate: expiryDate,
        status: status
    };

    licenses.push(newRecord);
    
    // Supabase Prep (Mock Call)
    // await createCustomer(newRecord);

    modal.classList.remove('active');
    showToast(translations[currentLang].msgSuccess, 'success');
    updateDashboardStats();
    renderTable();
}

// --- Dashboard & Table Rendering ---
function updateDashboardStats() {
    document.getElementById('statTotal').textContent = licenses.length;
    document.getElementById('statActive').textContent = licenses.filter(l => l.status === 'Active').length;
    document.getElementById('statExpired').textContent = licenses.filter(l => l.status === 'Expired').length;
    
    const revenue = licenses.reduce((sum, l) => sum + l.price, 0);
    // Currency formatting
    document.getElementById('statRevenue').textContent = new Intl.NumberFormat(currentLang === 'ar' ? 'ar-EG' : 'en-US', { style: 'currency', currency: 'USD' }).format(revenue);
}

function renderTable(searchTerm = '') {
    const tbody = document.getElementById('tableBody');
    tbody.innerHTML = '';

    const filtered = licenses.filter(l => 
        l.customerName.toLowerCase().includes(searchTerm) || 
        l.targetCode.toLowerCase().includes(searchTerm) ||
        l.softwareName.toLowerCase().includes(searchTerm)
    );

    filtered.forEach(license => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${license.customerName}<br><small style="color:var(--text-muted)">${license.phone}</small></td>
            <td>${license.softwareName}</td>
            <td style="font-family:monospace; font-weight:600;">${license.targetCode}</td>
            <td>${license.type}</td>
            <td><span class="badge ${license.status.toLowerCase()}">${license.status}</span></td>
            <td>
                <button class="icon-btn text-muted" onclick="deleteRecord(${license.id})">🗑️</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function deleteRecord(id) {
    if(confirm('Are you sure you want to delete this record?')) {
        licenses = licenses.filter(l => l.id !== id);
        updateDashboardStats();
        renderTable();
    }
}

// --- Notifications ---
function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => { toast.remove(); }, 3000);
}