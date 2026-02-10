/**
 * ============================================
 * ADMIN UMKM - Professional Business Management
 * React-like Architecture with Vanilla JavaScript
 * ============================================
 */

// ============================================
// SECTION 1: STATE MANAGEMENT
// ============================================

const DEFAULT_SETTINGS = {
    businessName: 'Toko Saya',
    businessAddress: 'Alamat Toko',
    businessPhone: '08123456789'
};

const AppState = {
    isLoggedIn: false,
    currentUser: null,
    currentPage: 'dashboard',
    products: [],
    transactions: [],
    expenses: [],
    debts: [],
    cart: [],
    availableUsers: [], // User accounts for login
    userDataById: {}, // Per-user data buckets
    settings: { ...DEFAULT_SETTINGS },
    editingProduct: null,
    editingExpense: null,
    editingDebt: null,
    transactionTab: 'products',
    transactionSearch: '',
    reportFilter: 'today'
};

// Navigation config
const NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'products', label: 'Produk', icon: '📦' },
    { id: 'transactions', label: 'Transaksi', icon: '🛒' },
    { id: 'expenses', label: 'Pengeluaran', icon: '💸' },
    { id: 'reports', label: 'Laporan', icon: '📈' },
    { id: 'debts', label: 'Hutang', icon: '📋' },
    { id: 'profile', label: 'Profil', icon: '⚙️' }
];

// ============================================
// SECTION 2: UTILITY FUNCTIONS
// ============================================

const Utils = {
    formatCurrency(amount) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    },

    formatDate(dateStr) {
        const date = new Date(dateStr);
        return new Intl.DateTimeFormat('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        }).format(date);
    },

    formatDateTime(dateStr) {
        const date = new Date(dateStr);
        return new Intl.DateTimeFormat('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    },

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    generateInvoiceNumber() {
        const date = new Date();
        const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        return `INV-${dateStr}-${random}`;
    },

    getTodayDate() {
        return new Date().toISOString().slice(0, 10);
    },

    isToday(dateStr) {
        return dateStr === this.getTodayDate();
    },

    isThisWeek(dateStr) {
        const date = new Date(dateStr);
        const today = new Date();
        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() - today.getDay());
        weekStart.setHours(0, 0, 0, 0);
        return date >= weekStart;
    },

    isThisMonth(dateStr) {
        const date = new Date(dateStr);
        const today = new Date();
        return date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
    },

    getStockStatus(stock) {
        if (stock <= 0) return { label: 'Habis', class: 'stock-habis', badge: 'badge-danger' };
        if (stock <= 5) return { label: 'Menipis', class: 'stock-menipis', badge: 'badge-warning' };
        return { label: 'Aman', class: 'stock-aman', badge: 'badge-success' };
    }
};

// ============================================
// SECTION 3: STORAGE FUNCTIONS
// ============================================

function getDefaultSettings() {
    return { ...DEFAULT_SETTINGS };
}

function normalizeProducts(products) {
    const normalizeNumber = (value, fallback = 0) => {
        const num = Number(value);
        return Number.isFinite(num) ? num : fallback;
    };

    return (products || []).map(p => ({
        ...p,
        buyPrice: normalizeNumber(p.buyPrice),
        sellPrice: normalizeNumber(p.sellPrice),
        stock: normalizeNumber(p.stock)
    }));
}

function normalizeUserData(data = {}) {
    return {
        products: normalizeProducts(data.products || []),
        transactions: data.transactions || [],
        expenses: data.expenses || [],
        debts: data.debts || [],
        settings: {
            ...getDefaultSettings(),
            ...(data.settings || {})
        }
    };
}

function buildEmptyUserData(overrides = {}) {
    return {
        products: [],
        transactions: [],
        expenses: [],
        debts: [],
        settings: {
            ...getDefaultSettings(),
            ...(overrides || {})
        }
    };
}

function syncCurrentUserData() {
    if (!AppState.currentUser) return;
    const userId = AppState.currentUser.id || AppState.currentUser.username;
    if (!userId) return;

    AppState.userDataById[userId] = {
        products: AppState.products,
        transactions: AppState.transactions,
        expenses: AppState.expenses,
        debts: AppState.debts,
        settings: { ...AppState.settings }
    };
}

function loadUserDataForUser(user) {
    const userId = user?.id || user?.username;
    if (!userId) return;

    const stored = AppState.userDataById[userId];
    if (stored) {
        const normalized = normalizeUserData(stored);
        AppState.userDataById[userId] = normalized;
        AppState.products = normalized.products;
        AppState.transactions = normalized.transactions;
        AppState.expenses = normalized.expenses;
        AppState.debts = normalized.debts;
        AppState.settings = normalized.settings;
        return;
    }

    const seedSettings = {
        businessName: user?.businessName || DEFAULT_SETTINGS.businessName,
        businessAddress: user?.businessAddress || DEFAULT_SETTINGS.businessAddress,
        businessPhone: user?.businessPhone || DEFAULT_SETTINGS.businessPhone
    };
    const empty = buildEmptyUserData(seedSettings);
    AppState.userDataById[userId] = empty;
    AppState.products = empty.products;
    AppState.transactions = empty.transactions;
    AppState.expenses = empty.expenses;
    AppState.debts = empty.debts;
    AppState.settings = empty.settings;
}

const Storage = {
    key: 'adminUMKM',
    backupKey: 'adminUMKM_backup',
    sessionKey: 'adminUMKM_session',

    buildPayload(stripImages = false) {
        const data = {
            availableUsers: AppState.availableUsers,
            userDataById: AppState.userDataById,
            // Keep a copy of current user data for backward compatibility
            products: AppState.products,
            transactions: AppState.transactions,
            expenses: AppState.expenses,
            debts: AppState.debts,
            settings: AppState.settings
        };

        if (stripImages) {
            data.products = (data.products || []).map(p => ({
                ...p,
                image: p.image && p.image.startsWith('data:') ? null : p.image
            }));

            if (data.userDataById) {
                const sanitized = {};
                Object.entries(data.userDataById).forEach(([id, userData]) => {
                    sanitized[id] = {
                        ...userData,
                        products: (userData.products || []).map(p => ({
                            ...p,
                            image: p.image && p.image.startsWith('data:') ? null : p.image
                        }))
                    };
                });
                data.userDataById = sanitized;
            }
        }

        return data;
    },

    safeParse(raw) {
        if (!raw) return null;
        try {
            return JSON.parse(raw);
        } catch (err) {
            console.warn('Gagal membaca data tersimpan', err);
            return null;
        }
    },

    save() {
        syncCurrentUserData();
        const payload = JSON.stringify(this.buildPayload(false));

        try {
            localStorage.setItem(this.key, payload);
            localStorage.setItem(this.backupKey, payload);
        } catch (err) {
            const fallbackPayload = JSON.stringify(this.buildPayload(true));
            try {
                localStorage.setItem(this.key, fallbackPayload);
                localStorage.setItem(this.backupKey, fallbackPayload);
                showToast('Penyimpanan penuh. Foto produk disimpan tanpa gambar.', 'warning');
            } catch (innerErr) {
                console.error('Gagal menyimpan data', innerErr);
            }
        }

        try {
            if (AppState.isLoggedIn && AppState.currentUser) {
                localStorage.setItem(this.sessionKey, JSON.stringify(AppState.currentUser));
            } else {
                localStorage.removeItem(this.sessionKey);
            }
        } catch (err) {
            console.error('Gagal menyimpan sesi', err);
        }
    },

    load() {
        const parsed = this.safeParse(localStorage.getItem(this.key))
            || this.safeParse(localStorage.getItem(this.backupKey));
        const session = this.safeParse(localStorage.getItem(this.sessionKey));

        if (parsed) {
            AppState.availableUsers = parsed.availableUsers || [];
            const rawUserData = parsed.userDataById || {};
            const normalizedById = {};
            Object.entries(rawUserData).forEach(([id, data]) => {
                normalizedById[id] = normalizeUserData(data);
            });
            AppState.userDataById = normalizedById;

            const legacyHasData = !!(parsed.products || parsed.transactions || parsed.expenses || parsed.debts || parsed.settings);
            const hasUserBuckets = Object.keys(AppState.userDataById).length > 0;
            if (!hasUserBuckets && legacyHasData) {
                const legacyData = normalizeUserData({
                    products: parsed.products || [],
                    transactions: parsed.transactions || [],
                    expenses: parsed.expenses || [],
                    debts: parsed.debts || [],
                    settings: parsed.settings || {}
                });
                const targetUser = session || AppState.availableUsers[0];
                if (targetUser) {
                    const targetId = targetUser.id || targetUser.username;
                    if (targetId) {
                        AppState.userDataById[targetId] = legacyData;
                    }
                }
            }
        }

        if (session) {
            AppState.currentUser = session;
            AppState.isLoggedIn = true;
            loadUserDataForUser(AppState.currentUser);
        } else {
            AppState.currentUser = null;
            AppState.isLoggedIn = false;
            AppState.products = [];
            AppState.transactions = [];
            AppState.expenses = [];
            AppState.debts = [];
            AppState.settings = getDefaultSettings();
        }
    }
};

// ============================================
// SECTION 4: STATE UPDATE & RENDER
// ============================================

function setState(updates) {
    Object.assign(AppState, updates);
    render();
}

function navigate(page) {
    if (!AppState.isLoggedIn) {
        AppState.currentPage = 'auth';
        render();
        return;
    }
    AppState.currentPage = page;
    AppState.cart = [];
    AppState.editingProduct = null;
    AppState.editingExpense = null;
    AppState.editingDebt = null;
    AppState.transactionTab = 'products';
    render();
    updatePageTitle();
    closeSidebar();
}

function render() {
    const app = document.getElementById('app');
    const sidebar = document.getElementById('sidebar');
    const bottomNav = document.getElementById('bottom-nav');
    const topHeader = document.querySelector('.top-header');

    if (!AppState.isLoggedIn) {
        if (sidebar) sidebar.style.display = 'none';
        if (bottomNav) bottomNav.style.display = 'none';
        if (topHeader) topHeader.style.display = 'none';
        document.body.classList.add('auth-mode');
        app.innerHTML = AuthPage();
        return;
    }

    if (sidebar) sidebar.style.display = '';
    if (bottomNav) bottomNav.style.display = '';
    if (topHeader) topHeader.style.display = '';
    document.body.classList.remove('auth-mode');

    let content = '';

    switch (AppState.currentPage) {
        case 'dashboard':
            content = DashboardPage();
            break;
        case 'products':
            content = ProductsPage();
            break;
        case 'transactions':
            content = TransactionsPage();
            break;
        case 'expenses':
            content = ExpensesPage();
            break;
        case 'reports':
            content = ReportsPage();
            break;
        case 'debts':
            content = DebtsPage();
            break;
        case 'profile':
            content = ProfilePage();
            break;
        default:
            content = DashboardPage();
    }

    app.innerHTML = content;
    renderNavigation();
    updateBusinessInfo();
}

function updateBusinessInfo() {
    const businessNameEl = document.getElementById('business-name');
    if (businessNameEl) businessNameEl.textContent = AppState.settings.businessName;
}

function renderNavigation() {
    const sidebarNav = document.getElementById('sidebar-nav');
    const bottomNav = document.getElementById('bottom-nav');

    const sidebarItems = NAV_ITEMS.map(item => `
        <div class="nav-item ${AppState.currentPage === item.id ? 'active' : ''}" 
             onclick="navigate('${item.id}')">
            <span class="nav-item-icon">${item.icon}</span>
            <span>${item.label}</span>
        </div>
    `).join('');

    const bottomItems = NAV_ITEMS.slice(0, 5).map(item => `
        <div class="bottom-nav-item ${AppState.currentPage === item.id ? 'active' : ''}"
             onclick="navigate('${item.id}')">
            <span class="icon">${item.icon}</span>
            <span>${item.label}</span>
        </div>
    `).join('');

    sidebarNav.innerHTML = sidebarItems;
    bottomNav.innerHTML = bottomItems;

    // Add logout button if not already there
    const sidebarFooter = document.querySelector('.sidebar-footer');
    if (sidebarFooter && !document.getElementById('logout-container')) {
        const logoutBtn = `
            <div class="sidebar-logout" id="logout-container">
                <button class="btn-logout" onclick="logout()">
                    <span>🚪</span>
                    <span>Keluar</span>
                </button>
            </div>
        `;
        sidebarFooter.insertAdjacentHTML('beforeend', logoutBtn);
    }
}

function updatePageTitle() {
    const titleEl = document.getElementById('page-title');
    const navItem = NAV_ITEMS.find(n => n.id === AppState.currentPage);
    titleEl.textContent = navItem ? navItem.label : 'Dashboard';
}

function updateCurrentDate() {
    const dateEl = document.getElementById('current-date');
    if (!dateEl) return;
    dateEl.textContent = Utils.formatDate(new Date().toISOString());
}

// ============================================
// SECTION 4.5: UI HELPERS
// ============================================

let toastTimer = null;

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');
    if (!toast || !toastMessage) return;

    toastMessage.textContent = message;
    toast.classList.remove('success', 'error', 'warning');
    if (type) toast.classList.add(type);
    toast.classList.add('active');

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove('active');
    }, 2500);
}

