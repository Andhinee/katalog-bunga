const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const multer = require('multer');
const cors = require('cors');
const path = require('path');

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
// Serve static files (Frontend)
app.use(express.static(path.join(__dirname, '../public')));

// Konfigurasi Supabase
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

// Konfigurasi Multer (Untuk handle upload file di memory sementara)
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// --- API ROUTES ---

// 1. GET Semua Bunga
app.get('/api/flowers', async (req, res) => {
    try {
        const { data, error } = await supabase.from('flowers').select('*');
        if (error) throw error;
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. POST Bunga Baru (Dengan Upload Gambar Lokal)
// upload.single('image') artinya menerima input file dengan name="image"
app.post('/api/flowers', upload.single('image'), async (req, res) => {
    try {
        const { name, latin_name, category, description, habitat, meaning, care_tips } = req.body;
        const file = req.file;

        let publicUrl = '';

        // Proses Upload ke Supabase Storage
        if (file) {
            const fileName = `flower-${Date.now()}-${file.originalname}`;
            const { data: uploadData, error: uploadError } = await supabase
                .storage
                .from('flower-images') // Nama bucket yg dibuat tadi
                .upload(fileName, file.buffer, {
                    contentType: file.mimetype
                });

            if (uploadError) throw uploadError;

            // Dapatkan URL Publik
            const { data: urlData } = supabase
                .storage
                .from('flower-images')
                .getPublicUrl(fileName);
            
            publicUrl = urlData.publicUrl;
        }

        // Simpan Data ke Database
        const { data, error } = await supabase
            .from('flowers')
            .insert([{
                name, latin_name, category, description, habitat, meaning, care_tips,
                image_url: publicUrl
            }])
            .select();

        if (error) throw error;
        res.status(201).json(data);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. GET Semua Artikel
app.get('/api/articles', async (req, res) => {
    try {
        const { data, error } = await supabase.from('articles').select('*');
        if (error) throw error;
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Jalankan Server (Hanya untuk lokal, Vercel handle otomatis)
if (process.env.NODE_ENV !== 'production') {
    app.listen(port, () => {
        console.log(`Server berjalan di port ${port}`);
    });
}

module.exports = app;