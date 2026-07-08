// ════════════════════════════════════════════════
//  !! CONFIGURATION — EDIT THESE TWO LINES ONLY !!
// ════════════════════════════════════════════════
const SHEET_ID  = '1j6MrqJ34IfNlo351_xnBHo4-eU9i7d5N5YTB2c4YCXs'; // the long ID in your Google Sheet URL
const SHEET_TAB = 'Sheet1'; // the tab name in your Google Sheet

// WhatsApp number (with country code, no + or spaces)
const WA_NUMBER = '6281331978219';

// ════════════════════════════════════════════════
//   Social handles — update once, applies everywhere
// ════════════════════════════════════════════════
const SOCIALS = {
  instagram : { handle: '@bee_happyholiday', url: 'https://www.instagram.com/bee_happyholiday' },
  tiktok    : { handle: '@bee_happyholiday', url: 'https://www.tiktok.com/@bee_happyholiday?'  },
  facebook  : { handle: '@beehappyholiday', url: 'https://www.facebook.com/beehappyholiday'    },
  x         : { handle: '@beehappyholiday', url: 'https://twitter.com/beehappyholiday'         },
  youtube   : { handle: '@beehappyholiday', url: 'https://www.youtube.com/@beehappyholiday'    },
  email     : { handle: 'beehappyholiday@gmail.com', url: 'mailto:beehappyholiday@gmail.com'   }
};

// ════════════════════════════════════════════════
//   Pagination configuration
// ════════════════════════════════════════════════
const PAGINATION_CONFIG = {
  packages: { initial: 6, perPage: 6 },
  offers:   { initial: 6, perPage: 6 }
};

// ════════════════════════════════════════════════
//   Pagination state
// ════════════════════════════════════════════════
const paginationState = {
  packages: {
    allItems: [],
    loadedCount: 0,
    hasMore: false,
    isLoading: false
  },
  offers: {
    allItems: [],
    loadedCount: 0,
    hasMore: false,
    isLoading: false
  }
};

// ════════════════════════════════════════════════
//   Catalog pagination state (for dedicated pages)
// ════════════════════════════════════════════════
const catalogState = {
  packages: {
    allItems: [],
    filtered: [],
    currentPage: 1,
    itemsPerPage: 12,
    totalPages: 1
  },
  offers: {
    allItems: [],
    filtered: [],
    currentPage: 1,
    itemsPerPage: 12,
    totalPages: 1
  }
};

// ════════════════════════════════════════════════
//   Mobile navigation
// ════════════════════════════════════════════════
let mobileNav = null;
let hamburger = null;

function toggleMobileNav() {
  if (!mobileNav || !hamburger) return;

  const isOpen = mobileNav.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', String(isOpen));
  document.body.style.overflow = isOpen ? 'hidden' : '';
  document.documentElement.style.overflow = isOpen ? 'hidden' : '';
}

function closeMobileNav() {
  if (!mobileNav || !hamburger) return;

  mobileNav.classList.remove('open');
  hamburger.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
  document.documentElement.style.overflow = '';
}

function initMobileNav() {
  mobileNav = document.getElementById('mobileNav');
  hamburger = document.getElementById('hamburger');

  if (!mobileNav || !hamburger) return;

  hamburger.addEventListener('click', (event) => {
    event.preventDefault();
    toggleMobileNav();
  });

  mobileNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMobileNav);
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) closeMobileNav();
  });
}

window.closeMobileNav = closeMobileNav;
window.toggleMobileNav = toggleMobileNav;

// ════════════════════════════════════════════════
//   Apply social links
// ════════════════════════════════════════════════
function applySocials() {
  const igLink = document.getElementById('igLink');
  const igHandle = document.getElementById('igHandle');
  const ttLink = document.getElementById('ttLink');
  const ttHandle = document.getElementById('ttHandle');
  const fbLink = document.getElementById('fbLink');
  const fbHandle = document.getElementById('fbHandle');
  const xLink = document.getElementById('xLink');
  const xHandle = document.getElementById('xHandle');
  const ytLink = document.getElementById('ytLink');
  const ytHandle = document.getElementById('ytHandle');
  const mailLink = document.getElementById('mailLink');
  const mailHandle = document.getElementById('mailHandle');
  const mainWaBtn = document.getElementById('mainWaBtn');

  if (igLink) igLink.href = SOCIALS.instagram.url;
  if (igHandle) igHandle.textContent = SOCIALS.instagram.handle;
  if (ttLink) ttLink.href = SOCIALS.tiktok.url;
  if (ttHandle) ttHandle.textContent = SOCIALS.tiktok.handle;
  if (fbLink) fbLink.href = SOCIALS.facebook.url;
  if (fbHandle) fbHandle.textContent = SOCIALS.facebook.handle;
  if (xLink) xLink.href = SOCIALS.x.url;
  if (xHandle) xHandle.textContent = SOCIALS.x.handle;
  if (ytLink) ytLink.href = SOCIALS.youtube.url;
  if (ytHandle) ytHandle.textContent = SOCIALS.youtube.handle;
  if (mailLink) mailLink.href = SOCIALS.email.url;
  if (mailHandle) mailHandle.textContent = SOCIALS.email.handle;
  if (mainWaBtn) {
    mainWaBtn.href = `https://wa.me/${WA_NUMBER}?text=Halo%20Bee%20Happy%20Holiday!%20Saya%20ingin%20tanya%20tentang%20paket%20wisata.`;
  }
}

