// Mock Data Storage
let mockData = {
    products: [],
    announcements: [],
    images: [],
    activities: [],
    stats: {
        totalSales: 0,
        totalUsers: 0
    }
};

// Initialize Admin Panel
$(document).ready(function() {
    initializeData();
    setupEventListeners();
    loadDashboard();
    loadProducts();
    loadAnnouncements();
    loadImages();
    initializeCharts();
});

// Initialize Mock Data
function initializeData() {
    // Check if data exists in localStorage
    const savedData = localStorage.getItem('adminData');
    if (savedData) {
        mockData = JSON.parse(savedData);
    } else {
        // Create initial mock data
        mockData.products = [
            {
                id: 1,
                name: "Premium Erkek Parfümü",
                category: "erkek",
                price: 1250,
                stock: 50,
                image: "../img/product/product_1.jpg",
                description: "Zengin ve sofistike notalarla unutulmaz bir izlenim bırakan erkek parfümü.",
                status: "active"
            },
            {
                id: 2,
                name: "Zarif Kadın Parfümü",
                category: "kadin",
                price: 1150,
                stock: 45,
                image: "../img/product/product_2.jpg",
                description: "Çiçeksi ve meyveli notalarla zarifliği yakalayan kadın parfümü.",
                status: "active"
            },
            {
                id: 3,
                name: "Unisex Parfüm",
                category: "unisex",
                price: 980,
                stock: 60,
                image: "../img/product/product_3.jpg",
                description: "Herkes için tasarlanmış, modern ve çok yönlü parfüm.",
                status: "active"
            }
        ];

        // Announcements are now loaded from HTML JSON data, not from here
        // Only initialize if not exists in localStorage
        if (!mockData.announcements || mockData.announcements.length === 0) {
            mockData.announcements = [];
        }

        mockData.images = [
            "../img/product/product_1.jpg",
            "../img/product/product_2.jpg",
            "../img/product/product_3.jpg",
            "../img/product/product_4.jpg",
            "../img/product/product_5.jpg",
            "../img/blog/blog_1.jpg",
            "../img/blog/blog_2.jpg",
            "../img/blog/blog_3.jpg"
        ];

        mockData.stats.totalSales = 125000;
        mockData.stats.totalUsers = 1250;

        mockData.activities = [
            {
                type: "product",
                action: "Yeni ürün eklendi",
                item: "Premium Erkek Parfümü",
                time: "2 saat önce"
            },
            {
                type: "announcement",
                action: "Duyuru güncellendi",
                item: "Yeni Koleksiyon Geldi!",
                time: "5 saat önce"
            },
            {
                type: "sale",
                action: "Yeni satış",
                item: "1.250 ₺",
                time: "1 gün önce"
            }
        ];

        saveData();
    }
}

// Save data to localStorage
function saveData() {
    localStorage.setItem('adminData', JSON.stringify(mockData));
}

// Setup Event Listeners
function setupEventListeners() {
    // Sidebar toggle
    $('#sidebarToggle').on('click', function() {
        $('#sidebar').toggleClass('collapsed');
    });

    // Sidebar menu navigation
    $('.sidebar-menu a').on('click', function(e) {
        e.preventDefault();
        const section = $(this).data('section');
        showSection(section);
        $('.sidebar-menu a').removeClass('active');
        $(this).addClass('active');
    });
    
    // Prevent form submission on Enter key
    $('#announcementForm').on('submit', function(e) {
        e.preventDefault();
        saveAnnouncement();
        return false;
    });
    
    // Modal reset on close
    $('#announcementModal').on('hidden.bs.modal', function() {
        $('#announcementForm')[0].reset();
        $('#announcementId').val('');
    });
}

// Show Section
function showSection(sectionId) {
    $('.content-section').removeClass('active');
    $('#' + sectionId).addClass('active');
    
    // Reload data when switching sections
    if (sectionId === 'products') {
        loadProducts();
    } else if (sectionId === 'announcements') {
        loadAnnouncements();
    } else if (sectionId === 'images') {
        loadImages();
    } else if (sectionId === 'analytics') {
        initializeCharts();
    }
}

