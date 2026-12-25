/* Testimonial thumbnails render at roughly 70-120px. Serving the 1600px
   original wasted several megabytes on the homepage, so pick small variants. */
function thumbSrc(u){
  var m = u.match(/^(.*)-xxlarge\.(jpg|png)$/);
  return m ? m[1] + '-medium.' + m[2] : u;
}
function thumbSrcset(u){
  var m = u.match(/^(.*)-xxlarge\.(jpg|png)$/);
  if (!m) return '';
  return ' srcset="' + [['thumb',150],['small',240],['medium',360],['large',640]]
    .map(function(p){ return m[1] + '-' + p[0] + '.' + m[2] + ' ' + p[1] + 'w'; }).join(', ') + '"';
}

// JG Moments Photography — Main JS

// NAV SCROLL
const navbar = document.getElementById('navbar');
if (navbar) {
window.addEventListener('scroll', () => {
navbar.classList.toggle('scrolled', window.scrollY > 60);
});
}

// HAMBURGER
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobileNav');
if (hamburger && mobileNav) {
hamburger.addEventListener('click', () => {
hamburger.classList.toggle('open');
mobileNav.classList.toggle('open');
});
mobileNav.querySelectorAll('a').forEach(a => {
a.addEventListener('click', () => {
hamburger.classList.remove('open');
mobileNav.classList.remove('open');
});
});
}

// PORTFOLIO DROPDOWN (show on click for mobile, hover for desktop)
const navDropdowns = document.querySelectorAll('.nav-dropdown');
const isMobile = () => window.innerWidth <= 800;

navDropdowns.forEach(dropdown => {
const link = dropdown.querySelector('a:first-child'); // Main Portfolio link
const menu = dropdown.querySelector('.dropdown-menu');
const menuLinks = menu ? menu.querySelectorAll('a') : [];

if (link && menu) {
link.addEventListener('touchstart', (e) => {
if (isMobile()) {
e.preventDefault();
e.stopPropagation();
const isActive = dropdown.classList.contains('active');
navDropdowns.forEach(d => d.classList.remove('active'));
if (!isActive) {
dropdown.classList.add('active');
}
}
}, { passive: false });

link.addEventListener('click', (e) => {
if (isMobile()) {
e.preventDefault();
e.stopPropagation();
const isActive = dropdown.classList.contains('active');
navDropdowns.forEach(d => {
if (d !== dropdown) d.classList.remove('active');
});
if (!isActive) {
dropdown.classList.add('active');
}
}
});
}

// Close dropdown when clicking a menu item (allow navigation)
menuLinks.forEach(menuLink => {
menuLink.addEventListener('click', (e) => {
// Allow navigation - don't prevent default
navDropdowns.forEach(d => d.classList.remove('active'));
// On mobile, let the link navigate naturally
if (isMobile()) {
// Navigation will happen automatically
}
});
});
});


// NESTED SUBMENU (right flyout on desktop, inline expand on touch)
document.querySelectorAll('.dropdown-menu .has-sub > .sub-label').forEach(label => {
  const parent = label.parentElement;
  const toggle = (e) => {
    if (window.innerWidth <= 800) {
      e.preventDefault(); e.stopPropagation();
      const open = parent.classList.contains('sub-open');
      document.querySelectorAll('.dropdown-menu .has-sub').forEach(p => p.classList.remove('sub-open'));
      if (!open) parent.classList.add('sub-open');
    }
  };
  label.addEventListener('click', toggle);
  label.addEventListener('touchstart', toggle, { passive: false });
});

document.addEventListener('click', (e) => {
if (!e.target.closest('.nav-dropdown')) {
navDropdowns.forEach(d => d.classList.remove('active'));
}
});

// HERO BG ZOOM
const heroBg = document.getElementById('heroBg');
if (heroBg) setTimeout(() => heroBg.classList.add('loaded'), 100);

// FADE UP ON SCROLL
const fadeEls = document.querySelectorAll('.fade-up');
if (fadeEls.length) {
const obs = new IntersectionObserver((entries) => {
entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
}, { threshold: 0.1 });
fadeEls.forEach(el => obs.observe(el));
}

// LIGHTBOX
const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lbImg');
const lbClose = document.getElementById('lbClose');
const lbPrev = document.getElementById('lbPrev');
const lbNext = document.getElementById('lbNext');
let lbImages = [], lbIndex = 0;

function openLightbox(imgs, idx) {
lbImages = imgs; lbIndex = idx;
lbImg.src = lbImages[lbIndex];
lightbox.classList.add('open');
document.body.style.overflow = 'hidden';
}
function closeLightbox() {
lightbox.classList.remove('open');
document.body.style.overflow = '';
lbImg.src = '';
}
function lbNavigate(dir) {
lbIndex = (lbIndex + dir + lbImages.length) % lbImages.length;
lbImg.src = lbImages[lbIndex];
}
if (lbClose) lbClose.addEventListener('click', closeLightbox);
if (lbPrev) lbPrev.addEventListener('click', () => lbNavigate(-1));
if (lbNext) lbNext.addEventListener('click', () => lbNavigate(1));
if (lightbox) {
lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', e => {
if (!lightbox.classList.contains('open')) return;
if (e.key === 'Escape') closeLightbox();
if (e.key === 'ArrowLeft') lbNavigate(-1);
if (e.key === 'ArrowRight') lbNavigate(1);
});
}

// ALBUM GALLERY LIGHTBOX
function initAlbumGallery() {
const photos = document.querySelectorAll('.album-photo');
if (!photos.length) return;
const imgs = Array.from(photos).map(p => p.querySelector('img').src);
photos.forEach((photo, i) => photo.addEventListener('click', () => openLightbox(imgs, i)));
}
initAlbumGallery();

// MOSAIC LIGHTBOX
function initMosaic() {
const items = document.querySelectorAll('.mosaic-item');
if (!items.length) return;
const imgs = Array.from(items).map(m => m.querySelector('img').src);
items.forEach((item, i) => item.addEventListener('click', () => openLightbox(imgs, i)));
}
initMosaic();

// GALLERY GRID LIGHTBOX & AUTO-FIT (for album pages like Amber Billy, Jessica Gifford)
function initGalleryGrid() {
const grid = document.querySelector('.gallery-grid');
const items = document.querySelectorAll('.gallery-item');
if (!items.length || !grid) return;

const imgs = Array.from(items).map(item => {
const img = item.querySelector('img');
return img ? img.src : '';
}).filter(src => src);

// Set lightbox listeners
items.forEach((item, i) => {
item.style.cursor = 'pointer';
item.addEventListener('click', (e) => {
e.stopPropagation();
openLightbox(imgs, i);
});
});

// Auto-fit: adjust grid columns based on viewport width
function adjustGridColumns() {
const width = window.innerWidth;
let minWidth = 280;

if (width <= 400) minWidth = 200;
else if (width <= 600) minWidth = 200;
else if (width <= 768) minWidth = 240;
else if (width <= 1024) minWidth = 260;
else minWidth = 280;

grid.style.gridTemplateColumns = `repeat(auto-fit, minmax(${minWidth}px, 1fr))`;
}

// Adjust columns on load and resize
adjustGridColumns();
window.addEventListener('resize', adjustGridColumns);

// Auto-adjust image spans based on aspect ratio (landscape images span 2 columns)
items.forEach(item => {
const img = item.querySelector('img');
if (!img) return;

// Wait for image to load to get aspect ratio
if (img.complete) {
handleImageLoad();
} else {
img.addEventListener('load', handleImageLoad);
}

function handleImageLoad() {
const ratio = img.naturalWidth / img.naturalHeight;
// If landscape (wider than tall), make it span 2 columns for visual prominence
if (ratio > 1.2) {
item.classList.add('landscape');
} else {
item.classList.remove('landscape');
}
}
});
}

// Initialize on load and after DOM ready
if (document.readyState === 'loading') {
document.addEventListener('DOMContentLoaded', initGalleryGrid);
} else {
initGalleryGrid();
}


// ===== Prefill session type from ?type= =====
(function(){
  const sel=document.getElementById('c-session');
  if(!sel) return;
  const t=new URLSearchParams(location.search).get('type');
  if(t && [...sel.options].some(o=>o.value===t)) sel.value=t;
})();

// ===== FORMSPREE AJAX SUBMIT (JSON method — most reliable) =====
document.querySelectorAll('.ajax-form').forEach(form => {
form.addEventListener('submit', async function(e) {
e.preventDefault();

const btn = form.querySelector('[type=submit]');
const succMsg = form.querySelector('.success-msg');
const origTxt = btn.textContent;

// Collect form fields into a plain object (works with all inputs, selects, textareas)
const payload = {};
new FormData(form).forEach((val, key) => { payload[key] = val; });

btn.textContent = 'Sending…';
btn.disabled = true;

try {
const res = await fetch(form.action, {
method: 'POST',
headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
body: JSON.stringify(payload)
});

if (res.ok) {
form.reset();
btn.textContent = '✓ Sent Successfully!';
btn.style.background = 'var(--teal)';
if (succMsg) { succMsg.style.display = 'block'; succMsg.scrollIntoView({ behavior:'smooth', block:'nearest' }); }
setTimeout(() => {
btn.textContent = origTxt;
btn.style.background = '';
btn.disabled = false;
}, 5000);
} else {
const errData = await res.json().catch(() => ({}));

btn.textContent = 'Failed — please try again';
btn.style.background = 'var(--crimson)';
btn.disabled = false;
setTimeout(() => { btn.textContent = origTxt; btn.style.background = ''; }, 4000);
}
} catch (err) {

// Fallback: submit form normally if fetch fails
btn.textContent = 'Redirecting…';
form.submit();
}
});
});