function showModal(title, content) {
    const overlay = document.getElementById('modal-overlay');
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-body');
    if (!overlay || !titleEl || !bodyEl) return;

    titleEl.textContent = title || '';
    bodyEl.innerHTML = content || '';
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    const overlay = document.getElementById('modal-overlay');
    const bodyEl = document.getElementById('modal-body');
    if (!overlay) return;

    overlay.classList.remove('active');
    if (bodyEl) bodyEl.innerHTML = '';
    document.body.style.overflow = '';
}

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) return;
    sidebar.classList.toggle('active');
}

function closeSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) return;
    sidebar.classList.remove('active');
}

// ============================================
// SECTION 5.1: AUTH COMPONENT
// ============================================

let authMode = 'login'; // 'login' or 'register'

function AuthPage() {
    return `
        <div class="auth-container animate-fadeIn">
            <div class="auth-card">
                <div class="auth-header">
                    <div class="logo">
                        <span class="logo-icon">📊</span>
                        <span class="logo-text">Admin UMKM</span>
                    </div>
                    <h2>${authMode === 'login' ? 'Selamat Datang Kembali' : 'Daftar Akun Baru'}</h2>
                    <p>${authMode === 'login' ? 'Silakan masuk untuk mengelola usaha Anda' : 'Lengkapi data untuk memulai manajemen UMKM'}</p>
                </div>
                
                <form onsubmit="${authMode === 'login' ? 'handleLogin(event)' : 'handleRegister(event)'}">
                    ${authMode === 'register' ? `
                        <div class="form-group">
                            <label class="form-label">Nama Bisnis / Toko</label>
                            <input type="text" class="form-input" id="reg-business-name" placeholder="Contoh: Toko Berkah" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Alamat Lengkap</label>
                            <input type="text" class="form-input" id="reg-business-address" placeholder="Jl. Mawar No. 123" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Nomor WhatsApp</label>
                            <input type="tel" class="form-input" id="reg-business-phone" placeholder="08123456789" required>
                        </div>
                        <hr class="form-divider">
                    ` : ''}
                    
                    <div class="form-group">
                        <label class="form-label">Username</label>
                        <input type="text" class="form-input" id="auth-username" placeholder="Masukkan username" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Password</label>
                        <input type="password" class="form-input" id="auth-password" placeholder="Masukkan password" required>
                    </div>
                    
                    <button type="submit" class="btn btn-primary btn-block btn-lg mt-4">
                        ${authMode === 'login' ? 'Masuk Sekarang' : 'Daftar Akun'}
                    </button>
                </form>
                
                <div class="auth-footer">
                    <p>${authMode === 'login' ? 'Belum punya akun?' : 'Sudah punya akun?'} 
                        <a href="javascript:void(0)" onclick="toggleAuthMode()">
                            ${authMode === 'login' ? 'Daftar di sini' : 'Masuk di sini'}
                        </a>
                    </p>
                </div>
            </div>
        </div>
    `;
}

