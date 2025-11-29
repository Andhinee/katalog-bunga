/* =========================================
   KONFIGURASI DASAR
   ========================================= */
const API_URL = '/api'; // Menggunakan relative path agar kompatibel dengan Vercel

/* =========================================
   HELPER FUNCTIONS (Fungsi Bantuan)
   ========================================= */

// Fungsi untuk mengambil data dari API (GET)
async function fetchData(endpoint) {
    try {
        const response = await fetch(`${API_URL}${endpoint}`);
        if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error("Error fetching data:", error);
        return [];
    }
}

/* =========================================
   HALAMAN: HOME (index.html)
   ========================================= */

async function loadFeaturedFlowers() {
    const container = document.getElementById('featured-flowers');
    if (!container) return; // Hentikan jika elemen tidak ada di halaman ini

    container.innerHTML = '<p style="text-align:center; width:100%;">Sedang memuat data...</p>';

    const flowers = await fetchData('/flowers');
    
    // Ambil 4 bunga pertama saja untuk ditampilkan di Home
    if (flowers.length > 0) {
        container.innerHTML = flowers.slice(0, 4).map(flower => `
            <div class="card">
                <img src="${flower.image_url}" alt="${flower.name}" loading="lazy">
                <div class="card-content">
                    <span class="tag">${flower.category}</span>
                    <h3 class="card-title">${flower.name}</h3>
                    <p>${flower.meaning || 'Bunga yang indah dan penuh makna.'}</p>
                </div>
            </div>
        `).join('');
    } else {
        container.innerHTML = '<p style="text-align:center;">Belum ada data bunga.</p>';
    }
}

/* =========================================
   HALAMAN: JENIS BUNGA (jenis-bunga.html)
   ========================================= */

async function loadAllFlowers() {
    const container = document.getElementById('flower-list');
    if (!container) return;

    container.innerHTML = '<p style="text-align:center; width:100%;">Sedang memuat katalog...</p>';
    
    const flowers = await fetchData('/flowers');

    if (flowers.length > 0) {
        container.innerHTML = flowers.map(flower => `
            <div class="card">
                <img src="${flower.image_url}" alt="${flower.name}" loading="lazy">
                <div class="card-content">
                    <span class="tag">${flower.category}</span>
                    <h3 class="card-title">${flower.name}</h3>
                    <p><i>${flower.latin_name || ''}</i></p>
                    <p class="desc-preview">${flower.description ? flower.description.substring(0, 80) + '...' : 'Tidak ada deskripsi.'}</p>
                    <button onclick="alert('Tips Perawatan: \\n' + '${flower.care_tips || 'Siram secukupnya.'}')" 
                        style="margin-top:10px; padding:8px 15px; background:var(--primary); border:none; color:white; border-radius:5px; cursor:pointer; font-size:0.9rem;">
                        Lihat Perawatan
                    </button>
                </div>
            </div>
        `).join('');
    } else {
        container.innerHTML = '<p style="text-align:center;">Belum ada data bunga.</p>';
    }
}

/* =========================================
   HALAMAN: GALERI (galeri.html)
   ========================================= */

async function loadGallery() {
    const container = document.getElementById('gallery-container');
    if (!container) return;

    container.innerHTML = '<p style="text-align:center; width:100%;">Memuat galeri...</p>';

    const flowers = await fetchData('/flowers');

    if (flowers.length > 0) {
        container.innerHTML = flowers.map(flower => `
            <div class="gallery-item" data-category="${flower.category}" onclick="openLightbox('${flower.image_url}', '${flower.name}')">
                <img src="${flower.image_url}" alt="${flower.name}" loading="lazy">
                <div style="position: absolute; bottom: 0; background: rgba(0,0,0,0.6); color: white; width: 100%; padding: 8px; text-align: center; font-size: 0.9rem;">
                    ${flower.name}
                </div>
            </div>
        `).join('');
    } else {
        container.innerHTML = '<p style="text-align:center;">Galeri kosong.</p>';
    }
}