// ════════════════════════════════════════════════
//   Fetch Google Sheet data (public CSV export)
// ════════════════════════════════════════════════
async function fetchSheet() {
  const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(SHEET_TAB)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Sheet fetch failed');
  const text = await res.text();
  return parseCSV(text);
}

// ── Robust CSV parser (handles quoted commas & newlines) ──
function parseCSV(text) {
  const rows = [];
  let row = [], cell = '', inQ = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQ) {
      if (ch === '"' && text[i+1] === '"') { cell += '"'; i++; }
      else if (ch === '"') { inQ = false; }
      else { cell += ch; }
    } else {
      if (ch === '"') { inQ = true; }
      else if (ch === ',') { row.push(cell.trim()); cell = ''; }
      else if (ch === '\n') { row.push(cell.trim()); rows.push(row); row = []; cell = ''; }
      else if (ch === '\r') {}
      else { cell += ch; }
    }
  }
  if (cell || row.length) { row.push(cell.trim()); rows.push(row); }
  return rows;
}

// ── Convert CSV rows to objects using header row ──
function rowsToObjects(rows) {
  if (rows.length < 2) return [];
  const headers = rows[0].map(h => h.toLowerCase().replace(/\s+/g,'_'));
  return rows.slice(1)
    .filter(r => r.some(c => c))          // skip blank rows
    .map(r => {
      const obj = {};
      headers.forEach((h, i) => obj[h] = r[i] || '');
      return obj;
    });
}

// ── Indonesian month names to numbers ──
const INDO_MONTHS = {
  'januari': 0, 'jan': 0,
  'februari': 1, 'feb': 1,
  'maret': 2, 'mar': 2,
  'april': 3, 'apr': 3,
  'mei': 4,
  'juni': 5, 'jun': 5,
  'juli': 6, 'jul': 6,
  'agustus': 7, 'agt': 7, 'agu': 7,
  'september': 8, 'sep': 8,
  'oktober': 9, 'okt': 9,
  'november': 10, 'nov': 10,
  'desember': 11, 'des': 11
};

// ── Parse date string (handles Indonesian months like "31 Mei", "9 Juli 2026") ──
function parseDate(dateStr) {
  if (!dateStr) return null;
  const s = dateStr.trim();
  if (!s) return null;

  // Try native Date first (handles ISO, "May 31", "July 9 2026", etc.)
  const native = new Date(s);
  if (!isNaN(native)) return native;

  // Try Indonesian format: "31 Mei" or "9 Juli 2026" or "31 Mei 2026"
  const parts = s.split(/\s+/);
  if (parts.length >= 2) {
    const day = parseInt(parts[0], 10);
    const monthKey = parts[1].toLowerCase().replace('.', '');
    const month = INDO_MONTHS[monthKey];
    if (!isNaN(day) && month !== undefined) {
      const year = parts[2] ? parseInt(parts[2], 10) : new Date().getFullYear();
      if (!isNaN(year) && year > 1000) {
        const d = new Date(year, month, day);
        if (!isNaN(d)) return d;
      }
    }
  }
  return null;
}

// ── Check if an item is expired ──
function isExpired(dateStr) {
  if (!dateStr) return false;
  const exp = parseDate(dateStr);
  if (!exp) return false;
  exp.setHours(23, 59, 59);
  return exp < new Date();
}

