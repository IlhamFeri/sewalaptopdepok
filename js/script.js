/* =====================================================================
   sewalaptopdepok.id — script.js
   JavaScript murni (vanilla). Tidak ada backend, database, atau framework.
   ===================================================================== */

/* ---------------------------------------------------------------------
   1. KONFIGURASI  (bagian yang kemungkinan perlu Anda ubah)
   --------------------------------------------------------------------- */

/**
 * NOMOR WHATSAPP ADMIN — satu-satunya tempat untuk mengganti nomor.
 *
 * Format internasional TANPA tanda +, spasi, atau strip.
 * Dua nomor yang muncul di poster Anda:
 *   +62-838-7257-0332  ->  "6283872570332"
 *   +62-838-7257-0932  ->  "6283872570932"
 *
 * Nomor sengaja TIDAK dipilih otomatis. Isi dengan nomor yang benar, contoh:
 *   const WHATSAPP_NUMBER = "6283872570332";
 */
const WHATSAPP_NUMBER = "6283872570932";

/**
 * LOKASI / ALAMAT — dikosongkan karena belum ada informasi resmi.
 * Isi salah satu atau semuanya; kotak "Lokasi" di bagian Kontak
 * baru akan tampil jika minimal satu terisi.
 */
const LOCATION = {
  address: "",       // contoh: "Jl. Contoh No. 1, Depok, Jawa Barat"
  mapsUrl: "",       // tautan Google Maps biasa (tombol "Buka di Google Maps")
  mapsEmbedUrl: ""   // URL "Embed a map" dari Google Maps (opsional, untuk peta tertanam)
};

/** Pesan WhatsApp otomatis. {produk} diganti nama laptop yang dipilih. */
const WA_MESSAGES = {
  general:
    "Halo sewalaptopdepok.id, saya ingin bertanya mengenai layanan sewa laptop. Mohon informasi lebih lanjut mengenai ketersediaan dan proses penyewaannya.",
  verification:
    "Halo sewalaptopdepok.id, saya ingin menyewa laptop dan ingin menanyakan proses verifikasi penyewa. Mohon arahannya.",
  product:
    "Halo sewalaptopdepok.id, saya tertarik untuk menyewa {produk}. Mohon informasi lebih lanjut mengenai ketersediaan dan proses penyewaannya."
};

/* ---------------------------------------------------------------------
   2. DATA PRODUK  (satu array — edit di sini untuk memperbarui katalog)
   ---------------------------------------------------------------------
   - Harga ditulis sebagai angka (tanpa titik). Format "Rp99.000" dibuat otomatis.
   - image: nama file di folder assets/images/
   - isIllustration: true  -> kartu menampilkan label "Foto ilustrasi".
     Ubah menjadi false setelah Anda memasang foto unit yang asli.
   --------------------------------------------------------------------- */
const PRODUCTS = [
  {
    id: "lenovo-ideapad-3",
    name: "Lenovo IdeaPad 3",
    badge: "Pelajar & Office",
    image: "assets/images/ideaped-3.webp",
    specs: [
      { label: "Processor", value: "Ryzen 3" },
      { label: "RAM", value: "8 GB" },
      { label: "Storage", value: "SSD 256 GB" }
    ],
    usage: "Skripsi, Office, Browsing",
    price: { daily: 99000, weekly: 595000, monthly: 1950000 }
  },
  {
    id: "asus-vivobook-14",
    name: "ASUS VivoBook 14",
    badge: "Multitasking",
    image: "assets/images/vivobook-14.webp",
    specs: [
      { label: "Processor", value: "Intel Core i3" },
      { label: "RAM", value: "8 GB" },
      { label: "Storage", value: "SSD 512 GB" }
    ],
    usage: "Multitasking, Olah Data Menengah",
    price: { daily: 130000, weekly: 630000, monthly: 2100000 }
  },
  {
    id: "advan-workplus-heritage",
    name: "Advan Workplus Heritage",
    badge: "Coding Ringan",
    image: "assets/images/heritage.webp",
    specs: [
      { label: "Processor", value: "Ryzen 5" },
      { label: "RAM", value: "8 GB" },
      { label: "Storage", value: "SSD 256 GB" }
    ],
    usage: "Proyek ringan-menengah, Programming dan Coding ringan",
    price: { daily: 135000, weekly: 650000, monthly: 2250000 }
  },
  {
    id: "hp-pavilion-14",
    name: "HP Pavilion 14",
    badge: "Programming & Desain",
    image: "assets/images/pavilion-14.webp",
    specs: [
      { label: "Processor", value: "Intel Core i7 / Ryzen 7" },
      { label: "RAM", value: "16 GB" },
      { label: "Storage", value: "SSD 512 GB" }
    ],
    usage: "Programming, Desain Grafis Menengah",
    price: { daily: 250000, weekly: 1200000, monthly: 3600000 }
  },
  {
    id: "lenovo-legion-5",
    name: "Lenovo Legion 5 (Gaming)",
    badge: "Gaming & Rendering",
    featured: true,
    image: "assets/images/legion-5.webp",
    specs: [
      { label: "Processor", value: "AMD Ryzen 7" },
      { label: "GPU", value: "RTX 3060" },
      { label: "RAM", value: "16 GB" },
      { label: "Storage", value: "SSD 512 GB" }
    ],
    usage: "Rendering Video, 3D Modeling, Gaming",
    price: { daily: 300000, weekly: 1400000, monthly: 4500000 }
  }
];

