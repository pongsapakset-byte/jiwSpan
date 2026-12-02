// ==================== STATE & LOCALSTORAGE INIT ====================
const STORAGE_KEY = 'PARCEL_LOGISTICS_DB_V1';
let db = JSON.parse(localStorage.getItem(STORAGE_KEY));

if (!db) {
    // เติม Tracking Event เริ่มต้นให้พัสดุที่เหลือครบทั้ง 20 รายการ
    INITIAL_DATA.parcels.forEach(p => {
        const exists = INITIAL_DATA.trackingEvents.some(e => e.Tracking_Number === p.Tracking_Number);
        if (!exists) {
            const br = INITIAL_DATA.branches.find(b => b.Branch_ID === p.Origin_Branch_ID);
            INITIAL_DATA.trackingEvents.push({
                Tracking_Number: p.Tracking_Number,
                Event_No: 1,
                Status: p.Current_Status,
                Location: br ? br.Branch_Name : 'ศูนย์คัดแยกหลัก',
                Note: 'บันทึกสถานะเข้าระบบอัตโนมัติ',
                Event_Time: p.Created_At + ' 09:00'
            });
        }
    });
    db = INITIAL_DATA;
    saveDB();
}

function saveDB() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

let currentUser = null;
let currentPage = 'dashboard';
let currentLang = 'TH';

// ==================== MENU DEFINITIONS & RBAC ====================
const ALL_MENUS = [
    { id: 'dashboard', icon: 'layout-dashboard', th: 'Dashboard - ภาพรวมระบบ', en: 'Dashboard Overview', roles: ['ADMIN', 'MANAGER', 'STAFF', 'DRIVER', 'CUSTOMER'] },
    { id: 'customers', icon: 'users', th: 'Customer Management - ลูกค้า', en: 'Customer Management', roles: ['ADMIN', 'MANAGER', 'STAFF'] },
    { id: 'parcels', icon: 'package', th: 'Parcel Management - พัสดุ', en: 'Parcel Management', roles: ['ADMIN', 'MANAGER', 'STAFF', 'CUSTOMER'] },
    { id: 'tracking', icon: 'map-pin', th: 'Parcel Tracking - ติดตามพัสดุ', en: 'Parcel Tracking', roles: ['ADMIN', 'MANAGER', 'STAFF', 'DRIVER', 'CUSTOMER'] },
    { id: 'employees', icon: 'briefcase', th: 'Employee Management - พนักงาน', en: 'Employee Management', roles: ['ADMIN'] },
    { id: 'drivers', icon: 'user-check', th: 'Driver Management - คนขับรถ', en: 'Driver Management', roles: ['ADMIN', 'MANAGER'] },
    { id: 'vehicles', icon: 'truck', th: 'Vehicle Management - รถขนส่ง', en: 'Vehicle Management', roles: ['ADMIN', 'MANAGER'] },
    { id: 'branches', icon: 'building-2', th: 'Branch Management - สาขา', en: 'Branch Management', roles: ['ADMIN'] },
    { id: 'deliveries', icon: 'clipboard-list', th: 'Delivery Management - งานจัดส่ง', en: 'Delivery Management', roles: ['ADMIN', 'MANAGER', 'DRIVER'] },
    { id: 'routes', icon: 'route', th: 'Delivery Routes - เส้นทางขนส่ง', en: 'Delivery Routes', roles: ['ADMIN', 'MANAGER', 'DRIVER'] },
    { id: 'history', icon: 'history', th: 'Tracking History - ประวัติติดตาม', en: 'Tracking History', roles: ['ADMIN', 'MANAGER', 'STAFF'] },
    { id: 'reports', icon: 'bar-chart-3', th: 'Reports & Analytics - รายงาน', en: 'Reports & Analytics', roles: ['ADMIN', 'MANAGER'] },
    { id: 'users', icon: 'shield-check', th: 'User Management - บัญชีผู้ใช้', en: 'User Management', roles: ['ADMIN'] },
    { id: 'settings', icon: 'settings', th: 'Settings - ตั้งค่าระบบ', en: 'System Settings', roles: ['ADMIN', 'MANAGER', 'STAFF', 'DRIVER', 'CUSTOMER'] }
];

const STATUS_BADGES = {
    'Parcel Received': 'bg-slate-100 text-slate-700',
    'Sorting': 'bg-indigo-100 text-indigo-700',
    'In Transit': 'bg-blue-100 text-blue-700',
    'Arrived at Branch': 'bg-cyan-100 text-cyan-700',
    'Out for Delivery': 'bg-amber-100 text-amber-800',
    'Delivered': 'bg-emerald-100 text-emerald-700',
    'Delivery Failed': 'bg-rose-100 text-rose-700',
    'Returned': 'bg-purple-100 text-purple-700'
};

// ==================== AUTHENTICATION ====================
document.getElementById('login-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const u = document.getElementById('login-username').value.trim();
    const p = document.getElementById('login-password').value.trim();
    loginUser(u, p);
});

function quickLogin(username) {
    loginUser(username, '1234');
}

function loginUser(username, password) {
    const user = db.users.find(x => x.Username.toLowerCase() === username.toLowerCase() && x.Password_Hash === password);
    if (!user) {
        alert('ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง! (รหัสทดลองคือ 1234)');
        return;
    }
    currentUser = user;
    document.getElementById('auth-screen').classList.add('hidden');
    document.getElementById('app-shell').classList.remove('hidden');
    
    document.getElementById('user-display-name').innerText = user.Full_Name;
    document.getElementById('user-role-badge').innerText = user.Role;
    document.getElementById('user-avatar').innerText = user.Role.charAt(0);
    
    renderSidebar();
    navigateTo('dashboard');
}

function logout() {
    currentUser = null;
    document.getElementById('app-shell').classList.add('hidden');
    document.getElementById('auth-screen').classList.remove('hidden');
}

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('-translate-x-full');
}

function toggleLanguage() {
    currentLang = currentLang === 'TH' ? 'EN' : 'TH';
    renderSidebar();
    navigateTo(currentPage);
}