// ── Days until expiry string ──
function expiryLabel(dateStr) {
  if (!dateStr) return '';
  const exp = parseDate(dateStr);
  if (!exp) return '';
  const diff = Math.ceil((exp - new Date()) / 86400000);
  if (diff <= 0) return '';
  if (diff === 1) return '⏰ Expires tomorrow';
  if (diff <= 7)  return `⏰ Expires in ${diff} days`;
  return `Valid until ${exp.toLocaleDateString('id-ID', {day:'numeric',month:'short',year:'numeric'})}`;
}

// ── Convert Google Drive sharing URLs to embeddable thumbnail URLs ──
// NOTE: drive.google.com/uc?export=view was killed by Google in 2023.
// The thumbnail endpoint below is the current working alternative for public files.
function toDirectImageUrl(url) {
  if (!url) return url;
  // Match all common Drive share URL formats and extract the file ID
  const drive = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=view&)?id=)([a-zA-Z0-9_-]+)/);
  if (drive) {
    const id = drive[1];
    // sz=w800 = max width 800px, good balance of quality vs load speed.
    // Increase to w1200 if your brochures look blurry on large screens.
    return `https://drive.google.com/thumbnail?id=${id}&sz=w800`;
  }
  return url;
}

// ── WhatsApp link builder ──
function waLink(item) {
  const msg = item.whatsapp_msg
    || `Halo! Saya tertarik dengan ${item.name || 'paket ini'}. Bisa info lebih lanjut?`;
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
}

// ── WA icon SVG ──
const WA_ICON = `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>`;

// ── Price range helper ──
// Shows a single price, or "priceA – priceB" when a second price is given.
function priceRange(a, b) {
  const hasA = a && a.trim();
  const hasB = b && b.trim();
  if (hasA && hasB) return `${a.trim()} – ${b.trim()}`;
  if (hasA) return a.trim();
  return 'Ask Us';
}

// ════════════════════════════════════════════════
//   Render packages
// ══════════════════════════════════════════════════
//   Render packages with pagination
// ════════════════════════════════════════════════
function initPackages(items) {
  const pkgs = items.filter(i => i.type === 'package' && !isExpired(i.expires));
  const state = paginationState.packages;
  state.allItems = pkgs;
  state.loadedCount = 0;
  state.hasMore = pkgs.length > PAGINATION_CONFIG.packages.initial;
  state.isLoading = false;
  renderPackagesPage(true);
}

function renderPackagesPage(isInitial = false) {
  const grid = document.getElementById('packagesGrid');
  const state = paginationState.packages;
  const config = PAGINATION_CONFIG.packages;

  if (!grid) return;
  if (state.isLoading) return;

  if (!state.allItems.length) {
    grid.innerHTML = '<div class="empty-state">No packages available right now. Check back soon! 🐝</div>';
    updatePaginationControls('packages', 0, 0);
    return;
  }

  const limit = isInitial ? config.initial : config.perPage;
  const itemsToShow = state.allItems.slice(0, state.loadedCount + limit);
  const newItems = itemsToShow.slice(state.loadedCount);

  if (newItems.length === 0) {
    state.hasMore = false;
    updatePaginationControls('packages', state.loadedCount, state.allItems.length);
    return;
  }

  state.isLoading = true;
  updatePaginationControls('packages', state.loadedCount, state.allItems.length, true);

  const fragment = document.createDocumentFragment();
  newItems.forEach((p, idx) => {
    const imgUrl = toDirectImageUrl(p.image_url);
    const card = document.createElement('div');
    card.className = 'pkg-card';
    card.style.animationDelay = `${(state.loadedCount + idx) * 80}ms`;
    card.innerHTML = `
      <div class="pkg-img-wrap">
        ${imgUrl
          ? `<img src="${imgUrl}" alt="${p.name}" loading="lazy" onerror="this.style.display='none'; this.nextElementSibling?.style.display='flex'" />`
          : `<div style="display:flex;align-items:center;justify-content:center;height:100%;font-size:2.5rem;">🌍</div>`
        }
        ${p.badge ? `<span class="pkg-img-badge">${p.badge}</span>` : ''}
        ${p.expires && !isExpired(p.expires) && Math.ceil((new Date(p.expires)-new Date())/86400000) <= 7
          ? `<span class="pkg-expiry-badge">⏰ ${Math.ceil((new Date(p.expires)-new Date())/86400000)}d left</span>`
          : ''}
      </div>
      <div class="pkg-body">
        ${p.destination ? `<div class="pkg-dest">${p.destination}</div>` : ''}
        <div class="pkg-name">${p.name}</div>
        ${p.description ? `<p class="pkg-desc">${p.description}</p>` : ''}
        <div class="pkg-footer">
          <div>
            <div class="pkg-price-from">${p.price2 ? 'Price range' : 'Start from'}</div>
            <div class="pkg-price-val">${priceRange(p.price, p.price2)}</div>
            <div class="pkg-price-per">/ person</div>
          </div>
          <a class="pkg-btn" href="${waLink(p)}" target="_blank" rel="noopener">
            ${WA_ICON} Book Now
          </a>
        </div>
      </div>
    `;
    fragment.appendChild(card);
  });

  // For initial load, replace content; for load more, append
  if (isInitial) {
    grid.innerHTML = '';
    grid.appendChild(fragment);
  } else {
    grid.appendChild(fragment);
  }

  state.loadedCount = itemsToShow.length;
  state.hasMore = state.loadedCount < state.allItems.length;
  state.isLoading = false;

  updatePaginationControls('packages', state.loadedCount, state.allItems.length, false);
}