/** Keterangan durasi untuk tiap paket harga. */
const PRICE_TIERS = [
  { key: "daily", label: "Harian", duration: "1 hari" },
  { key: "weekly", label: "Mingguan", duration: "7 hari" },
  { key: "monthly", label: "Bulanan", duration: "30 hari" }
];

/* ---------------------------------------------------------------------
   3. UTILITAS
   --------------------------------------------------------------------- */
// Aktifkan gaya animasi hanya jika JavaScript berjalan (konten tetap terlihat tanpa JS)
document.documentElement.classList.add("js");

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** 99000 -> "Rp99.000" */
function formatRupiah(amount) {
  return "Rp" + Number(amount).toLocaleString("id-ID");
}

function refreshIcons() {
  try {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  } catch (err) {
    console.warn("Lucide Icons gagal dimuat:", err);
  }
}

/* ---------------------------------------------------------------------
   4. WHATSAPP
   --------------------------------------------------------------------- */

/** Normalisasi nomor: hanya angka, awalan 0 -> 62. Mengembalikan "" jika tidak valid. */
function getWhatsAppNumber() {
  let digits = String(WHATSAPP_NUMBER).replace(/\D/g, "");
  if (digits.startsWith("0")) digits = "62" + digits.slice(1);
  const looksValid = /^\d{10,15}$/.test(digits) && !/[A-Za-z]/.test(String(WHATSAPP_NUMBER));
  return looksValid ? digits : "";
}

function buildWhatsAppUrl(message) {
  const number = getWhatsAppNumber();
  if (!number) return "";
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

function messageFor(el) {
  const productId = el.dataset.waProduct;
  if (productId) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (product) return WA_MESSAGES.product.replace("{produk}", product.name);
  }
  const context = el.dataset.waContext || "general";
  return WA_MESSAGES[context] || WA_MESSAGES.general;
}

function bindWhatsAppLinks(scope = document) {
  const configured = Boolean(getWhatsAppNumber());
  $$(".js-wa", scope).forEach((el) => {
    if (configured) {
      el.href = buildWhatsAppUrl(messageFor(el));
      el.target = "_blank";
      el.rel = "noopener noreferrer";
    } else {
      el.href = "#kontak";
      el.removeAttribute("target");
    }
  });

  const display = $("#waDisplay");
  if (display) {
    const number = getWhatsAppNumber();
    display.textContent = number ? formatPhoneForDisplay(number) : "Chat admin";
  }
}

function formatPhoneForDisplay(number) {
  // 6283872570332 -> +62 838-7257-0332
  if (number.startsWith("62") && number.length >= 11) {
    const local = number.slice(2);
    return "+62 " + local.slice(0, 3) + "-" + local.slice(3, 7) + "-" + local.slice(7);
  }
  return "+" + number;
}