// ===== DYNAMIC ALBUM GALLERY (instant render from data-photo-count) =====
function loadDynamicAlbum() {
const gallery = document.getElementById('dynamicGallery');
if (!gallery) return;
const folder = gallery.dataset.folder;
if (!folder) return;
const comingSoon = document.getElementById('albumComingSoon');
const count = parseInt(gallery.dataset.photoCount || '0');

if (!count) {
if (comingSoon) comingSoon.style.display = 'block';
return;
}
if (comingSoon) comingSoon.style.display = 'none';

const INITIAL_BATCH = 6;
const SUBSEQUENT_BATCH = 12;
let loadedCount = 0;

// Build src list immediately — no sequential HTTP probing needed
const srcs = Array.from({ length: count }, (_, i) => {
const num = String(i + 1).padStart(2, '0');
return `images/${folder}/${num}.jpg`;
});

function renderBatch(startIdx, batchSize = SUBSEQUENT_BATCH) {
const endIdx = Math.min(startIdx + batchSize, srcs.length);
for (let i = startIdx; i < endIdx; i++) {
const src = srcs[i];
const webpSrc = src.replace(/\.jpg$/i, '.webp');
const div = document.createElement('div');
div.className = 'album-photo fade-up';

// Generate descriptive alt text based on folder
let altText = 'Photography photo';
const folderMap = {
'portraits': 'Professional portrait and lifestyle photography - Image from JG Moments Houston',
'sports': 'Competitive swimming and aquatic sports photography - Action moment captured',
'celebrations': 'Celebration and festival photography featuring vibrant special moments'
};
if (folderMap[folder]) {
altText = folderMap[folder];
}

div.innerHTML = `<picture><source srcset="${webpSrc}" type="image/webp"><img src="${src}" alt="${altText}" loading="lazy"/></picture><div class="album-photo-icon"><span>+</span></div>`;
div.querySelector('img').onerror = function() { div.style.display = 'none'; };
div.addEventListener('click', () => openLightbox(srcs, i));
gallery.appendChild(div);
}

const obs = new IntersectionObserver((entries) => {
entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
}, { threshold: 0.1 });
gallery.querySelectorAll('.fade-up:not(.visible)').forEach(el => obs.observe(el));

loadedCount = endIdx;

if (loadedCount < srcs.length) {
const lastPhoto = gallery.lastChild;
if (lastPhoto) {
const sentinel = new IntersectionObserver((entries) => {
entries.forEach(e => {
if (e.isIntersecting) { renderBatch(loadedCount); sentinel.disconnect(); }
});
}, { rootMargin: '100px' });
sentinel.observe(lastPhoto);
}
}
}

renderBatch(0, INITIAL_BATCH);
}
loadDynamicAlbum();

// ===== RANDOM ALBUM COVERS (portfolio cards + page heroes) =====
// Configuration for external gallery sources (like Pixieset)
const externalGalleries = {
'arya-cake-smash': {
type: 'pixieset',
baseUrl: 'https://jgmoments.pixieset.com/aryacakesmash/',
imageUrl: 'https://images.pixieset.com/962486611/524949cf8e0aa024297b4378827ed72d-xxlarge.jpg'
}
};

function setRandomCovers() {
const targets = document.querySelectorAll('[data-random-folder]');
if (!targets.length) return;

targets.forEach(el => {
const folder = el.dataset.randomFolder;
const isExternal = externalGalleries[folder];

if (isExternal) {
// Handle external galleries (Pixieset, etc.)
const config = externalGalleries[folder];

if (config.type === 'pixieset') {
// For Pixieset, use the direct image URL
let imageSrc = config.imageUrl || '';

if (imageSrc) {
// Ensure protocol is included
if (imageSrc.startsWith('//')) {
imageSrc = 'https:' + imageSrc;
}

if (el.classList.contains('page-hero-bg') || el.dataset.type === 'bg') {
el.style.backgroundImage = `url('${imageSrc}')`;
} else {
el.src = imageSrc;
}
}
}
} else {
// Handle local albums (existing logic)
const max = parseInt(el.dataset.photoCount || '10');
// Pick a random index instantly — all files 01..max are known to exist
const i = Math.floor(Math.random() * max) + 1;
const num = String(i).padStart(2, '0');
const src = `images/${folder}/${num}.jpg`;
const webpSrc = src.replace(/\.jpg$/i, '.webp');

if (el.classList.contains('page-hero-bg') || el.dataset.type === 'bg') {
el.style.backgroundImage = `image-set(url('${webpSrc}') type('image/webp'), url('${src}') type('image/jpeg'))`;
} else {
el.src = src;
}
}
});
}
setRandomCovers();

function initScrollingGallery() {
const gallery = document.getElementById('scrollingGallery');
if (!gallery) return;

const sources = [];
const folders = [
{ name: 'portraits', count: 35 },
{ name: 'celebrations', count: 18 },
{ name: 'sports', count: 7 }
];

folders.forEach(({ name, count }) => {
for (let i = 1; i <= count; i += 1) {
const num = String(i).padStart(2, '0');
sources.push(`images/${name}/${num}.jpg`);
}
});

if (!sources.length) return;

const shuffled = sources.sort(() => Math.random() - 0.5);
const display = shuffled.slice(0, Math.min(shuffled.length, 28));
const loopImages = display.concat(display);

loopImages.forEach(src => {
const picture = document.createElement('picture');
const webpSrc = src.replace(/\.jpg$/i, '.webp');
const source = document.createElement('source');
source.srcset = webpSrc;
source.type = 'image/webp';
picture.appendChild(source);
const img = document.createElement('img');
img.src = src;
img.alt = 'Featured photo';
img.loading = 'lazy';
picture.appendChild(img);
gallery.appendChild(picture);
});
}
initScrollingGallery();

// Scrolling Albums
const scrollingWrapper = document.querySelector('.scrolling-wrapper');
if (scrollingWrapper) {
scrollingWrapper.addEventListener('mouseover', () => scrollingWrapper.style.animationPlayState = 'paused');
scrollingWrapper.addEventListener('mouseout', () => scrollingWrapper.style.animationPlayState = 'running');
}