function toggleAuthMode() {
    authMode = authMode === 'login' ? 'register' : 'login';
    render();
}

function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('auth-username').value;
    const password = document.getElementById('auth-password').value;

    const user = AppState.availableUsers.find(u => u.username === username && u.password === password);

    if (user) {
        AppState.isLoggedIn = true;
        AppState.currentUser = user;
        AppState.currentPage = 'dashboard';
        loadUserDataForUser(user);

        Storage.save();
        showToast('Login berhasil! Selamat datang ' + user.username);
        render();
    } else {
        showToast('Username atau password salah', 'error');
    }
}

function handleRegister(e) {
    e.preventDefault();
    const businessName = document.getElementById('reg-business-name').value;
    const businessAddress = document.getElementById('reg-business-address').value;
    const businessPhone = document.getElementById('reg-business-phone').value;
    const username = document.getElementById('auth-username').value;
    const password = document.getElementById('auth-password').value;

    if (AppState.availableUsers.find(u => u.username === username)) {
        showToast('Username sudah digunakan', 'error');
        return;
    }

    const newUser = {
        id: Utils.generateId(),
        username,
        password,
        businessName,
        businessAddress,
        businessPhone
    };

    AppState.availableUsers.push(newUser);
    AppState.isLoggedIn = true;
    AppState.currentUser = newUser;
    AppState.currentPage = 'dashboard';

    const newUserData = buildEmptyUserData({
        businessName,
        businessAddress,
        businessPhone
    });
    AppState.userDataById[newUser.id] = newUserData;
    AppState.products = newUserData.products;
    AppState.transactions = newUserData.transactions;
    AppState.expenses = newUserData.expenses;
    AppState.debts = newUserData.debts;
    AppState.settings = newUserData.settings;
    authMode = 'login';

    Storage.save();

    showToast('Registrasi berhasil! Selamat datang ' + newUser.username);
    render();
}

function logout() {
    if (confirm('Apakah Anda yakin ingin keluar?')) {
        syncCurrentUserData();
        AppState.isLoggedIn = false;
        AppState.currentUser = null;
        authMode = 'login';
        Storage.save();
        render();
    }
}

// ============================================
// SECTION 6: DASHBOARD COMPONENT
// ============================================

function DashboardPage() {
    const today = Utils.getTodayDate();
    const todayTransactions = AppState.transactions.filter(t => t.date === today);
    const monthTransactions = AppState.transactions.filter(t => Utils.isThisMonth(t.date));
    const monthExpenses = AppState.expenses.filter(e => Utils.isThisMonth(e.date));

    const todaySales = todayTransactions.reduce((sum, t) => sum + t.total, 0);
    const monthSales = monthTransactions.reduce((sum, t) => sum + t.total, 0);
    const monthProfit = monthTransactions.reduce((sum, t) => sum + (t.profit || 0), 0);
    const monthExpenseTotal = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
    const estimatedProfit = monthProfit - monthExpenseTotal;

    const lowStockProducts = AppState.products.filter(p => p.stock <= 5);

    return `
        <div class="animate-fadeIn">
            <div class="stats-grid">
                <div class="stat-card primary">
                    <div class="stat-icon">💰</div>
                    <div class="stat-label">Penjualan Hari Ini</div>
                    <div class="stat-value">${Utils.formatCurrency(todaySales)}</div>
                    <div class="stat-change positive">📊 ${todayTransactions.length} transaksi</div>
                </div>
                <div class="stat-card success">
                    <div class="stat-icon">📈</div>
                    <div class="stat-label">Omzet Bulan Ini</div>
                    <div class="stat-value">${Utils.formatCurrency(monthSales)}</div>
                </div>
                <div class="stat-card warning">
                    <div class="stat-icon">💵</div>
                    <div class="stat-label">Estimasi Laba</div>
                    <div class="stat-value">${Utils.formatCurrency(estimatedProfit)}</div>
                </div>
                <div class="stat-card danger">
                    <div class="stat-icon">💸</div>
                    <div class="stat-label">Pengeluaran</div>
                    <div class="stat-value">${Utils.formatCurrency(monthExpenseTotal)}</div>
                </div>
            </div>

            ${lowStockProducts.length > 0 ? `
                <div class="section-header">
                    <h2 class="section-title">⚠️ Stok Menipis</h2>
                </div>
                ${lowStockProducts.map(p => {
        const status = Utils.getStockStatus(p.stock);
        return `
                        <div class="alert-card ${p.stock === 0 ? 'danger' : 'warning'}">
                            <span class="alert-icon">${p.stock === 0 ? '🚫' : '⚠️'}</span>
                            <div class="alert-content">
                                <div class="alert-title">${p.name}</div>
                                <div class="alert-text">Stok: ${p.stock} unit - ${status.label}</div>
                            </div>
                        </div>
                    `;
    }).join('')}
            ` : ''}

            <div class="section-header mt-6">
                <h2 class="section-title">📝 Transaksi Terakhir</h2>
            </div>
            <div class="card">
                <div class="card-body" style="padding: 0;">
                    ${todayTransactions.length > 0 ?
            todayTransactions.slice(0, 5).map(t => `
                            <div class="transaction-item" onclick="viewTransaction('${t.id}')">
                                <div class="transaction-icon income">🧾</div>
                                <div class="transaction-details">
                                    <div class="transaction-title">${t.invoiceNumber}</div>
                                    <div class="transaction-date">${t.paymentMethod} • ${t.items.length} item</div>
                                </div>
                                <div class="transaction-amount income">+${Utils.formatCurrency(t.total)}</div>
                            </div>
                        `).join('') :
            '<div class="empty-state"><div class="empty-state-icon">📭</div><div class="empty-state-text">Belum ada transaksi hari ini</div></div>'
        }
                </div>
            </div>

            <div class="fab-container">
                <button class="fab" onclick="navigate('transactions')" title="Transaksi Baru">+</button>
            </div>
        </div>
    `;
}

// ============================================
// SECTION 7: PRODUCTS COMPONENT
// ============================================

function ProductsPage() {
    return `
        <div class="animate-fadeIn">
            <div class="section-header">
                <h2 class="section-title">Daftar Produk</h2>
                <button class="btn btn-primary" onclick="showProductForm()">+ Tambah</button>
            </div>
            
            <div class="search-bar">
                <span class="search-icon">🔍</span>
                <input type="text" class="search-input" placeholder="Cari produk..." 
                       onkeyup="filterProducts(this.value)" id="product-search">
            </div>

            <div id="product-list">
                ${ProductList(AppState.products)}
            </div>
        </div>
    `;
}

function ProductList(products) {
    if (products.length === 0) {
        return `
            <div class="empty-state">
                <div class="empty-state-icon">📦</div>
                <div class="empty-state-title">Belum Ada Produk</div>
                <div class="empty-state-text">Tambahkan produk pertama Anda</div>
            </div>
        `;
    }

    return products.map(p => {
        const status = Utils.getStockStatus(p.stock);
        return `
            <div class="list-item">
                ${p.image ?
                `<img src="${p.image}" class="list-item-image" alt="${p.name}">` :
                `<div class="list-item-icon">📦</div>`
            }
                <div class="list-item-content">

                    <div class="list-item-title">${p.name}</div>
                    <div class="list-item-subtitle">
                        Modal: ${Utils.formatCurrency(p.buyPrice)} • Jual: ${Utils.formatCurrency(p.sellPrice)}
                    </div>
                    <div class="stock-status ${status.class}">
                        <span class="stock-dot"></span>
                        <span>Stok: ${p.stock} (${status.label})</span>
                    </div>
                </div>
                <div class="list-item-actions">
                    <button class="btn btn-secondary btn-icon" onclick="editProduct('${p.id}')">✏️</button>
                    <button class="btn btn-danger btn-icon" onclick="deleteProduct('${p.id}')">🗑️</button>
                </div>
            </div>
        `;
    }).join('');
}