// ════════════════════════════════════════════════
//   Render offers with pagination
// ════════════════════════════════════════════════
function initOffers(items) {
  const offers = items.filter(i => i.type === 'offer' && !isExpired(i.expires));
  const state = paginationState.offers;
  state.allItems = offers;
  state.loadedCount = 0;
  state.hasMore = offers.length > PAGINATION_CONFIG.offers.initial;
  state.isLoading = false;
  renderOffersPage(true);
}

function renderOffersPage(isInitial = false) {
  const grid = document.getElementById('offersGrid');
  const state = paginationState.offers;
  const config = PAGINATION_CONFIG.offers;

  if (!grid) return;
  if (state.isLoading) return;

  if (!state.allItems.length) {
    grid.innerHTML = '<div class="empty-state">No active offers right now. Follow our Instagram for flash deals! 📸</div>';
    updatePaginationControls('offers', 0, 0);
    return;
  }

  const limit = isInitial ? config.initial : config.perPage;
  const itemsToShow = state.allItems.slice(0, state.loadedCount + limit);
  const newItems = itemsToShow.slice(state.loadedCount);

  if (newItems.length === 0) {
    state.hasMore = false;
    updatePaginationControls('offers', state.loadedCount, state.allItems.length);
    return;
  }

  state.isLoading = true;
  updatePaginationControls('offers', state.loadedCount, state.allItems.length, true);

  const fragment = document.createDocumentFragment();
  newItems.forEach((o, idx) => {
    const imgUrl = toDirectImageUrl(o.image_url);
    const card = document.createElement('div');
    card.className = 'offer-card';
    card.style.animationDelay = `${(state.loadedCount + idx) * 70}ms`;
    card.innerHTML = `
      ${imgUrl
        ? `<div class="offer-img-wrap"><img src="${imgUrl}" alt="${o.name}" loading="lazy" onerror="this.parentElement.style.display='none'" /></div>`
        : ''}
      <div class="offer-body">
        <div class="offer-header">
          <div class="offer-name">${o.name}</div>
          ${o.badge ? `<span class="offer-pill">${o.badge}</span>` : ''}
        </div>
        ${o.description ? `<p class="offer-desc">${o.description}</p>` : ''}
        <div class="offer-footer">
          <span class="offer-expiry">${expiryLabel(o.expires)}</span>
          <a class="offer-btn" href="${waLink(o)}" target="_blank" rel="noopener">
            ${WA_ICON} Claim
          </a>
        </div>
      </div>
    `;
    fragment.appendChild(card);
  });

  if (isInitial) {
    grid.innerHTML = '';
    grid.appendChild(fragment);
  } else {
    grid.appendChild(fragment);
  }

  state.loadedCount = itemsToShow.length;
  state.hasMore = state.loadedCount < state.allItems.length;
  state.isLoading = false;

  updatePaginationControls('offers', state.loadedCount, state.allItems.length, false);
}

// ══════════════════════════════════════════════
//   Load more handlers
// ════════════════════════════════════════════════
function loadMorePackages() {
  renderPackagesPage(false, false);
}

function loadMoreOffers() {
  renderOffersPage(false, false);
}