// Load Dashboard
function loadDashboard() {
    $('#totalProducts').text(mockData.products.length);
    // Count announcements from HTML and localStorage
    let announcementCount = 0;
    try {
        const dataElement = document.getElementById('announcementsData');
        if (dataElement) {
            const announcements = JSON.parse(dataElement.textContent);
            announcementCount += announcements.filter(a => a.status === 'active').length;
        }
    } catch (e) {
        console.error('Error counting announcements:', e);
    }
    
    // Add from localStorage
    const savedData = localStorage.getItem('adminData');
    if (savedData) {
        try {
            const saved = JSON.parse(savedData);
            if (saved.announcements && saved.announcements.length > 0) {
                saved.announcements.forEach(savedAnn => {
                    // Only count if not already in HTML data
                    const dataElement = document.getElementById('announcementsData');
                    let existsInHTML = false;
                    if (dataElement) {
                        try {
                            const htmlAnnouncements = JSON.parse(dataElement.textContent);
                            existsInHTML = htmlAnnouncements.find(a => a.id === savedAnn.id) !== undefined;
                        } catch (e) {}
                    }
                    if (!existsInHTML && savedAnn.status === 'active') {
                        announcementCount++;
                    }
                });
            }
        } catch (e) {
            console.error('Error counting saved announcements:', e);
        }
    }
    
    $('#totalAnnouncements').text(announcementCount);
    $('#totalSales').text(mockData.stats.totalSales.toLocaleString('tr-TR') + ' ₺');
    $('#totalUsers').text(mockData.stats.totalUsers.toLocaleString('tr-TR'));

    // Load activities
    const activityList = $('#activityList');
    activityList.empty();
    
    if (mockData.activities.length === 0) {
        activityList.html('<div class="empty-state"><i class="fas fa-inbox"></i><h5>Henüz aktivite yok</h5></div>');
    } else {
        mockData.activities.forEach(activity => {
            const iconClass = activity.type === 'product' ? 'fa-box' : 
                            activity.type === 'announcement' ? 'fa-bullhorn' : 'fa-shopping-cart';
            const iconBg = activity.type === 'product' ? 'bg-primary' : 
                          activity.type === 'announcement' ? 'bg-success' : 'bg-warning';
            
            activityList.append(`
                <div class="activity-item">
                    <div class="activity-icon ${iconBg} text-white">
                        <i class="fas ${iconClass}"></i>
                    </div>
                    <div class="activity-content">
                        <h6>${activity.action}</h6>
                        <p>${activity.item}</p>
                    </div>
                    <div class="activity-time">${activity.time}</div>
                </div>
            `);
        });
    }
}

// Load Products
function loadProducts() {
    const tbody = $('#productsTableBody');
    tbody.empty();

    if (mockData.products.length === 0) {
        tbody.html('<tr><td colspan="8" class="text-center">Henüz ürün eklenmemiş</td></tr>');
    } else {
        mockData.products.forEach(product => {
            const statusBadge = product.status === 'active' ? 
                '<span class="badge badge-success">Aktif</span>' : 
                '<span class="badge badge-danger">Pasif</span>';
            
            tbody.append(`
                <tr>
                    <td>${product.id}</td>
                    <td><img src="${product.image}" alt="${product.name}" onerror="this.src='../img/product/product_1.jpg'"></td>
                    <td>${product.name}</td>
                    <td>${getCategoryName(product.category)}</td>
                    <td>${product.price.toLocaleString('tr-TR')} ₺</td>
                    <td>${product.stock}</td>
                    <td>${statusBadge}</td>
                    <td>
                        <button class="btn btn-sm btn-warning" onclick="editProduct(${product.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="deleteProduct(${product.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `);
        });
    }
}