/** Toast kecil — dipakai saat nomor WhatsApp belum dikonfigurasi. */
let toastTimer;
function showToast(message) {
  let toast = $("#toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 4200);
}

function initWhatsApp() {
  bindWhatsAppLinks();

  // Satu handler terdelegasi: mencegah link rusak ketika nomor belum diisi.
  document.addEventListener("click", (event) => {
    const link = event.target.closest(".js-wa");
    if (!link || getWhatsAppNumber()) return;
    event.preventDefault();
    showToast("Nomor WhatsApp belum dikonfigurasi. Isi WHATSAPP_NUMBER di js/script.js.");
    console.warn(
      '[sewalaptopdepok.id] WHATSAPP_NUMBER belum diisi. Contoh: const WHATSAPP_NUMBER = "6283872570332";'
    );
  });

  if (!getWhatsAppNumber()) {
    console.warn(
      '[sewalaptopdepok.id] WHATSAPP_NUMBER masih placeholder. Ganti di js/script.js, mis. "6283872570332".'
    );
  }
}

/* ---------------------------------------------------------------------
   5. KATALOG
   --------------------------------------------------------------------- */
function productCardHtml(product) {
  const specs = product.specs
    .map(
      (s) => `<li><span>${escapeHtml(s.label)}</span><strong>${escapeHtml(s.value)}</strong></li>`
    )
    .join("");

  const prices = PRICE_TIERS.map(
    (tier) => `
      <div class="price-row">
        <dt>${tier.label}<small>${tier.duration}</small></dt>
        <dd>${formatRupiah(product.price[tier.key])}</dd>
      </div>`
  ).join("");

  const illustrationTag = product.isIllustration
    ? `<span class="product__illustration">Foto ilustrasi</span>`
    : "";

  return `
    <article class="product reveal${product.featured ? " product--featured" : ""}" data-name="${escapeHtml(
      product.name.toLowerCase()
    )}">
      <div class="product__media">
        <span class="product__badge">${escapeHtml(product.badge)}</span>
        <img src="${escapeHtml(product.image)}" alt="${escapeHtml(
    product.name
  )} — ${product.isIllustration ? "foto ilustrasi" : "foto unit"} laptop sewa" width="1000" height="750" loading="lazy" />
        ${illustrationTag}
      </div>
      <div class="product__body">
        <h3 class="product__name">${escapeHtml(product.name)}</h3>
        <ul class="product__specs" aria-label="Spesifikasi ${escapeHtml(product.name)}">${specs}</ul>
        <p class="product__usage"><i data-lucide="sparkles"></i><span><b>Cocok untuk:</b> ${escapeHtml(
          product.usage
        )}</span></p>
        <dl class="product__prices" aria-label="Harga sewa ${escapeHtml(product.name)}">${prices}</dl>
        <a href="#" class="btn btn--primary btn--block js-wa" data-wa-product="${escapeHtml(product.id)}">
          <i data-lucide="message-circle"></i> Tanya via WhatsApp
        </a>
      </div>
    </article>`;
}

function initCatalog() {
  const grid = $("#catalogGrid");
  const search = $("#catalogSearch");
  const count = $("#catalogCount");
  const empty = $("#catalogEmpty");
  if (!grid) return;

  grid.innerHTML = PRODUCTS.map(productCardHtml).join("");
  const cards = $$(".product", grid);

  function applyFilter() {
    const query = (search ? search.value : "").trim().toLowerCase();
    let visible = 0;

    PRODUCTS.forEach((product, i) => {
      const haystack = [product.name, product.badge, product.usage]
        .concat(product.specs.map((s) => s.value))
        .join(" ")
        .toLowerCase();
      const match = !query || haystack.includes(query);
      cards[i].hidden = !match;
      if (match) {
        visible += 1;
        cards[i].classList.add("is-visible");
      }
    });

    if (count) {
      count.textContent = query
        ? `${visible} dari ${PRODUCTS.length} laptop`
        : `${PRODUCTS.length} laptop tersedia di katalog`;
    }
    if (empty) empty.hidden = visible !== 0;
    grid.hidden = visible === 0;
  }

  if (search) search.addEventListener("input", applyFilter);
  applyFilter();

  bindWhatsAppLinks(grid);
  refreshIcons();
  observeReveals(grid);
}

/* ---------------------------------------------------------------------
   6. NAVBAR, MENU MOBILE, SMOOTH SCROLL, NAV AKTIF
   --------------------------------------------------------------------- */
function initNavbar() {
  const navbar = $("#navbar");
  const toggle = $("#navToggle");
  const menu = $("#navMenu");
  if (!navbar || !toggle || !menu) return;

  const setScrolled = () => navbar.classList.toggle("is-scrolled", window.scrollY > 8);
  setScrolled();
  window.addEventListener("scroll", setScrolled, { passive: true });

  function setMenu(open) {
    menu.classList.toggle("is-open", open);
    toggle.classList.toggle("is-active", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
    document.body.classList.toggle("menu-open", open);
  }

  toggle.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("is-open")) {
      setMenu(false);
      toggle.focus();
    }
  });

  document.addEventListener("click", (e) => {
    if (!menu.classList.contains("is-open")) return;
    if (!menu.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 960) setMenu(false);
  });

  // Smooth scroll dengan offset tinggi navbar
  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const hash = link.getAttribute("href");
    if (!hash || hash === "#") return;
    const target = document.querySelector(hash);
    if (!target) return;

    e.preventDefault();
    setMenu(false);
    const offset = navbar.offsetHeight + 8;
    const top = target.getBoundingClientRect().top + window.scrollY - (hash === "#beranda" ? 0 : offset);
    window.scrollTo({ top: Math.max(top, 0), behavior: prefersReducedMotion ? "auto" : "smooth" });
    history.replaceState(null, "", hash);
  });

  // Tandai menu aktif sesuai section yang terlihat
  const links = $$(".nav-link", menu);
  const sections = links
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((a) =>
            a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id)
          );
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach((s) => spy.observe(s));
  }
}