// ════════════════════════════════════════════════
//   Update pagination controls (Load More + View All)
// ════════════════════════════════════════════════
function updatePaginationControls(section, loaded, total, isLoading) {
  const wrap = document.getElementById(`${section}LoadMoreWrap`);
  if (!wrap) return;

  if (!total || loaded >= total) {
    wrap.innerHTML = '';
    return;
  }

  const remaining = total - loaded;
  const sectionCap = section.charAt(0).toUpperCase() + section.slice(1);
  const pageLink = section === 'packages' ? 'packages.html' : 'offers.html';

  if (isLoading) {
    wrap.innerHTML = `
      <div style="display:flex; gap:1rem; align-items:center; width:100%; justify-content:center;">
        <span class="spinner" style="width:18px;height:18px;border-width:2px;"></span>
        <span>Loading...</span>
      </div>
    `;
  } else {
    wrap.innerHTML = `
      <div style="display:flex; gap:1rem; align-items:center; flex-wrap:wrap; justify-content:center; width:100%;">
        <span class="pagination-info">Showing ${loaded} of ${total}</span>
        <button class="btn-load-more" onclick="loadMore${sectionCap}()" title="Load ${remaining > 6 ? '6 more' : 'remaining'} items">
          Load More (${Math.min(remaining, 6)})
        </button>
        ${remaining > 6 ? `<a href="${pageLink}" class="btn-view-all" title="Browse all ${remaining} remaining items">
          View All (${remaining})
        </a>` : ''}
      </div>
    `;
  }
}

// ════════════════════════════════════════════════
//   Show error fallback
// ════════════════════════════════════════════════
function showError(gridId, msg) {
  document.getElementById(gridId).innerHTML =
    `<div class="error-state">⚠️ ${msg}<br/><small>Please try refreshing the page.</small></div>`;
}

// ════════════════════════════════════════════════
//   Main init
// ════════════════════════════════════════════════
async function init() {
  initMobileNav();
  applySocials();

  // If Sheet ID hasn't been set yet, show placeholder cards
  if (SHEET_ID === 'YOUR_GOOGLE_SHEET_ID_HERE') {
    initPackages(DEMO_DATA);
    initOffers(DEMO_DATA);
    initCatalogIfNeeded(DEMO_DATA);
    return;
  }

  try {
    const rows = await fetchSheet();
    const items = rowsToObjects(rows);
    initPackages(items);
    initOffers(items);
    initCatalogIfNeeded(items);
  } catch (err) {
    console.error(err);
    showError('packagesGrid', 'Could not load packages from sheet.');
    showError('offersGrid', 'Could not load offers from sheet.');
  }
}

// ════════════════════════════════════════════════
//   Demo data (shown before Sheet ID is configured)
// ════════════════════════════════════════════════
const DEMO_DATA = [
  { type:'package', name:'Bali Bliss — 5D4N', destination:'Bali, Indonesia', price:'Rp 5,5 Juta', description:'Temples, rice terraces, and sunset in Kuta. Perfect for couples and first-time visitors.', image_url:'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600&auto=format&fit=crop', badge:'Best Seller', expires:'', whatsapp_msg:'Halo! Saya tertarik dengan paket Bali 5D4N. Bisa info lebih lanjut?' },
  { type:'package', name:'Japan Sakura — 7D6N', destination:'Japan', price:'Rp 18 Juta', description:'Tokyo, Kyoto, Osaka during cherry blossom season. Includes bullet train pass and ryokan.', image_url:'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=600&auto=format&fit=crop', badge:'🌸 Seasonal', expires:'', whatsapp_msg:'Halo! Saya tertarik dengan paket Japan Sakura 7D6N. Bisa info lebih lanjut?' },
  { type:'package', name:'Singapore Weekend — 3D2N', destination:'Singapore', price:'Rp 7,8 Juta', description:'Gardens by the Bay, Marina Bay Sands, and Universal Studios. Great for families.', image_url:'https://images.unsplash.com/photo-1555400038-63f5ba517a47?w=600&auto=format&fit=crop', badge:'', expires:'', whatsapp_msg:'Halo! Saya tertarik dengan paket Singapore Weekend. Bisa info lebih lanjut?' },
  { type:'offer', name:'Honeymoon Package', destination:'', price:'Free Upgrade', description:'Private villa upgrade + romantic dinner included for any couple booking 5D4N or longer.', image_url:'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600&auto=format&fit=crop', badge:'🔥 Hot', expires:'', whatsapp_msg:'Halo! Saya tertarik dengan penawaran Honeymoon Package. Bisa info lebih lanjut?' },
  { type:'offer', name:'Kids Travel Free', destination:'', price:'30% Off', description:'Kids under 5 travel free. Kids 6–12 get 30% off on all domestic packages.', image_url:'', badge:'Family', expires:'', whatsapp_msg:'Halo! Saya tertarik dengan penawaran Kids Travel Free. Bisa info lebih lanjut?' },
];