// Load Announcements - Loads from HTML JSON data, not from localStorage
function loadAnnouncements() {
    const tbody = $('#announcementsTableBody');
    tbody.empty();

    // Get announcements from HTML JSON data
    let announcements = [];
    try {
        const dataElement = document.getElementById('announcementsData');
        if (dataElement) {
            announcements = JSON.parse(dataElement.textContent);
        }
    } catch (e) {
        console.error('Error parsing announcements data:', e);
    }

    // Also check localStorage for any dynamically added announcements
    const savedData = localStorage.getItem('adminData');
    if (savedData) {
        try {
            const saved = JSON.parse(savedData);
            if (saved.announcements && saved.announcements.length > 0) {
                // Merge saved announcements with HTML data (avoid duplicates)
                saved.announcements.forEach(savedAnn => {
                    if (!announcements.find(a => a.id === savedAnn.id)) {
                        announcements.push(savedAnn);
                    }
                });
            }
        } catch (e) {
            console.error('Error loading saved announcements:', e);
        }
    }

    if (announcements.length === 0) {
        tbody.html('<tr><td colspan="7" class="text-center">Henüz duyuru eklenmemiş</td></tr>');
    } else {
        // Sort by date (newest first)
        announcements.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        announcements.forEach(announcement => {
            const statusBadge = announcement.status === 'active' ? 
                '<span class="badge badge-success">Aktif</span>' : 
                '<span class="badge badge-danger">Pasif</span>';
            
            // Format date safely
            let formattedDate = '';
            try {
                formattedDate = announcement.date ? formatDate(announcement.date) : 'Tarih belirtilmemiş';
            } catch (e) {
                formattedDate = announcement.date || 'Tarih belirtilmemiş';
            }
            
            // Fix image path
            let imagePath = announcement.image || '../img/blog/blog_1.jpg';
            if (imagePath && !imagePath.startsWith('../') && !imagePath.startsWith('http')) {
                imagePath = '../' + imagePath;
            }
            
            tbody.append(`
                <tr>
                    <td>${announcement.id || ''}</td>
                    <td><img src="${imagePath}" alt="${announcement.title || 'Duyuru'}" onerror="this.src='../img/blog/blog_1.jpg'" style="width: 50px; height: 50px; object-fit: cover; border-radius: 5px;"></td>
                    <td>${announcement.title || 'Başlıksız'}</td>
                    <td>${formattedDate}</td>
                    <td>${getCategoryName(announcement.category || 'kampanya')}</td>
                    <td>${statusBadge}</td>
                    <td>
                        <button class="btn btn-sm btn-warning" onclick="editAnnouncement(${announcement.id})" title="Düzenle">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="deleteAnnouncement(${announcement.id})" title="Sil">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `);
        });
    }
}

// Load Images
function loadImages() {
    const grid = $('#imagesGrid');
    grid.empty();

    if (mockData.images.length === 0) {
        grid.html('<div class="col-12"><div class="empty-state"><i class="fas fa-images"></i><h5>Henüz görsel yüklenmemiş</h5></div></div>');
    } else {
        mockData.images.forEach((image, index) => {
            grid.append(`
                <div class="image-item">
                    <img src="${image}" alt="Görsel ${index + 1}" onerror="this.src='../img/product/product_1.jpg'">
                    <div class="image-item-overlay">
                        <button class="btn btn-sm btn-danger" onclick="deleteImage(${index})">
                            <i class="fas fa-trash"></i> Sil
                        </button>
                    </div>
                </div>
            `);
        });
    }
}

// Product Functions
function openProductModal(productId = null) {
    if (productId) {
        const product = mockData.products.find(p => p.id === productId);
        if (product) {
            $('#productId').val(product.id);
            $('#productName').val(product.name);
            $('#productCategory').val(product.category);
            $('#productPrice').val(product.price);
            $('#productStock').val(product.stock);
            $('#productImage').val(product.image);
            $('#productDescription').val(product.description);
            $('#productStatus').val(product.status);
            $('#productModalTitle').text('Ürün Düzenle');
        }
    } else {
        $('#productForm')[0].reset();
        $('#productId').val('');
        $('#productModalTitle').text('Yeni Ürün Ekle');
    }
}

