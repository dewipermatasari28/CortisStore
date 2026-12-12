
/* =====================================
   KONEKSI SUPABASE
===================================== */

const SUPABASE_URL = "https://hvbmrcdvriysvvwqnsyl.supabase.co";

const SUPABASE_ANON_KEY = "sb_publishable_vk80Bm0XqjqeFg1oKeGyMA_pBYQbSM-";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);

/* =====================================
   DATA PRODUK
===================================== */

const produk = [
    {
        id: 1,
        nama: "CORTIS Album RED RED",
        kategori: "Album",
        harga: 250000,
        gambar: "https://i.pinimg.com/736x/0b/b8/98/0bb898f129f09c76c6372b84c1cf0795.jpg"
    },
    {
        id: 2,
        nama: "CORTIS Lightstick",
        kategori: "Lightstick",
        harga: 350000,
        gambar: "https://i.pinimg.com/736x/0e/cf/4d/0ecf4d706a37f47bbfe5c5612b4d72e9.jpg"
    },
    {
        id: 3,
        nama: "CORTIS Photocard",
        kategori: "Photocard",
        harga: 50000,
        gambar: "https://i.pinimg.com/1200x/24/86/e1/2486e150de5562af434cd0fbd4f571c7.jpg"
    },
    {
        id: 4,
        nama: "CORTIS Ball",
        kategori: "Accessories",
        harga: 100000,
        gambar: "https://i.pinimg.com/736x/4a/ee/9f/4aee9f266509e3670fca2b1440fed63f.jpg"
    },
    {
        id: 5,
        nama: "COER 1st Anniversary Merch",
        kategori: "Accessories",
        harga: 300000,
        gambar: "https://i.pinimg.com/1200x/78/e5/d5/78e5d5a36dc6c25b037800ced2bd7fd6.jpg"
    },
    {
        id: 6,
        nama: "Cortis Color Outside The Lines Concept Photo",
        kategori: "Album",
        harga: 180000,
        gambar: "https://i.pinimg.com/736x/22/ca/79/22ca79fd564cc84c9bc82c688ca5ca6f.jpg"
    },
    {
        id: 7,
        nama: "CORTIS PHOTOBOOK and photocard",
        kategori: "Photocard",
        harga: 75000,
        gambar: "https://i.pinimg.com/1200x/26/e9/20/26e920a66831a0fcfba93255475ee677.jpg"
    },
    {
        id: 8,
        nama: "Cortis birthday party ball",
        kategori: "Accessories",
        harga: 40000,
        gambar: "https://i.pinimg.com/736x/68/b2/e4/68b2e4c8f023d6bd9238c043cd7b80d7.jpg"
    }
];

let keranjang = [];
let modeDaftar = false;


/* =====================================
   FORMAT RUPIAH
===================================== */

function rupiah(angka) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0
    }).format(angka);
}


/* =====================================
   PESAN LOGIN
===================================== */

function pesanAuth(teks, jenis = "") {
    const elemen = document.getElementById("pesan-auth");

    if (!elemen) return;

    elemen.textContent = teks;
    elemen.className = "pesan-auth " + jenis;
}


/* =====================================
   TAMPILAN LOGIN DAN DAFTAR
===================================== */

function aturTampilanAuth() {
    document.getElementById("judul-auth").textContent =
        modeDaftar ? "Create your account" : "Welcome back!";

    document.getElementById("deskripsi-auth").textContent =
        modeDaftar
            ? "Daftar untuk mulai menjelajahi merchandise CORTIS."
            : "Masuk ke akun kamu untuk melanjutkan belanja.";

    document.getElementById("tombol-auth").textContent =
        modeDaftar ? "Daftar" : "Login";

    document.getElementById("teks-ganti-auth").textContent =
        modeDaftar ? "Sudah punya akun?" : "Belum punya akun?";

    document.getElementById("link-ganti-auth").textContent =
        modeDaftar ? "Login di sini" : "Daftar di sini";

    document.getElementById("auth-password").value = "";

    pesanAuth("");
}