// ==================== PUBLIC TRACKING ON LOGIN PAGE ====================
function publicTrackSearch() {
    const trackNo = document.getElementById('public-track-input').value.trim().toUpperCase();
    const box = document.getElementById('public-track-result');
    const parcel = db.parcels.find(p => p.Tracking_Number === trackNo);
    
    box.classList.remove('hidden');
    if (!parcel) {
        box.innerHTML = `<p class="text-sm text-rose-600 font-medium text-center py-4">ไม่พบหมายเลขพัสดุ "${trackNo}" ในระบบ</p>`;
        return;
    }

    const events = db.trackingEvents.filter(e => e.Tracking_Number === trackNo).sort((a,b) => b.Event_No - a.Event_No);
    const origin = db.branches.find(b => b.Branch_ID === parcel.Origin_Branch_ID)?.Branch_Name || parcel.Origin_Branch_ID;
    const dest = db.branches.find(b => b.Branch_ID === parcel.Destination_Branch_ID)?.Branch_Name || parcel.Destination_Branch_ID;

    box.innerHTML = `
        <div class="border-b border-slate-200 pb-3 mb-3">
            <div class="flex justify-between items-center">
                <span class="font-bold text-blue-900">${parcel.Tracking_Number}</span>
                <span class="text-xs px-2.5 py-1 rounded-full font-semibold ${STATUS_BADGES[parcel.Current_Status]}">${parcel.Current_Status}</span>
            </div>
            <p class="text-xs text-slate-600 mt-1">ผู้รับ: <strong>${parcel.Receiver_Name}</strong> | ต้นทาง: ${origin} → ปลายทาง: ${dest}</p>
        </div>
        <div class="space-y-3">
            ${events.map((ev, idx) => `
                <div class="flex gap-3 text-xs">
                    <div class="w-2.5 h-2.5 rounded-full mt-1 flex-shrink-0 ${idx === 0 ? 'bg-emerald-500 ring-4 ring-emerald-100' : 'bg-slate-300'}"></div>
                    <div>
                        <p class="font-semibold text-slate-800">${ev.Status} <span class="text-slate-400 font-normal">(${ev.Event_Time})</span></p>
                        <p class="text-slate-600">${ev.Location} - ${ev.Note}</p>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

// ==================== NAVIGATION & SIDEBAR ====================
function renderSidebar() {
    const allowed = ALL_MENUS.filter(m => m.roles.includes(currentUser.Role));
    const container = document.getElementById('sidebar-menu');
    container.innerHTML = allowed.map(m => {
        const active = m.id === currentPage ? 'bg-blue-900 text-white shadow-sm' : 'text-slate-300 hover:bg-slate-800 hover:text-white';
        const label = currentLang === 'TH' ? m.th : m.en;
        return `
            <button onclick="navigateTo('${m.id}')" class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${active}">
                <i data-lucide="${m.icon}" class="w-4 h-4 flex-shrink-0"></i>
                <span class="truncate">${label}</span>
            </button>
        `;
    }).join('');
    lucide.createIcons();
}

function navigateTo(pageId) {
    currentPage = pageId;
    const menu = ALL_MENUS.find(m => m.id === pageId);
    document.getElementById('page-title').innerText = currentLang === 'TH' ? menu.th : menu.en;
    renderSidebar();

    const main = document.getElementById('main-content');
    switch (pageId) {
        case 'dashboard': renderDashboard(main); break;
        case 'customers': renderCustomers(main); break;
        case 'parcels': renderParcels(main); break;
        case 'tracking': renderTrackingPage(main); break;
        case 'employees': renderEmployees(main); break;
        case 'drivers': renderDrivers(main); break;
        case 'vehicles': renderVehicles(main); break;
        case 'branches': renderBranches(main); break;
        case 'deliveries': renderDeliveries(main); break;
        case 'routes': renderRoutes(main); break;
        case 'history': renderHistory(main); break;
        case 'reports': renderReports(main); break;
        case 'users': renderUsers(main); break;
        case 'settings': renderSettings(main); break;
    }
    lucide.createIcons();
}

// ==================== 1. DASHBOARD ====================
function renderDashboard(container) {
    // กรองพัสดุตามสิทธิ์ (ลูกค้าเห็นเฉพาะของตัวเอง)
    let visibleParcels = db.parcels;
    if (currentUser.Role === 'CUSTOMER') {
        visibleParcels = db.parcels.filter(p => p.Customer_ID === currentUser.Ref_ID);
    }

    const total = visibleParcels.length;
    const delivered = visibleParcels.filter(p => p.Current_Status === 'Delivered').length;
    const inTransit = visibleParcels.filter(p => ['In Transit', 'Out for Delivery', 'Arrived at Branch'].includes(p.Current_Status)).length;
    const pending = visibleParcels.filter(p => ['Parcel Received', 'Sorting'].includes(p.Current_Status)).length;
    const failed = visibleParcels.filter(p => ['Delivery Failed', 'Returned'].includes(p.Current_Status)).length;
    const availVehicles = db.vehicles.filter(v => v.Vehicle_Status === 'Available').length;

    const cards = [
        { label: 'Total Parcels (พัสดุทั้งหมด)', val: total, icon: 'package', color: 'text-blue-700 bg-blue-100' },
        { label: 'Delivered (จัดส่งสำเร็จ)', val: delivered, icon: 'check-circle-2', color: 'text-emerald-700 bg-emerald-100' },
        { label: 'In Transit (กำลังขนส่ง)', val: inTransit, icon: 'truck', color: 'text-amber-700 bg-amber-100' },
        { label: 'Pending (รอจัดส่ง)', val: pending, icon: 'clock', color: 'text-indigo-700 bg-indigo-100' },
        { label: 'Delivery Failed (ไม่สำเร็จ)', val: failed, icon: 'alert-triangle', color: 'text-rose-700 bg-rose-100' },
        { label: 'Total Customers (ลูกค้า)', val: db.customers.length, icon: 'users', color: 'text-cyan-700 bg-cyan-100' },
        { label: 'Total Drivers (คนขับรถ)', val: db.drivers.length, icon: 'user-check', color: 'text-purple-700 bg-purple-100' },
        { label: 'Available Vehicles (รถพร้อมใช้)', val: availVehicles, icon: 'car', color: 'text-teal-700 bg-teal-100' }
    ];

    container.innerHTML = `
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            ${cards.map(c => `
                <div class="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between">
                    <div>
                        <p class="text-xs font-medium text-slate-500">${c.label}</p>
                        <h3 class="text-2xl font-bold text-slate-900 mt-1">${c.val}</h3>
                    </div>
                    <div class="p-3 rounded-xl ${c.color}">
                        <i data-lucide="${c.icon}" class="w-6 h-6"></i>
                    </div>
                </div>
            `).join('')}
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h4 class="font-bold text-slate-800 mb-4">จำนวนพัสดุรายวัน (Daily Parcels)</h4>
                <canvas id="chart-daily" height="140"></canvas>
            </div>
            <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h4 class="font-bold text-slate-800 mb-4">สถิติการจัดส่งรายเดือน (Monthly Delivery Stats)</h4>
                <canvas id="chart-monthly" height="140"></canvas>
            </div>
            <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h4 class="font-bold text-slate-800 mb-4">เปรียบเทียบพัสดุสำเร็จ vs ไม่สำเร็จ</h4>
                <div class="max-w-xs mx-auto"><canvas id="chart-status"></canvas></div>
            </div>
            <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h4 class="font-bold text-slate-800 mb-4">สถิติพัสดุแยกตามสาขาต้นทาง (Parcels by Branch)</h4>
                <canvas id="chart-branch" height="160"></canvas>
            </div>
        </div>
    `;

    // Render Charts
    new Chart(document.getElementById('chart-daily'), {
        type: 'line',
        data: {
            labels: ['27 พ.ย.', '28 พ.ย.', '29 พ.ย.', '30 พ.ย.', '1 ธ.ค.', '2 ธ.ค.'],
            datasets: [{ label: 'จำนวนพัสดุ (ชิ้น)', data: [12, 19, 15, 22, 28, 20], borderColor: '#1e3a8a', backgroundColor: 'rgba(30,58,138,0.1)', fill: true, tension: 0.3 }]
        }
    });

    new Chart(document.getElementById('chart-monthly'), {
        type: 'bar',
        data: {
            labels: ['ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'],
            datasets: [{ label: 'ยอดจัดส่งรายเดือน', data: [320, 410, 390, 480, 530, 610], backgroundColor: '#2563eb', borderRadius: 6 }]
        }
    });

    new Chart(document.getElementById('chart-status'), {
        type: 'doughnut',
        data: {
            labels: ['จัดส่งสำเร็จ (Delivered)', 'กำลังดำเนินการ', 'ไม่สำเร็จ/ตีกลับ'],
            datasets: [{ data: [delivered, inTransit + pending, failed], backgroundColor: ['#10b981', '#3b82f6', '#f43f5e'] }]
        }
    });

    const branchCounts = db.branches.map(b => db.parcels.filter(p => p.Origin_Branch_ID === b.Branch_ID).length);
    new Chart(document.getElementById('chart-branch'), {
        type: 'bar',
        data: {
            labels: db.branches.map(b => b.Branch_Name),
            datasets: [{ label: 'จำนวนพัสดุขาออก', data: branchCounts, backgroundColor: ['#0f172a', '#1d4ed8', '#0284c7'], borderRadius: 6 }]
        }
    });
}

// ==================== 2. CUSTOMER MANAGEMENT ====================
function renderCustomers(container, search = '') {
    const filtered = db.customers.filter(c =>
        c.Customer_ID.toLowerCase().includes(search.toLowerCase()) ||
        c.Name.toLowerCase().includes(search.toLowerCase()) ||
        c.Phone.includes(search)
    );

    container.innerHTML = `
        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div class="flex flex-col sm:flex-row justify-between gap-4 mb-6">
                <input type="text" value="${search}" onkeyup="renderCustomers(document.getElementById('main-content'), this.value)" placeholder="ค้นหาด้วยรหัสลูกค้า, ชื่อ หรือเบอร์โทร..." class="px-4 py-2 border border-slate-300 rounded-xl w-full sm:w-80 text-sm">
                <button onclick="openCustomerModal()" class="bg-blue-900 hover:bg-blue-800 text-white px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 justify-center">
                    <i data-lucide="plus" class="w-4 h-4"></i> เพิ่มลูกค้าใหม่
                </button>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full text-sm text-left">
                    <thead class="bg-slate-50 text-slate-600 border-b border-slate-200">
                        <tr>
                            <th class="py-3 px-4">รหัสลูกค้า</th>
                            <th class="py-3 px-4">ชื่อ-นามสกุล</th>
                            <th class="py-3 px-4">เบอร์โทรศัพท์</th>
                            <th class="py-3 px-4">อีเมล</th>
                            <th class="py-3 px-4">ประวัติส่งพัสดุ</th>
                            <th class="py-3 px-4 text-right">จัดการ</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100">
                        ${filtered.map(c => {
                            const count = db.parcels.filter(p => p.Customer_ID === c.Customer_ID).length;
                            return `
                                <tr class="hover:bg-slate-50">
                                    <td class="py-3 px-4 font-semibold text-blue-900">${c.Customer_ID}</td>
                                    <td class="py-3 px-4 font-medium">${c.Name}</td>
                                    <td class="py-3 px-4">${c.Phone}</td>
                                    <td class="py-3 px-4 text-slate-500">${c.Email}</td>
                                    <td class="py-3 px-4"><button onclick="viewCustomerParcels('${c.Customer_ID}')" class="text-xs bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg font-medium hover:bg-blue-100">${count} รายการ (ดูประวัติ)</button></td>
                                    <td class="py-3 px-4 text-right space-x-2">
                                        <button onclick="openCustomerModal('${c.Customer_ID}')" class="text-amber-600 hover:underline">แก้ไข</button>
                                        <button onclick="deleteCustomer('${c.Customer_ID}')" class="text-rose-600 hover:underline">ลบ</button>
                                    </td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
    lucide.createIcons();
}

function openCustomerModal(id = null) {
    const c = id ? db.customers.find(x => x.Customer_ID === id) : { Customer_ID: 'CUS' + String(db.customers.length + 1).padStart(3, '0'), Name: '', Phone: '', Email: '' };
    openModal(id ? 'แก้ไขข้อมูลลูกค้า' : 'เพิ่มข้อมูลลูกค้าใหม่', `
        <form onsubmit="saveCustomer(event, '${id || ''}')" class="space-y-4">
            <div><label class="text-xs font-semibold text-slate-600">รหัสลูกค้า</label><input type="text" id="c-id" value="${c.Customer_ID}" ${id ? 'readonly' : ''} required class="w-full px-3 py-2 border rounded-lg bg-slate-50"></div>
            <div><label class="text-xs font-semibold text-slate-600">ชื่อ-นามสกุล</label><input type="text" id="c-name" value="${c.Name}" required class="w-full px-3 py-2 border rounded-lg"></div>
            <div><label class="text-xs font-semibold text-slate-600">เบอร์โทรศัพท์</label><input type="text" id="c-phone" value="${c.Phone}" required class="w-full px-3 py-2 border rounded-lg"></div>
            <div><label class="text-xs font-semibold text-slate-600">อีเมล</label><input type="email" id="c-email" value="${c.Email}" required class="w-full px-3 py-2 border rounded-lg"></div>
            <button type="submit" class="w-full bg-blue-900 text-white py-2.5 rounded-xl font-medium">บันทึกข้อมูล</button>
        </form>
    `);
}

function saveCustomer(e, oldId) {
    e.preventDefault();
    const obj = {
        Customer_ID: document.getElementById('c-id').value.trim(),
        Name: document.getElementById('c-name').value.trim(),
        Phone: document.getElementById('c-phone').value.trim(),
        Email: document.getElementById('c-email').value.trim()
    };
    if (oldId) {
        const idx = db.customers.findIndex(x => x.Customer_ID === oldId);
        db.customers[idx] = obj;
    } else {
        if (db.customers.some(x => x.Customer_ID === obj.Customer_ID)) return alert('รหัสลูกค้าซ้ำ!');
        db.customers.push(obj);
    }
    saveDB(); closeModal(); renderCustomers(document.getElementById('main-content'));
}

function deleteCustomer(id) {
    if (!confirm('ยืนยันการลบข้อมูลลูกค้า ' + id + ' ?')) return;
    db.customers = db.customers.filter(x => x.Customer_ID !== id);
    saveDB(); renderCustomers(document.getElementById('main-content'));
}

function viewCustomerParcels(cid) {
    const list = db.parcels.filter(p => p.Customer_ID === cid);
    openModal('ประวัติการส่งพัสดุของ ' + cid, list.length === 0 ? '<p class="text-slate-500">ยังไม่มีประวัติส่งพัสดุ</p>' : `
        <div class="space-y-2">
            ${list.map(p => `<div class="p-3 border rounded-xl flex justify-between items-center text-sm"><div><strong>${p.Tracking_Number}</strong> → ${p.Receiver_Name}</div><span class="px-2 py-0.5 rounded-full text-xs ${STATUS_BADGES[p.Current_Status]}">${p.Current_Status}</span></div>`).join('')}
        </div>
    `);
}

// ==================== 3. PARCEL MANAGEMENT ====================
function renderParcels(container, search = '', statusFilter = '') {
    let list = db.parcels;
    if (currentUser.Role === 'CUSTOMER') list = list.filter(p => p.Customer_ID === currentUser.Ref_ID);
    if (search) list = list.filter(p => p.Tracking_Number.toLowerCase().includes(search.toLowerCase()) || p.Receiver_Name.toLowerCase().includes(search.toLowerCase()));
    if (statusFilter) list = list.filter(p => p.Current_Status === statusFilter);

    const statuses = ['Parcel Received','Sorting','In Transit','Arrived at Branch','Out for Delivery','Delivered','Delivery Failed','Returned'];

    container.innerHTML = `
        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div class="flex flex-col md:flex-row justify-between gap-3 mb-6">
                <div class="flex flex-wrap gap-2">
                    <input type="text" value="${search}" onkeyup="renderParcels(document.getElementById('main-content'), this.value, '${statusFilter}')" placeholder="ค้นหา Tracking / ผู้รับ..." class="px-4 py-2 border border-slate-300 rounded-xl text-sm">
                    <select onchange="renderParcels(document.getElementById('main-content'), '${search}', this.value)" class="px-3 py-2 border border-slate-300 rounded-xl text-sm">
                        <option value="">ทุกสถานะพัสดุ</option>
                        ${statuses.map(s => `<option value="${s}" ${statusFilter===s?'selected':''}>${s}</option>`).join('')}
                    </select>
                </div>
                <button onclick="openParcelModal()" class="bg-blue-900 hover:bg-blue-800 text-white px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 justify-center">
                    <i data-lucide="package-plus" class="w-4 h-4"></i> สร้างรายการส่งพัสดุใหม่
                </button>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full text-sm text-left">
                    <thead class="bg-slate-50 text-slate-600 border-b">
                        <tr>
                            <th class="py-3 px-3">Tracking No.</th>
                            <th class="py-3 px-3">ผู้ส่ง</th>
                            <th class="py-3 px-3">ผู้รับ</th>
                            <th class="py-3 px-3">ต้นทาง → ปลายทาง</th>
                            <th class="py-3 px-3">น้ำหนัก/ค่าส่ง</th>
                            <th class="py-3 px-3">สถานะปัจจุบัน</th>
                            <th class="py-3 px-3 text-right">จัดการ</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y">
                        ${list.map(p => {
                            const sender = db.customers.find(c => c.Customer_ID === p.Customer_ID)?.Name || p.Customer_ID;
                            return `
                                <tr class="hover:bg-slate-50">
                                    <td class="py-3 px-3 font-bold text-blue-900">${p.Tracking_Number}</td>
                                    <td class="py-3 px-3">${sender}</td>
                                    <td class="py-3 px-3">${p.Receiver_Name}<br><span class="text-xs text-slate-400">${p.Receiver_Phone}</span></td>
                                    <td class="py-3 px-3 text-xs">${p.Origin_Branch_ID} → ${p.Destination_Branch_ID}</td>
                                    <td class="py-3 px-3">${p.Weight} กก. / ฿${p.Shipping_Cost}</td>
                                    <td class="py-3 px-3"><span class="px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_BADGES[p.Current_Status]}">${p.Current_Status}</span></td>
                                    <td class="py-3 px-3 text-right space-x-2 whitespace-nowrap">
                                        ${currentUser.Role !== 'CUSTOMER' ? `<button onclick="openUpdateStatusModal('${p.Tracking_Number}')" class="text-xs bg-amber-100 text-amber-800 px-2 py-1 rounded hover:bg-amber-200 font-medium">อัปเดตสถานะ</button>` : ''}
                                        <button onclick="printReceipt('${p.Tracking_Number}')" class="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded hover:bg-slate-200">พิมพ์ใบรับ</button>
                                    </td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
    lucide.createIcons();
}

function openParcelModal() {
    const autoTrack = 'TH2026' + String(db.parcels.length + 1).padStart(4, '0');
    openModal('บันทึกพัสดุใหม่ (สร้าง Tracking อัตโนมัติ)', `
        <form onsubmit="saveNewParcel(event)" class="space-y-4">
            <div class="grid grid-cols-2 gap-3">
                <div><label class="text-xs font-semibold">Tracking Number (อัตโนมัติ)</label><input type="text" id="p-track" value="${autoTrack}" readonly class="w-full px-3 py-2 border rounded-lg bg-slate-100 font-bold text-blue-900"></div>
                <div><label class="text-xs font-semibold">ผู้ส่ง (ลูกค้า)</label>
                    <select id="p-cus" class="w-full px-3 py-2 border rounded-lg">
                        ${db.customers.map(c => `<option value="${c.Customer_ID}" ${currentUser.Ref_ID===c.Customer_ID?'selected':''}>${c.Customer_ID} - ${c.Name}</option>`).join('')}
                    </select>
                </div>
            </div>
            <div class="grid grid-cols-2 gap-3">
                <div><label class="text-xs font-semibold">สาขาต้นทาง</label>
                    <select id="p-orig" class="w-full px-3 py-2 border rounded-lg">${db.branches.map(b => `<option value="${b.Branch_ID}">${b.Branch_Name}</option>`).join('')}</select>
                </div>
                <div><label class="text-xs font-semibold">สาขาปลายทาง</label>
                    <select id="p-dest" class="w-full px-3 py-2 border rounded-lg">${db.branches.map(b => `<option value="${b.Branch_ID}">${b.Branch_Name}</option>`).join('')}</select>
                </div>
            </div>
            <div class="grid grid-cols-2 gap-3">
                <div><label class="text-xs font-semibold">ชื่อผู้รับ</label><input type="text" id="p-rname" required class="w-full px-3 py-2 border rounded-lg"></div>
                <div><label class="text-xs font-semibold">เบอร์โทรผู้รับ</label><input type="text" id="p-rphone" required class="w-full px-3 py-2 border rounded-lg"></div>
            </div>
            <div><label class="text-xs font-semibold">ที่อยู่จัดส่ง</label><textarea id="p-raddr" required rows="2" class="w-full px-3 py-2 border rounded-lg"></textarea></div>
            <div class="grid grid-cols-2 gap-3">
                <div><label class="text-xs font-semibold">น้ำหนัก (กก.)</label><input type="number" step="0.1" min="0.1" value="1.0" id="p-weight" oninput="document.getElementById('p-cost').value = Math.ceil(30 + (this.value * 15))" required class="w-full px-3 py-2 border rounded-lg"></div>
                <div><label class="text-xs font-semibold">ค่าจัดส่งคำนวณอัตโนมัติ (บาท)</label><input type="number" id="p-cost" value="45" readonly class="w-full px-3 py-2 border rounded-lg bg-emerald-50 font-bold text-emerald-800"></div>
            </div>
            <button type="submit" class="w-full bg-blue-900 text-white py-2.5 rounded-xl font-medium">บันทึกพัสดุและสร้าง Tracking Event</button>
        </form>
    `);
}

function saveNewParcel(e) {
    e.preventDefault();
    const trackNo = document.getElementById('p-track').value;
    const origId = document.getElementById('p-orig').value;
    const newParcel = {
        Tracking_Number: trackNo,
        Customer_ID: document.getElementById('p-cus').value,
        Origin_Branch_ID: origId,
        Destination_Branch_ID: document.getElementById('p-dest').value,
        Receiver_Name: document.getElementById('p-rname').value,
        Receiver_Phone: document.getElementById('p-rphone').value,
        Receiver_Address: document.getElementById('p-raddr').value,
        Weight: parseFloat(document.getElementById('p-weight').value),
        Shipping_Cost: parseFloat(document.getElementById('p-cost').value),
        Current_Status: 'Parcel Received',
        Created_At: new Date().toISOString().split('T')[0]
    };
    db.parcels.unshift(newParcel);
    
    // Business Rule: สร้าง Tracking Event เริ่มต้นอัตโนมัติ
    const brName = db.branches.find(b => b.Branch_ID === origId)?.Branch_Name || origId;
    db.trackingEvents.push({
        Tracking_Number: trackNo,
        Event_No: 1,
        Status: 'Parcel Received',
        Location: brName,
        Note: 'รับพัสดุเข้าระบบเรียบร้อย',
        Event_Time: new Date().toISOString().slice(0, 16).replace('T', ' ')
    });
    saveDB(); closeModal(); renderParcels(document.getElementById('main-content'));
}

function openUpdateStatusModal(trackNo) {
    const p = db.parcels.find(x => x.Tracking_Number === trackNo);
    const statuses = ['Parcel Received','Sorting','In Transit','Arrived at Branch','Out for Delivery','Delivered','Delivery Failed','Returned'];
    openModal('อัปเดตสถานะพัสดุ: ' + trackNo, `
        <form onsubmit="submitStatusUpdate(event, '${trackNo}')" class="space-y-4">
            <div><label class="text-xs font-semibold">เลือกสถานะใหม่</label>
                <select id="upd-status" class="w-full px-3 py-2 border rounded-lg">
                    ${statuses.map(s => `<option value="${s}" ${p.Current_Status===s?'selected':''}>${s}</option>`).join('')}
                </select>
            </div>
            <div><label class="text-xs font-semibold">สถานที่ปัจจุบัน / สาขา</label><input type="text" id="upd-loc" required value="ศูนย์คัดแยกและกระจายสินค้า" class="w-full px-3 py-2 border rounded-lg"></div>
            <div><label class="text-xs font-semibold">หมายเหตุ / เหตุผล (กรณีจัดส่งไม่สำเร็จ)</label><input type="text" id="upd-note" required value="ดำเนินการอัปเดตสถานะตามรอบจัดส่ง" class="w-full px-3 py-2 border rounded-lg"></div>
            <button type="submit" class="w-full bg-emerald-600 text-white py-2.5 rounded-xl font-medium">ยืนยันเปลี่ยนสถานะและบันทึกประวัติ</button>
        </form>
    `);
}

function submitStatusUpdate(e, trackNo) {
    e.preventDefault();
    const p = db.parcels.find(x => x.Tracking_Number === trackNo);
    const newStatus = document.getElementById('upd-status').value;
    p.Current_Status = newStatus;

    // Business Rule: ทุกครั้งที่เปลี่ยนสถานะ ต้องสร้าง Tracking Event ใหม่ (Weak Entity Event_No + 1)
    const prevEvents = db.trackingEvents.filter(ev => ev.Tracking_Number === trackNo);
    const nextEventNo = prevEvents.length > 0 ? Math.max(...prevEvents.map(x => x.Event_No)) + 1 : 1;

    db.trackingEvents.push({
        Tracking_Number: trackNo,
        Event_No: nextEventNo,
        Status: newStatus,
        Location: document.getElementById('upd-loc').value,
        Note: document.getElementById('upd-note').value,
        Event_Time: new Date().toISOString().slice(0, 16).replace('T', ' ')
    });

    saveDB(); closeModal(); navigateTo(currentPage);
}

function printReceipt(trackNo) {
    const p = db.parcels.find(x => x.Tracking_Number === trackNo);
    const sender = db.customers.find(c => c.Customer_ID === p.Customer_ID);
    openModal('ใบรับฝากส่งพัสดุ (Parcel Waybill)', `
        <div id="print-area" class="border-2 border-slate-800 p-6 rounded-xl space-y-4">
            <div class="flex justify-between items-center border-b-2 border-slate-800 pb-3">
                <div><h2 class="text-xl font-bold">PARCEL LOGISTICS</h2><p class="text-xs">ใบรับฝากส่งพัสดุ (Official Receipt)</p></div>
                <div class="text-right"><p class="text-lg font-mono font-bold">${p.Tracking_Number}</p><p class="text-xs">วันที่: ${p.Created_At}</p></div>
            </div>
            <div class="grid grid-cols-2 gap-4 text-sm border-b pb-3">
                <div><p class="font-bold text-slate-500 text-xs">ผู้ส่ง (SENDER)</p><p class="font-semibold">${sender?.Name || p.Customer_ID}</p><p>โทร: ${sender?.Phone || '-'}</p></div>
                <div><p class="font-bold text-slate-500 text-xs">ผู้รับ (RECEIVER)</p><p class="font-semibold">${p.Receiver_Name}</p><p>โทร: ${p.Receiver_Phone}</p><p class="text-xs mt-1">${p.Receiver_Address}</p></div>
            </div>
            <div class="flex justify-between text-sm font-semibold">
                <span>เส้นทาง: ${p.Origin_Branch_ID} → ${p.Destination_Branch_ID}</span>
                <span>น้ำหนัก: ${p.Weight} กก.</span>
                <span>ค่าจัดส่ง: ฿${p.Shipping_Cost}.00</span>
            </div>
        </div>
        <button onclick="window.print()" class="mt-4 w-full bg-blue-900 text-white py-2.5 rounded-xl font-medium no-print">สั่งพิมพ์ใบเสร็จ (Print)</button>
    `);
}

// ==================== 4. PARCEL TRACKING PAGE ====================
function renderTrackingPage(container, query = 'TH20260001') {
    const p = db.parcels.find(x => x.Tracking_Number === query.toUpperCase());
    const events = p ? db.trackingEvents.filter(e => e.Tracking_Number === p.Tracking_Number).sort((a,b) => b.Event_No - a.Event_No) : [];

    container.innerHTML = `
        <div class="max-w-3xl mx-auto space-y-6">
            <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 class="font-bold text-slate-800 mb-3">ค้นหาและติดตามสถานะพัสดุ</h3>
                <div class="flex gap-2">
                    <input type="text" id="in-app-track" value="${query}" class="flex-1 px-4 py-2.5 border border-slate-300 rounded-xl uppercase" placeholder="กรอกเลข Tracking Number...">
                    <button onclick="renderTrackingPage(document.getElementById('main-content'), document.getElementById('in-app-track').value.trim())" class="bg-blue-900 text-white px-6 py-2.5 rounded-xl font-medium">ติดตามพัสดุ</button>
                </div>
            </div>

            ${!p ? `<div class="bg-white p-8 rounded-2xl text-center text-rose-600 font-medium">ไม่พบข้อมูลพัสดุหมายเลข ${query}</div>` : `
                <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                    <div class="flex flex-wrap justify-between items-center border-b pb-4 mb-4 gap-2">
                        <div>
                            <span class="text-xs text-slate-500">หมายเลขพัสดุ</span>
                            <h2 class="text-2xl font-bold text-blue-900">${p.Tracking_Number}</h2>
                        </div>
                        <span class="px-3.5 py-1.5 rounded-full text-sm font-bold ${STATUS_BADGES[p.Current_Status]}">${p.Current_Status}</span>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm bg-slate-50 p-4 rounded-xl mb-6">
                        <div><span class="text-slate-500 text-xs block">ผู้รับปลายทาง</span><strong>${p.Receiver_Name}</strong> (${p.Receiver_Phone})</div>
                        <div><span class="text-slate-500 text-xs block">สาขาต้นทาง → ปลายทาง</span><strong>${p.Origin_Branch_ID} → ${p.Destination_Branch_ID}</strong></div>
                        <div><span class="text-slate-500 text-xs block">น้ำหนัก / ค่าจัดส่ง</span><strong>${p.Weight} กก. / ฿${p.Shipping_Cost}</strong></div>
                    </div>
                    <h4 class="font-bold text-slate-800 mb-4">ไทม์ไลน์การเดินทางของพัสดุ (Tracking Timeline)</h4>
                    <div class="relative timeline-line space-y-5 pl-2">
                        ${events.map((ev, i) => `
                            <div class="relative flex items-start gap-4 pl-6">
                                <div class="absolute left-0 w-4 h-4 rounded-full mt-1 ${i===0 ? 'bg-emerald-500 ring-4 ring-emerald-100' : 'bg-blue-800'}"></div>
                                <div class="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex-1">
                                    <div class="flex justify-between text-xs mb-1">
                                        <span class="font-bold text-slate-900">Event #${ev.Event_No}: ${ev.Status}</span>
                                        <span class="text-slate-500">${ev.Event_Time}</span>
                                    </div>
                                    <p class="text-sm text-slate-700">${ev.Location}</p>
                                    <p class="text-xs text-slate-500 mt-0.5">${ev.Note}</p>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `}
        </div>
    `;
}

// ==================== 5-8. EMPLOYEES, DRIVERS, VEHICLES, BRANCHES ====================
function renderEmployees(container) {
    container.innerHTML = renderSimpleTable('ข้อมูลพนักงาน (Employees)', ['รหัสพนักงาน', 'ชื่อ-นามสกุล', 'ตำแหน่ง', 'สาขา', 'เบอร์โทร'],
        db.employees.map(e => [e.Employee_ID, e.Name, e.Position, e.Branch_ID, e.Phone]), 'addEmployee()');
}
function addEmployee() {
    const name = prompt('กรอกชื่อพนักงานใหม่:');
    if (!name) return;
    db.employees.push({ Employee_ID: 'EMP00' + (db.employees.length+1), Branch_ID: 'BR01', Name: name, Position: 'Sorting Staff', Phone: '089-999-9999' });
    saveDB(); renderEmployees(document.getElementById('main-content'));
}

function renderDrivers(container) {
    container.innerHTML = `
        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div class="flex justify-between items-center mb-4">
                <h3 class="font-bold">รายชื่อพนักงานขับรถ (Drivers)</h3>
                <button onclick="addDriver()" class="bg-blue-900 text-white px-4 py-2 rounded-xl text-sm">+ เพิ่มคนขับรถ</button>
            </div>
            <table class="w-full text-sm text-left">
                <thead class="bg-slate-50 border-b"><tr><th class="p-3">รหัส</th><th class="p-3">ชื่อคนขับ</th><th class="p-3">เลขใบขับขี่</th><th class="p-3">เบอร์โทร</th><th class="p-3">สถานะ</th><th class="p-3">เปลี่ยนสถานะ</th></tr></thead>
                <tbody class="divide-y">
                    ${db.drivers.map(d => `
                        <tr>
                            <td class="p-3 font-bold">${d.Driver_ID}</td><td class="p-3">${d.Name}</td><td class="p-3">${d.License_Number}</td><td class="p-3">${d.Phone}</td>
                            <td class="p-3"><span class="px-2.5 py-1 rounded-full text-xs font-semibold ${d.Driver_Status==='Available'?'bg-emerald-100 text-emerald-700':'bg-amber-100 text-amber-800'}">${d.Driver_Status}</span></td>
                            <td class="p-3"><button onclick="toggleDriverStatus('${d.Driver_ID}')" class="text-xs text-blue-700 underline">สลับสถานะ</button></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}
function addDriver() {
    const name = prompt('ชื่อพนักงานขับรถ:');
    if (!name) return;
    db.drivers.push({ Driver_ID: 'DRV00' + (db.drivers.length+1), Name: name, Phone: '082-000-0000', License_Number: 'ท.2-99999', Driver_Status: 'Available' });
    saveDB(); renderDrivers(document.getElementById('main-content'));
}
function toggleDriverStatus(id) {
    const d = db.drivers.find(x => x.Driver_ID === id);
    d.Driver_Status = d.Driver_Status === 'Available' ? 'On Duty' : 'Available';
    saveDB(); renderDrivers(document.getElementById('main-content'));
}

function renderVehicles(container) {
    container.innerHTML = `
        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div class="flex justify-between items-center mb-4">
                <h3 class="font-bold">ข้อมูลรถขนส่ง (Vehicles)</h3>
                <button onclick="addVehicle()" class="bg-blue-900 text-white px-4 py-2 rounded-xl text-sm">+ เพิ่มรถขนส่ง</button>
            </div>
            <table class="w-full text-sm text-left">
                <thead class="bg-slate-50 border-b"><tr><th class="p-3">รหัสรถ</th><th class="p-3">ทะเบียนรถ</th><th class="p-3">ประเภทรถ</th><th class="p-3">ยี่ห้อ</th><th class="p-3">น้ำหนักบรรทุก (กก.)</th><th class="p-3">สถานะรถ</th><th class="p-3">จัดการ</th></tr></thead>
                <tbody class="divide-y">
                    ${db.vehicles.map(v => `
                        <tr>
                            <td class="p-3 font-bold">${v.Vehicle_ID}</td><td class="p-3 font-semibold text-blue-900">${v.License_Plate}</td><td class="p-3">${v.Vehicle_Type}</td><td class="p-3">${v.Brand}</td><td class="p-3">${v.Capacity}</td>
                            <td class="p-3"><span class="px-2.5 py-1 rounded-full text-xs font-semibold ${v.Vehicle_Status==='Available'?'bg-emerald-100 text-emerald-700':(v.Vehicle_Status==='Maintenance'?'bg-rose-100 text-rose-700':'bg-amber-100 text-amber-800')}">${v.Vehicle_Status}</span></td>
                            <td class="p-3"><button onclick="cycleVehicleStatus('${v.Vehicle_ID}')" class="text-xs text-blue-700 underline">เปลี่ยนสถานะ</button></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}
function addVehicle() {
    const plate = prompt('เลขทะเบียนรถ:');
    if (!plate) return;
    db.vehicles.push({ Vehicle_ID: 'VEH00' + (db.vehicles.length+1), License_Plate: plate, Vehicle_Type: 'รถกระบะตู้ทึบ', Brand: 'Isuzu D-Max', Capacity: 1000, Vehicle_Status: 'Available' });
    saveDB(); renderVehicles(document.getElementById('main-content'));
}
function cycleVehicleStatus(id) {
    const v = db.vehicles.find(x => x.Vehicle_ID === id);
    const states = ['Available', 'In Use', 'Maintenance'];
    v.Vehicle_Status = states[(states.indexOf(v.Vehicle_Status) + 1) % states.length];
    saveDB(); renderVehicles(document.getElementById('main-content'));
}

function renderBranches(container) {
    container.innerHTML = renderSimpleTable('ข้อมูลสาขา (Branches)', ['รหัสสาขา', 'ชื่อสาขา', 'จังหวัด', 'ที่อยู่', 'เบอร์โทร'],
        db.branches.map(b => [b.Branch_ID, b.Branch_Name, b.Province, b.Address, b.Phone]), 'addBranch()');
}
function addBranch() {
    const name = prompt('ชื่อสาขาใหม่:');
    if (!name) return;
    db.branches.push({ Branch_ID: 'BR0' + (db.branches.length+1), Branch_Name: name, Province: 'ชลบุรี', Address: 'อ.เมือง จ.ชลบุรี', Phone: '038-444-4004' });
    saveDB(); renderBranches(document.getElementById('main-content'));
}

// ==================== 9-10. DELIVERY MANAGEMENT & ROUTES ====================
function renderDeliveries(container) {
    const availDrivers = db.drivers.filter(d => d.Driver_Status === 'Available');
    const availVehicles = db.vehicles.filter(v => v.Vehicle_Status === 'Available');

    container.innerHTML = `
        <div class="space-y-6">
            ${currentUser.Role !== 'DRIVER' ? `
            <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 class="font-bold text-slate-800 mb-4">สร้างเที่ยวจัดส่งและมอบหมายงาน (Dispatch Assignment)</h3>
                <form onsubmit="createDeliveryRoute(event)" class="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label class="text-xs font-semibold">คนขับรถ (เฉพาะสถานะ Available)</label>
                        <select id="rt-driver" required class="w-full px-3 py-2 border rounded-xl text-sm">
                            ${availDrivers.map(d => `<option value="${d.Driver_ID}">${d.Name} (${d.Driver_ID})</option>`).join('')}
                        </select>
                    </div>
                    <div>
                        <label class="text-xs font-semibold">รถขนส่ง (ป้องกันรถซ่อม/ไม่ว่าง)</label>
                        <select id="rt-vehicle" required class="w-full px-3 py-2 border rounded-xl text-sm">
                            ${availVehicles.map(v => `<option value="${v.Vehicle_ID}">${v.License_Plate} - ${v.Vehicle_Type}</option>`).join('')}
                        </select>
                    </div>
                    <div>
                        <label class="text-xs font-semibold">สาขาที่รับผิดชอบ</label>
                        <select id="rt-branch" class="w-full px-3 py-2 border rounded-xl text-sm">
                            ${db.branches.map(b => `<option value="${b.Branch_ID}">${b.Branch_Name}</option>`).join('')}
                        </select>
                    </div>
                    <div>
                        <label class="text-xs font-semibold">วันที่จัดส่ง</label>
                        <input type="date" id="rt-date" value="2026-12-03" required class="w-full px-3 py-2 border rounded-xl text-sm">
                    </div>
                    <div class="md:col-span-3">
                        <label class="text-xs font-semibold">เลือกพัสดุขึ้นรถ (กด Ctrl ค้างเพื่อเลือกหลายชิ้น)</label>
                        <select id="rt-parcels" multiple required class="w-full px-3 py-2 border rounded-xl text-sm h-24">
                            ${db.parcels.filter(p => !['Delivered', 'Returned'].includes(p.Current_Status)).map(p => `<option value="${p.Tracking_Number}">${p.Tracking_Number} - ผู้รับ: ${p.Receiver_Name} (${p.Current_Status})</option>`).join('')}
                        </select>
                    </div>
                    <div class="flex items-end">
                        <button type="submit" class="w-full bg-blue-900 hover:bg-blue-800 text-white py-3 rounded-xl font-medium text-sm">ยืนยันมอบหมายเที่ยวรถ</button>
                    </div>
                </form>
            </div>
            ` : ''}

            <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 class="font-bold text-slate-800 mb-4">รายการเที่ยวจัดส่ง (Delivery Routes & Assigned Parcels)</h3>
                <div class="space-y-4">
                    ${db.routes.map(r => {
                        const drv = db.drivers.find(d => d.Driver_ID === r.Driver_ID)?.Name || r.Driver_ID;
                        const veh = db.vehicles.find(v => v.Vehicle_ID === r.Vehicle_ID)?.License_Plate || r.Vehicle_ID;
                        return `
                            <div class="border border-slate-200 rounded-xl p-4">
                                <div class="flex flex-wrap justify-between items-center gap-2 border-b pb-3 mb-3">
                                    <div>
                                        <span class="font-bold text-blue-900">${r.Route_ID}</span>
                                        <span class="text-xs text-slate-500 ml-2">วันที่: ${r.Route_Date} | คนขับ: <strong>${drv}</strong> | รถ: <strong>${veh}</strong></span>
                                    </div>
                                    <span class="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800">${r.Route_Status}</span>
                                </div>
                                <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
                                    ${r.Parcels.map(tNo => {
                                        const p = db.parcels.find(x => x.Tracking_Number === tNo);
                                        if (!p) return '';
                                        return `
                                            <div class="bg-slate-50 p-3 rounded-lg flex justify-between items-center text-xs">
                                                <div>
                                                    <strong class="text-slate-900">${p.Tracking_Number}</strong> - ${p.Receiver_Name}<br>
                                                    <span class="text-slate-500">${p.Receiver_Address}</span>
                                                </div>
                                                <button onclick="openUpdateStatusModal('${p.Tracking_Number}')" class="bg-emerald-600 text-white px-2.5 py-1.5 rounded-lg font-medium hover:bg-emerald-700">อัปเดตส่ง</button>
                                            </div>
                                        `;
                                    }).join('')}
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        </div>
    `;
}

function createDeliveryRoute(e) {
    e.preventDefault();
    const drvId = document.getElementById('rt-driver').value;
    const vehId = document.getElementById('rt-vehicle').value;
    const selectedParcels = Array.from(document.getElementById('rt-parcels').selectedOptions).map(o => o.value);
    if (selectedParcels.length === 0) return alert('กรุณาเลือกพัสดุอย่างน้อย 1 รายการ');

    // Business Rule: อัปเดตสถานะรถและคนขับเป็นกำลังปฏิบัติงาน เพื่อป้องกันการจองซ้ำ
    db.drivers.find(d => d.Driver_ID === drvId).Driver_Status = 'On Duty';
    db.vehicles.find(v => v.Vehicle_ID === vehId).Vehicle_Status = 'In Use';

    db.routes.unshift({
        Route_ID: 'RT-' + Date.now().toString().slice(-6),
        Driver_ID: drvId,
        Vehicle_ID: vehId,
        Branch_ID: document.getElementById('rt-branch').value,
        Route_Date: document.getElementById('rt-date').value,
        Route_Status: 'In Progress',
        Parcels: selectedParcels
    });

    saveDB();
    alert('สร้างเที่ยวจัดส่งและมอบหมายงานเรียบร้อย!');
    renderDeliveries(document.getElementById('main-content'));
}

function renderRoutes(container) {
    renderDeliveries(container);
}

// ==================== 11. TRACKING HISTORY ====================
function renderHistory(container) {
    const sorted = [...db.trackingEvents].reverse();
    container.innerHTML = renderSimpleTable('ประวัติเหตุการณ์ติดตามพัสดุทั้งหมด (TRACKING_EVENT - Weak Entity)',
        ['Tracking No.', 'Event No.', 'สถานะ (Status)', 'สถานที่ (Location)', 'รายละเอียด', 'วัน-เวลา'],
        sorted.map(e => [e.Tracking_Number, '#' + e.Event_No, e.Status, e.Location, e.Note, e.Event_Time])
    );
}

// ==================== 12. REPORTS & ANALYTICS ====================
function renderReports(container) {
    const totalRev = db.parcels.reduce((sum, p) => sum + p.Shipping_Cost, 0);
    container.innerHTML = `
        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
            <div class="flex flex-wrap justify-between items-center gap-3">
                <div>
                    <h3 class="text-lg font-bold text-slate-900">รายงานสรุปผลการดำเนินงาน (Logistics Summary Report)</h3>
                    <p class="text-xs text-slate-500">รายได้ค่าจัดส่งรวมทั้งหมด: <strong class="text-emerald-700 text-sm">฿${totalRev.toLocaleString()}.00</strong> จากพัสดุ ${db.parcels.length} รายการ</p>
                </div>
                <div class="flex gap-2">
                    <button onclick="exportParcelsCSV()" class="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2">
                        <i data-lucide="download" class="w-4 h-4"></i> ส่งออกไฟล์ CSV
                    </button>
                    <button onclick="window.print()" class="bg-blue-900 hover:bg-blue-800 text-white px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2">
                        <i data-lucide="printer" class="w-4 h-4"></i> พิมพ์รายงาน
                    </button>
                </div>
            </div>

            <div id="print-area" class="overflow-x-auto">
                <table class="w-full text-sm text-left border">
                    <thead class="bg-slate-100 border-b">
                        <tr><th class="p-3">สาขา</th><th class="p-3">จำนวนพัสดุขาออก</th><th class="p-3">จัดส่งสำเร็จ</th><th class="p-3">รายได้รวม (บาท)</th></tr>
                    </thead>
                    <tbody class="divide-y">
                        ${db.branches.map(b => {
                            const bParcels = db.parcels.filter(p => p.Origin_Branch_ID === b.Branch_ID);
                            const bDeliv = bParcels.filter(p => p.Current_Status === 'Delivered').length;
                            const bSum = bParcels.reduce((s, p) => s + p.Shipping_Cost, 0);
                            return `<tr><td class="p-3 font-semibold">${b.Branch_Name}</td><td class="p-3">${bParcels.length} ชิ้น</td><td class="p-3 text-emerald-700 font-bold">${bDeliv} ชิ้น</td><td class="p-3">฿${bSum.toLocaleString()}</td></tr>`;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
    lucide.createIcons();
}

function exportParcelsCSV() {
    const headers = ['Tracking_Number,Customer_ID,Origin,Destination,Receiver_Name,Weight,Shipping_Cost,Current_Status,Created_At'];
    const rows = db.parcels.map(p => `${p.Tracking_Number},${p.Customer_ID},${p.Origin_Branch_ID},${p.Destination_Branch_ID},"${p.Receiver_Name}",${p.Weight},${p.Shipping_Cost},${p.Current_Status},${p.Created_At}`);
    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + [headers, ...rows].join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", "parcel_report_2026.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// ==================== 13-14. USERS & SETTINGS ====================
function renderUsers(container) {
    container.innerHTML = renderSimpleTable('จัดการบัญชีผู้ใช้งานและสิทธิ์ (User Management & RBAC)',
        ['User ID', 'Username', 'ชื่อ-นามสกุล', 'บทบาท (Role)', 'รหัสอ้างอิง'],
        db.users.map(u => [u.User_ID, u.Username, u.Full_Name, u.Role, u.Ref_ID])
    );
}

function renderSettings(container) {
    container.innerHTML = `
        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 max-w-xl space-y-4">
            <h3 class="font-bold text-slate-800">ตั้งค่าระบบและฐานข้อมูล (System Settings)</h3>
            <p class="text-sm text-slate-600">หากต้องการล้างข้อมูลที่ทดลองแก้ไขทั้งหมดให้กลับไปเป็นค่าเริ่มต้น (Demo Data 20 รายการ) สามารถกดปุ่มด้านล่างได้ทันที</p>
            <button onclick="localStorage.removeItem('${STORAGE_KEY}'); location.reload();" class="bg-rose-600 hover:bg-rose-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium">
                รีเซ็ตข้อมูลตัวอย่างกลับเป็นค่าเริ่มต้น (Reset Demo Data)
            </button>
        </div>
    `;
}

// ==================== SHARED HELPERS ====================
function renderSimpleTable(title, headers, rows, addFn = null) {
    return `
        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div class="flex justify-between items-center mb-4">
                <h3 class="font-bold text-slate-800">${title}</h3>
                ${addFn ? `<button onclick="${addFn}" class="bg-blue-900 text-white px-4 py-2 rounded-xl text-sm">+ เพิ่มข้อมูล</button>` : ''}
            </div>
            <div class="overflow-x-auto">
                <table class="w-full text-sm text-left">
                    <thead class="bg-slate-50 border-b"><tr>${headers.map(h => `<th class="p-3">${h}</th>`).join('')}</tr></thead>
                    <tbody class="divide-y">${rows.map(r => `<tr class="hover:bg-slate-50">${r.map(c => `<td class="p-3">${c}</td>`).join('')}</tr>`).join('')}</tbody>
                </table>
            </div>
        </div>
    `;
}

function openModal(title, html) {
    document.getElementById('modal-title').innerText = title;
    document.getElementById('modal-body').innerHTML = html;
    document.getElementById('app-modal').classList.remove('hidden');
}

function closeModal() {
    document.getElementById('app-modal').classList.add('hidden');
}