function saveProduct() {
    const productId = $('#productId').val();
    const product = {
        name: $('#productName').val(),
        category: $('#productCategory').val(),
        price: parseFloat($('#productPrice').val()),
        stock: parseInt($('#productStock').val()),
        image: $('#productImage').val() || '../img/product/product_1.jpg',
        description: $('#productDescription').val(),
        status: $('#productStatus').val()
    };

    if (productId) {
        // Update existing product
        const index = mockData.products.findIndex(p => p.id === parseInt(productId));
        if (index !== -1) {
            product.id = parseInt(productId);
            mockData.products[index] = product;
            addActivity('product', 'Ürün güncellendi', product.name);
        }
    } else {
        // Add new product
        const newId = mockData.products.length > 0 ? 
            Math.max(...mockData.products.map(p => p.id)) + 1 : 1;
        product.id = newId;
        mockData.products.push(product);
        addActivity('product', 'Yeni ürün eklendi', product.name);
    }

    saveData();
    loadProducts();
    loadDashboard();
    $('#productModal').modal('hide');
}

function editProduct(id) {
    openProductModal(id);
    $('#productModal').modal('show');
}

function deleteProduct(id) {
    if (confirm('Bu ürünü silmek istediğinizden emin misiniz?')) {
        const product = mockData.products.find(p => p.id === id);
        mockData.products = mockData.products.filter(p => p.id !== id);
        addActivity('product', 'Ürün silindi', product ? product.name : '');
        saveData();
        loadProducts();
        loadDashboard();
    }
}

// Announcement Functions
function openAnnouncementModal(announcementId = null) {
    if (announcementId) {
        // Get announcement from HTML or localStorage
        let announcement = null;
        
        // Check HTML JSON first
        try {
            const dataElement = document.getElementById('announcementsData');
            if (dataElement) {
                const announcements = JSON.parse(dataElement.textContent);
                announcement = announcements.find(a => a.id === announcementId);
            }
        } catch (e) {
            console.error('Error parsing announcements data:', e);
        }
        
        // If not found, check localStorage
        if (!announcement) {
            const savedData = localStorage.getItem('adminData');
            if (savedData) {
                try {
                    const saved = JSON.parse(savedData);
                    if (saved.announcements) {
                        announcement = saved.announcements.find(a => a.id === announcementId);
                    }
                } catch (e) {
                    console.error('Error loading saved announcements:', e);
                }
            }
        }
        
        if (announcement) {
            $('#announcementId').val(announcement.id);
            $('#announcementTitle').val(announcement.title);
            $('#announcementCategory').val(announcement.category);
            $('#announcementDate').val(announcement.date);
            $('#announcementImage').val(announcement.image);
            $('#announcementDescription').val(announcement.description);
            $('#announcementStatus').val(announcement.status);
            $('#announcementModalTitle').text('Duyuru Düzenle');
        }
    } else {
        $('#announcementForm')[0].reset();
        $('#announcementId').val('');
        $('#announcementDate').val(new Date().toISOString().split('T')[0]);
        $('#announcementModalTitle').text('Yeni Duyuru Ekle');
    }
}

function saveAnnouncement() {
    const announcementId = $('#announcementId').val();
    
    // Validate form
    const title = $('#announcementTitle').val().trim();
    const description = $('#announcementDescription').val().trim();
    
    if (!title) {
        alert('Lütfen duyuru başlığını girin!');
        return;
    }
    
    if (!description) {
        alert('Lütfen duyuru açıklamasını girin!');
        return;
    }
    
    let imagePath = $('#announcementImage').val().trim();
    if (!imagePath) {
        imagePath = '../img/blog/blog_1.jpg';
    } else if (!imagePath.startsWith('../') && !imagePath.startsWith('http')) {
        imagePath = '../' + imagePath;
    }
    
    const announcement = {
        title: title,
        category: $('#announcementCategory').val() || 'kampanya',
        date: $('#announcementDate').val() || new Date().toISOString().split('T')[0],
        image: imagePath,
        description: description,
        status: $('#announcementStatus').val() || 'active'
    };

    // Get existing announcements from HTML and localStorage
    let allAnnouncements = [];
    try {
        const dataElement = document.getElementById('announcementsData');
        if (dataElement) {
            allAnnouncements = JSON.parse(dataElement.textContent);
        }
    } catch (e) {
        console.error('Error parsing announcements data:', e);
    }

    // Load from localStorage if exists
    const savedData = localStorage.getItem('adminData');
    if (savedData) {
        try {
            const saved = JSON.parse(savedData);
            if (saved.announcements && saved.announcements.length > 0) {
                saved.announcements.forEach(savedAnn => {
                    if (!allAnnouncements.find(a => a.id === savedAnn.id)) {
                        allAnnouncements.push(savedAnn);
                    }
                });
            }
        } catch (e) {
            console.error('Error loading saved announcements:', e);
        }
    }

    if (announcementId) {
        // Update existing announcement
        const index = allAnnouncements.findIndex(a => a.id === parseInt(announcementId));
        if (index !== -1) {
            announcement.id = parseInt(announcementId);
            allAnnouncements[index] = announcement;
            addActivity('announcement', 'Duyuru güncellendi', announcement.title);
        }
    } else {
        // Add new announcement
        const newId = allAnnouncements.length > 0 ? 
            Math.max(...allAnnouncements.map(a => a.id)) + 1 : 1;
        announcement.id = newId;
        allAnnouncements.push(announcement);
        addActivity('announcement', 'Yeni duyuru eklendi', announcement.title);
    }

    // Save to localStorage (not modifying HTML JSON)
    if (!mockData.announcements) {
        mockData.announcements = [];
    }
    mockData.announcements = allAnnouncements;
    saveData();
    
    loadAnnouncements();
    loadDashboard();
    $('#announcementModal').modal('hide');
}

