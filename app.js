/**
 * ============================================
 * ADMIN UMKM - Professional Business Management
 * React-like Architecture with Vanilla JavaScript
 * ============================================
 */

// ============================================
// SECTION 1: STATE MANAGEMENT
// ============================================

const AppState = {
    currentPage: 'dashboard',
    products: [],
    transactions: [],
    expenses: [],
    debts: [],
    cart: [],
    settings: {
        businessName: 'Toko UMKM Saya',
        businessAddress: 'Jl. Contoh No. 123, Kota',
        businessPhone: '08123456789'
    },
    editingProduct: null,
    editingExpense: null,
    editingDebt: null,
    viewingTransaction: null,
    reportFilter: 'today'
};

// Navigation config
const NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'products', label: 'Produk', icon: '📦' },
    { id: 'transactions', label: 'Transaksi', icon: '🛒' },
    { id: 'expenses', label: 'Pengeluaran', icon: '💸' },
    { id: 'reports', label: 'Laporan', icon: '📈' },
    { id: 'debts', label: 'Hutang', icon: '📋' }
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

const Storage = {
    save() {
        const data = {
            products: AppState.products,
            transactions: AppState.transactions,
            expenses: AppState.expenses,
            debts: AppState.debts,
            settings: AppState.settings
        };
        localStorage.setItem('adminUMKM', JSON.stringify(data));
    },

    load() {
        const data = localStorage.getItem('adminUMKM');
        if (data) {
            const parsed = JSON.parse(data);
            AppState.products = parsed.products || [];
            AppState.transactions = parsed.transactions || [];
            AppState.expenses = parsed.expenses || [];
            AppState.debts = parsed.debts || [];
            AppState.settings = parsed.settings || AppState.settings;
        }
        // No dummy data - start fresh, user will input their own data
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
    AppState.currentPage = page;
    AppState.cart = [];
    AppState.editingProduct = null;
    AppState.editingExpense = null;
    AppState.editingDebt = null;
    AppState.viewingTransaction = null;
    render();
    updatePageTitle();
    closeSidebar();
}

function render() {
    const app = document.getElementById('app');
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
        default:
            content = DashboardPage();
    }

    app.innerHTML = content;
    renderNavigation();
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
}

function updatePageTitle() {
    const titleEl = document.getElementById('page-title');
    const navItem = NAV_ITEMS.find(n => n.id === AppState.currentPage);
    titleEl.textContent = navItem ? navItem.label : 'Dashboard';
}

function updateCurrentDate() {
    const dateEl = document.getElementById('current-date');
    dateEl.textContent = Utils.formatDate(new Date().toISOString());
}

// ============================================
// SECTION 5: MODAL & TOAST
// ============================================

function showModal(title, content) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = content;
    document.getElementById('modal-overlay').classList.add('active');
}

function closeModal() {
    document.getElementById('modal-overlay').classList.remove('active');
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');
    toast.className = 'toast active ' + type;
    toastMessage.textContent = message;
    setTimeout(() => toast.classList.remove('active'), 3000);
}

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('active');
}