function filterProducts(query) {
    const filtered = AppState.products.filter(p =>
        p.name.toLowerCase().includes(query.toLowerCase())
    );
    document.getElementById('product-list').innerHTML = ProductList(filtered);
}


function showProductForm(product = null) {
    AppState.editingProduct = product;
    const title = product ? 'Edit Produk' : 'Tambah Produk';
    const content = `
        <form onsubmit="saveProduct(event)">
            <input type="file" id="product-image-input" class="upload-input" accept="image/*" onchange="previewImage(event)">
            <label class="image-upload-area ${product?.image ? 'has-image' : ''}" for="product-image-input">
                <div class="upload-placeholder">
                    <span class="upload-icon">📷</span>
                    <span>Klik untuk upload foto</span>
                </div>
                <img id="image-preview" class="image-preview" src="${product?.image || ''}">
            </label>

            <div class="form-group">
                <label class="form-label">Nama Produk</label>
                <input type="text" class="form-input" id="product-name" 
                       value="${product?.name || ''}" required placeholder="Contoh: Kopi Gula">
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label class="form-label">Harga Modal</label>
                    <input type="number" class="form-input" id="product-buy" 
                           value="${product?.buyPrice || ''}" required placeholder="10000">
                </div>
                <div class="form-group">
                    <label class="form-label">Harga Jual</label>
                    <input type="number" class="form-input" id="product-sell" 
                           value="${product?.sellPrice || ''}" required placeholder="15000">
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Stok</label>
                <input type="number" class="form-input" id="product-stock" 
                       value="${product?.stock || 0}" required placeholder="10">
            </div>
            <div class="modal-footer" style="padding: 0; border: none; margin-top: var(--space-4);">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Batal</button>
                <button type="submit" class="btn btn-primary">Simpan</button>
            </div>
        </form>
    `;
    showModal(title, content);
}

function previewImage(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function (e) {
            const preview = document.getElementById('image-preview');
            const container = document.querySelector('.image-upload-area');
            preview.src = e.target.result;
            container.classList.add('has-image');
        };
        reader.readAsDataURL(file);
    }
}

function saveProduct(e) {
    e.preventDefault();
    const name = document.getElementById('product-name').value;
    const buyPrice = parseInt(document.getElementById('product-buy').value);
    const sellPrice = parseInt(document.getElementById('product-sell').value);
    const stock = parseInt(document.getElementById('product-stock').value);
    const imageInput = document.getElementById('product-image-input');

    // Helper to finish save
    const finishSave = (imageData) => {
        if (AppState.editingProduct) {
            const idx = AppState.products.findIndex(p => p.id === AppState.editingProduct.id);
            const currentImage = AppState.products[idx].image;
            // Use new image if selected, otherwise keep old one
            const finalImage = imageData || currentImage;

            AppState.products[idx] = {
                ...AppState.products[idx],
                name, buyPrice, sellPrice, stock,
                image: finalImage
            };
            showToast('Produk berhasil diupdate');
        } else {
            AppState.products.push({
                id: Utils.generateId(),
                name, buyPrice, sellPrice, stock,
                image: imageData
            });
            showToast('Produk berhasil ditambahkan');
        }

        Storage.save();
        closeModal();
        render();
    };

    if (imageInput.files && imageInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function (e) {
            finishSave(e.target.result);
        };
        reader.readAsDataURL(imageInput.files[0]);
    } else {
        // No new file selected
        finishSave(null);
    }
}

function editProduct(id) {
    const product = AppState.products.find(p => p.id === id);
    showProductForm(product);
}

function deleteProduct(id) {
    if (confirm('Hapus produk ini?')) {
        AppState.products = AppState.products.filter(p => p.id !== id);
        Storage.save();
        render();
        showToast('Produk dihapus', 'warning');
    }
}

// ============================================
// SECTION 8: TRANSACTIONS COMPONENT
// ============================================

function TransactionsPage() {
    return `
        <div class="animate-fadeIn">
            <div class="tabs">
                <button class="tab ${AppState.transactionTab === 'products' ? 'active' : ''}" 
                        onclick="setTransactionTab('products')">Produk</button>
                <button class="tab ${AppState.transactionTab === 'cart' ? 'active' : ''}" 
                        onclick="setTransactionTab('cart')">Keranjang</button>
                <button class="tab ${AppState.transactionTab === 'history' ? 'active' : ''}" 
                        onclick="setTransactionTab('history')">Riwayat</button>
            </div>

            ${AppState.transactionTab === 'products' ? TransactionForm() :
            AppState.transactionTab === 'cart' ? CartPage() :
                TransactionHistory()}
        </div>
    `;
}

function setTransactionTab(tab) {
    AppState.transactionTab = tab;
    render();
}

function TransactionProductGrid(products, query = '') {
    if (products.length === 0) {
        const hasQuery = query && query.trim().length > 0;
        return `
            <div class="empty-state">
                <div class="empty-state-icon">📦</div>
                <div class="empty-state-title">${hasQuery ? 'Produk tidak ditemukan' : 'Belum Ada Produk'}</div>
                <div class="empty-state-text">${hasQuery ? 'Coba kata kunci lain' : 'Tambahkan produk terlebih dahulu'}</div>
                ${hasQuery ? `
                    <button class="btn btn-secondary mt-4" onclick="clearTransactionSearch()">Hapus Pencarian</button>
                ` : `
                    <button class="btn btn-primary mt-4" onclick="showProductForm()">+ Tambah Produk</button>
                `}
            </div>
        `;
    }

    return products.map(p => {
        const inCart = AppState.cart.find(c => c.productId === p.id);
        const stockValue = Number.isFinite(Number(p.stock)) ? Number(p.stock) : 0;
        const isOutOfStock = stockValue <= 0;
        return `
            <div class="product-card ${inCart ? 'selected' : ''} ${isOutOfStock ? 'out-of-stock' : ''}" onclick="addToCart('${p.id}')">
                <div class="product-image-container">
                    ${p.image ?
                `<img src="${p.image}" class="product-image" alt="${p.name}">` :
                `<span class="product-image-placeholder">📦</span>`
            }
                </div>
                <div class="product-card-name">${p.name}</div>
                <div class="product-card-price">${Utils.formatCurrency(p.sellPrice)}</div>
                <div class="product-card-stock">Stok: ${stockValue}${isOutOfStock ? ' (Habis)' : ''}</div>
            </div>
        `;
    }).join('');
}

function TransactionForm() {
    const query = AppState.transactionSearch || '';
    const normalizedQuery = query.trim().toLowerCase();
    const availableProducts = normalizedQuery
        ? AppState.products.filter(p => p.name.toLowerCase().includes(normalizedQuery))
        : AppState.products;
    const totalItems = AppState.cart.reduce((sum, item) => sum + item.qty, 0);

    return `
        <div class="section-header">
            <h2 class="section-title">Pilih Produk</h2>
            ${AppState.cart.length > 0 ? `
                <button class="btn btn-primary" onclick="setTransactionTab('cart')">
                    🛒 Keranjang (${totalItems})
                </button>
            ` : ''}
        </div>

        <div class="search-bar">
            <span class="search-icon">🔍</span>
            <input type="text" class="search-input" placeholder="Cari produk..." 
                   oninput="filterTransactionProducts(this.value)" id="transaction-search"
                   value="${query}">
        </div>
        
        <div class="product-grid mb-4" id="transaction-product-list">
            ${TransactionProductGrid(availableProducts, query)}
        </div>
    `;
}