// ===== TESTIMONIALS CAROUSEL =====
const testimonials = [
  { author: 'Jessica Smith', type: 'Engagement Photography, Humble · Humble, TX', quote: 'We could not be happier with our engagement photo experience! From the moment he arrived, we knew we were in great hands. He came prepared with a wagon stocked with bottled water, a fan, and even a pop-up changing tent, which made outfit changes so much easier and more comfortable in the Texas heat. He was incredibly kind, professional, and accommodating throughout the entire session. He happily incorporated specific poses and shots that I had requested, and even rolled with additional props and ideas we came up with on the spot. Nothing felt rushed, and he truly wanted to make sure we got the photos we envisioned. What impressed us even more was the turnaround time, our photos were beautifully edited and delivered in just three days! Not only did we receive them quickly, but there was also a wonderful variety of images, each one capturing genuine moments and emotions. The photos are absolutely beautiful and perfectly reflect the love, joy, and connection between us. These are memories we will cherish for the rest of our lives, and we are so grateful for the care and talent he brought to our engagement session. We highly recommend him to anyone looking for a photographer who is talented, thoughtful, prepared, and truly passionate about what he does.', photos: ['https://images.pixieset.com/574949611/8b314e896d6d738c38017a29b862d707-xxlarge.jpg', 'https://images.pixieset.com/574949611/c5afb4b7b9350ae32cdb3b9b1a435cdf-xxlarge.jpg', 'https://images.pixieset.com/574949611/a119842726a6f672fdce0e66737a6769-xxlarge.jpg', 'https://images.pixieset.com/574949611/9cd8d10b9a2556c929eab36dcd3311aa-xxlarge.jpg'] },
  { author: 'Sara Alvarez', type: 'Corporate Holiday Party · Houston, TX', quote: 'Jag did an outstanding job! He captured all the important moments throughout the evening, along with beautiful pictures of the venue, decorations, food, and overall atmosphere. He was so dedicated and did such a wonderful job that we decided to hire him for an additional hour so he could continue capturing even more special moments. Another thing we really appreciated was how quickly he delivered the edited pictures! Our party was on Saturday, and by Monday, we already had our pictures ready to enjoy. That quick turnaround was such a plus! We truly appreciated his professionalism, attention to detail, and great work. I would definitely hire him again for our future company events. Highly recommend Joyful and Graceful Moments!', photos: ['https://images.pixieset.com/987998031/8de9c913f9b5c99c317928ee63945a24-xxlarge.jpg', 'https://images.pixieset.com/987998031/e2f14b33c67199c4a8dc1c064f93401d-xxlarge.jpg', 'https://images.pixieset.com/987998031/acf40bb01623fb571ab46713571ee15c-xxlarge.jpg'] },
  { author: 'Stephanie Gaston', type: 'Sweet 16 Birthday Photography · Houston, TX', quote: 'We had an absolutely wonderful experience with Joyful and Graceful Moments for our daughter\u2019s Sweet 16 birthday celebration! From start to finish, Jag was patient, thoughtful, professional, and genuinely intentional about capturing all the special moments of the day. He did an incredible job photographing our daughter, all of her friends, and our family. The group photos were absolute perfection, and the individual shots were just as beautiful. Most importantly, our daughter was thrilled with her pictures! A Sweet 16 is such a special milestone, and thanks to Jag, we now have beautiful memories captured that we will cherish for years to come. We couldn\u2019t be happier with the experience or the results. We will absolutely be using Jag again for future family photos and, before we know it, senior portraits! If you\u2019re looking for a photographer who is talented, patient, personable, and truly cares about his work, I highly recommend Joyful and Graceful Moments. Thank you, Jag, for helping make such a special day even more memorable!', photos: ['https://images.pixieset.com/012861821/e2687d80c7fecc2e45ac31bae9d488c6-xxlarge.jpg', 'https://images.pixieset.com/012861821/2bf324578e156ac64e4ee12eaf3b0a69-xxlarge.jpg', 'https://images.pixieset.com/012861821/921d6aba35f70525f031a21d32a037be-xxlarge.jpg'] },
  { author: 'Sunil Chitty', type: 'Family Portraits, Chicago · Houston, TX', quote: 'Jagadeesh is an awesome photographer who captures beautiful memories with a genuine smile and a lot of passion. His keen eye for photography allows him to capture moments beautifully and naturally. What really stands out is his dedication to perfection. He puts a lot of thought into capturing each moment and spends considerable time editing the photos based on the environment, lighting, and individual personalities to bring out the best in every picture. Beyond his photography skills, Jagadeesh is also a very humble, friendly, and wonderful person to interact with. His passion, patience, and attention to detail truly make him an exceptional photographer. Highly recommended!', photos: ['https://images.pixieset.com/945377021/45002428da785550237bc4e9a1900f7e-xxlarge.jpg', 'https://images.pixieset.com/945377021/21ed104301a36862c5ea0831fc9f9b97-xxlarge.jpg', 'https://images.pixieset.com/945377021/8cc3b939c1dd4899055e8db67743ff69-xxlarge.jpg', 'https://images.pixieset.com/945377021/5a0d07d83f1b67dc521375acdb594b26-xxlarge.jpg'] },
  { author: 'Aaron Ludwig', type: 'Wedding Photography · Missouri City, TX', quote: 'Jag exceeded our expectations in every way! Aside from his work being outstanding, he was extremely easy to work with and very professional throughout our small but somewhat unique (traditional Laos style and American style) morning/afternoon wedding. He truly has an eye for great photography and made us feel as though capturing all our moments perfectly were just as important to him as they were to us. He went above and beyond every step of the way, and his work is outstanding!', photos: ['https://images.pixieset.com/792052121/kdSHSIJKT9_t1787791720-074f20ca975f30e6db2f46f438e4785a.jpg', 'https://images.pixieset.com/792052121/31779c6827e76cdc96bd2a166c5c29c7-xxlarge.jpg', 'https://images.pixieset.com/792052121/93JstcTFqg_t1787791779-2cef75f7ab810dde283b587ab8604eea.jpg', 'https://images.pixieset.com/792052121/968343a5bf0bff883a1da5f9519c0efe-xxlarge.jpg', 'https://images.pixieset.com/792052121/50a01324dfd1dde90bd62e39218487a3-xxlarge.jpg'] },
  { author: 'Willy Manfoumbi', type: 'Conference Photography · The Woodlands, TX', quote: 'As part of the 2026 Society of Petroleum Engineers (SPE) Artificial Lift Conference and Exhibition (ALCE), which welcomed more than 1,200 attendees and 83 exhibiting companies over a span of three days, we partnered with Jag to provide event photography coverage. In addition to delivering exceptional photographic content, Jag distinguished himself through his responsiveness, professionalism, and commitment to customer service. Despite being contacted on very short notice, he quickly mobilized to support the event and seamlessly captured the energy, engagement, and scale of the conference. His professionalism throughout the event was outstanding, and his turnaround time exceeded expectations. Jag edited and delivered the complete photo package by the end of the following day, allowing us to promptly share conference highlights with attendees, sponsors, exhibitors, and industry stakeholders. We greatly appreciated his dedication and high-quality work and would confidently recommend his services to organizations seeking a reliable and talented photographer for conferences, exhibitions, and industry events.', photos: ['https://images.pixieset.com/671562121/9e9d9b97f21e3622986cfd3217f84872-xxlarge.jpg', 'https://images.pixieset.com/671562121/606297671e924958333a79ff4ae69f8e-xxlarge.jpg', 'https://images.pixieset.com/671562121/eded556d8048ee974aaf2ef1ddfb7340-xxlarge.jpg', 'https://images.pixieset.com/671562121/1fb2a08df7faf65a7f5dac470e4e8b01-xxlarge.jpg', 'https://images.pixieset.com/671562121/02e72480b724bf4c43d0798ce18d5f1e-xxlarge.jpg'] },
  { author: 'Jonathan Chism', type: 'Headshots, Sugarland · Sugar Land, TX', quote: 'We had an outstanding experience working with this photographer! His high-definition head shots are absolutely exceptional—crisp and vibrant. Beyond the quality of his work, he was incredibly professional, easy to communicate with, and went above and beyond to work around our busy schedule. The Autism Dads Social Club greatly appreciates his flexibility, professionalism, and attention to detail. He made the entire experience enjoyable and stress-free, and the final results exceeded our expectations. We will definitely be working with him again and highly recommend him to anyone looking for top-quality photography and outstanding customer service!', photos: ['https://images.pixieset.com/058771811/6611ef0703b9a59becd1bf0d91832588-xxlarge.jpg', 'https://images.pixieset.com/058771811/d660938a1f0513feac82382b0f679b4a-xxlarge.jpg', 'https://images.pixieset.com/058771811/bfa3cf19828787b9dc64a757c41aefaa-xxlarge.jpg'] },
  { author: 'Satya Sruti', type: 'Birthday Photography · San Jose, CA', quote: 'We had an amazing experience with our photographer! He did an exceptional job capturing beautiful candid moments throughout our little one\u2019s birthday celebration. What we appreciated most was how patiently and thoughtfully he made sure to capture special pictures of our baby, who is less than a year old, along with his big sister. He took his time, never rushed us, and patiently waited to get those perfect shots. The pictures turned out so beautiful, and we truly appreciate his dedication, patience, and attention to detail. Highly recommend him to anyone looking for a talented photographer who goes the extra mile to capture precious memories!' },
  { author: 'Puja Patel', type: 'Baby Shower Photography · The Woodlands, TX', quote: 'Jag did an amazing job capturing our baby shower! He arrived on time and made the most of every minute he was there. He captured a beautiful mix of portraits, candid shots, and all the special moments throughout the celebration. He was incredibly friendly, professional, and did a fantastic job coordinating our very large group. He turned around the photos SUPER quickly too. We\'re so happy to have these beautiful memories to look back on and would highly recommend Jag to anyone looking for a photographer for their special event!' },
  { author: 'Chandra Dobbins', type: 'Christmas Family Portraits · Conroe, TX', quote: 'Jag showed 10 am on time and that\u2019s something knowing we live in the country! He did an amazing job with vision using the props we had. He was fantastic getting littles to smile and look at the camera with our 3&4 yo kiddos. He provided lots of great photos with his own ideas as well as capturing the images we wanted with our 6 member family. He provided lighting for the shadowy areas. The turn around to view our gallery was an incredible 3-4 days too! They are beautiful, playful, joyful, pensive, natural and Festive!', photos: ['https://images.pixieset.com/868580821/e8afd296fa461cf59d14548f01d7b70c-xxlarge.jpg', 'https://images.pixieset.com/868580821/c7c14425740007ca7817454559fc86db-xxlarge.jpg', 'https://images.pixieset.com/868580821/f8f860eb725c229f976b15abfde31804-xxlarge.jpg'] },
  { author: 'Krisha C.', type: 'Family Portraits & Proposal · Humble, TX', quote: 'We booked Jag for a family shoot and a surprise proposal, and the weather wasn\u2019t ideal and it was raining. He made the whole thing easy and stress-free, and the photos turned out beautifully. He delivered them just two days later. Great price, too. Highly recommend!', photos: ['https://images.pixieset.com/223849031/5eb6cea7707441d319ee9d475358c4e5-xxlarge.jpg','https://images.pixieset.com/223849031/b417ec0fdc40404c3fb7198b56677455-xxlarge.jpg','https://images.pixieset.com/223849031/2ddcead6e5083943c29b9168cc07bdc7-xxlarge.jpg'] },
  { author: 'George Foster', type: 'Corporate Holiday Party · Houston, TX', quote: 'We hired Jag for our company Holiday Social this year and couldn\'t be happier with the photos or his overall professionalism! He arrived early to the venue and started capturing photos from the moment guests began arriving. He was active throughout the entire event, capturing a great mix of posed and candid moments and making sure nothing was missed. Our venue was a little tricky to navigate, but he did an amazing job working around those challenges and still managed to capture some fantastic shots. Everyone was extremely happy with the final gallery, and we would absolutely love to have him back for next year\'s company Holiday Social!', photos: ['https://images.pixieset.com/170609921/8ca5215bc3f129ffc81b25d4f05ba80f-xxlarge.jpg', 'https://images.pixieset.com/170609921/e693b1e51bbc16de2388f3f6daec1185-xxlarge.jpg', 'https://images.pixieset.com/170609921/1d07f20e884487481f0e33e4f79e2500-xxlarge.jpg'] },
  { author: 'Patricia Barboza', type: 'Corporate Event Photography · Katy, TX', quote: 'Jag was amazing to work with. We used him for my company\'s soft launch and ribbon-cutting. He knew exactly what was needed and checked in regularly to make sure he was meeting our expectations. He went beyond, and I have already booked him for our grand opening next year.', photos: ['https://images.pixieset.com/813426031/58e5e64ef6969da3a158e70c21e13678-xxlarge.jpg', 'https://images.pixieset.com/813426031/68d73e14504b9a77ff5324570912f752-xxlarge.jpg', 'https://images.pixieset.com/813426031/a2727ec9c8e00987efd96b00bce9c0a6-xxlarge.jpg'] },
  { author: 'Jomar Soto', type: 'Proposal Photography · Humble, TX', quote: 'Amazing experience. Beautiful photos.' },
  { author: 'Jen Gonzales', type: 'Corporate Event Photography · Houston, TX', quote: 'We\'ve used Joyful & Graceful Moments twice now for corporate event photos and have been so pleased with the pictures. Jag is a delight and has gone out of his way to make sure we get the shots we want, both posed and candid. Highly recommend him!' },
  { author: 'Daniel V.', type: 'Proposal Photography · Humble, TX', quote: 'Great and smooth experience! Thank you so much, you\'re amazing! That was so quick, we love them.' },
  { author: 'Laurie Stallons', type: 'Family Photography · The Woodlands, TX', quote: 'We had a fantastic experience with JAG Photography. Everything from scheduling, communication on finding the perfect location, getting a lot of great shots (for a family of 6!) to receiving my edited gallery in 2 days was the best experience I have ever had. I will definitely be using them again and referring to friends.', photos: ['https://images.pixieset.com/752021031/12ab39e60abe9f58af91cdf9276148fd-xxlarge.jpg', 'https://images.pixieset.com/752021031/dd7ada6eaa6ee52af78e525830ee5d1e-xxlarge.jpg', 'https://images.pixieset.com/752021031/6bb0c694f7478db344954021086995f0-xxlarge.jpg'] },
  { author: 'Zachary Steele', type: 'Professional Headshots, Houston · Houston, TX', quote: 'I had a great experience with Jag! I had never taken professional photos before, but he made the whole experience feel very easy and comfortable. He was incredibly accommodating, patient, and kind, and knew some great spots for photos. You could really tell that he cared about getting the best possible results. I’m very happy with how the photos turned out and would definitely recommend him!', photos: ['https://images.pixieset.com/401221421/59fbf874005649efe38bb1c59be0f193-xxlarge.jpg', 'https://images.pixieset.com/401221421/ae1faafc604828137c02aad82a4819c1-xxlarge.jpg', 'https://images.pixieset.com/401221421/511bbb60b027abdb67dc117a9a1bac1f-xxlarge.jpg', 'https://images.pixieset.com/401221421/f630f8e92283e3d00bb4705fc9d9bdce-xxlarge.jpg'] },
  { author: 'Pamela Dean', type: 'Family Portraits, Conroe · Montgomery, TX', quote: 'I found Jag with Joyful & Graceful Moments very professional, flexible, and an excellent photographer. We had 17 in our photos, 11 of which are kids. We have pictures that are pretty, everyone\'s eyes are open and most of us looking at the camera (even the 18 month old). I do not hesitate to recommend you use him for photos!', photos: ['https://images.pixieset.com/609802811/0410908e318a343d60d269a0f26a28cb-xxlarge.jpg', 'https://images.pixieset.com/609802811/b6226bf18a7c967aaf91b66fbea43d35-xxlarge.jpg', 'https://images.pixieset.com/609802811/1e01a00d857541a5f6c49695e8718534-xxlarge.jpg', 'https://images.pixieset.com/609802811/10ad0d032f0ef839d53ccca3908e052f-xxlarge.jpg'] },
  { author: 'Will Massaker', type: 'Commercial Event Photography · Katy, TX', quote: 'Jag did an incredible job at our grand opening events for Better Baseball’s Katy, TX location. Thank you for taking the time to make this an incredible event for our guests and provide a best in class experience. We will 100% be using Jag again for our future events at Better Baseball.', photos: ['https://images.pixieset.com/551130521/c7b7f388ec087dfd17b3a11ba3031ffa-xxlarge.jpg', 'https://images.pixieset.com/551130521/7d9ce251c9b0ae1a49e1247fdef2f582-xxlarge.jpg', 'https://images.pixieset.com/551130521/56a970694fce74a918a02e9a4b3dafd5-xxlarge.jpg', 'https://images.pixieset.com/551130521/1ecceaf31174f163a2231070aa3a9954-xxlarge.jpg'] },
  { author: 'Danielle Combs', type: '16th Birthday Photography, Houston · Houston, TX', quote: 'Joyful & Graceful Moments is amazing! The owner was very professional, incredibly talented, and made the entire process easy from start to finish. We absolutely love my daughter\'s sweet 16 photos and highly recommend him to anyone', photos: ['https://images.pixieset.com/096735711/a7bffd1a6ecd2b61c89feaf4a7a3f8bc-xxlarge.jpg', 'https://images.pixieset.com/096735711/f7808e2acaa351c1b5c0b3b27fd1ce32-xxlarge.jpg', 'https://images.pixieset.com/096735711/10ec27475668242fe19267f2db5f2e00-xxlarge.jpg', 'https://images.pixieset.com/096735711/e3c104b96a5a7d33da1c11cbe4d35e69-xxlarge.jpg'] },
  { author: 'Jodie Strain', type: 'Group Photography · Conroe, TX', quote: 'We had a wonderful experience with JG Moments! He was extremely patient with our large family and offered very helpful suggestions that made our photos fabulous! We received our photos with edits much quicker than I anticipated.', photos: ['https://images.pixieset.com/584395821/cd13be58d8b4b62c6de3bc109f8355c7-xxlarge.jpg', 'https://images.pixieset.com/584395821/11ddd56884053639f9ae9324a6a56684-xxlarge.jpg', 'https://images.pixieset.com/584395821/7ce7681a00e06e6a4c4a7389325f1700-xxlarge.jpg', 'https://images.pixieset.com/584395821/7719131cea64f89e17c8f19b79a33c37-xxlarge.jpg'] },
  { author: 'Titus Troyer', type: 'Family Portraits · Houston, TX', quote: 'We had a great experience with Jag! He was very professional and put our family at ease. Was very responsive and flexible with schedule and did an amazing job with our family photos! We would highly recommend his services!! 😀', photos: ['https://images.pixieset.com/370738721/7692414f84b0c30c709dd5000782c789-xxlarge.jpg', 'https://images.pixieset.com/370738721/1a76477a553a4a7aa93a9e1b390974bb-xxlarge.jpg', 'https://images.pixieset.com/370738721/2f6ca94b8f8a0be1db01c380da9bbb0d-xxlarge.jpg'] },
  { author: 'Shari Block', type: 'Portrait Photography, Spring · Houston, TX', quote: 'Love the photos!!! Jag was very nice and I felt comfortable meeting him and during the shoot. And he even had a small tent where I could change and this was an outdoor shoot. I\'ve already recommended him in a Facebook post.', photos: ['https://images.pixieset.com/247559611/176fecbf05b0fdab1a78d3fe5d9fb700-xxlarge.jpg', 'https://images.pixieset.com/247559611/01167a47b9030ee81b672f8682fa6457-xxlarge.jpg', 'https://images.pixieset.com/247559611/5c59608a1157e0a7a98c7f05cdb506be-xxlarge.jpg', 'https://images.pixieset.com/247559611/ebe3e90a51a04141a7d58d522f2423b2-xxlarge.jpg'] },
  { author: 'Ann Marie Dominguez', type: 'Family Portraits · Houston, TX', quote: 'We reached out to do family portraits, the photos far exceeded expectations! Just lovely, even with 3 small children who were not always cooperative. Jag was very easy to work with and good with the kids.', photos: ['https://images.pixieset.com/165273821/5baba820f23e71d5e1b5bfdd3d4f61a0-xxlarge.jpg', 'https://images.pixieset.com/165273821/f37b431091d0490b478999f9f459a309-xxlarge.jpg', 'https://images.pixieset.com/165273821/fab1505e9cfc654bda6c60e05d41f2ac-xxlarge.jpg', 'https://images.pixieset.com/165273821/6cd251fe15e92ad293508b0eace3feb0-xxlarge.jpg'] },
  { author: 'Maudie Byrd', type: 'Birthday Party Photography, Galveston · Galveston, TX', quote: 'Pictures took place at my home for very special birthday party. Photographer was nice, professional and did a wonderful job catching the party spirit. I would highly recommend for any important event.', photos: ['https://images.pixieset.com/114307711/88d20c3430f25f099d713053aa23cf0f-xxlarge.jpg', 'https://images.pixieset.com/114307711/2f42d6816e6b931ed4ded2179a58dd91-xxlarge.jpg', 'https://images.pixieset.com/114307711/4fe240356977a4cdabb98a6cab668f48-xxlarge.jpg', 'https://images.pixieset.com/114307711/df1f0db1d10a92f40494b02d0666d65a-xxlarge.jpg'] },
  { author: 'Ally A', type: 'Family Portraits · Houston, TX', quote: 'Jag was professional and extremely patient with my 2 year old nephew. I told him my vision and he brought it to life! I will be booking him for all my professional photos from this point forward.', photos: ['https://images.pixieset.com/734421821/3962135e78aa2c2bd601fe7bf2d46583-xxlarge.jpg', 'https://images.pixieset.com/734421821/fe898ff649d6fdfe0795036c9eb2ff99-xxlarge.jpg', 'https://images.pixieset.com/734421821/823a236d1bcd0bdb0dde3646b7ae352a-xxlarge.jpg'] },
  { author: 'Jana Wells', type: 'Party Photography · Houston, TX', quote: 'I highly recommend Jag. The photos were amazing! He was prompt, professional, and great with guests. Jag knew what we needed and he has a keen eye. I will use him for my next event!', photos: ['https://images.pixieset.com/750049521/9e367bf8a9f32d63462f4aaa7ad51ae9-xxlarge.jpg', 'https://images.pixieset.com/750049521/f97afa8f1bb91c137282b3debad04373-xxlarge.jpg', 'https://images.pixieset.com/750049521/faac8e33811325e767df6c59c6cebaf0-xxlarge.jpg', 'https://images.pixieset.com/750049521/c69468f3edc10f94022373c27d567601-xxlarge.jpg'] },
  { author: 'Nikhita Vadhri', type: 'Portrait Photography · Houston, TX', quote: 'Great photography with very good timing. I like the pictures you have taken so far very much!', photos: [] },
  { author: 'Kelby Green', type: 'Corporate Event Photography · Katy, TX', quote: 'Jag did an excellent job photographing our company’s open house. He was professional, prepared, and easy to work with from start to finish. He needed very little direction, captured a wide range of strong photos throughout the event, and returned the edited images in an impressively short timeframe. The quality of his work was excellent. We would gladly work with Jag again.', photos: ['https://images.pixieset.com/666211321/01b5c9a3ae48313e0c7dd1f966d32ea5-xxlarge.jpg', 'https://images.pixieset.com/666211321/a02b4b50f43533ccc674c9275d398de1-xxlarge.jpg', 'https://images.pixieset.com/666211321/e7eedae2be599db1a2878db3b54f55ea-xxlarge.jpg', 'https://images.pixieset.com/666211321/491083aa613c290aa17e2dc9ecf20cd1-xxlarge.jpg'] },
  { author: 'Sherry Alex', type: 'Family Portraits · Sugar Land, TX', quote: 'Had a great experience with Jag! We did a family photoshoot and the pictures turned out amazing! Very fun and easy to work with. Got our pictures back quickly. Highly recommend.', photos: ['https://images.pixieset.com/403405821/296bce479e568953245c60ea6da9c8e2-xxlarge.jpg', 'https://images.pixieset.com/403405821/f87d1985b1e1e5687f4baadf82aa4ce2-xxlarge.jpg', 'https://images.pixieset.com/403405821/c2f408f381207fead840a999cd2cc305-xxlarge.jpg', 'https://images.pixieset.com/403405821/faf6268157f2136ae8690295e78053d9-xxlarge.jpg'] },
  { author: 'Ruby Ramirez', type: 'Sunrise Elopement Photography · Montgomery, TX', quote: 'Jag’s photography etiquette went above our expectations! We enjoyed the fluidness of his expertise as well as his easy going and energetic spirit. He showed up early( we had a sunrise wedding) and was prompt to communicate the photo turnover. We will definitely recommend and continue to use him for our most memorable moments.', photos: ['https://images.pixieset.com/181677521/cf1c03ef561b6f03cb5b4f22f691ace0-xxlarge.jpg', 'https://images.pixieset.com/181677521/c811eb065b227c2f3db530cf1c9cd7dc-xxlarge.jpg', 'https://images.pixieset.com/181677521/aa928d9ac4884d141cfe5ff9b52ad345-xxlarge.jpg', 'https://images.pixieset.com/181677521/c81734ccabaf1cbd2bb3d44b7a574cac-xxlarge.jpg'] },
  { author: 'Nicole Thomas', type: 'Family Photography, Galveston Island · Galveston, TX', quote: 'On vacation in galveston, my family and I had professional photos done on the beach. Our photographer Jag. (Joyful and grateful moments) was absolutely amazing. Considering we were a group of 19 people. 10 of them kids (2 under 2 and 1 autistic). Jag was extremely patient and made sure he captured everyone laughing. He allowed us to play around with some direction while he shot us. Absolutely, 10 out of 10 experience. And the photos were amazing!! THANK YOU!!!!', photos: ['https://images.pixieset.com/941437711/ea0b6c210620a0a4a8da5d3360bb7e05-xxlarge.jpg', 'https://images.pixieset.com/941437711/5dc206e189def86743ef5098b2d0b3c3-xxlarge.jpg', 'https://images.pixieset.com/941437711/22f8176bd8352a1c6e9ca7794d951054-xxlarge.jpg', 'https://images.pixieset.com/941437711/80c374ec2a4c7a62aa062675406579d5-xxlarge.jpg'] },
  { author: 'Jackie Enderle', type: 'Family Portraits · Seabrook, TX', quote: 'We came from out of town to get family photos on the beach. Jag was awesome to work with. He communicated everything we needed to know, kept us organized, and captured each child\u2019s personality. The pictures were amazing and he got them to us faster than we expected them. Thank you Jag!!', photos: ['https://images.pixieset.com/238668721/81b66bcd46b11e57df743e8683ca17ea-xxlarge.jpg', 'https://images.pixieset.com/238668721/8f9d8f4fc9ab4de357e3aa8ed4de237c-xxlarge.jpg', 'https://images.pixieset.com/238668721/d360c30e665d872165499a28c079cecd-xxlarge.jpg', 'https://images.pixieset.com/238668721/6abd58e44a5829234f2005aea353fe54-xxlarge.jpg'] },
  { author: 'Too Too', type: 'Headshots · Houston, TX', quote: 'Very personable, patient and flexible. Great job!!', photos: ['https://images.pixieset.com/425184721/0bfb1b55a4b198a0a872bb4a5e7464e9-xxlarge.jpg', 'https://images.pixieset.com/425184721/8c509c8fe0c654f12fd162d1379ea9fa-xxlarge.jpg', 'https://images.pixieset.com/425184721/86e652acbbe98f0cda3b72572ef05b27-xxlarge.jpg'] },
  { author: 'Jana', type: 'Surprise 90th Birthday Photography · Houston, TX', quote: 'We love the photos. You did an amazing job capturing the party!! I can’t wait to share the photos with everyone. I am very pleased with your work. It is awesome.', photos: ['https://images.pixieset.com/750049521/5c0bb7c4220260d45571a977a27c0b5b-xxlarge.jpg', 'https://images.pixieset.com/750049521/9e367bf8a9f32d63462f4aaa7ad51ae9-xxlarge.jpg', 'https://images.pixieset.com/750049521/f97afa8f1bb91c137282b3debad04373-xxlarge.jpg', 'https://images.pixieset.com/750049521/faac8e33811325e767df6c59c6cebaf0-xxlarge.jpg'] },
  { author: 'Jackson Morosky', type: 'Surprise Proposal Photography · Houston, TX', quote: 'What an amazing photographer, pictures came out perfect and had a very quick turnaround.', photos: ['https://images.pixieset.com/224753521/c399f2afb8b2e2ebddeb444a489fddbc-xxlarge.jpg', 'https://images.pixieset.com/224753521/d9846c8b93e0aa9b85811adc3af72dbf-xxlarge.jpg', 'https://images.pixieset.com/224753521/8027f1ae6bfce9651dde6ef3e030d0fe-xxlarge.jpg', 'https://images.pixieset.com/224753521/5687a538e5d00010926a8b8066dbbbc2-xxlarge.jpg'] },
  { author: 'Lauren Spratt', type: 'Commercial Event Photography · Katy, TX', quote: 'Joyful & Graceful Moments did an amazing job photographing our last-minute corporate event! Jag was incredibly responsive, flexible, and professional throughout the entire process, making everything so easy despite the short turnaround. We truly appreciated their willingness to accommodate our needs and their attention to detail. I highly recommend them to anyone looking for a talented, reliable, and professional photography team. We’re so grateful they were able to be part of our event!', photos: ['https://images.pixieset.com/551130521/d12963d8691d689fcab12c06107a40b5-xxlarge.jpg', 'https://images.pixieset.com/551130521/5f900a0bfc5f432a57e4b48e92b073d7-xxlarge.jpg', 'https://images.pixieset.com/551130521/aa4b24162fa3c754d4fd62819e779204-xxlarge.jpg', 'https://images.pixieset.com/551130521/6dd652e69bea4d61f265e4f6771eec08-xxlarge.jpg'] },
  { author: 'Jose Coira', type: 'Halloween Party Photography · Houston, TX', quote: 'Great photos for a Halloween party I had! Thanks for the quick turnaround!', photos: ['https://images.pixieset.com/987039421/a76b9bba538b0672732cd11f41cfe8cc-xxlarge.jpg', 'https://images.pixieset.com/987039421/65f5b4eb5edffecc4cf95d1d8fd7033d-xxlarge.jpg', 'https://images.pixieset.com/987039421/968a25ee10ca75d162b97d88f9628860-xxlarge.jpg', 'https://images.pixieset.com/987039421/9e7d16de8ac4900fb2e1e916d2531261-xxlarge.jpg'] },
  { author: 'Dominque Joshua', type: 'Wedding Photography, Spring · Houston, TX', quote: 'After receiving our initial wedding photos back, we realized I didn\'t get 1 photo by myself in my wedding gown nor too many of us by ourselves.. so we scheduled a photoshoot! The photographer came to our home & was amazing! This was so fun & intimate! It was wild having to get back into these wedding clothes 3 weeks later because so many emotions from that day came back, but it was so worth it! Thank you to @jg_moments for making this happen for us! We appreciate you!', photos: ['https://images.pixieset.com/313429611/acf2144ed655efb996404dc3d4a289b9-xxlarge.jpg', 'https://images.pixieset.com/313429611/ae856e80166afc1b831bed210a3218ed-xxlarge.jpg', 'https://images.pixieset.com/313429611/eb1a4651b91f5fefda91204601c4d338-xxlarge.png', 'https://images.pixieset.com/313429611/8a9d652a1bb8940ae8e5049ac8d25839-xxlarge.png'] },
  { author: 'Prasanna Sriram', type: 'Family Portraits · Katy, TX', quote: 'I had an amazing experience with Joyful & Graceful Moments! The photography was absolutely wonderful, and every special moment was captured beautifully. The photographer was professional, friendly, and made everyone comfortable. The pictures turned out amazing, and the service was exceptional. I highly recommend them to anyone looking for quality photography. Definitely a five-star experience!' },
  { author: 'Sriya Gorantla', type: 'First Birthday Photography · Katy, TX', quote: 'Absolutely loved the pictures! Beautifully captured our special moments with great attention to detail. Professional, patient, and a pleasure to work with. Highly recommend!', photos: ['https://images.pixieset.com/079882721/255f45818b3a591591be9ffcf8e49119-xxlarge.jpg', 'https://images.pixieset.com/079882721/456d5e290ee8db168ab39b36954f52d4-xxlarge.jpg'] },
  { author: 'Creshelle Smith', type: 'Family Photography, Pearland · Pearland, TX', quote: 'Absolutely loved our photos. Jag was professional and so accommodating; he worked great with our busy toddlers. We received our pictures faster than I\'ve ever experienced. Will absolutely use Joyful & Graceful Moments for our future sessions.', photos: ['https://images.pixieset.com/892857611/4e3e54d5ffb9e4f4dbf692ad6c664d47-xxlarge.jpg', 'https://images.pixieset.com/892857611/2108e54d66e8c3d49a59b2b002c12523-xxlarge.jpg', 'https://images.pixieset.com/892857611/8fa330bf6f9f45c2fca1b3b56a19d549-xxlarge.jpg', 'https://images.pixieset.com/892857611/518210f4b7fefdc6a645985f433a4e9b-xxlarge.jpg'] },
  { author: 'Neelima', type: 'Portrait Photography, Chicago · Houston, TX', quote: 'We had a wonderful experience! Jagadesh made us feel very comfortable throughout the photoshoot, which made everything feel natural and easy. The pictures turned out beautifully, especially the night shots—they were absolutely stunning and captured the moment perfectly. We\'re really happy with the results and truly appreciate the effort and talent. Highly recommend!', photos: ['https://images.pixieset.com/995091711/3f6cce80ea57dc49c039dc49076c6db0-xxlarge.jpg', 'https://images.pixieset.com/995091711/38b395695f3ac438de04a4de7d30faee-xxlarge.jpg', 'https://images.pixieset.com/995091711/d4702af7f6a76a56f550daa2ca778234-xxlarge.jpg', 'https://images.pixieset.com/995091711/826b8b46d11b9f80df34d1ab06696d3d-xxlarge.jpg'] },
  { author: 'Alishba Hamid', type: 'Cake Smash & Birthday Photography, Houston · Houston, TX', quote: 'Such a great experience working with JG moments. The photographer was super nice and got me exactly what I asked for and the pictures turned out perfect! I definitely recommend! Thank you! ❤️', photos: ['https://images.pixieset.com/962486611/524949cf8e0aa024297b4378827ed72d-xxlarge.jpg', 'https://images.pixieset.com/962486611/71fbcb51b2f65564fae0e21bfd889313-xxlarge.jpg', 'https://images.pixieset.com/962486611/95d26b0c6331e5838fb1c8f8a2e8abda-xxlarge.jpg', 'https://images.pixieset.com/962486611/c0408b300e006d4e5801ffd6a8b3ec0d-xxlarge.jpg'] },
  { author: 'Hamdi Gomma', type: 'Nikkah Ceremony Photography, Katy · Katy, TX', quote: 'Great experience! Wonderful photographer. Jag captured the best moments of our small, private ceremony beautifully. We highly recommend him to anyone looking for someone who goes beyond the ordinary and delivers a stunning, memorable collection of photographs.', photos: ['https://images.pixieset.com/334693511/a71e1eac27e41f7cdc0923c928c6afa9-xxlarge.jpg', 'https://images.pixieset.com/334693511/bd8b2adb317a0e562aa3ff116a576d66-xxlarge.jpg', 'https://images.pixieset.com/334693511/48020eb9a9ae9d17b69822b2a1a662ae-xxlarge.jpg', 'https://images.pixieset.com/334693511/7958f297c1c252e6c58774c5551dee19-xxlarge.jpg'] },
  { author: 'Michael Repking', type: 'Proposal Photography · Kingwood, TX', quote: 'Awesome thank you so much, they look amazing!', photos: ['https://images.pixieset.com/721365511/ec5bedf0ff43b4778c5036f70b03ff33-xxlarge.jpg', 'https://images.pixieset.com/721365511/62b6ffb34a26684bac15dc87196e1507-xxlarge.jpg', 'https://images.pixieset.com/721365511/34286236c20e8819779971f1022907ca-xxlarge.jpg'] },
  { author: 'Shelbie', type: 'Audition Photography · Houston, TX', quote: 'He was so nice and did such a great job! Not only did he make the experience fun, he made it comfortable. He did exactly what I needed and more — everything came out perfect and exactly how I wanted it. I\'m so glad I worked with him and I will again, no doubt!', photos: ['https://images.pixieset.com/498708511/f2cf6d5019776fa9e47918799a869dab-xxlarge.jpg', 'https://images.pixieset.com/498708511/25f9d05a33e7469c99fa140452edb177-xxlarge.jpg', 'https://images.pixieset.com/498708511/7c57b220f59b0d58fa072a1705282236-xxlarge.jpg'] },
  { author: 'Sriram Maruvada', type: 'Family Portraits · Katy, TX', quote: 'Highly recommend Jag! He is an amazing photographer and extremely professional. He made the whole experience comfortable and enjoyable, and the photos came out beautifully. His attention to detail and dedication really stand out. Thank you, Jag, for capturing such wonderful memories!' },
  { author: 'Amber Smith', type: 'Family Photography · El Jardin Beach, Seabrook, TX', quote: 'Jag was wonderful! He helped with the poses and was very quick in getting the photos back to us. We loved the different lighting and edits in the photos so they don\'t all look the same! Thank you Jag!!', photos: ['https://images.pixieset.com/937963611/53b4d95881c59b0bc7ea583bf5a9a198-xxlarge.jpg', 'https://images.pixieset.com/937963611/7d2f341069810bfc46665bf704dc2f75-xxlarge.jpg', 'https://images.pixieset.com/937963611/f04bb6fd03630d82bf94636d61f70c9d-xxlarge.jpg', 'https://images.pixieset.com/937963611/7648d2908d8c432d7d15d9324d727d4d-xxlarge.jpg'] },
  { author: 'Ayman Resheidat', type: 'Portrait Photography, Houston · Houston, TX', quote: 'Had a session and I love the pictures. Jag is a nice man, knows his stuff, was there on time, was patient and took his time!', photos: ['https://images.pixieset.com/209477611/0879d4ff2a38db6df728adb90926cb6d-xxlarge.jpg', 'https://images.pixieset.com/209477611/abbc249d43a539b432f772a41abd5e03-xxlarge.jpg', 'https://images.pixieset.com/209477611/0f8dc8418252f53d84615b5884e8eb14-xxlarge.jpg'] },
  { author: 'James Maxwell', type: 'Soccer Photography · Pearland, TX', quote: 'Pictures came out great and received them shortly after the shoot.', photos: ['https://images.pixieset.com/572589611/df2fcb0bec63edadd3b5b794e153bed9-xxlarge.jpg', 'https://images.pixieset.com/572589611/f421a36272cf0f2a4628b698c670bec8-xxlarge.jpg', 'https://images.pixieset.com/572589611/297b617f57031ee405ecbb42302da17f-xxlarge.jpg'] },
  { author: 'Kam Edwards', type: 'Surprise Proposal · Buffalo Bayou Park, Houston', quote: 'They\'re Amazing!', photos: ['https://images.pixieset.com/785658511/ac3dfa2cd0b764ee0733630a5b6848df-xxlarge.jpg', 'https://images.pixieset.com/785658511/b2b235c748ebe68febe7de46532c47d7-xxlarge.jpg', 'https://images.pixieset.com/785658511/029a3d61052684b941e124e92546da0d-xxlarge.jpg'] },
  { author: 'Stavrula Carataidis', type: 'Graduation Party · Spring, TX', quote: 'They were lovely thank you', photos: ['https://images.pixieset.com/379006511/aa211092a15bc5758114083a50783eb2-xxlarge.jpg', 'https://images.pixieset.com/379006511/941fcfb44b2f1a2111820428847e4cca-xxlarge.jpg', 'https://images.pixieset.com/379006511/15bf1647c1856ec68eed156941ec38a4-xxlarge.jpg', 'https://images.pixieset.com/379006511/f11e7c68ac91cf22850900348b9146a8-xxlarge.jpg'] },
  { author: 'Damone Johnson', type: 'Kids Graduation Photography, Pearland · Sugar Land, TX', quote: 'Really good photo quality. Works really well with children. Super nice and professional. Turn around time on receiving finished photos was within a few days. Highly recommend, and we\'ll use his service again.', photos: ['https://images.pixieset.com/272684711/a1af6dba3fc0dbafb078d5f3d75ff8b9-xxlarge.jpg', 'https://images.pixieset.com/272684711/990b3169bdcc43f22eeeeebee0c09970-xxlarge.jpg', 'https://images.pixieset.com/272684711/e76f74818a5f9133e19d18fba535f4a3-xxlarge.jpg', 'https://images.pixieset.com/272684711/76dea6cf093eaf949a0f9e2b03e0c8f8-xxlarge.jpg'] },
  { author: 'Drupath Reddy', type: 'Engagement Photography, Houston · Houston, TX', quote: 'Photos were delivered very quickly and Jag was professional and captured all moments perfectly. We are happy with the experience.', photos: ['https://images.pixieset.com/557289711/034a67bbb235efdb198459a50058fd68-xxlarge.jpg', 'https://images.pixieset.com/557289711/71653bf9be44183dd2a8304b08202a84-xxlarge.jpg', 'https://images.pixieset.com/557289711/730593ae97d203b23fdce2c2806cd7a3-xxlarge.jpg'] },
  { author: 'Damien Tubbs', type: 'Family Gathering Photography, Houston · Houston, TX', quote: 'Was very great to work with and would recommend to anyone! Very timely, saw the vision, and followed through with great pictures.', photos: ['https://images.pixieset.com/135614811/a0095b50705b353f951e25b24d9f94f4-xxlarge.jpg', 'https://images.pixieset.com/135614811/c6b2069890c908eb7fe3ecbde03ac8e1-xxlarge.jpg', 'https://images.pixieset.com/135614811/26d5315588124769e422f5551b2c0b9b-xxlarge.jpg', 'https://images.pixieset.com/135614811/c241cb4e4fc9f803465f0069dc4f79a6-xxlarge.jpg', 'https://images.pixieset.com/135614811/3c3859f5ff467cdfd5f876b7c5ac7d5b-xxlarge.jpg'] },
  { author: 'Ivone Bruno', type: 'Baby Christening Photography, Pearland · Pearland, TX', quote: 'Excellent service, respectful, punctual and beautifully captured very special moments of my granddaughter\'s Christening. Provided the photos very fast. I will strongly recommend him.', photos: ['https://images.pixieset.com/077020911/109ccdab98659f33d402ea5b87d8a323-xxlarge.jpg', 'https://images.pixieset.com/077020911/06da133ef2f2e95dabfd6a78239cd74c-xxlarge.jpg', 'https://images.pixieset.com/077020911/cd667a7cc216b1ef5aa4e574938f7068-xxlarge.jpg', 'https://images.pixieset.com/077020911/1234a2d5f09c82dcb6fe65551ac95173-xxlarge.jpg'] },
  { author: 'Extra Time Soccer Training', type: 'Soccer Photography, Missouri City · Pearland, TX', quote: 'They came out great thank you!!', photos: ['https://images.pixieset.com/572589611/fc3530e6ff35f49775805457990928b3-xxlarge.jpg', 'https://images.pixieset.com/572589611/39191cd8e6c4f2de69545be890eff4e1-xxlarge.jpg', 'https://images.pixieset.com/572589611/7c1d1350a77be189cab192aa9609c031-xxlarge.jpg', 'https://images.pixieset.com/572589611/57bb5e6a63c01813a1e4ea08630907c9-xxlarge.jpg'] },
  { author: 'Mike Alvarado', type: 'Birthday Events & Family Portraits, Humble · Houston, TX', quote: 'JG Moments was a incredible! We needed photographs for a Bday party. Great communication and, I cannot stress enough- Jag was extremely friendly and accommodating. The photo\'s came out excellent and the turnaround was perfect. Thank you!', photos: ['https://images.pixieset.com/943326021/6SSWHCIgxZ_t1786932769-511065904c8d40e9b1bb75723fd864c5.jpg', 'https://images.pixieset.com/943326021/booqaNCZn4_t1786923602-26322675590bc871400382379a550af7.jpg', 'https://images.pixieset.com/943326021/74f0922ed06e71e12a93346de32ef4fe-xxlarge.jpg', 'https://images.pixieset.com/943326021/nDD0l6pqfP_t1786923791-391f876fe3a76e4be1b04f40ea056f67.jpg', 'https://images.pixieset.com/943326021/b6d3a766dc921ebbb7912b59a41879df-xxlarge.jpg'] },
  { author: 'Sidney Pye', type: 'Headshots, Portrait & Senior Photography · Conroe, TX', quote: 'Showed up on time. Complete professional. We are over the moon with the results.', photos: ['https://images.pixieset.com/856397421/174ba38a14289a7b0e505655c0f1d274-xxlarge.jpg', 'https://images.pixieset.com/856397421/cb2bd1a38eed6d255b4c15f87e2bf8e8-xxlarge.jpg', 'https://images.pixieset.com/856397421/2f0884841798a5bb0ebcd07ce97a3692-xxlarge.jpg', 'https://images.pixieset.com/856397421/CUfWFUuSrJ_t1792261171-34dfef7963e7d8e368370b6bb95cc620.jpg'] },
  { author: 'Chetan', type: 'Family Event Photography · Tomball, TX', quote: 'Good quality images taken at family function. Recommend for any occasion!' },
  { author: 'Vinjamuri Parimala', type: 'Family Portraits · Cypress, TX', quote: 'Jagadeesh is very talented and professional. Great photography and a wonderful experience! Loved the pictures. Highly recommend! \uD83D\uDE0A', photos: ['https://images.pixieset.com/255126621/804f09789ad9475629bc0a105a16e533-xxlarge.jpg', 'https://images.pixieset.com/255126621/13c11b446e0f4a1db9daecee4b504022-xxlarge.jpg', 'https://images.pixieset.com/255126621/3fe54a4c6f683caf8185c9e1af7484dd-xxlarge.jpg'] },
  { author: 'Renuka Hatolkar', type: 'Party & Portrait Photography · Tomball, TX', quote: 'If you are looking for a photographer who can capture the authentic heart and soul of a moment, look no further. Working with Jagadeesh is an absolute dream. He has a natural talent for framing shots and an intuitive eye for detail that sets his work apart. What makes him stand out, though, is his unmatched patience. Whether working with unpredictable light, directing groups effortlessly, or waiting for that split-second magic to happen, he stays completely calm, composed, and encouraging throughout the entire process. His real superpower lies in his candid photography. He has a rare ability to blend seamlessly into the background and capture unscripted, genuine emotion\u2014the subtle glances, natural smiles, and spontaneous laughs that usually pass in a flash. I cannot recommend Jagadeesh highly enough to anyone wanting photos that feel both artistic and deeply authentic!', photos: ['https://images.pixieset.com/255126621/60ff6995eadcb29697671bae3c3fb391-xxlarge.jpg', 'https://images.pixieset.com/255126621/2471ceaf3965696dc5d05079c8673826-xxlarge.jpg', 'https://images.pixieset.com/255126621/5e607d3da1dc1d648ad3e92f5834e5aa-xxlarge.jpg'] },
  { author: 'Minal Shah', type: 'Event Photography · Tomball, TX', quote: 'Excellent work, great creativity, and outstanding attention to detail. Truly talented photographer. Loved the quality, editing, and overall experience. Beautiful pictures and wonderful memories captured. Highly recommended!', photos: ['https://images.pixieset.com/255126621/92c1f62a51bfeb08818e508f78cdbdbe-xxlarge.jpg', 'https://images.pixieset.com/255126621/89e049cce8aaf72e3255554fdd0b4987-xxlarge.jpg'] },
  { author: 'Neha Sahdev', type: 'Candid Photography · Cypress, TX', quote: 'The pictures Jag took wonderfully captured beautiful memories, candid moments and will be part of our core memories! Highly recommended', photos: ['https://images.pixieset.com/255126621/2985791ae2ef2c7c12fb6598e82e3f1d-xxlarge.jpg', 'https://images.pixieset.com/255126621/5J2yT1iQZn_t1794177124-ab20ddc12f33423c6bbcf40469167b95.jpg'] },
  { author: 'Veena Girish', type: 'Event Photography · Cypress, TX', quote: 'Very beautiful clicks \uD83D\uDE0D', photos: ['https://images.pixieset.com/255126621/5da50f17dd08d896eac71ab49df6a3e1-xxlarge.jpg', 'https://images.pixieset.com/255126621/dbf483d66ca69f3be81bd5bbed031a0d-xxlarge.jpg', 'https://images.pixieset.com/255126621/811e4d6032cbba6f6b18fd4652d59fbb-xxlarge.jpg'] },
  { author: 'Sara Gilstrap', type: 'High School Swim Team Photography · Tomball, TX', quote: 'Great experience!! Jag came out and took amazing photos of our swimmers. Very professional and made the kids feel great which was evident in their smiling faces while they raced. Can’t wait to have him come take more pictures for us!', photos: ['https://images.pixieset.com/182343621/43f0c7746f6916ec1d00880ecbe9499c-xxlarge.jpg', 'https://images.pixieset.com/182343621/600c5536ff8507501a1e1c38ec6140e2-xxlarge.jpg', 'https://images.pixieset.com/182343621/3fefa9962df265666de60a7c193ebcfb-xxlarge.jpg', 'https://images.pixieset.com/182343621/1e69ec29ec00319b9872744c588c3373-xxlarge.jpg'] },
  { author: 'Tracy Acosta', type: 'Headshots & Sports Team Photos · Tomball, TX', quote: 'We used Joyful and Graceful moments for staff headshots and sports team photos. Our photo shoot with our staff was fantastic. The photographer was incredibly patient with all of my coaches and took extra time to find just the right angle to compliment each subject. The shots turned out amazing and look amazing our team website. Will definitely continue to use for future projects.', photos: ['https://images.pixieset.com/517860911/17c79e3142e58487cb8d8cc4bf374831-xxlarge.jpg', 'https://images.pixieset.com/517860911/329b88087b217da6c485a9b853dd8a2c-xxlarge.jpg', 'https://images.pixieset.com/517860911/c0a403a574c4f21b60f9bdde6a891efc-xxlarge.jpg', 'https://images.pixieset.com/517860911/28d2c91729d95667cc01fe1ca33075dc-xxlarge.jpg', 'https://images.pixieset.com/517860911/b7b1f645c64d20741d3bf5c92de5a7f3-xxlarge.jpg', 'https://images.pixieset.com/517860911/36db278d36adcd7a6b88ba3fa1112dac-xxlarge.jpg'] },
  { author: 'Afreen Pargaonkar', type: 'Family Photography, Tomball · Cypress, TX', quote: 'Jagdeesh is a fantastic photographer. He truly loves the process of photography and capturing your precious moments the way you want him to along with adding his own cinematic style to it. He is so patient and understanding especially when it comes to photography with kids. He has photographed us for many of our special moments and we will ask him to do so for many many more of our special occasions and moments.', photos: ['https://images.pixieset.com/219766511/19c1cac06de01fc82354b56891a07845-xxlarge.jpg', 'https://images.pixieset.com/419486511/dba6d0fc8ba46339ae310fb9717944e4-xxlarge.jpg', 'https://images.pixieset.com/219766511/2fef2173b1f25e95cdae85ce379cc72c-xxlarge.jpg'] },
  { author: 'Rashmi SA', type: 'Family Photography, Tomball · Cypress, TX', quote: 'A truly dedicated photographer who captures every moment perfectly. What impressed me the most was the passion, patience, and commitment shown throughout the entire shoot. No detail was overlooked, and every frame reflected genuine effort and creativity. Their ability to make everyone feel comfortable while tirelessly working to get the perfect shot. Thank you for your hard work, professionalism, and dedication to creating memories that will be cherished forever. Highly recommended!', photos: ['https://images.pixieset.com/219766511/b000715b64b61dc0c175322fd19ecd94-xxlarge.jpg', 'https://images.pixieset.com/219766511/589e17588ccd776b70d2af1adeca79c2-xxlarge.jpg', 'https://images.pixieset.com/219766511/1c1589e3f10b04fdc6c1bcecb3938af2-xxlarge.jpg'] },
  { author: 'Mounika Krishna', type: 'Family & Event Photography · Cypress, TX', quote: 'Jagadeesh at Joyful & Graceful Moments does an amazing job capturing life\u2019s most special moments! From family pictures and neighborhood events to celebrations and trips, he has captured so many of our favorite memories that we will cherish for years to come. His patience, friendly nature, and genuine passion for photography make every experience enjoyable. He makes everyone feel comfortable in front of the camera and always goes the extra mile to get the perfect shots. The picture quality is excellent, and he is incredibly prompt in sharing the photos. Joyful & Graceful Moments is definitely the place to go if you want beautiful pictures and precious memories captured to cherish for a lifetime. Highly recommend Jagadeesh and his amazing work!', photos: ['https://images.pixieset.com/804507121/f6d23c8cc5c349d326cc15ff49d359e6-xxlarge.jpg'] },
  { author: 'Krishna Lanka', type: 'Family & Cultural Events Photography, Tomball · Tomball, TX', quote: 'We had multiple photo shoots done with them and every single photo came out really really good. The service provided is outstanding. They really put a lot of thought and effort to understand what you need and make suggestions to make your perfect moments memorable. And they do this with a smile on their face. I would very strongly recommend them for your events!', photos: ['https://images.pixieset.com/733586511/70620034f02f64ed915000d8802a9335-xxlarge.jpg', 'https://images.pixieset.com/733586511/a63b0897467890416090d371340bbf56-xxlarge.jpg', 'https://images.pixieset.com/219766511/ef76f8d7e39c28d99cfdc5ed57c2b98d-xxlarge.jpg'] },
  { author: 'Northpointe Shockwaves', type: 'Swim Team Photography, Tomball · Tomball, TX', quote: 'Thank you for all the awesome pictures you\'ve taken this season, Jag. We have so many fun memories to look back on and share with our Shockwaves family. We truly appreciate all the time and effort you put into capturing these special moments!', photos: ['https://images.pixieset.com/482966511/4daf9eb1f074dfb1546317806311e460-xxlarge.jpg', 'https://images.pixieset.com/482966511/a40a5e5be664a4f815698d0a4698b0d1-xxlarge.jpg', 'https://images.pixieset.com/482966511/33cb8b859fd373b62c66894121a28d1e-xxlarge.jpg', 'https://images.pixieset.com/482966511/302dd4c2aec6af911ee978a5bfba2dda-xxlarge.jpg'] },
  { author: 'Mayur Shah', type: 'Family Event Photography · Cypress, TX', quote: 'Amazing photography! Every picture captured beautiful moments perfectly. Excellent work, great creativity, and outstanding attention to detail. Truly talented photographer. Loved the quality, editing, and overall experience. Beautiful pictures and wonderful memories captured. Highly recommended!' },
  { author: 'Lorain Pinto', type: 'Family Photography, Tomball · Cypress, TX', quote: 'Absolutely stunning photography — every shot captured the emotion perfectly. The attention to detail and lighting was incredible. Professional, creative, and easy to work with. Every photo tells a story. Thank you for capturing such genuine smiles and emotions. Pure magic behind the camera💫', photos: ['https://images.pixieset.com/219766511/dc197ef1746ce335175833fb943225a0-xxlarge.jpg', 'https://images.pixieset.com/219766511/e25c699e165a3fff4902aae382b2d4f1-xxlarge.jpg', 'https://images.pixieset.com/219766511/c775c6950076ebd40862a3f99bded2da-xxlarge.jpg'] },
  { author: 'Sindu Jakka', type: 'Family & Event Photography · Cypress, TX', quote: 'Jag has been very friendly to work with and covered all the event details. He was patient with all our requests and took time to take our kids pictures without rushing us. Definitely suggest to anyone who would like their events covered from start to end with energy and lot of interest. We loved all our family portraits that he has captured ever.', photos: ['https://images.pixieset.com/531167521/31c563b90b63e1a0958fd6b152d89c7e-xxlarge.jpg', 'https://images.pixieset.com/531167521/339a35e40101b1d99603fb2544583d76-xxlarge.jpg', 'https://images.pixieset.com/531167521/97f0e083ed24bc312c49170dca3b9747-xxlarge.jpg'] },
  { author: 'Venkatesh M', type: 'Family & Cultural Events Photography, Tomball · Cypress, TX', quote: 'Awesome photography. Pictures are crisp and clear. Excellent capture of those beautiful smiles and moments to recall memories over period of time. Keep it up buddy. Highly recommended for his photography for any events.' },
  { author: 'Meenakshi Anurag', type: 'Candid Photography · Tomball, TX', quote: 'Jagdeesh has a remarkable eye for light and composition. His candid shots are especially outstanding—he has a true fly-on-the-wall ability to capture genuine moments as they naturally unfold. What sets him apart is his patience and calm presence, which puts people at ease. Ultimately, his work speaks for itself.' },
  { author: 'Sudhir', type: 'Family Photography, Cypress · Cypress, TX', quote: 'Amazing photographs.. he knows what he is doing and captures those moments beautifully. Highly recommend.' },
  { author: 'Anita Kundaje', type: 'Swim Meet Photography · Tomball, TX', quote: 'Jag photographed my daughter\'s swim meet and I was honestly blown away. Every shot tells a story and captures emotions so beautifully. He caught moments I didn\'t even know were happening — the focus, the effort, the pure joy on the kids\' faces. The photos don\'t just look great, they feel alive. He has such a natural talent for freezing those moments you\'ll treasure forever. Absolutely recommend!' },
  { author: 'Venkat Reddy', type: 'Kids Ceremony Photography · Cypress, TX', quote: 'We had a wonderful experience during our kids ceremony. Jagadeesh was punctual, professional, patient, and very supportive throughout the event. He suggested great poses and took the time to capture every moment perfectly. His work was excellent, and the edited photos were delivered within just a few days. He is versatile and has very good skills at multiple types of photography. Highly recommended for anyone looking for quality photography and exceptional service!', photos: ['https://images.pixieset.com/219766511/26a09123383f6045db7332d944410b58-xxlarge.jpg', 'https://images.pixieset.com/219766511/57ab32fdd272324d8c4e459c5c9f1941-xxlarge.jpg'] },
  { author: 'Mamatha R', type: 'Family & Cultural Events Photography, Tomball · Cypress, TX', quote: 'I\'ve had the pleasure of knowing him as a friend, and I can honestly say his talent behind the camera is incredible. He has a unique ability to capture genuine emotions and turn ordinary moments into beautiful memories. His professionalism, creativity, and attention to detail make every photo special. Not only is he an amazing photographer, but he\'s also wonderful to work with. I highly recommend him to anyone looking for stunning, high-quality photography.' },
  { author: 'Shobhit Shah', type: 'Family Photography · Cypress, TX', quote: 'Amazing Photography as family had lots of photos taken at many different functions and all were exceptional.', photos: ['https://images.pixieset.com/255126621/ZipNCdKMUP_t1794177084-bb30ef81e164ddea4c6c61c887b16448.jpg', 'https://images.pixieset.com/255126621/29d1bfefa3df1ba57084135a576146a8-xxlarge.jpg'] },
  { author: 'Priyank Chouksey', type: 'Family Photography, Cypress · Cypress, TX', quote: 'We had an amazing experience working with Jagdeesh from the very beginning, the communication was professional, friendly and responsive. He took time to understand exactly what we were looking for and made the entire process feel comfortable and enjoyable. The quality of pictures exceeded my expectations. Every image was beautifully captured, with great attentions to detail and a natural authentic style. The final gallery was delivered professionally and perfectly organized. What impressed me most was his ability to make everyone feel relaxed in front of the camera while still capturing genuine emotions and candid moments. You can tell he is passionate about craft and genuinely care about clients. I highly recommend him to anyone looking for a talented, reliable, and creative photographer. I will definitely be using his services again in the future.' },
  { author: 'Mahesh Kumar', type: 'Family Photography · Cypress, TX', quote: 'An exceptional photographer with years of experience in capturing life\'s most beautiful moments. His passion for photography truly reflects in every picture he takes. Each captured moment speaks a million words and becomes a priceless memory to cherish forever. I would never hesitate to seek his help whenever we want to preserve special memories in the most meaningful way!', photos: ['https://images.pixieset.com/419486511/d86daafe5a2228cbdca9e6fe936be9f9-xxlarge.jpg'] },
  { author: 'Sailaja Lanka', type: 'Event & Portrait Photography, Cypress · Tomball, TX', quote: 'We had an absolutely wonderful experience with Jag for multiple events. He is very patient and has a remarkable talent in capturing genuine emotions and beautiful moments that tell a story. Jag\'s attention to detail sets him apart resulting in natural and stunning photographs!! We are so grateful for the memories he captured and would highly recommend him to anyone looking for an exceptional photographer! Can\'t wait for our next event to be captured!!', photos: ['https://images.pixieset.com/255126621/1c6b9413c43996348d5e7819c6d87756-xxlarge.jpg', 'https://images.pixieset.com/255126621/9866135dbdbc7b2ee31ae3a21b5b20e3-xxlarge.jpg', 'https://images.pixieset.com/255126621/ef27e16e387d8cfba46d8ec9aa4ebe95-xxlarge.jpg'] },
  { author: 'Shilpa', type: 'Family Portraits, Cypress · Tomball, TX', quote: 'Jagadish is such a talented photographer! I\'ve been a guest at several house events where he was shooting, and he has an amazing ability to blend right in and capture genuine, candid moments. He makes everyone feel completely at ease around the camera. The photos he delivers are always stunning.', photos: ['https://images.pixieset.com/009499021/57ff3c6ee898fbbfd0219774d552c77d-xxlarge.jpg', 'https://images.pixieset.com/255126621/64a0b0a1d25e135871336e89927837d0-xxlarge.jpg', 'https://images.pixieset.com/255126621/e766492ef5ca94df7f8d78490aa68577-xxlarge.jpg'] },
  { author: 'Vineeth Nair', type: 'Party Photography · Cypress, TX', quote: 'Jag is a Mr. Super-Dependable when it comes to party-event photography. You can heave a sigh of relief when Jags is around to capture the moment. He glides through the event, taking photo-shots and creating angles capturing vivid moments across the gathering with effortless ease and then spending quality time improvising on his photo-captures before sharing the final result. I wish him all the very best in his photography passion and bringing a smile upon everyone one event at a time.', photos: ['https://images.pixieset.com/255126621/8acdb104d894f401cc9992dcedda1b60-xxlarge.jpg'] },
];