// Fungsi Filter Galeri (Global Scope)
window.filterGallery = function(category) {
    const items = document.querySelectorAll('.gallery-item');
    const btns = document.querySelectorAll('.filter-btn');
    
    // Atur tombol aktif
    if (event && event.target) {
        btns.forEach(btn => btn.classList.remove('active'));
        event.target.classList.add('active');
    }

    // Filter item
    items.forEach(item => {
        if (category === 'all' || item.dataset.category === category) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
};

// Fungsi Lightbox (Popup Gambar)
window.openLightbox = function(url, name) {
    const modal = document.getElementById("myLightbox");
    const modalImg = document.getElementById("img01");
    const captionText = document.getElementById("caption");
    
    if (modal && modalImg) {
        modal.style.display = "block";
        modalImg.src = url;
        if(captionText) captionText.innerHTML = name;
    }
};

window.closeLightbox = function() {
    const modal = document.getElementById("myLightbox");
    if (modal) modal.style.display = "none";
};

/* =========================================
   HALAMAN: ARTIKEL (artikel.html)
   ========================================= */

async function loadArticles() {
    const container = document.getElementById('article-list');
    if (!container) return;

    container.innerHTML = '<p style="text-align:center;">Memuat artikel...</p>';
    
    const articles = await fetchData('/articles');

    if (articles.length > 0) {
        container.innerHTML = articles.map(art => `
            <div class="card">
                <img src="${art.image_url || 'https://images.unsplash.com/photo-1550989460-0adf9ea622e2?q=80&w=600'}" alt="${art.title}">
                <div class="card-content">
                    <h3 class="card-title">${art.title}</h3>
                    <p>${art.summary || 'Simak informasi menarik seputar dunia flora di sini.'}</p>
                    <br>
                    <button class="btn-cta" style="font-size:0.8rem; padding:8px 20px;" onclick="alert('Fitur baca detail artikel akan segera hadir!')">Baca Selengkapnya</button>
                </div>
            </div>
        `).join('');
    } else {
        container.innerHTML = '<p style="text-align:center;">Belum ada artikel yang tersedia.</p>';
    }
}

/* =========================================
   HALAMAN: ADMIN (admin.html) - UPLOAD DATA
   ========================================= */

async function handleUpload(event) {
    event.preventDefault(); // Mencegah reload halaman
    
    const form = event.target;
    const formData = new FormData(form); // Mengambil data input text & file gambar
    const btn = document.getElementById('btn-submit');

    // Ubah status tombol
    const originalText = btn.innerText;
    btn.innerText = "Mengupload...";
    btn.disabled = true;

    try {
        const response = await fetch(`${API_URL}/flowers`, {
            method: 'POST',
            body: formData // Kirim FormData (Multipart)
        });

        const result = await response.json();

        if (response.ok) {
            alert('✅ Berhasil upload bunga!');
            form.reset(); // Kosongkan form setelah sukses
        } else {
            throw new Error(result.error || 'Gagal mengupload data');
        }
    } catch (err) {
        console.error(err);
        alert('❌ Error: ' + err.message);
    } finally {
        // Kembalikan tombol seperti semula
        btn.innerText = originalText;
        btn.disabled = false;
    }
}

/* =========================================
   INITIALIZATION (Saat Halaman Dimuat)
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {
    // Panggil fungsi loader sesuai halaman yang aktif
    loadFeaturedFlowers();
    loadAllFlowers();
    loadGallery();
    loadArticles();
    
    // Listener untuk Form Upload (Hanya di halaman admin)
    const uploadForm = document.getElementById('upload-form');
    if (uploadForm) {
        uploadForm.addEventListener('submit', handleUpload);
    }

    // Listener untuk menutup Lightbox jika klik di luar gambar
    const lightbox = document.getElementById("myLightbox");
    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });
    }
});