function filterTransactionProducts(query) {
    AppState.transactionSearch = query;
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = normalizedQuery
        ? AppState.products.filter(p => p.name.toLowerCase().includes(normalizedQuery))
        : AppState.products;
    const container = document.getElementById('transaction-product-list');
    if (container) {
        container.innerHTML = TransactionProductGrid(filtered, query);
    }
}

function clearTransactionSearch() {
    AppState.transactionSearch = '';
    const input = document.getElementById('transaction-search');
    if (input) input.value = '';
    filterTransactionProducts('');
}

function CartPage() {
    const cartTotal = AppState.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

    if (AppState.cart.length === 0) {
        return `
            <div class="empty-state">
                <div class="empty-state-icon">🛒</div>
                <div class="empty-state-title">Keranjang Kosong</div>
                <div class="empty-state-text">Pilih produk di tab Produk untuk memulai transaksi</div>
                <button class="btn btn-primary mt-4" onclick="setTransactionTab('products')">Pilih Produk</button>
            </div>
        `;
    }

    return `
        <div class="section-header">
            <h2 class="section-title">🛒 Keranjang</h2>
            <button class="btn btn-secondary" onclick="setTransactionTab('products')">+ Tambah Produk</button>
        </div>
        
        ${AppState.cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.productName}</div>
                    <div class="cart-item-price">${Utils.formatCurrency(item.price)}</div>
                </div>
                <div class="cart-item-qty">
                    <button class="qty-btn" onclick="updateCartQty('${item.productId}', -1)">-</button>
                    <span class="qty-value">${item.qty}</span>
                    <button class="qty-btn" onclick="updateCartQty('${item.productId}', 1)">+</button>
                </div>
                <div class="cart-item-total">${Utils.formatCurrency(item.price * item.qty)}</div>
            </div>
        `).join('')}

        <div class="cart-summary">
            <div class="cart-summary-row total">
                <span>Total</span>
                <span>${Utils.formatCurrency(cartTotal)}</span>
            </div>
        </div>

        <div class="form-group mt-4">
            <label class="form-label">Metode Pembayaran</label>
            <select class="form-select" id="payment-method">
                <option value="Tunai">💵 Tunai</option>
                <option value="Transfer">🏦 Transfer Bank</option>
                <option value="QRIS">📱 QRIS</option>
            </select>
        </div>

        <button class="btn btn-primary btn-lg btn-block mt-4" onclick="completeTransaction()">
            ✅ Selesaikan Transaksi
        </button>
    `;
}

function addToCart(productId) {
    const product = AppState.products.find(p => p.id === productId);
    if (!product) return;
    const stockValue = Number.isFinite(Number(product.stock)) ? Number(product.stock) : 0;
    if (stockValue <= 0) {
        showToast('Stok habis', 'warning');
        return;
    }
    const existingItem = AppState.cart.find(c => c.productId === productId);

    if (existingItem) {
        if (existingItem.qty < stockValue) {
            existingItem.qty++;
        } else {
            showToast('Stok tidak mencukupi', 'warning');
            return;
        }
    } else {
        AppState.cart.push({
            productId: product.id,
            productName: product.name,
            price: product.sellPrice,
            buyPrice: product.buyPrice,
            qty: 1
        });
    }
    render();
}

function updateCartQty(productId, delta) {
    const item = AppState.cart.find(c => c.productId === productId);
    const product = AppState.products.find(p => p.id === productId);
    const stockValue = Number.isFinite(Number(product?.stock)) ? Number(product.stock) : 0;

    if (item) {
        item.qty += delta;
        if (item.qty <= 0) {
            AppState.cart = AppState.cart.filter(c => c.productId !== productId);
        } else if (item.qty > stockValue) {
            item.qty = stockValue;
            showToast('Stok tidak mencukupi', 'warning');
        }
        render();
    }
}

function completeTransaction() {
    if (AppState.cart.length === 0) {
        showToast('Keranjang masih kosong!', 'error');
        return;
    }

    // Check if all items have buyPrice
    const itemsWithoutBuyPrice = AppState.cart.filter(c => !c.buyPrice);
    if (itemsWithoutBuyPrice.length > 0) {
        showToast('Ada produk tanpa harga modal!', 'error');
        return;
    }

    const paymentMethod = document.getElementById('payment-method')?.value || 'Tunai';
    const items = AppState.cart.map(c => ({
        productId: c.productId,
        productName: c.productName,
        qty: c.qty,
        price: c.price
    }));

    const subtotal = AppState.cart.reduce((sum, c) => sum + (c.price * c.qty), 0);
    const profit = AppState.cart.reduce((sum, c) => sum + ((c.price - c.buyPrice) * c.qty), 0);

    const transaction = {
        id: Utils.generateId(),
        invoiceNumber: Utils.generateInvoiceNumber(),
        date: Utils.getTodayDate(),
        items,
        subtotal,
        total: subtotal,
        paymentMethod,
        profit
    };

    // Update stock
    AppState.cart.forEach(c => {
        const product = AppState.products.find(p => p.id === c.productId);
        if (product) product.stock -= c.qty;
    });

    AppState.transactions.unshift(transaction);
    AppState.cart = [];
    Storage.save();

    showToast('Transaksi berhasil disimpan! 🎉');

    // Show invoice
    setTimeout(() => viewTransaction(transaction.id), 500);
}

function showTransactionHistory() {
    setTransactionTab('history');
}

function TransactionHistory() {
    const transactions = AppState.transactions;

    if (transactions.length === 0) {
        return `
            <div class="empty-state">
                <div class="empty-state-icon">📭</div>
                <div class="empty-state-title">Belum Ada Transaksi</div>
                <div class="empty-state-text">Transaksi yang Anda buat akan muncul di sini</div>
            </div>
        `;
    }

    return `
        <div class="card">
            <div class="card-body" style="padding: 0;">
                ${transactions.map(t => `
                    <div class="transaction-item" onclick="viewTransaction('${t.id}')">
                        <div class="transaction-icon income">🧾</div>
                        <div class="transaction-details">
                            <div class="transaction-title">${t.invoiceNumber}</div>
                            <div class="transaction-date">${Utils.formatDate(t.date)} • ${t.paymentMethod}</div>
                        </div>
                        <div class="transaction-amount income">${Utils.formatCurrency(t.total)}</div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function viewTransaction(id) {
    const t = AppState.transactions.find(tr => tr.id === id);
    if (!t) return;

    const content = `
        <div class="invoice" id="invoice-receipt">
            <div class="invoice-header">
                <div class="invoice-title">STRUK PENJUALAN</div>
                <div class="invoice-business-name">${AppState.settings.businessName}</div>
                <div class="invoice-business-info">${AppState.settings.businessAddress}</div>
                <div class="invoice-business-info">Telp: ${AppState.settings.businessPhone}</div>
            </div>
            
            <div class="invoice-divider"></div>
            
            <div class="invoice-info">
                <div class="invoice-info-row">
                    <span>No. Struk:</span>
                    <span>${t.invoiceNumber}</span>
                </div>
                <div class="invoice-info-row">
                    <span>Tanggal:</span>
                    <span>${Utils.formatDateTime(t.date + 'T' + new Date().toTimeString().split(' ')[0])}</span>
                </div>
                <div class="invoice-info-row">
                    <span>Kasir:</span>
                    <span>${AppState.currentUser?.username || 'Admin'}</span>
                </div>
                <div class="invoice-info-row">
                    <span>Metode:</span>
                    <span>${t.paymentMethod}</span>
                </div>
            </div>
            
            <div class="invoice-divider"></div>
            
            <table class="invoice-table">
                <thead>
                    <tr>
                        <th>Item</th>
                        <th style="text-align: center">Qty</th>
                        <th style="text-align: right">Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${t.items.map(item => `
                        <tr>
                            <td>
                                <div>${item.productName}</div>
                                <div style="font-size: 10px; color: #666">${Utils.formatCurrency(item.price)}</div>
                            </td>
                            <td style="text-align: center">${item.qty}</td>
                            <td style="text-align: right">${Utils.formatCurrency(item.price * item.qty)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            
            <div class="invoice-divider"></div>
            
            <div class="invoice-summary">
                <div class="invoice-summary-row total">
                    <span>TOTAL</span>
                    <span>${Utils.formatCurrency(t.total)}</span>
                </div>
            </div>
            
            <div class="invoice-footer">
                <p>Terima kasih atas kunjungan Anda!</p>
                <p>Barang yang sudah dibeli tidak dapat ditukar/dikembalikan</p>
            </div>
        </div>
        
        <div class="invoice-actions mt-4">
            <button class="btn btn-primary btn-block" onclick="printInvoice('${t.id}')">🖨️ Cetak Struk</button>
            <button class="btn btn-success btn-block" onclick="downloadInvoiceAsImage('${t.id}')">📥 Download Struk (PNG)</button>
        </div>
    `;
    showModal('Struk Transaksi', content);
}

function printInvoice(id) {
    const t = AppState.transactions.find(tr => tr.id === id);
    if (!t) return;

    const printArea = document.getElementById('print-area');
    printArea.innerHTML = `
        <div class="invoice">
            <div class="invoice-header">
                <div class="invoice-logo">🏪</div>
                <div class="invoice-business-name">${AppState.settings.businessName}</div>
                <div class="invoice-address">${AppState.settings.businessAddress}</div>
                <div class="invoice-number">${t.invoiceNumber}</div>
                <div class="invoice-number">${Utils.formatDateTime(t.date)}</div>
            </div>

            <table class="invoice-table">
                <thead>
                    <tr>
                        <th>Item</th>
                        <th class="text-right">Qty</th>
                        <th class="text-right">Harga</th>
                        <th class="text-right">Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${t.items.map(item => `
                        <tr>
                            <td>${item.productName}</td>
                            <td class="text-right">${item.qty}</td>
                            <td class="text-right">${Utils.formatCurrency(item.price)}</td>
                            <td class="text-right">${Utils.formatCurrency(item.price * item.qty)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>

            <div class="invoice-total">
                <div class="invoice-total-row grand">
                    <span>TOTAL</span>
                    <span>${Utils.formatCurrency(t.total)}</span>
                </div>
                <div class="invoice-total-row">
                    <span>Pembayaran</span>
                    <span>${t.paymentMethod}</span>
                </div>
            </div>

            <div class="invoice-footer">
                Terima kasih atas kunjungan Anda! 🙏
            </div>
        </div>
    `;

    window.print();
}

function downloadInvoiceAsImage(id) {
    const t = AppState.transactions.find(tr => tr.id === id);
    if (!t) return;

    const invoiceContent = `
        <div class="invoice" style="padding: 20px; background: white; max-width: 400px;">
            <div class="invoice-header" style="text-align: center; margin-bottom: 20px;">
                <div class="invoice-logo" style="font-size: 48px;">🏪</div>
                <div class="invoice-business-name" style="font-size: 18px; font-weight: bold; margin-top: 8px;">${AppState.settings.businessName}</div>
                <div class="invoice-address" style="font-size: 12px; color: #666; margin-top: 4px;">${AppState.settings.businessAddress}</div>
                <div class="invoice-number" style="font-size: 14px; font-weight: bold; margin-top: 8px;">${t.invoiceNumber}</div>
                <div class="invoice-number" style="font-size: 12px; color: #666;">${Utils.formatDateTime(t.date)}</div>
            </div>

            <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
                <thead>
                    <tr style="border-bottom: 2px solid #333;">
                        <th style="text-align: left; padding: 8px 4px;">Item</th>
                        <th style="text-align: right; padding: 8px 4px;">Qty</th>
                        <th style="text-align: right; padding: 8px 4px;">Harga</th>
                        <th style="text-align: right; padding: 8px 4px;">Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${t.items.map(item => `
                        <tr style="border-bottom: 1px solid #eee;">
                            <td style="text-align: left; padding: 8px 4px;">${item.productName}</td>
                            <td style="text-align: right; padding: 8px 4px;">${item.qty}</td>
                            <td style="text-align: right; padding: 8px 4px;">${Utils.formatCurrency(item.price)}</td>
                            <td style="text-align: right; padding: 8px 4px;">${Utils.formatCurrency(item.price * item.qty)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>

            <div class="invoice-total" style="margin-top: 20px; border-top: 2px solid #333; padding-top: 12px;">
                <div class="invoice-total-row grand" style="display: flex; justify-content: space-between; font-weight: bold; font-size: 16px;">
                    <span>TOTAL</span>
                    <span>${Utils.formatCurrency(t.total)}</span>
                </div>
                <div class="invoice-total-row" style="display: flex; justify-content: space-between; margin-top: 8px; font-size: 12px;">
                    <span>Pembayaran</span>
                    <span>${t.paymentMethod}</span>
                </div>
            </div>

            <div class="invoice-footer" style="text-align: center; margin-top: 24px; font-size: 12px; color: #666;">
                Terima kasih atas kunjungan Anda! 🙏
            </div>
        </div>
        `;


    // Create a temporary container
    const container = document.createElement('div');
    container.innerHTML = invoiceContent;
    container.style.position = 'absolute';
    container.style.left = '-9999px';
    document.body.appendChild(container);

    // Use html2canvas to capture the invoice
    if (typeof html2canvas !== 'undefined') {
        html2canvas(container.querySelector('.invoice'), {
            backgroundColor: '#ffffff',
            scale: 2
        }).then(canvas => {
            // Create download link
            const link = document.createElement('a');
            link.download = `Nota - ${t.invoiceNumber}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();

            // Clean up
            document.body.removeChild(container);
            showToast('Nota berhasil diunduh! 📥');
        }).catch(err => {
            console.error('Error generating image:', err);
            document.body.removeChild(container);
            showToast('Gagal mengunduh nota', 'error');
        });
    } else {
        // Fallback: show toast if html2canvas is not loaded
        showToast('html2canvas belum dimuat, coba lagi sebentar', 'warning');
        document.body.removeChild(container);
    }
}

// ============================================
// SECTION 9: EXPENSES COMPONENT
// ============================================

function ExpensesPage() {
    return `
        <div class="animate-fadeIn">
            <div class="section-header">
                <h2 class="section-title">Pengeluaran</h2>
                <button class="btn btn-primary" onclick="showExpenseForm()">+ Tambah</button>
            </div>

            ${ExpenseList()}
        </div>
    `;
}

function ExpenseList() {
    const expenses = AppState.expenses;

    if (expenses.length === 0) {
        return `
            <div class="empty-state">
                <div class="empty-state-icon">💸</div>
                <div class="empty-state-title">Belum Ada Pengeluaran</div>
                <div class="empty-state-text">Catat pengeluaran usaha Anda di sini</div>
            </div>
        `;
    }

    return `
        <div class="card">
            <div class="card-body" style="padding: 0;">
                ${expenses.map(e => `
                    <div class="transaction-item">
                        <div class="transaction-icon expense">💸</div>
                        <div class="transaction-details">
                            <div class="transaction-title">${e.description}</div>
                            <div class="transaction-date">${Utils.formatDate(e.date)} • ${e.category}</div>
                        </div>
                        <div class="transaction-amount expense">-${Utils.formatCurrency(e.amount)}</div>
                        <button class="btn btn-danger btn-icon btn-sm" onclick="deleteExpense('${e.id}')" style="margin-left: 8px;">🗑️</button>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function showExpenseForm() {
    const content = `
        <form onsubmit="saveExpense(event)">
            <div class="form-group">
                <label class="form-label">Kategori</label>
                <select class="form-select" id="expense-category" required>
                    <option value="Operasional">Operasional</option>
                    <option value="Bahan Baku">Bahan Baku</option>
                    <option value="Gaji">Gaji</option>
                    <option value="Sewa">Sewa</option>
                    <option value="Lainnya">Lainnya</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">Deskripsi</label>
                <input type="text" class="form-input" id="expense-desc" required placeholder="Contoh: Listrik bulan Feb">
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label class="form-label">Nominal</label>
                    <input type="number" class="form-input" id="expense-amount" required placeholder="150000">
                </div>
                <div class="form-group">
                    <label class="form-label">Tanggal</label>
                    <input type="date" class="form-input" id="expense-date" value="${Utils.getTodayDate()}" required>
                </div>
            </div>
            <div class="modal-footer" style="padding: 0; border: none; margin-top: var(--space-4);">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Batal</button>
                <button type="submit" class="btn btn-primary">Simpan</button>
            </div>
        </form>
    `;
    showModal('Tambah Pengeluaran', content);
}

function saveExpense(e) {
    e.preventDefault();
    const category = document.getElementById('expense-category').value;
    const description = document.getElementById('expense-desc').value;
    const amount = parseInt(document.getElementById('expense-amount').value);
    const date = document.getElementById('expense-date').value;

    AppState.expenses.unshift({
        id: Utils.generateId(),
        category,
        description,
        amount,
        date
    });

    Storage.save();
    closeModal();
    render();
    showToast('Pengeluaran berhasil disimpan');
}

function deleteExpense(id) {
    if (confirm('Hapus pengeluaran ini?')) {
        AppState.expenses = AppState.expenses.filter(e => e.id !== id);
        Storage.save();
        render();
        showToast('Pengeluaran dihapus', 'warning');
    }
}

// ============================================
// SECTION 10: REPORTS COMPONENT
// ============================================

function ReportsPage() {
    return `
        <div class="animate-fadeIn">
            <div class="tabs">
                <button class="tab ${AppState.reportFilter === 'today' ? 'active' : ''}"
                    onclick="setReportFilter('today')">Hari Ini</button>
                <button class="tab ${AppState.reportFilter === 'week' ? 'active' : ''}"
                    onclick="setReportFilter('week')">Minggu Ini</button>
                <button class="tab ${AppState.reportFilter === 'month' ? 'active' : ''}"
                    onclick="setReportFilter('month')">Bulan Ini</button>
            </div>

            ${ReportContent()}
        </div>
    `;
}

function setReportFilter(filter) {
    AppState.reportFilter = filter;
    render();
}

function ReportContent() {
    let transactions, expenses;

    switch (AppState.reportFilter) {
        case 'today':
            transactions = AppState.transactions.filter(t => Utils.isToday(t.date));
            expenses = AppState.expenses.filter(e => Utils.isToday(e.date));
            break;
        case 'week':
            transactions = AppState.transactions.filter(t => Utils.isThisWeek(t.date));
            expenses = AppState.expenses.filter(e => Utils.isThisWeek(e.date));
            break;
        case 'month':
            transactions = AppState.transactions.filter(t => Utils.isThisMonth(t.date));
            expenses = AppState.expenses.filter(e => Utils.isThisMonth(e.date));
            break;
        default:
            transactions = AppState.transactions;
            expenses = AppState.expenses;
    }

    const totalSales = transactions.reduce((sum, t) => sum + t.total, 0);
    const totalProfit = transactions.reduce((sum, t) => sum + (t.profit || 0), 0);
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const netProfit = totalProfit - totalExpenses;

    // Get top products
    const productSales = {};
    transactions.forEach(t => {
        t.items.forEach(item => {
            if (!productSales[item.productName]) {
                productSales[item.productName] = 0;
            }
            productSales[item.productName] += item.qty;
        });
    });

    const topProducts = Object.entries(productSales)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);

    return `
        <div class="report-summary">
            <div class="report-card income">
                <div class="report-card-value">${Utils.formatCurrency(totalSales)}</div>
                <div class="report-card-label">Total Penjualan</div>
            </div>
            <div class="report-card expense">
                <div class="report-card-value">${Utils.formatCurrency(totalExpenses)}</div>
                <div class="report-card-label">Total Pengeluaran</div>
            </div>
            <div class="report-card">
                <div class="report-card-value">${transactions.length}</div>
                <div class="report-card-label">Jumlah Transaksi</div>
            </div>
            <div class="report-card profit">
                <div class="report-card-value">${Utils.formatCurrency(netProfit)}</div>
                <div class="report-card-label">Estimasi Laba</div>
            </div>
        </div>

        ${topProducts.length > 0 ? `
            <div class="section-header">
                <h2 class="section-title">🏆 Produk Terlaris</h2>
            </div>
            <div class="top-products">
                ${topProducts.map((p, i) => `
                    <div class="top-product-item">
                        <div class="top-product-rank ${i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : ''}">${i + 1}</div>
                        <div class="top-product-info">
                            <div class="top-product-name">${p[0]}</div>
                            <div class="top-product-sold">${p[1]} terjual</div>
                        </div>
                    </div>
                `).join('')}
            </div>
        ` : ''}
    `;
}

// ============================================
// SECTION 11: DEBTS COMPONENT
// ============================================

function DebtsPage() {
    return `
        <div class="animate-fadeIn">
            <div class="section-header">
                <h2 class="section-title">Hutang Pelanggan</h2>
                <button class="btn btn-primary" onclick="showDebtForm()">+ Tambah</button>
            </div>

            <div class="tabs mb-4">
                <button class="tab active" onclick="filterDebts('all', event)">Semua</button>
                <button class="tab" onclick="filterDebts('unpaid', event)">Belum Lunas</button>
                <button class="tab" onclick="filterDebts('paid', event)">Lunas</button>
            </div>

            <div id="debts-list">
                ${DebtList(AppState.debts)}
            </div>
        </div>
    `;
}

function filterDebts(filter, evt) {
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach(t => t.classList.remove('active'));
    const target = evt?.target || (typeof event !== 'undefined' ? event.target : null);
    if (target) target.classList.add('active');

    let filtered = AppState.debts;
    if (filter === 'unpaid') filtered = AppState.debts.filter(d => !d.isPaid);
    if (filter === 'paid') filtered = AppState.debts.filter(d => d.isPaid);

    document.getElementById('debts-list').innerHTML = DebtList(filtered);
}

function DebtList(debts) {
    if (debts.length === 0) {
        return `
            <div class="empty-state">
                <div class="empty-state-icon">📋</div>
                <div class="empty-state-title">Belum Ada Catatan Hutang</div>
                <div class="empty-state-text">Catat hutang pelanggan Anda di sini</div>
            </div>
        `;
    }

    return debts.map(d => `
        <div class="debt-item ${d.isPaid ? 'paid' : ''}">
            <div class="debt-header">
                <div class="debt-customer">${d.customerName}</div>
                <div class="debt-amount">${Utils.formatCurrency(d.amount)}</div>
            </div>
            <div class="debt-meta">
                <span>📅 Jatuh tempo: ${Utils.formatDate(d.dueDate)}</span>
                <span class="badge ${d.isPaid ? 'badge-success' : 'badge-warning'}">${d.isPaid ? '✅ Lunas' : '⏳ Belum Lunas'}</span>
            </div>
            ${d.notes ? `<div class="debt-meta mt-2">📝 ${d.notes}</div>` : ''}
            <div class="debt-actions">
                ${!d.isPaid ? `<button class="btn btn-success btn-sm" onclick="markDebtPaid('${d.id}')">✅ Tandai Lunas</button>` : ''}
                <button class="btn btn-danger btn-sm" onclick="deleteDebt('${d.id}')">🗑️ Hapus</button>
            </div>
        </div>
    `).join('');
}

function showDebtForm() {
    const content = `
        <form onsubmit="saveDebt(event)">
            <div class="form-group">
                <label class="form-label">Nama Pelanggan</label>
                <input type="text" class="form-input" id="debt-customer" required placeholder="Contoh: Pak Budi">
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label class="form-label">Nominal Hutang</label>
                    <input type="number" class="form-input" id="debt-amount" required placeholder="50000">
                </div>
                <div class="form-group">
                    <label class="form-label">Jatuh Tempo</label>
                    <input type="date" class="form-input" id="debt-due" required>
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Catatan (opsional)</label>
                <textarea class="form-textarea" id="debt-notes" placeholder="Catatan tambahan..."></textarea>
            </div>
            <div class="modal-footer" style="padding: 0; border: none; margin-top: var(--space-4);">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Batal</button>
                <button type="submit" class="btn btn-primary">Simpan</button>
            </div>
        </form>
    `;
    showModal('Tambah Hutang', content);
}

function saveDebt(e) {
    e.preventDefault();
    const customerName = document.getElementById('debt-customer').value;
    const amount = parseInt(document.getElementById('debt-amount').value);
    const dueDate = document.getElementById('debt-due').value;
    const notes = document.getElementById('debt-notes').value;

    AppState.debts.unshift({
        id: Utils.generateId(),
        customerName,
        amount,
        dueDate,
        notes,
        isPaid: false
    });

    Storage.save();
    closeModal();
    render();
    showToast('Hutang berhasil dicatat');
}

function markDebtPaid(id) {
    const debt = AppState.debts.find(d => d.id === id);
    if (debt) {
        debt.isPaid = true;
        Storage.save();
        render();
        showToast('Hutang ditandai lunas ✅');
    }
}

function deleteDebt(id) {
    if (confirm('Hapus catatan hutang ini?')) {
        AppState.debts = AppState.debts.filter(d => d.id !== id);
        Storage.save();
        render();
        showToast('Catatan hutang dihapus', 'warning');
    }
}

// ============================================
// SECTION 12.5: PROFILE COMPONENT
// ============================================

function ProfilePage() {
    const user = AppState.currentUser || {};

    return `
        <div class="animate-fadeIn">
            <div class="section-header">
                <h2 class="section-title">Profil Toko & Akun</h2>
            </div>

            <div class="card">
                <div class="card-body">
                    <form onsubmit="saveProfile(event)">
                        <div class="form-group">
                            <label class="form-label">Nama Toko</label>
                            <input type="text" class="form-input" id="profile-business-name"
                                   value="${user.businessName || AppState.settings.businessName || ''}" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Alamat Toko</label>
                            <input type="text" class="form-input" id="profile-business-address"
                                   value="${user.businessAddress || AppState.settings.businessAddress || ''}" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Nomor HP / WhatsApp</label>
                            <input type="tel" class="form-input" id="profile-business-phone"
                                   value="${user.businessPhone || AppState.settings.businessPhone || ''}" required>
                        </div>

                        <div class="form-section-title">Akun Login</div>
                        <div class="form-row">
                            <div class="form-group">
                                <label class="form-label">Username</label>
                                <input type="text" class="form-input" id="profile-username"
                                       value="${user.username || ''}" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Password Baru</label>
                                <input type="password" class="form-input" id="profile-password"
                                       placeholder="Kosongkan jika tidak diubah">
                            </div>
                        </div>

                        <button type="submit" class="btn btn-primary btn-block mt-4">Simpan Perubahan</button>
                    </form>
                </div>
            </div>
        </div>
    `;
}

function saveProfile(e) {
    e.preventDefault();

    const businessName = document.getElementById('profile-business-name').value.trim();
    const businessAddress = document.getElementById('profile-business-address').value.trim();
    const businessPhone = document.getElementById('profile-business-phone').value.trim();
    const username = document.getElementById('profile-username').value.trim();
    const password = document.getElementById('profile-password').value;

    if (!businessName || !businessAddress || !businessPhone || !username) {
        showToast('Lengkapi data profil terlebih dahulu', 'error');
        return;
    }

    const currentId = AppState.currentUser?.id;
    const usernameTaken = AppState.availableUsers.find(u => u.username === username && u.id !== currentId);
    if (usernameTaken) {
        showToast('Username sudah digunakan', 'error');
        return;
    }

    let userIndex = AppState.availableUsers.findIndex(u => u.id === currentId);
    if (userIndex === -1 && AppState.currentUser?.username) {
        userIndex = AppState.availableUsers.findIndex(u => u.username === AppState.currentUser.username);
    }

    const existingUser = userIndex >= 0 ? AppState.availableUsers[userIndex] : (AppState.currentUser || {});
    const updatedUser = {
        ...existingUser,
        id: existingUser.id || Utils.generateId(),
        username,
        password: password ? password : existingUser.password,
        businessName,
        businessAddress,
        businessPhone
    };

    if (userIndex >= 0) {
        AppState.availableUsers[userIndex] = updatedUser;
    } else {
        AppState.availableUsers.push(updatedUser);
    }

    AppState.currentUser = updatedUser;
    AppState.settings.businessName = businessName;
    AppState.settings.businessAddress = businessAddress;
    AppState.settings.businessPhone = businessPhone;

    Storage.save();
    render();
    showToast('Profil berhasil diperbarui');
}

// ============================================
// SECTION 13: EVENT LISTENERS & INIT
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // Load data from storage
    Storage.load();

    // Initial render
    render();
    updateCurrentDate();
    updatePageTitle();

    // Update business name
    document.getElementById('business-name').textContent = AppState.settings.businessName;

    // Event delegation for modal close
    document.getElementById('modal-close').addEventListener('click', closeModal);
    document.getElementById('modal-overlay').addEventListener('click', (e) => {
        if (e.target.id === 'modal-overlay') closeModal();
    });

    // Menu toggle
    document.getElementById('menu-toggle').addEventListener('click', toggleSidebar);

    // Close sidebar when clicking outside
    document.addEventListener('click', (e) => {
        const sidebar = document.getElementById('sidebar');
        const menuToggle = document.getElementById('menu-toggle');
        if (sidebar.classList.contains('active') &&
            !sidebar.contains(e.target) &&
            !menuToggle.contains(e.target)) {
            closeSidebar();
        }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });

    // Swipe navigation for main content
    let touchStartX = 0;
    let touchEndX = 0;
    const mainContent = document.getElementById('main-content');

    mainContent.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    mainContent.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });

    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartX - touchEndX;

        if (Math.abs(diff) > swipeThreshold) {
            const currentIndex = NAV_ITEMS.findIndex(n => n.id === AppState.currentPage);

            if (diff > 0 && currentIndex < NAV_ITEMS.length - 1) {
                // Swipe left - go to next page
                navigate(NAV_ITEMS[currentIndex + 1].id);
            } else if (diff < 0 && currentIndex > 0) {
                // Swipe right - go to previous page
                navigate(NAV_ITEMS[currentIndex - 1].id);
            }
        }
    }
});

// Make functions globally accessible for onclick handlers
window.navigate = navigate;
window.showProductForm = showProductForm;
window.saveProduct = saveProduct;
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
window.filterProducts = filterProducts;
window.addToCart = addToCart;
window.updateCartQty = updateCartQty;
window.completeTransaction = completeTransaction;
window.setTransactionTab = setTransactionTab;
window.filterTransactionProducts = filterTransactionProducts;
window.showTransactionHistory = showTransactionHistory;
window.viewTransaction = viewTransaction;
window.printInvoice = printInvoice;
window.downloadInvoiceAsImage = downloadInvoiceAsImage;
window.clearTransactionSearch = clearTransactionSearch;
window.showExpenseForm = showExpenseForm;
window.saveExpense = saveExpense;
window.deleteExpense = deleteExpense;
window.setReportFilter = setReportFilter;
window.showDebtForm = showDebtForm;
window.saveDebt = saveDebt;
window.markDebtPaid = markDebtPaid;
window.deleteDebt = deleteDebt;
window.filterDebts = filterDebts;
window.closeModal = closeModal;
window.setState = setState;
window.handleLogin = handleLogin;
window.handleRegister = handleRegister;
window.logout = logout;
window.toggleAuthMode = toggleAuthMode;
window.saveProfile = saveProfile;
window.previewImage = previewImage;
window.filterProducts = filterProducts;
window.addToCart = addToCart;
window.updateCartQty = updateCartQty;