function closeSidebar() {
    document.getElementById('sidebar').classList.remove('active');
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
            <div class="image-upload-area ${product?.image ? 'has-image' : ''}" onclick="triggerFileInput(event)">
                <input type="file" id="product-image-input" class="upload-input" accept="image/*" onchange="previewImage(event)" onclick="event.stopPropagation()">
                <div class="upload-placeholder">
                    <span class="upload-icon">📷</span>
                    <span>Klik untuk upload foto</span>
                </div>
                <img id="image-preview" class="image-preview" src="${product?.image || ''}">
            </div>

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
                <button class="tab ${!AppState.viewingTransaction ? 'active' : ''}" 
                        onclick="setState({viewingTransaction: null})">Transaksi Baru</button>
                <button class="tab ${AppState.viewingTransaction ? 'active' : ''}" 
                        onclick="showTransactionHistory()">Riwayat</button>
            </div>

            ${!AppState.viewingTransaction ? TransactionForm() : TransactionHistory()}
        </div>
    `;
}

function TransactionForm() {
    const availableProducts = AppState.products.filter(p => p.stock > 0);
    const cartTotal = AppState.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

    return `
        <div class="section-header">
            <h2 class="section-title">Pilih Produk</h2>
        </div>
        
        <div class="product-grid mb-4">
            ${availableProducts.map(p => {
        const inCart = AppState.cart.find(c => c.productId === p.id);
        return `
                    <div class="product-card ${inCart ? 'selected' : ''}" onclick="addToCart('${p.id}')">
                        <div class="product-image-container">
                            ${p.image ?
                `<img src="${p.image}" class="product-image" alt="${p.name}">` :
                `<span class="product-image-placeholder">📦</span>`
            }
                        </div>
                        <div class="product-card-name">${p.name}</div>
                        <div class="product-card-price">${Utils.formatCurrency(p.sellPrice)}</div>
                        <div class="product-card-stock">Stok: ${p.stock}</div>
                    </div>
                `;
    }).join('')}
        </div>

        ${AppState.cart.length > 0 ? `
            <div class="section-header">
                <h2 class="section-title">🛒 Keranjang</h2>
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
        ` : `
            <div class="empty-state">
                <div class="empty-state-icon">🛒</div>
                <div class="empty-state-title">Keranjang Kosong</div>
                <div class="empty-state-text">Pilih produk di atas untuk memulai transaksi</div>
            </div>
        `}
    `;
}

function addToCart(productId) {
    const product = AppState.products.find(p => p.id === productId);
    const existingItem = AppState.cart.find(c => c.productId === productId);

    if (existingItem) {
        if (existingItem.qty < product.stock) {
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

    if (item) {
        item.qty += delta;
        if (item.qty <= 0) {
            AppState.cart = AppState.cart.filter(c => c.productId !== productId);
        } else if (item.qty > product.stock) {
            item.qty = product.stock;
            showToast('Stok tidak mencukupi', 'warning');
        }
        render();
    }
}

function completeTransaction() {
    if (AppState.cart.length === 0) return;

    const paymentMethod = document.getElementById('payment-method').value;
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
    AppState.viewingTransaction = 'history';
    render();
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

function generateInvoiceHTML(t) {
    return `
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
                <div class="invoice-total-row">
                    <span>Subtotal</span>
                    <span>${Utils.formatCurrency(t.subtotal)}</span>
                </div>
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
}

function viewTransaction(id) {
    const t = AppState.transactions.find(tr => tr.id === id);
    if (!t) return;

    const invoiceHTML = generateInvoiceHTML(t);
    const content = `
        <div id="invoice-capture">
            ${invoiceHTML}
        </div>

        <div class="form-row mt-4">
            <button class="btn btn-secondary btn-block" onclick="downloadInvoiceImage('${t.id}')">
                🖼️ Download Gambar
            </button>
            <button class="btn btn-primary btn-block" onclick="printInvoice('${t.id}')">
                🖨️ Cetak / PDF
            </button>
        </div>
    `;

    showModal('Nota Transaksi', content);
}

function printInvoice(id) {
    const t = AppState.transactions.find(tr => tr.id === id);
    if (!t) return;

    const printArea = document.getElementById('print-area');
    printArea.innerHTML = generateInvoiceHTML(t);
    window.print();
}