let carouselPos = 0;
const track = document.getElementById('carouselTrack');
const prevBtn = document.getElementById('carouselPrev');
const nextBtn = document.getElementById('carouselNext');
let autoScrollInterval;


function renderCarousel() {

  if (!track) {

    return;
  }
  track.innerHTML = '';

  testimonials.forEach((t, idx) => {
    const card = document.createElement('div');
    card.className = 'testimonial-card';
    let photosHTML = '';
    if (t.photos && t.photos.length > 0) {
      const photoClass = t.photos.length === 2 ? 'three-photos' : '';
      photosHTML = `<div class="photo-strip ${photoClass}">`;
      t.photos.forEach(photo => {
        photosHTML += `<div class="photo-thumb"><img src="${thumbSrc(photo)}"${thumbSrcset(photo)} sizes="(max-width:800px) 23vw, 120px" alt="${t.author} session" loading="lazy" decoding="async" width="400" height="400"/></div>`;
      });
      photosHTML += `</div>`;
    }
    card.innerHTML = `
      <div class="testimonial-header">
        <div>
          <p class="testimonial-author">${t.author}</p>
          <p class="testimonial-type">${t.type}</p>
        </div>
      </div>
      <div class="stars"><span class="star">★</span><span class="star">★</span><span class="star">★</span><span class="star">★</span><span class="star">★</span></div>
      <p class="testimonial-quote">"${t.quote}"</p>
      ${photosHTML}
    `;
    track.appendChild(card);
  });

}

