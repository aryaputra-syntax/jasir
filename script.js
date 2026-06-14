// 1. MANAJEMEN LOGOUT SISTEM KASIR
function handleLogout() {
    if(confirm("Apakah Anda ingin mengunci kembali sistem kasir dan keluar?")) {
        localStorage.removeItem('kasir_akses_aktif');
        window.location.replace('login.html');
    }
}

// 2. DAFTAR PRODUK BAWAAN AWAL (DEFAULT)
const defaultProducts = [
    { id: 1, name: "Kopi Espresso", price: 18000, icon: "fa-coffee" },
    { id: 2, name: "Matcha Latte", price: 22000, icon: "fa-mug-hot" },
    { id: 3, name: "Croissant Keju", price: 25000, icon: "fa-bread-slice" },
    { id: 4, name: "Red Velvet Cake", price: 28000, icon: "fa-cake-candles" },
    { id: 5, name: "Ice Thai Tea", price: 15000, icon: "fa-glass-water" },
    { id: 6, name: "Kentang Goreng", price: 17000, icon: "fa-bowl-food" }
];

let products = JSON.parse(localStorage.getItem('kasir_products')) || defaultProducts;
let cart = [];

// Render produk ke Grid Layar Utama
function renderProducts() {
    const grid = document.getElementById('productsGrid');
    if(!grid) return;
    grid.innerHTML = '';
    
    products.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.onclick = () => addToCart(product.id);
        card.innerHTML = `
            <i class="fa-solid ${product.icon} product-icon"></i>
            <h3>${product.name}</h3>
            <p class="price">Rp ${product.price.toLocaleString('id-ID')}</p>
        `;
        grid.appendChild(card);
    });
    
    renderAdminProductList();
}

// Tambah produk baru lewat form admin (Proteksi anti-duplikasi nama)
function addNewProduct(event) {
    event.preventDefault();
    const nameInput = document.getElementById('newProdName');
    const priceInput = document.getElementById('newProdPrice');
    const iconInput = document.getElementById('newProdIcon');
    const trimmedName = nameInput.value.trim();

    const isDuplicate = products.some(product => 
        product.name.toLowerCase() === trimmedName.toLowerCase()
    );

    if (isDuplicate) {
        alert(`Gagal menambahkan! Produk dengan nama "${trimmedName}" sudah ada di etalase.`);
        return; 
    }

    const newProduct = {
        id: Date.now(), 
        name: trimmedName,
        price: parseInt(priceInput.value),
        icon: iconInput.value
    };

    products.push(newProduct);
    localStorage.setItem('kasir_products', JSON.stringify(products));
    
    nameInput.value = '';
    priceInput.value = '';
    
    renderProducts();
    alert(`Sukses! "${trimmedName}" berhasil ditambahkan ke etalase.`);
}

// Hapus Item Produk
function deleteProduct(id) {
    if (confirm("Apakah Anda yakin ingin menghapus item ini dari etalase?")) {
        products = products.filter(p => p.id !== id);
        localStorage.setItem('kasir_products', JSON.stringify(products));
        cart = cart.filter(item => item.id !== id);
        updateCartUI();
        renderProducts();
    }
}

// Tampilkan Daftar Produk dalam Admin Panel
function renderAdminProductList() {
    const listContainer = document.getElementById('adminProductList');
    if (!listContainer) return;
    listContainer.innerHTML = '';

    products.forEach(product => {
        const row = document.createElement('div');
        row.style = "display:flex; justify-content:space-between; align-items:center; background:rgba(255,255,255,0.05); padding:10px; border-radius:8px;";
        row.innerHTML = `
            <span><i class="fa-solid ${product.icon}"></i> ${product.name} - Rp ${product.price.toLocaleString('id-ID')}</span>
            <button onclick="deleteProduct(${product.id})" style="background:none; border:none; color:#ef4444; cursor:pointer; font-size:1.1rem;">
                <i class="fa-solid fa-trash-can"></i>
            </button>
        `;
        listContainer.appendChild(row);
    });
}

function openAdminModal() {
    document.getElementById('adminModal').classList.add('active');
    renderAdminProductList();
}
function closeAdminModal() {
    document.getElementById('adminModal').classList.remove('active');
}

// Manajemen operasi keranjang belanja kasir
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.qty++;
    } else {
        cart.push({ ...product, qty: 1 });
    }
    updateCartUI();
}