/* ---------------------------------------------------------------------
   7. FAQ ACCORDION
   --------------------------------------------------------------------- */
function initFaq() {
  const items = $$(".faq__item");
  items.forEach((item) => {
    const button = $(".faq__q", item);
    if (!button) return;
    button.addEventListener("click", () => {
      const willOpen = button.getAttribute("aria-expanded") !== "true";
      items.forEach((other) => {
        const b = $(".faq__q", other);
        const open = other === item && willOpen;
        b.setAttribute("aria-expanded", String(open));
        other.classList.toggle("is-open", open);
      });
    });
  });
}

/* ---------------------------------------------------------------------
   8. ANIMASI MASUK VIEWPORT (Intersection Observer)
   --------------------------------------------------------------------- */
let revealObserver;
function observeReveals(scope = document) {
  const targets = $$(".reveal:not(.is-visible)", scope);
  if (!targets.length) return;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  if (!revealObserver) {
    revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
  }
  targets.forEach((el, i) => {
    // jeda bertahap untuk elemen bersaudara dalam grid
    const siblings = el.parentElement ? Array.from(el.parentElement.children).filter((c) => c.classList.contains("reveal")) : [];
    const index = Math.max(siblings.indexOf(el), 0);
    el.style.transitionDelay = Math.min(index, 4) * 70 + "ms";
    revealObserver.observe(el);
  });
}

/* ---------------------------------------------------------------------
   9. LOKASI (hanya tampil jika sudah diisi pada konfigurasi)
   --------------------------------------------------------------------- */
function initLocation() {
  const box = $("#locationBox");
  if (!box) return;
  const { address, mapsUrl, mapsEmbedUrl } = LOCATION;
  if (!address && !mapsUrl && !mapsEmbedUrl) return; // belum ada data -> tetap tersembunyi

  box.hidden = false;

  const addressEl = $("#locationAddress");
  if (addressEl) {
    addressEl.textContent = address || "";
    addressEl.hidden = !address;
  }

  const mapLink = $("#locationMapLink");
  if (mapLink && mapsUrl) {
    mapLink.href = mapsUrl;
    mapLink.hidden = false;
  }

  const mapBox = $("#locationMap");
  if (mapBox && mapsEmbedUrl) {
    const iframe = document.createElement("iframe");
    iframe.src = mapsEmbedUrl;
    iframe.title = "Peta lokasi sewalaptopdepok.id";
    iframe.loading = "lazy";
    iframe.referrerPolicy = "no-referrer-when-downgrade";
    iframe.allowFullscreen = true;
    mapBox.appendChild(iframe);
    mapBox.hidden = false;
  }
}

/* ---------------------------------------------------------------------
   TESTIMONI PELANGGAN  —  EDIT DI SINI
   ---------------------------------------------------------------------
   Cara mengganti dengan testimoni asli:
   1. Isi name, need, text (dan rating bila benar-benar dari ulasan pelanggan).
   2. Pastikan pelanggan sudah memberi IZIN untuk testimoni dan fotonya,
      lalu ubah  consent: true.
   3. Kartu HANYA tampil di website bila consent === true DAN text terisi.
      Selama belum ada yang memenuhi, section menampilkan konten pengantar
      tanpa klaim pengalaman pelanggan.

   Field:
   - name    : nama pelanggan (atau "Pelanggan Sewalaptopdepok.id" bila anonim)
   - need    : kebutuhan sewa, mis. "Skripsi & Office"  (boleh kosong "")
   - text    : isi testimoni sesuai ucapan pelanggan     (wajib untuk tampil)
   - rating  : angka 1-5, atau null bila tidak ada rating asli
   - photo   : path foto (wajah sudah di-blur), atau "" bila tidak ada
   - consent : true hanya setelah pelanggan menyetujui

   Pratinjau tata letak (khusus lokal): buka index.html?preview=testimoni
   -> menampilkan kartu contoh dengan label "pratinjau", bukan ulasan asli.
   --------------------------------------------------------------------- */