function updateCarouselPosition() {
  if (!track) return;
  const itemsToShow = window.innerWidth <= 800 ? 1 : window.innerWidth <= 1200 ? 2 : 3;
  const itemWidth = 100 / itemsToShow;
  const offset = -(carouselPos * itemWidth);
  track.style.transform = `translateX(${offset}%)`;
}

function scrollCarousel(direction) {
  const itemsToShow = window.innerWidth <= 800 ? 1 : window.innerWidth <= 1200 ? 2 : 3;
  const maxPos = Math.max(0, testimonials.length - itemsToShow);
  carouselPos += direction * itemsToShow;  // Advance by itemsToShow positions
  if (carouselPos > maxPos) carouselPos = 0;
  if (carouselPos < 0) carouselPos = maxPos;
  updateCarouselPosition();
  resetAutoScroll();
}

function autoScroll() {
  scrollCarousel(1);
}

function startAutoScroll() {
  autoScrollInterval = setInterval(autoScroll, 5000);
}

function resetAutoScroll() {
  clearInterval(autoScrollInterval);
  startAutoScroll();
}

if (track) {
  renderCarousel();
  updateCarouselPosition();
  startAutoScroll();

  if (prevBtn) prevBtn.addEventListener('click', () => scrollCarousel(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => scrollCarousel(1));

  track.addEventListener('mouseenter', () => clearInterval(autoScrollInterval));
  track.addEventListener('mouseleave', startAutoScroll);

  let touchStart = 0;
  track.addEventListener('touchstart', e => touchStart = e.touches[0].clientX);
  track.addEventListener('touchend', e => {
    const touchEnd = e.changedTouches[0].clientX;
    if (touchStart - touchEnd > 50) scrollCarousel(1);
    if (touchEnd - touchStart > 50) scrollCarousel(-1);
  });

  window.addEventListener('resize', updateCarouselPosition);



}

/* ===== Site search (client-side, uses search-index.json) ===== */
(function initSiteSearch() {
  let indexPromise = null;
  let pages = [];

  function loadIndex() {
    if (!indexPromise) {
      indexPromise = fetch('search-index.json?v=4')
        .then(r => r.json())
        .then(j => { pages = j; return j; })
        .catch(() => { pages = []; return []; });
    }
    return indexPromise;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function scorePage(p, tokens, requireAll) {
    const T = p.title.toLowerCase();
    const D = (p.description || '').toLowerCase();
    const K = p.keywords.join(' | ').toLowerCase();
    let total = 0;
    for (const t of tokens) {
      let s = 0;
      if (T.includes(t)) s += 3;
      if (K.includes(t)) s += 2;
      if (D.includes(t)) s += 1;
      if (!s && requireAll) return 0;
      total += s;
    }
    return total;
  }

  function search(q) {
    const tokens = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!tokens.length) return [];
    let hits = pages.map(p => ({ p, s: scorePage(p, tokens, true) })).filter(r => r.s > 0);
    if (!hits.length) hits = pages.map(p => ({ p, s: scorePage(p, tokens, false) })).filter(r => r.s > 0);
    return hits.sort((a, b) => b.s - a.s).map(r => r.p);
  }

  function renderList(container, results, limit) {
    if (!results.length) {
      container.innerHTML = '<p class="search-empty">No matches yet. Try a service like "maternity", a type of session like "cake smash", or a town like "Houston".</p>';
      return;
    }
    const shown = limit ? results.slice(0, limit) : results;
    container.innerHTML = shown.map(p =>
      '<a href="' + esc(p.url) + '"><strong>' + esc(p.title) + '</strong><small>' + esc(p.description) + '</small></a>'
    ).join('') + (limit && results.length > limit
      ? '<a class="search-more" href="search.html?q=' + encodeURIComponent(results.length ? lastQuery : '') + '">See all ' + results.length + ' results</a>'
      : '');
  }

  let lastQuery = '';

  /* Header search button and overlay, added to every page that loads main.js */
  const hamburger = document.getElementById('hamburger');
  if (hamburger && !document.getElementById('searchPanel')) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nav-search';
    btn.setAttribute('aria-label', 'Search the site');
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="21" y2="21"/></svg>';
    hamburger.parentNode.insertBefore(btn, hamburger);

    const panel = document.createElement('div');
    panel.className = 'search-panel';
    panel.id = 'searchPanel';
    panel.hidden = true;
    panel.innerHTML = '<div class="search-box" role="dialog" aria-label="Search">' +
      '<input type="search" id="searchInput" placeholder="Search maternity, cake smash, Houston..." aria-label="Search the site" autocomplete="off"/>' +
      '<div class="search-hits" id="searchHits"></div></div>';
    document.body.appendChild(panel);

    const input = document.getElementById('searchInput');
    const hits = document.getElementById('searchHits');

    function open() {
      panel.hidden = false;
      loadIndex();
      setTimeout(() => input.focus(), 50);
    }
    function close() { panel.hidden = true; }

    btn.addEventListener('click', open);
    panel.addEventListener('click', e => { if (e.target === panel) close(); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !panel.hidden) close();
      if (e.key === '/' && panel.hidden && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); open(); }
    });
    input.addEventListener('input', async () => {
      await loadIndex();
      lastQuery = input.value.trim();
      if (!lastQuery) { hits.innerHTML = ''; return; }
      renderList(hits, search(lastQuery), 8);
    });
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter' && input.value.trim()) {
        window.location.href = 'search.html?q=' + encodeURIComponent(input.value.trim());
      }
    });
  }

  /* Full results page (search.html) */
  const resultsEl = document.getElementById('searchResults');
  if (resultsEl) {
    const params = new URLSearchParams(window.location.search);
    const q = (params.get('q') || '').trim();
    const box = document.getElementById('searchPageInput');
    box.value = q;
    loadIndex().then(() => {
      document.getElementById('searchSummary').textContent = q
        ? 'Results for "' + q + '"'
        : 'Type a service, session or town above to find it.';
      if (q) renderList(resultsEl, search(q));
    });
    box.addEventListener('keydown', e => {
      if (e.key === 'Enter' && box.value.trim()) {
        window.location.href = 'search.html?q=' + encodeURIComponent(box.value.trim());
      }
    });
  }
})();