function editAnnouncement(id) {
    openAnnouncementModal(id);
    $('#announcementModal').modal('show');
}

function deleteAnnouncement(id) {
    if (confirm('Bu duyuruyu silmek istediğinizden emin misiniz?')) {
        // Get all announcements
        let allAnnouncements = [];
        try {
            const dataElement = document.getElementById('announcementsData');
            if (dataElement) {
                allAnnouncements = JSON.parse(dataElement.textContent);
            }
        } catch (e) {
            console.error('Error parsing announcements data:', e);
        }

        // Load from localStorage if exists
        const savedData = localStorage.getItem('adminData');
        if (savedData) {
            try {
                const saved = JSON.parse(savedData);
                if (saved.announcements && saved.announcements.length > 0) {
                    saved.announcements.forEach(savedAnn => {
                        if (!allAnnouncements.find(a => a.id === savedAnn.id)) {
                            allAnnouncements.push(savedAnn);
                        }
                    });
                }
            } catch (e) {
                console.error('Error loading saved announcements:', e);
            }
        }

        const announcement = allAnnouncements.find(a => a.id === id);
        allAnnouncements = allAnnouncements.filter(a => a.id !== id);
        
        // Save to localStorage
        if (!mockData.announcements) {
            mockData.announcements = [];
        }
        mockData.announcements = allAnnouncements;
        saveData();
        
        addActivity('announcement', 'Duyuru silindi', announcement ? announcement.title : '');
        loadAnnouncements();
        loadDashboard();
    }
}

// Image Functions
function uploadImage() {
    const imageUrl = prompt('Görsel URL\'sini girin:');
    if (imageUrl) {
        mockData.images.push(imageUrl);
        saveData();
        loadImages();
        addActivity('image', 'Yeni görsel yüklendi', imageUrl);
    }
}

function deleteImage(index) {
    if (confirm('Bu görseli silmek istediğinizden emin misiniz?')) {
        mockData.images.splice(index, 1);
        saveData();
        loadImages();
    }
}

// Content Management Functions
function saveBannerContent() {
    const title = $('#bannerTitle').val();
    const description = $('#bannerDescription').val();
    localStorage.setItem('bannerContent', JSON.stringify({ title, description }));
    alert('Banner içeriği kaydedildi!');
    addActivity('content', 'Banner içeriği güncellendi', title);
}

function saveFooterContent() {
    const about = $('#footerAbout').val();
    localStorage.setItem('footerContent', JSON.stringify({ about }));
    alert('Footer içeriği kaydedildi!');
    addActivity('content', 'Footer içeriği güncellendi', 'Hakkımızda metni');
}

// Chart Initialization
let salesChart, categoryChart, monthlySalesChart, productPerformanceChart, userStatsChart;

