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
  const mainWaBtn = document.getElementById('mainWaBtn');

  if (igLink) igLink.href = SOCIALS.instagram.url;
  if (igHandle) igHandle.textContent = SOCIALS.instagram.handle;
  if (ttLink) ttLink.href = SOCIALS.tiktok.url;
  if (ttHandle) ttHandle.textContent = SOCIALS.tiktok.handle;
  if (fbLink) fbLink.href = SOCIALS.facebook.url;
  if (fbHandle) fbHandle.textContent = SOCIALS.facebook.handle;
  if (xLink) xLink.href = SOCIALS.x.url;
  if (xHandle) xHandle.textContent = SOCIALS.x.handle;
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

// ── Check if an item is expired ──
function isExpired(dateStr) {
  if (!dateStr) return false;
  const exp = new Date(dateStr);
  if (isNaN(exp)) return false;
  exp.setHours(23, 59, 59);
  return exp < new Date();
}

// ── Days until expiry string ──
function expiryLabel(dateStr) {
  if (!dateStr) return '';
  const exp = new Date(dateStr);
  if (isNaN(exp)) return '';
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
// ════════════════════════════════════════════════
function renderPackages(items) {
  const grid = document.getElementById('packagesGrid');
  const pkgs = items.filter(i => i.type === 'package' && !isExpired(i.expires));

  if (!pkgs.length) {
    grid.innerHTML = '<div class="empty-state">No packages available right now. Check back soon! 🐝</div>';
    return;
  }

  grid.innerHTML = pkgs.map((p, idx) => {
    const imgUrl = toDirectImageUrl(p.image_url);
    return `
    <div class="pkg-card" style="animation-delay:${idx * 80}ms">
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
    </div>
  `;
  }).join('');
}

// ════════════════════════════════════════════════
//   Render offers
// ════════════════════════════════════════════════

function renderOffers(items) {

  const grid = document.getElementById('offersGrid');
  const offers = items.filter(i => i.type === 'offer' && !isExpired(i.expires));

  if (!offers.length) {
    grid.innerHTML = '<div class="empty-state">No active offers right now. Follow our Instagram for flash deals! 📸</div>';
    return;
  }

  grid.innerHTML = offers.map((o, idx) => {
    const imgUrl = toDirectImageUrl(o.image_url);
    return `
    <div class="offer-card" style="animation-delay:${idx * 70}ms">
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
    </div>
  `;
  }).join('');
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
  applySocials();

  // If Sheet ID hasn't been set yet, show placeholder cards
  if (SHEET_ID === 'YOUR_GOOGLE_SHEET_ID_HERE') {
    renderPackages(DEMO_DATA);
    renderOffers(DEMO_DATA);
    return;
  }

  try {
    const rows = await fetchSheet();
    const items = rowsToObjects(rows);
    renderPackages(items);
    renderOffers(items);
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
//   Mobile nav & scroll reveal
// ════════════════════════════════════════════════
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobileNav');

if (hamburger && mobileNav) {
  hamburger.addEventListener('click', () => {
    mobileNav.classList.toggle('open');
  });
}

function closeMobileNav() {
  if (mobileNav) {
    mobileNav.classList.remove('open');
  }
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); } });
}, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// Run once the DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}