// ════════════════════════════════════════════════
//   Scroll reveal
// ════════════════════════════════════════════════
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); } });
}, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// ════════════════════════════════════════════════
//   Catalog Page Functions (packages.html / offers.html)
// ════════════════════════════════════════════════

function initCatalogPackages(items) {
  const pkgs = items.filter(i => i.type === 'package' && !isExpired(i.expires));
  catalogState.packages.allItems = pkgs;
  catalogState.packages.filtered = [...pkgs];
  catalogState.packages.currentPage = 1;
  catalogState.packages.totalPages = Math.ceil(pkgs.length / catalogState.packages.itemsPerPage);
  renderCatalogPackagesPage();
}

function initCatalogOffers(items) {
  const offers = items.filter(i => i.type === 'offer' && !isExpired(i.expires));
  catalogState.offers.allItems = offers;
  catalogState.offers.filtered = [...offers];
  catalogState.offers.currentPage = 1;
  catalogState.offers.totalPages = Math.ceil(offers.length / catalogState.offers.itemsPerPage);
  renderCatalogOffersPage();
}

function filterAndSortPackages() {
  const sort = document.getElementById('sortPackages')?.value || 'newest';
  const destination = document.getElementById('destinationFilter')?.value?.toLowerCase() || '';
  const maxPrice = document.getElementById('priceFilter')?.value || '';

  let filtered = [...catalogState.packages.allItems];

  // Filter by destination
  if (destination) {
    filtered = filtered.filter(p => p.destination?.toLowerCase().includes(destination));
  }

  // Filter by max price (extract number from price string like "Rp 5,5 Juta")
  if (maxPrice) {
    const maxVal = parseInt(maxPrice);
    filtered = filtered.filter(p => {
      const priceStr = p.price || '';
      const nums = priceStr.match(/\d+/g);
      if (!nums) return true;
      const price = parseInt(nums[0]);
      return price <= maxVal;
    });
  }

  // Sort
  filtered.sort((a, b) => {
    if (sort === 'price-low') {
      const aNum = parseInt((a.price || '').match(/\d+/)?.[0] || 0);
      const bNum = parseInt((b.price || '').match(/\d+/)?.[0] || 0);
      return aNum - bNum;
    } else if (sort === 'price-high') {
      const aNum = parseInt((a.price || '').match(/\d+/)?.[0] || 0);
      const bNum = parseInt((b.price || '').match(/\d+/)?.[0] || 0);
      return bNum - aNum;
    } else if (sort === 'name') {
      return a.name.localeCompare(b.name);
    }
    return 0; // newest (original order)
  });

  catalogState.packages.filtered = filtered;
  catalogState.packages.currentPage = 1;
  catalogState.packages.totalPages = Math.ceil(filtered.length / catalogState.packages.itemsPerPage);
  renderCatalogPackagesPage();
}

function filterAndSortOffers() {
  const sort = document.getElementById('sortOffers')?.value || 'newest';
  const category = document.getElementById('categoryFilter')?.value?.toLowerCase() || '';
  const expiry = document.getElementById('expiryFilter')?.value || '';

  let filtered = [...catalogState.offers.allItems];

  // Filter by category (from badge field)
  if (category) {
    filtered = filtered.filter(o => o.badge?.toLowerCase().includes(category));
  }

  // Filter by expiry days
  if (expiry) {
    const days = parseInt(expiry);
    filtered = filtered.filter(o => {
      if (!o.expires) return true;
      const diff = Math.ceil((new Date(o.expires) - new Date()) / 86400000);
      return diff > 0 && diff <= days;
    });
  }

  // Sort
  filtered.sort((a, b) => {
    if (sort === 'expiring-soon') {
      const aDiff = Math.ceil((new Date(a.expires) - new Date()) / 86400000);
      const bDiff = Math.ceil((new Date(b.expires) - new Date()) / 86400000);
      return aDiff - bDiff;
    } else if (sort === 'name') {
      return a.name.localeCompare(b.name);
    }
    return 0; // newest
  });

  catalogState.offers.filtered = filtered;
  catalogState.offers.currentPage = 1;
  catalogState.offers.totalPages = Math.ceil(filtered.length / catalogState.offers.itemsPerPage);
  renderCatalogOffersPage();
}