const TESTIMONIALS = [
  { name: "Pelanggan Sewalaptopdepok.id", need: "", text: "", rating: null, photo: "assets/images/testimonials/pelanggan-1.jpg", consent: false },
  { name: "Pelanggan Sewalaptopdepok.id", need: "", text: "", rating: null, photo: "assets/images/testimonials/pelanggan-2.jpg", consent: false },
  { name: "Pelanggan Sewalaptopdepok.id", need: "", text: "", rating: null, photo: "assets/images/testimonials/pelanggan-3.jpg", consent: false },
];

function initTestimonials() {
  const grid = $("#testimoniGrid");
  const wrap = $("#testimoniWrap");
  const empty = $("#testimoniEmpty");
  if (!grid || !wrap || !empty) return;

  const preview = new URLSearchParams(location.search).get("preview") === "testimoni";
  const PLACEHOLDER = "Isi testimoni pelanggan akan tampil di sini setelah teks asli dan izin pelanggan tersedia.";

  const items = preview
    ? TESTIMONIALS.map((t) => ({ ...t, text: t.text || PLACEHOLDER, isPreview: true }))
    : TESTIMONIALS.filter((t) => t.consent === true && String(t.text || "").trim());

  if (!items.length) return; // tetap tampilkan konten pengantar (#testimoniEmpty)

  const star = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2 6.3 20.3l1.2-6.4L2.8 9.5l6.4-.8L12 2.8Z"/></svg>';
  const quote = '<svg class="testi-card__quote" viewBox="0 0 24 24" width="34" height="34" fill="currentColor" aria-hidden="true"><path d="M7.2 6C4.9 6 3 7.9 3 10.2V18h7.2v-7.8H6.3c0-1 .8-1.8 1.8-1.8V6h-.9Zm9.6 0c-2.3 0-4.2 1.9-4.2 4.2V18h7.2v-7.8h-3.9c0-1 .8-1.8 1.8-1.8V6h-.9Z"/></svg>';
  const avatarFallback = '<span class="testi-card__avatar testi-card__avatar--empty" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg></span>';

  grid.innerHTML = items
    .map((t) => {
      const rating = Number.isInteger(t.rating) && t.rating >= 1 && t.rating <= 5 ? t.rating : 0;
      const stars = rating
        ? `<div class="testi-card__stars" role="img" aria-label="Rating ${rating} dari 5">${star.repeat(rating)}</div>`
        : "";
      const avatar = t.photo
        ? `<img class="testi-card__avatar" src="${escapeHtml(t.photo)}" alt="Foto pelanggan (wajah disamarkan)" width="56" height="56" loading="lazy" decoding="async" />`
        : avatarFallback;
      const need = t.need ? `<span>${escapeHtml(t.need)}</span>` : "";
      const tag = t.isPreview ? '<span class="testi-card__tag">Pratinjau</span>' : "";
      return `
      <article class="testi-card reveal" role="listitem">
        ${tag}
        ${quote}
        ${stars}
        <blockquote class="testi-card__text">${escapeHtml(t.text)}</blockquote>
        <footer class="testi-card__author">
          ${avatar}
          <div><strong>${escapeHtml(t.name || "Pelanggan Sewalaptopdepok.id")}</strong>${need}</div>
        </footer>
      </article>`;
    })
    .join("");

  wrap.hidden = false;
  empty.hidden = true;
  const note = $("#testimoniPreviewNote");
  if (note) note.hidden = !preview;

  // Navigasi carousel (aktif pada layar kecil; swipe tetap berfungsi)
  const prev = $("#testimoniPrev");
  const next = $("#testimoniNext");
  const step = (dir) => {
    const card = grid.querySelector(".testi-card");
    const w = card ? card.getBoundingClientRect().width + 16 : grid.clientWidth;
    grid.scrollBy({ left: dir * w, behavior: prefersReducedMotion ? "auto" : "smooth" });
  };
  if (prev) prev.addEventListener("click", () => step(-1));
  if (next) next.addEventListener("click", () => step(1));
  grid.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
  });
  const updateNav = () => {
    const max = grid.scrollWidth - grid.clientWidth - 2;
    if (prev) prev.disabled = grid.scrollLeft <= 2;
    if (next) next.disabled = grid.scrollLeft >= max;
  };
  grid.addEventListener("scroll", updateNav, { passive: true });
  window.addEventListener("resize", updateNav);
  updateNav();
}

/* ---------------------------------------------------------------------
   10. INISIALISASI
   --------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  initWhatsApp();
  initNavbar();
  initFaq();
  initLocation();
  initCatalog();      // render kartu produk dari array PRODUCTS
  initTestimonials(); // render testimoni (hanya yang sudah diizinkan)
  observeReveals();   // animasi untuk elemen statis
  refreshIcons();
});