function initializeCharts() {
    // Sales Chart (Last 7 Days)
    const salesCtx = document.getElementById('salesChart');
    if (salesCtx) {
        if (salesChart) salesChart.destroy();
        salesChart = new Chart(salesCtx, {
            type: 'line',
            data: {
                labels: ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'],
                datasets: [{
                    label: 'Satış (₺)',
                    data: [12000, 19000, 15000, 25000, 22000, 30000, 28000],
                    borderColor: 'rgb(102, 126, 234)',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    // Category Chart
    const categoryCtx = document.getElementById('categoryChart');
    if (categoryCtx) {
        if (categoryChart) categoryChart.destroy();
        categoryChart = new Chart(categoryCtx, {
            type: 'doughnut',
            data: {
                labels: ['Erkek Parfümleri', 'Kadın Parfümleri', 'Unisex Parfümler'],
                datasets: [{
                    data: [
                        mockData.products.filter(p => p.category === 'erkek').length,
                        mockData.products.filter(p => p.category === 'kadin').length,
                        mockData.products.filter(p => p.category === 'unisex').length
                    ],
                    backgroundColor: [
                        'rgb(102, 126, 234)',
                        'rgb(118, 75, 162)',
                        'rgb(255, 193, 7)'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true
            }
        });
    }

    // Monthly Sales Chart
    const monthlyCtx = document.getElementById('monthlySalesChart');
    if (monthlyCtx) {
        if (monthlySalesChart) monthlySalesChart.destroy();
        monthlySalesChart = new Chart(monthlyCtx, {
            type: 'bar',
            data: {
                labels: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran'],
                datasets: [{
                    label: 'Aylık Satış (₺)',
                    data: [45000, 52000, 48000, 61000, 55000, 68000],
                    backgroundColor: 'rgba(102, 126, 234, 0.8)'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    // Product Performance Chart
    const performanceCtx = document.getElementById('productPerformanceChart');
    if (performanceCtx) {
        if (productPerformanceChart) productPerformanceChart.destroy();
        const topProducts = mockData.products.slice(0, 5);
        productPerformanceChart = new Chart(performanceCtx, {
            type: 'bar',
            data: {
                labels: topProducts.map(p => p.name),
                datasets: [{
                    label: 'Satış Adedi',
                    data: [45, 38, 52, 29, 41],
                    backgroundColor: 'rgba(118, 75, 162, 0.8)'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                indexAxis: 'y',
                scales: {
                    x: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    // User Stats Chart
    const userCtx = document.getElementById('userStatsChart');
    if (userCtx) {
        if (userStatsChart) userStatsChart.destroy();
        userStatsChart = new Chart(userCtx, {
            type: 'pie',
            data: {
                labels: ['Yeni Kullanıcılar', 'Aktif Kullanıcılar', 'Pasif Kullanıcılar'],
                datasets: [{
                    data: [350, 650, 250],
                    backgroundColor: [
                        'rgb(40, 167, 69)',
                        'rgb(102, 126, 234)',
                        'rgb(220, 53, 69)'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true
            }
        });
    }
}

// Helper Functions
function getCategoryName(category) {
    const categories = {
        'erkek': 'Erkek Parfümleri',
        'kadin': 'Kadın Parfümleri',
        'unisex': 'Unisex Parfümler',
        'kampanya': 'Kampanya',
        'indirim': 'İndirim',
        'kargo': 'Kargo',
        'hediye': 'Hediye',
        'magaza': 'Mağaza'
    };
    return categories[category] || category;
}

function formatDate(dateString) {
    if (!dateString) return 'Tarih belirtilmemiş';
    
    try {
        // Handle different date formats
        let date;
        if (dateString.includes('-')) {
            // ISO format: YYYY-MM-DD
            date = new Date(dateString + 'T00:00:00');
        } else {
            date = new Date(dateString);
        }
        
        // Check if date is valid
        if (isNaN(date.getTime())) {
            return dateString; // Return original if invalid
        }
        
        return date.toLocaleDateString('tr-TR', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    } catch (e) {
        return dateString; // Return original string if error
    }
}

function addActivity(type, action, item) {
    const activity = {
        type: type,
        action: action,
        item: item,
        time: 'Az önce'
    };
    mockData.activities.unshift(activity);
    if (mockData.activities.length > 10) {
        mockData.activities.pop();
    }
    saveData();
    if ($('#dashboard').hasClass('active')) {
        loadDashboard();
    }
}