function renderCatalogPackagesPage() {
  const grid = document.getElementById('packagesGridCatalog');
  if (!grid) return; // Not on packages catalog page

  const state = catalogState.packages;
  const start = (state.currentPage - 1) * state.itemsPerPage;
  const end = start + state.itemsPerPage;
  const pageItems = state.filtered.slice(start, end);

  if (!pageItems.length) {
    grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1;">No packages found matching your filters.</div>';
    updateCatalogPaginationPackages();
    return;
  }

  const fragment = document.createDocumentFragment();
  pageItems.forEach((p, idx) => {
    const imgUrl = toDirectImageUrl(p.image_url);
    const card = document.createElement('div');
    card.className = 'pkg-card';
    card.style.animationDelay = `${idx * 50}ms`;
    card.innerHTML = `
      <div class="pkg-img-wrap">
        ${imgUrl
          ? `<img src="${imgUrl}" alt="${p.name}" loading="lazy" onerror="this.style.display='none'; this.nextElementSibling?.style.display='flex'" />`
          : `<div style="display:flex;align-items:center;justify-content:center;height:100%;font-size:2.5rem;">🌍</div>`
        }
        ${p.badge ? `<span class="pkg-img-badge">${p.badge}</span>` : ''}
        ${p.expires && !isExpired(p.expires) && Math.ceil((new Date(p.expires)-new Date())/86400000) <= 7
          ? `<span class="pkg-expiry-badge">⏰ ${Math.ceil((new Date(p.expires)-new Date())/86400000)}d left</span>`
          : ''}
      </div>
      <div class="pkg-body">
        ${p.destination ? `<div class="pkg-dest">${p.destination}</div>` : ''}
        <div class="pkg-name">${p.name}</div>
        ${p.description ? `<p class="pkg-desc">${p.description}</p>` : ''}
        <div class="pkg-footer">
          <div>
            <div class="pkg-price-from">${p.price2 ? 'Price range' : 'Start from'}</div>
            <div class="pkg-price-val">${priceRange(p.price, p.price2)}</div>
            <div class="pkg-price-per">/ person</div>
          </div>
          <a class="pkg-btn" href="${waLink(p)}" target="_blank" rel="noopener">
            ${WA_ICON} Book Now
          </a>
        </div>
      </div>
    `;
    fragment.appendChild(card);
  });

  grid.innerHTML = '';
  grid.appendChild(fragment);
  updateCatalogPaginationPackages();
}

function renderCatalogOffersPage() {
  const grid = document.getElementById('offersGridCatalog');
  if (!grid) return; // Not on offers catalog page

  const state = catalogState.offers;
  const start = (state.currentPage - 1) * state.itemsPerPage;
  const end = start + state.itemsPerPage;
  const pageItems = state.filtered.slice(start, end);

  if (!pageItems.length) {
    grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1;">No offers found matching your filters.</div>';
    updateCatalogPaginationOffers();
    return;
  }

  const fragment = document.createDocumentFragment();
  pageItems.forEach((o, idx) => {
    const imgUrl = toDirectImageUrl(o.image_url);
    const card = document.createElement('div');
    card.className = 'offer-card';
    card.style.animationDelay = `${idx * 50}ms`;
    card.innerHTML = `
      ${imgUrl
        ? `<div class="offer-img-wrap"><img src="${imgUrl}" alt="${o.name}" loading="lazy" onerror="this.parentElement.style.display='none'" /></div>`
        : ''}
      <div class="offer-body">
        <div class="offer-header">
          <div class="offer-name">${o.name}</div>
          ${o.badge ? `<span class="offer-pill">${o.badge}</span>` : ''}
        </div>
        ${o.description ? `<p class="offer-desc">${o.description}</p>` : ''}
        <div class="offer-footer">
          <span class="offer-expiry">${expiryLabel(o.expires)}</span>
          <a class="offer-btn" href="${waLink(o)}" target="_blank" rel="noopener">
            ${WA_ICON} Claim
          </a>
        </div>
      </div>
    `;
    fragment.appendChild(card);
  });

  grid.innerHTML = '';
  grid.appendChild(fragment);
  updateCatalogPaginationOffers();
}