function changeQty(productId, amount) {
    const item = cart.find(p => p.id === productId);
    if (!item) return;

    item.qty += amount;
    if (item.qty <= 0) {
        cart = cart.filter(p => p.id !== productId);
    }
    updateCartUI();
}

function updateCartUI() {
    const cartItemsContainer = document.getElementById('cartItems');
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<div class="empty-cart-msg">Keranjang masih kosong</div>';
        document.getElementById('subtotal').innerText = "Rp 0";
        document.getElementById('tax').innerText = "Rp 0";
        document.getElementById('total').innerText = "Rp 0";
        return;
    }

    cartItemsContainer.innerHTML = '';
    let subtotal = 0;

    cart.forEach(item => {
        const itemTotal = item.price * item.qty;
        subtotal += itemTotal;

        const div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML = `
            <div class="item-info">
                <h4>${item.name}</h4>
                <span>${item.qty}x - Rp ${itemTotal.toLocaleString('id-ID')}</span>
            </div>
            <div class="item-qty-controls">
                <button class="qty-btn" onclick="changeQty(${item.id}, -1)">-</button>
                <span>${item.qty}</span>
                <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
            </div>
        `;
        cartItemsContainer.appendChild(div);
    });

    const tax = subtotal * 0;
    const total = subtotal + tax;

    document.getElementById('subtotal').innerText = `Rp ${subtotal.toLocaleString('id-ID')}`;
    document.getElementById('tax').innerText = `Rp ${tax.toLocaleString('id-ID')}`;
    document.getElementById('total').innerText = `Rp ${total.toLocaleString('id-ID')}`;
}

// Manajemen Proses Pembayaran Merchant & Simulasinya
function openPaymentModal() {
    if (cart.length === 0) {
        alert("Keranjang Anda masih kosong!");
        return;
    }
    document.getElementById('paymentModal').classList.add('active');
    document.getElementById('paymentDetails').innerHTML = ''; 
}

function closePaymentModal() {
    document.getElementById('paymentModal').classList.remove('active');
}

function selectPayment(method) {
    const detailsContainer = document.getElementById('paymentDetails');
    const totalPay = document.getElementById('total').innerText;
    
    let content = `<h4>Pembayaran Menggunakan ${method}</h4>`;
    
    if (method === 'QRIS') {
        content += `
            <p>Silahkan scan QRIS Merchant resmi kami sebesar <strong style="color: #10b981;">${totalPay}</strong></p>
            
            <div class="qris-container">
                <img src="qris.jpg" alt="QRIS Merchant" class="qris-image">
            </div>
            
            <p style="font-size:0.85rem; color: var(--text-muted); margin-bottom: 10px;">QRIS a/n: <strong>ARYA PUTRA DEWANTARA</strong></p>
            <button class="btn btn-primary" style="display:inline-block; width:auto; padding:10px 20px; margin-top:10px;" onclick="processSimulation()">Konfirmasi Sudah Bayar</button>
        `;
    } else if (method === 'DANA' || method === 'GOPAY') {
        content += `
            <p>Silahkan transfer atau kirim tagihan ke E-Wallet Owner:</p>
            <div style="background:rgba(255,255,255,0.08); padding: 15px; border-radius:12px; display:inline-block; margin: 15px 0; width: 100%;">
                <p>Nomor HP ${method}: <strong style="color:#10b981;">0822-5730-8558</strong></p>
                <p>Atas Nama: <strong style="color:#f8fafc;">ARYA PUTRA DEWANTARA</strong></p>
            </div>
            <p>Total Tagihan: <strong>${totalPay}</strong></p>
            <button class="btn btn-primary" style="display:inline-block; width:auto; padding:10px 20px; margin-top:10px;" onclick="processSimulation()">Konfirmasi Sudah Bayar</button>
        `;
    } else if (method === 'SeaBank') {
        content += `
            <p>Silahkan transfer manual melalui Mobile Banking Anda ke rekening berikut:</p>
            <div style="background:rgba(255,255,255,0.08); padding: 15px; border-radius:12px; display:inline-block; margin: 15px 0; width: 100%; text-align: left;">
                <p style="margin-bottom: 5px;"><i class="fa-solid fa-bank" style="color: #ff5722;"></i> Bank: <strong>SeaBank (PT Bank Seabank Indonesia)</strong></p>
                <p style="margin-bottom: 5px;"><i class="fa-solid fa-credit-card"></i> No. Rekening: <strong style="color:#ff5722; font-size: 1.1rem;">9013 2545 8106</strong></p>
                <p><i class="fa-solid fa-user"></i> Atas Nama: <strong>ARYA PUTRA DEWANTARA</strong></p>
            </div>
            <p>Total yang harus ditransfer: <strong style="color:#10b981; font-size: 1.2rem;">${totalPay}</strong></p>
            <button class="btn btn-primary" style="display:inline-block; width:auto; padding:10px 20px; margin-top:10px;" onclick="processSimulation()">Konfirmasi Transfer</button>
        `;
    }
    
    detailsContainer.innerHTML = content;
}