function downloadInvoiceImage(id) {
    const element = document.getElementById('invoice-capture');

    // Use html2canvas
    if (typeof html2canvas !== 'undefined') {
        html2canvas(element, {
            backgroundColor: '#ffffff',
            scale: 2 // Higher quality
        }).then(canvas => {
            const link = document.createElement('a');
            link.download = `Invoice-${id}.png`;
            link.href = canvas.toDataURL();
            link.click();
        }).catch(err => {
            alert('Gagal membuat gambar: ' + err.message);
        });
    } else {
        alert('Fitur download gambar belum siap. Pastikan koneksi internet aktif untuk memuat library.');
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
        </div >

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
        ` : ''
        }
    `;
}

// ============================================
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

            <div class="tabs mb-4" id="debt-tabs">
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

function filterDebts(filter, event) {
    // Update active tab
    if (event) {
        const tabs = document.querySelectorAll('#debt-tabs .tab');
        tabs.forEach(t => t.classList.remove('active'));
        event.target.classList.add('active');
    }

    // Filter data
    let filtered = AppState.debts;
    if (filter === 'unpaid') filtered = AppState.debts.filter(d => !d.isPaid);
    if (filter === 'paid') filtered = AppState.debts.filter(d => d.isPaid);

    // Re-render list
    document.getElementById('debts-list').innerHTML = DebtList(filtered);
}

function DebtList(debts) {
    if (!debts || debts.length === 0) {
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
// SECTION 12: EVENT LISTENERS & INIT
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
});
// ============================================
// SECTION 13: HELPER FUNCTIONS FOR FILE INPUT
// ============================================

function triggerFileInput(event) {
    if (event.target.id !== 'product-image-input') {
        document.getElementById('product-image-input').click();
    }
}

window.navigate = navigate;
window.showProductForm = showProductForm;
window.saveProduct = saveProduct;
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
window.filterProducts = filterProducts;
window.addToCart = addToCart;
window.updateCartQty = updateCartQty;
window.completeTransaction = completeTransaction;
window.showTransactionHistory = showTransactionHistory;
window.viewTransaction = viewTransaction;
window.printInvoice = printInvoice;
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

/**
 * ============================================
 * ADMIN UMKM - Professional Business Management
 * React-like Architecture with Vanilla JavaScript
 * ============================================
 */

// ============================================
// SECTION 1: STATE MANAGEMENT
// ============================================

const AppState = {
    currentPage: 'dashboard',
    products: [],
    transactions: [],
    expenses: [],
    debts: [],
    cart: [],
    settings: {
        businessName: 'Toko UMKM Saya',
        businessAddress: 'Jl. Contoh No. 123, Kota',
        businessPhone: '08123456789'
    },
    editingProduct: null,
    editingExpense: null,
    editingDebt: null,
    viewingTransaction: null,
    reportFilter: 'today'
};

// Navigation config
const NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'products', label: 'Produk', icon: '📦' },
    { id: 'transactions', label: 'Transaksi', icon: '🛒' },
    { id: 'expenses', label: 'Pengeluaran', icon: '💸' },
    { id: 'reports', label: 'Laporan', icon: '📈' },
    { id: 'debts', label: 'Hutang', icon: '📋' }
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

const Storage = {
    save() {
        const data = {
            products: AppState.products,
            transactions: AppState.transactions,
            expenses: AppState.expenses,
            debts: AppState.debts,
            settings: AppState.settings
        };
        localStorage.setItem('adminUMKM', JSON.stringify(data));
    },

    load() {
        const data = localStorage.getItem('adminUMKM');
        if (data) {
            const parsed = JSON.parse(data);
            AppState.products = parsed.products || [];
            AppState.transactions = parsed.transactions || [];
            AppState.expenses = parsed.expenses || [];
            AppState.debts = parsed.debts || [];
            AppState.settings = parsed.settings || AppState.settings;
        }
        // No dummy data - start fresh, user will input their own data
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
    AppState.currentPage = page;
    AppState.cart = [];
    AppState.editingProduct = null;
    AppState.editingExpense = null;
    AppState.editingDebt = null;
    AppState.viewingTransaction = null;
    render();
    updatePageTitle();
    closeSidebar();
}

function render() {
    const app = document.getElementById('app');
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
        default:
            content = DashboardPage();
    }

    app.innerHTML = content;
    renderNavigation();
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
}

function updatePageTitle() {
    const titleEl = document.getElementById('page-title');
    const navItem = NAV_ITEMS.find(n => n.id === AppState.currentPage);
    titleEl.textContent = navItem ? navItem.label : 'Dashboard';
}

function updateCurrentDate() {
    const dateEl = document.getElementById('current-date');
    dateEl.textContent = Utils.formatDate(new Date().toISOString());
}

// ============================================
// SECTION 5: MODAL & TOAST
// ============================================

function showModal(title, content) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = content;
    document.getElementById('modal-overlay').classList.add('active');
}

function closeModal() {
    document.getElementById('modal-overlay').classList.remove('active');
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');
    toast.className = 'toast active ' + type;
    toastMessage.textContent = message;
    setTimeout(() => toast.classList.remove('active'), 3000);
}

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('active');
}