/* =====================================
   LOGIN DAN DAFTAR SUPABASE
===================================== */

async function prosesAuth(event) {
    event.preventDefault();

    const email = document.getElementById("auth-email").value.trim();
    const password = document.getElementById("auth-password").value;
    const tombol = document.getElementById("tombol-auth");

    tombol.disabled = true;
    tombol.textContent = "Memproses...";

    try {
        if (modeDaftar) {
            const { data, error } = await supabaseClient.auth.signUp({
                email: email,
                password: password
            });

            if (error) throw error;

            if (data.session) {
                tampilkanAplikasi(data.user);
            } else {
                modeDaftar = false;
                aturTampilanAuth();

                pesanAuth(
                    "Pendaftaran berhasil. Periksa email untuk konfirmasi akun, lalu login.",
                    "sukses"
                );
            }

        } else {
            const { data, error } =
                await supabaseClient.auth.signInWithPassword({
                    email: email,
                    password: password
                });

            if (error) throw error;

            tampilkanAplikasi(data.user);
        }

    } catch (error) {
        pesanAuth(error.message, "error");

    } finally {
        tombol.disabled = false;
        tombol.textContent = modeDaftar ? "Daftar" : "Login";
    }
}


/* =====================================
   TAMPILKAN WEBSITE SETELAH LOGIN
===================================== */

function tampilkanAplikasi(user) {
    document.getElementById("auth").style.display = "none";
    document.getElementById("header-utama").style.display = "flex";
    document.getElementById("footer-utama").style.display = "block";

    document.getElementById("email-pengguna").textContent =
        user.email || "";

    tampilProduk();
    tampilKeranjang();
    tampilkanHalaman("home");
}


/* =====================================
   CEK SESSION LOGIN
===================================== */

async function cekSession() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        pesanAuth(error.message, "error");
        return;
    }

    if (data.session) {
        tampilkanAplikasi(data.session.user);
    } else {
        document.getElementById("auth").style.display = "flex";
        document.getElementById("header-utama").style.display = "none";
        document.getElementById("footer-utama").style.display = "none";
    }

    supabaseClient.auth.onAuthStateChange((event, session) => {
        if (event === "SIGNED_IN" && session) {
            tampilkanAplikasi(session.user);
        }

        if (event === "SIGNED_OUT") {
            document.getElementById("auth").style.display = "flex";
            document.getElementById("header-utama").style.display = "none";
            document.getElementById("footer-utama").style.display = "none";

            document.querySelectorAll(".halaman").forEach(halaman => {
                halaman.style.display = "none";
            });
        }
    });
}


/* =====================================
   LOGOUT
===================================== */

async function logout() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert("Gagal logout: " + error.message);
        return;
    }

    keranjang = [];
    tampilKeranjang();

    document.getElementById("form-auth").reset();

    modeDaftar = false;
    aturTampilanAuth();
}


/* =====================================
   PINDAH HALAMAN
===================================== */