function processSimulation() {
    alert("Transaksi Selesai! Mengosongkan keranjang belanja.");
    cart = [];
    updateCartUI();
    closePaymentModal();
}

// Cetak dan export data penjualan menjadi berkas excel spreadsheet (.xlsx)
function exportToExcel() {
    if (cart.length === 0) {
        alert("Tidak ada data transaksi yang dapat disimpan!");
        return;
    }

    // 1. Menyusun struktur data laporan
    const excelData = cart.map((item, index) => ({
        "No": index + 1,
        "Nama Produk": item.name,
        "Harga Satuan (IDR)": item.price,
        "Jumlah Beli": item.qty,
        "Total (IDR)": item.price * item.qty
    }));

    const subtotal = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
    const pajak = subtotal * 0;
    const totalAkhir = subtotal + pajak;

    excelData.push({});
    excelData.push({ "Nama Produk": "Subtotal", "Total (IDR)": subtotal });
    excelData.push({ "Nama Produk": "Pajak (10%)", "Total (IDR)": pajak });
    excelData.push({ "Nama Produk": "Total Akhir", "Total (IDR)": totalAkhir });

    // 2. Membuat file Spreadsheet Excel di memori browser
    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan Transaksi");

    const fileName = `Laporan_Kasir_${Date.now()}.xlsx`;
    
    // Tetap unduh file di lokal perangkat kasir sebagai arsip fisik
    XLSX.writeFile(workbook, fileName);

    // 3. PROSES OTOMATISASI KIRIM EMAIL KE PENGELOLA
    // Mengonversi dokumen excel menjadi biner array buffer
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    
    // Mengubah data biner ke format teks Base64 agar bisa dilampirkan ke email
    const base64Data = btoa(
        String.fromCharCode.apply(null, new Uint8Array(excelBuffer))
    );

    // Menyiapkan parameter data yang akan dikirim ke EmailJS
    const templateParams = {
        to_email: "ap06092007@gmail.com", // GAANTI dengan email pengelola/owner Anda
        subject: `LAPORAN PENJUALAN KASIR - ${new Date().toLocaleDateString('id-ID')}`,
        message: `Halo Pengelola, berikut dilampirkan laporan transaksi masuk sistem Kasir Pintar POS baru. Total omset masuk: Rp ${totalAkhir.toLocaleString('id-ID')}`,
        content_attachment: base64Data, // Data file excel rahasia
        file_name: fileName
    };

    // Eksekusi pengiriman email lewat API EmailJS
    // Ganti "YOUR_SERVICE_ID" dan "YOUR_TEMPLATE_ID" sesuai dashboard EmailJS Anda
    emailjs.send("service_gpsub3p", "template_2vs0oka", templateParams)
        .then(() => {
            alert("Laporan penjualan berhasil diarsipkan dan dikirim ke email pengelola!");
        })
        .catch((error) => {
            console.error("Gagal mengirim email laporan:", error);
            alert("File terunduh, namun gagal sinkronisasi kirim ke email pengelola.");
        });
}
    if (cart.length === 0) {
        alert("Tidak ada data transaksi yang dapat disimpan!");
        return;
    }

    const excelData = cart.map((item, index) => ({
        "No": index + 1,
        "Nama Produk": item.name,
        "Harga Satuan (IDR)": item.price,
        "Jumlah Beli": item.qty,
        "Total (IDR)": item.price * item.qty
    }));

    const subtotal = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
    const pajak = subtotal * 0;
    const totalAkhir = subtotal + pajak;

    excelData.push({});
    excelData.push({ "Nama Produk": "Subtotal", "Total (IDR)": subtotal });
    excelData.push({ "Nama Produk": "Pajak (0%)", "Total (IDR)": pajak });
    excelData.push({ "Nama Produk": "Total Akhir", "Total (IDR)": totalAkhir });

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan Transaksi");

    const fileName = `Transaksi_Kasir_${Date.now()}.xlsx`;
    XLSX.writeFile(workbook, fileName);

window.onload = renderProducts;