function closeSidebar() {
    document.getElementById('sidebar').classList.remove('active');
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
            <div class="image-upload-area ${product?.image ? 'has-image' : ''}" onclick="document.getElementById('product-image-input').click()">
                <input type="file" id="product-image-input" class="upload-input" accept="image/*" onchange="previewImage(event)">
                <div class="upload-placeholder">
                    <span class="upload-icon">📷</span>
                    <span>Klik untuk upload foto</span>
                </div>
                <img id="image-preview" class="image-preview" src="${product?.image || ''}">
            </div>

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
                <button class="tab ${!AppState.viewingTransaction ? 'active' : ''}" 
                        onclick="setState({viewingTransaction: null})">Transaksi Baru</button>
                <button class="tab ${AppState.viewingTransaction ? 'active' : ''}" 
                        onclick="showTransactionHistory()">Riwayat</button>
            </div>

            ${!AppState.viewingTransaction ? TransactionForm() : TransactionHistory()}
        </div>
    `;
}

function TransactionForm() {
    const availableProducts = AppState.products.filter(p => p.stock > 0);
    const cartTotal = AppState.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

    return `
        <div class="section-header">
            <h2 class="section-title">Pilih Produk</h2>
        </div>
        
        <div class="product-grid mb-4">
            ${availableProducts.map(p => {
        const inCart = AppState.cart.find(c => c.productId === p.id);
        return `
                    <div class="product-card ${inCart ? 'selected' : ''}" onclick="addToCart('${p.id}')">
                        <div class="product-image-container">
                            ${p.image ?
                `<img src="${p.image}" class="product-image" alt="${p.name}">` :
                `<span class="product-image-placeholder">📦</span>`
            }
                        </div>
                        <div class="product-card-name">${p.name}</div>
                        <div class="product-card-price">${Utils.formatCurrency(p.sellPrice)}</div>
                        <div class="product-card-stock">Stok: ${p.stock}</div>
                    </div>
                `;
    }).join('')}
        </div>

        ${AppState.cart.length > 0 ? `
            <div class="section-header">
                <h2 class="section-title">🛒 Keranjang</h2>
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
        ` : `
            <div class="empty-state">
                <div class="empty-state-icon">🛒</div>
                <div class="empty-state-title">Keranjang Kosong</div>
                <div class="empty-state-text">Pilih produk di atas untuk memulai transaksi</div>
            </div>
        `}
    `;
}

function addToCart(productId) {
    const product = AppState.products.find(p => p.id === productId);
    const existingItem = AppState.cart.find(c => c.productId === productId);

    if (existingItem) {
        if (existingItem.qty < product.stock) {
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

    if (item) {
        item.qty += delta;
        if (item.qty <= 0) {
            AppState.cart = AppState.cart.filter(c => c.productId !== productId);
        } else if (item.qty > product.stock) {
            item.qty = product.stock;
            showToast('Stok tidak mencukupi', 'warning');
        }
        render();
    }
}

function completeTransaction() {
    if (AppState.cart.length === 0) return;

    const paymentMethod = document.getElementById('payment-method').value;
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
    AppState.viewingTransaction = 'history';
    render();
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
                <div class="invoice-total-row">
                    <span>Subtotal</span>
                    <span>${Utils.formatCurrency(t.subtotal)}</span>
                </div>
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

        <button class="btn btn-primary btn-block mt-4" onclick="printInvoice('${t.id}')">
            🖨️ Cetak Nota
        </button>
    `;

    showModal('Nota Transaksi', content);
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
                <button class="tab active" onclick="filterDebts('all')">Semua</button>
                <button class="tab" onclick="filterDebts('unpaid')">Belum Lunas</button>
                <button class="tab" onclick="filterDebts('paid')">Lunas</button>
            </div>

            <div id="debts-list">
                ${DebtList(AppState.debts)}
            </div>
        </div>
    `;
}

function filterDebts(filter) {
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');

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
// SECTION 12: EVENT LISTENERS & INIT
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
window.showTransactionHistory = showTransactionHistory;
window.viewTransaction = viewTransaction;
window.printInvoice = printInvoice;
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
window.setState = setState; 214fae57a0a442411ecbeb245e6925d448a3b56f