function tampilkanHalaman(id) {
    document.querySelectorAll(".halaman").forEach(halaman => {
        halaman.style.display = "none";
    });

    const halamanTujuan = document.getElementById(id);

    if (halamanTujuan) {
        halamanTujuan.style.display =
            id === "home" ? "flex" : "block";
    }

    if (id === "keranjang") {
        tampilKeranjang();
    }

    if (id === "pemesanan") {
        tampilRingkasan();
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


/* =====================================
   MENAMPILKAN PRODUK
===================================== */

function tampilProduk(data = produk) {
    const tempatProduk = document.getElementById("daftar-produk");

    if (!tempatProduk) return;

    tempatProduk.innerHTML = "";

    data.forEach(item => {
        tempatProduk.innerHTML += `
            <div class="kartu-produk">
                <img src="${item.gambar}" alt="${item.nama}">
                <h3>${item.nama}</h3>
                <p>${item.kategori}</p>
                <h4>${rupiah(item.harga)}</h4>

                <button onclick="tambahKeranjang(${item.id})">
                    Tambah ke Keranjang
                </button>
            </div>
        `;
    });
}


/* =====================================
   FILTER PRODUK
===================================== */

function filterProduk(kategori) {
    const hasil = kategori === "Semua"
        ? produk
        : produk.filter(item => item.kategori === kategori);

    tampilProduk(hasil);
}


/* =====================================
   TAMBAH KE KERANJANG
===================================== */

function tambahKeranjang(id) {
    const item = produk.find(p => p.id === id);

    if (!item) return;

    const sudahAda = keranjang.find(p => p.id === id);

    if (sudahAda) {
        sudahAda.jumlah++;
    } else {
        keranjang.push({
            ...item,
            jumlah: 1
        });
    }

    tampilKeranjang();

    alert("Produk berhasil ditambahkan ke keranjang!");
}


/* =====================================
   MENAMPILKAN KERANJANG
===================================== */

function tampilKeranjang() {
    const tempatKeranjang = document.getElementById("isi-keranjang");
    const totalHarga = document.getElementById("total-harga");
    const jumlahKeranjang = document.getElementById("jumlah-keranjang");

    if (!tempatKeranjang || !totalHarga) return;

    tempatKeranjang.innerHTML = "";

    if (keranjang.length === 0) {
        tempatKeranjang.innerHTML = "<p>Keranjang masih kosong.</p>";
    }

    keranjang.forEach(item => {
        tempatKeranjang.innerHTML += `
            <div class="item-keranjang">
                <h3>${item.nama}</h3>
                <p>Harga: ${rupiah(item.harga)}</p>
                <p>Jumlah: ${item.jumlah}</p>
                <p>Subtotal: ${rupiah(item.harga * item.jumlah)}</p>

                <button onclick="ubahJumlah(${item.id}, 1)">+</button>
                <button onclick="ubahJumlah(${item.id}, -1)">-</button>
                <button onclick="hapusProduk(${item.id})">Hapus</button>
            </div>
        `;
    });

    totalHarga.textContent = rupiah(hitungTotal());

    if (jumlahKeranjang) {
        jumlahKeranjang.textContent =
            keranjang.reduce((total, item) => total + item.jumlah, 0);
    }
}


/* =====================================
   UBAH JUMLAH PRODUK
===================================== */

function ubahJumlah(id, perubahan) {
    const item = keranjang.find(p => p.id === id);

    if (!item) return;

    item.jumlah += perubahan;

    if (item.jumlah <= 0) {
        hapusProduk(id);
    } else {
        tampilKeranjang();
    }
}


/* =====================================
   HAPUS PRODUK
===================================== */

function hapusProduk(id) {
    keranjang = keranjang.filter(item => item.id !== id);
    tampilKeranjang();
}


/* =====================================
   HITUNG TOTAL
===================================== */

function hitungTotal() {
    return keranjang.reduce(
        (total, item) => total + (item.harga * item.jumlah),
        0
    );
}


/* =====================================
   LANJUT PEMESANAN
===================================== */

function lanjutPemesanan() {
    if (keranjang.length === 0) {
        alert("Keranjang masih kosong!");
        return;
    }

    tampilkanHalaman("pemesanan");
}


/* =====================================
   RINGKASAN PESANAN
===================================== */

function tampilRingkasan() {
    const ringkasan = document.getElementById("ringkasan");
    const totalPesanan = document.getElementById("total-pesanan");

    if (!ringkasan || !totalPesanan) return;

    ringkasan.innerHTML = "";

    keranjang.forEach(item => {
        ringkasan.innerHTML += `
            <p>
                ${item.nama} x ${item.jumlah}
                = ${rupiah(item.harga * item.jumlah)}
            </p>
        `;
    });

    totalPesanan.textContent = rupiah(hitungTotal());
}


/* =====================================
   SIMPAN PESANAN KE SUPABASE
===================================== */

async function simpanPesanan() {
    if (keranjang.length === 0) {
        alert("Keranjang masih kosong!");
        return;
    }

    const nama = document.getElementById("nama").value.trim();
    const telepon = document.getElementById("telepon").value.trim();
    const alamat = document.getElementById("alamat").value.trim();

    const pesan = document.getElementById("pesan-pemesanan");
    const tombol = document.getElementById("tombol-simpan-pesanan");

    if (!nama || !telepon || !alamat) {
        alert("Silakan lengkapi semua data pemesanan!");
        return;
    }

    if (!/^[0-9+\-\s]{8,15}$/.test(telepon)) {
        alert("Nomor telepon tidak valid!");
        return;
    }

    tombol.disabled = true;
    tombol.textContent = "Menyimpan...";

    try {
        const { data: userData, error: userError } =
            await supabaseClient.auth.getUser();

        if (userError) throw userError;

        if (!userData.user) {
            throw new Error("Silakan login kembali.");
        }

        const nomorPesanan =
            "COR-" + Date.now().toString().slice(-8);

        const total = hitungTotal();

        // SIMPAN PESANAN UTAMA
        const { data: pesananBaru, error: pesananError } =
            await supabaseClient
                .from("orders")
                .insert([{
                    user_id: userData.user.id,
                    order_number: nomorPesanan,
                    customer_name: nama,
                    phone: telepon,
                    address: alamat,
                    total_amount: total,
                    status: "Menunggu"
                }])
                .select("id, order_number")
                .single();

        if (pesananError) throw pesananError;

        // SIMPAN DETAIL PESANAN
        const detailPesanan = keranjang.map(item => ({
            order_id: pesananBaru.id,
            product_id: item.id,
            product_name: item.nama,
            category: item.kategori,
            price: item.harga,
            quantity: item.jumlah,
            subtotal: item.harga * item.jumlah
        }));

        const { error: detailError } = await supabaseClient
            .from("order_items")
            .insert(detailPesanan);

        if (detailError) {
            await supabaseClient
                .from("orders")
                .delete()
                .eq("id", pesananBaru.id);

            throw detailError;
        }

        document.getElementById("nomor-pesanan").textContent =
            pesananBaru.order_number;

        document.getElementById("popup").style.display = "flex";

        keranjang = [];
        tampilKeranjang();

        document.getElementById("nama").value = "";
        document.getElementById("telepon").value = "";
        document.getElementById("alamat").value = "";

        pesan.textContent = "";

    } catch (error) {
        pesan.textContent =
            "Pesanan gagal disimpan: " + error.message;

        pesan.className = "pesan-auth error";

    } finally {
        tombol.disabled = false;
        tombol.textContent = "Selesaikan Pesanan";
    }
}


/* =====================================
   TUTUP POPUP
===================================== */

function tutupPopup() {
    document.getElementById("popup").style.display = "none";
    tampilkanHalaman("home");
}


/* =====================================
   EVENT WEBSITE
===================================== */

document.addEventListener("DOMContentLoaded", () => {

    document.getElementById("form-auth")
        .addEventListener("submit", prosesAuth);

    document.getElementById("link-ganti-auth")
        .addEventListener("click", event => {
            event.preventDefault();

            modeDaftar = !modeDaftar;

            aturTampilanAuth();
        });

    const tombolPassword =
        document.getElementById("toggle-password");

    tombolPassword.addEventListener("click", () => {
        const inputPassword =
            document.getElementById("auth-password");

        const sedangTerlihat =
            inputPassword.type === "text";

        inputPassword.type =
            sedangTerlihat ? "password" : "text";

        tombolPassword.setAttribute(
            "aria-label",
            sedangTerlihat
                ? "Tampilkan password"
                : "Sembunyikan password"
        );
    });

    cekSession();
});