function updateCatalogPaginationPackages() {
  const state = catalogState.packages;
  const total = state.filtered.length;
  const start = (state.currentPage - 1) * state.itemsPerPage + 1;
  const end = Math.min(state.currentPage * state.itemsPerPage, total);

  // Update info
  const infoEl = document.getElementById('packageCountInfo');
  if (infoEl) infoEl.textContent = `Showing ${start}–${end} of ${total} packages`;

  // Update page indicators
  document.getElementById('pageIndicatorTop').textContent = state.currentPage;
  document.getElementById('pageIndicatorBottom').textContent = state.currentPage;
  document.getElementById('totalPagesTop').textContent = state.totalPages;
  document.getElementById('totalPagesBottom').textContent = state.totalPages;

  // Update button states
  const nextBtnTop = document.getElementById('nextBtnTop');
  const prevBtnTop = document.getElementById('prevBtnTop');
  const nextBtnBottom = document.getElementById('nextBtnBottom');
  const prevBtnBottom = document.getElementById('prevBtnBottom');
  const showMoreBtn = document.getElementById('showMorePackagesBtn');

  const canPrev = state.currentPage > 1;
  const canNext = state.currentPage < state.totalPages;

  [prevBtnTop, prevBtnBottom].forEach(btn => { if (btn) btn.disabled = !canPrev; });
  [nextBtnTop, nextBtnBottom].forEach(btn => { if (btn) btn.disabled = !canNext; });

  if (showMoreBtn) {
    showMoreBtn.disabled = !canNext || total === 0;
    showMoreBtn.textContent = total === 0 ? 'No Packages Available' : canNext ? 'Show More Packages' : 'All Packages Loaded';
  }
}

function updateCatalogPaginationOffers() {
  const state = catalogState.offers;
  const total = state.filtered.length;
  const start = (state.currentPage - 1) * state.itemsPerPage + 1;
  const end = Math.min(state.currentPage * state.itemsPerPage, total);

  const infoEl = document.getElementById('offerCountInfo');
  if (infoEl) infoEl.textContent = `Showing ${start}–${end} of ${total} offers`;

  document.getElementById('pageIndicatorTopOffers').textContent = state.currentPage;
  document.getElementById('pageIndicatorBottomOffers').textContent = state.currentPage;
  document.getElementById('totalPagesTopOffers').textContent = state.totalPages;
  document.getElementById('totalPagesBottomOffers').textContent = state.totalPages;

  const nextBtnTop = document.getElementById('nextBtnTopOffers');
  const prevBtnTop = document.getElementById('prevBtnTopOffers');
  const nextBtnBottom = document.getElementById('nextBtnBottomOffers');
  const prevBtnBottom = document.getElementById('prevBtnBottomOffers');
  const showMoreBtn = document.getElementById('showMoreOffersBtn');

  const canPrev = state.currentPage > 1;
  const canNext = state.currentPage < state.totalPages;

  [prevBtnTop, prevBtnBottom].forEach(btn => { if (btn) btn.disabled = !canPrev; });
  [nextBtnTop, nextBtnBottom].forEach(btn => { if (btn) btn.disabled = !canNext; });

  if (showMoreBtn) {
    showMoreBtn.disabled = !canNext || total === 0;
    showMoreBtn.textContent = total === 0 ? 'No Offers Available' : canNext ? 'Show More Offers' : 'All Offers Loaded';
  }
}

function showMorePackages() {
  const state = catalogState.packages;
  if (state.currentPage < state.totalPages) {
    state.currentPage++;
    renderCatalogPackagesPage();
    window.scrollTo({ top: document.getElementById('packagesGridCatalog')?.offsetTop - 100 || 0, behavior: 'smooth' });
  }
}

function showMoreOffers() {
  const state = catalogState.offers;
  if (state.currentPage < state.totalPages) {
    state.currentPage++;
    renderCatalogOffersPage();
    window.scrollTo({ top: document.getElementById('offersGridCatalog')?.offsetTop - 100 || 0, behavior: 'smooth' });
  }
}

function nextPagePackages() {
  if (catalogState.packages.currentPage < catalogState.packages.totalPages) {
    catalogState.packages.currentPage++;
    renderCatalogPackagesPage();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function previousPagePackages() {
  if (catalogState.packages.currentPage > 1) {
    catalogState.packages.currentPage--;
    renderCatalogPackagesPage();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function nextPageOffers() {
  if (catalogState.offers.currentPage < catalogState.offers.totalPages) {
    catalogState.offers.currentPage++;
    renderCatalogOffersPage();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function previousPageOffers() {
  if (catalogState.offers.currentPage > 1) {
    catalogState.offers.currentPage--;
    renderCatalogOffersPage();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

// ════════════════════════════════════════════════
//   Detect page type and init accordingly
// ════════════════════════════════════════════════
function initCatalogIfNeeded(items) {
  const isPackagesCatalog = document.getElementById('packagesGridCatalog');
  const isOffersCatalog = document.getElementById('offersGridCatalog');

  if (isPackagesCatalog) initCatalogPackages(items);
  if (isOffersCatalog) initCatalogOffers(items);
}


if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}