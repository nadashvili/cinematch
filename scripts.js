const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMG_BASE = 'https://image.tmdb.org/t/p/w500';
const TMDB_API_KEY = '1c872eeebf4c7b5fd548ee63e8ea00fe';
const GROQ_API_KEY = '';
const GROQ_MODEL = 'llama-3.3-70b-versatile';
const MAX_SELECTIONS = 6;
const WISHLIST_STORAGE_KEY = 'cm_user_watchlist_v1';

const DEFAULT_SPONSORS = {
    featuredCard: {
        enabled: true,
        badge: "სპონსორი",
        tag: "#1 ადგილი",
        posterImage: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=600&q=80",
        bannerImage: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1000&q=80",
        title: "Cavea+ / კვირის პრემიერა",
        subtitle: "ახალი ქართული სერიალი",
        modalHeading: "Cavea+ — ექსკლუზიური პრემიერა",
        modalDescription: "ეს არის შენი რეკლამის ადგილი დაგვიკავშირდით",
        buttonText: "გადასვლა საიტზე",
        targetUrl: "https://cavea.plus",
        socialUrl: "https://instagram.com",
        socialText: "Instagram გვერდი"
    },
    floatingSlideCard: {
        enabled: true,
        initialDelaySeconds: 4,
        repeatIntervalSeconds: 45,
        badge: "პარტნიორი",
        image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=400&q=80",
        title: "კინოსაღამო პიცასთან ერთად 🍕",
        description: "გამოიყენე პრომოკოდი CINEMA20 და მიიღე 20% ფასდაკლება შეკვეთაზე.",
        buttonText: "შეკვეთა",
        targetUrl: "https://wolt.com"
    }
};

let sponsorData = JSON.parse(JSON.stringify(DEFAULT_SPONSORS));

let state = {
    apiKey: TMDB_API_KEY,
    groqApiKey: GROQ_API_KEY,
    selectedItems: [],
    mediaFilter: 'all',
    resultFilter: 'all',
    catalogItems: [],
    recommendationsPool: [],
    aiTasteSummary: null,
    dismissedIds: new Set()
};

const GENRES_KA = {
    28: 'მძაფრსიუჟეტიანი', 12: 'სათავგადასავლო', 16: 'ანიმაცია', 35: 'კომედია',
    80: 'კრიმინალური', 99: 'დოკუმენტური', 18: 'დრამა', 10751: 'საოჯახო',
    14: 'ფენტეზი', 36: 'ისტორიული', 27: 'საშინელელებათა', 10402: 'მუსიკალური',
    9648: 'მისტიკა / დეტექტივი', 10749: 'რომანტიკა', 878: 'სამეცნიერო ფანტასტიკა',
    53: 'თრილერი', 10752: 'საომარი', 37: 'ვესტერნი', 10759: 'ექშენი და თავგადასავალი',
    10765: 'Sci-Fi & ფენტეზი'
};

const DEMO_DATABASE = [
    {
        id: 157336, media_type: 'movie', title: 'Interstellar', year: '2014', rating: 8.4,
        genres: [12, 18, 878],
        poster: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
        overview: 'კაცობრიობის გადასარჩენად ასტრონავტთა ჯგუფი შავი ხვრელის გავლით ახალი პლანეტების საძიებლად მიემგზავრება.',
        recs: [329865, 27205, 155, 335984, 70523],
        trailerKey: 'zSWdZVtXT7E'
    },
    {
        id: 1396, media_type: 'tv', title: 'Breaking Bad', year: '2008', rating: 8.9,
        genres: [18, 80],
        poster: 'https://image.tmdb.org/t/p/w500/ztkUQFLlC19CCMYHW9o1zWhJRNq.jpg',
        overview: 'ქიმიის მასწავლებელი მძიმე დიაგნოზის შემდეგ ოჯახის უზრუნველსაყოფად კრიმინალურ სამყაროში ერთვება.',
        recs: [60059, 1402, 66732, 155, 76479],
        trailerKey: 'HhesaQXLuRY'
    },
    {
        id: 70523, media_type: 'tv', title: 'Dark', year: '2017', rating: 8.4,
        genres: [80, 18, 9648, 10765],
        poster: 'https://image.tmdb.org/t/p/w500/apbrbWs8M9lyOpJYU5WXrpFbk1Z.jpg',
        overview: 'გერმანულ პატარა ქალაქში ბავშვების გაუჩინარება ოთხი ოჯახის დროში გადახლართულ საიდუმლოს ხდის ფარდას.',
        recs: [95396, 157336, 66732, 27205, 329865],
        trailerKey: 'rrwycJ08PSA'
    },
    {
        id: 155, media_type: 'movie', title: 'The Dark Knight', year: '2008', rating: 8.5,
        genres: [18, 28, 80, 53],
        poster: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
        overview: 'ბეტმენი გოთემის ყველაზე ქაოტურ და საშიშ დამნაშავეს — ჯოკერს უპირისპირდება.',
        recs: [414906, 475557, 27205, 1396, 76479],
        trailerKey: 'EXeTwQWrcwY'
    },
    {
        id: 66732, media_type: 'tv', title: 'Stranger Things', year: '2016', rating: 8.6,
        genres: [18, 10765, 9648],
        poster: 'https://image.tmdb.org/t/p/w500/49WJfeN0moxb9IPfGn8AIqMGskD.jpg',
        overview: '1980-იან წლებში პატარა ქალაქში ბიჭის გაუჩინარება ზებუნებრივ ძალებსა და საიდუმლო ექსპერიმენტებს ააშკარავებს.',
        recs: [70523, 95396, 157336, 1396, 119051],
        trailerKey: 'b9EkMc79ZSU'
    },
    {
        id: 27205, media_type: 'movie', title: 'Inception', year: '2010', rating: 8.4,
        genres: [28, 878, 12],
        poster: 'https://image.tmdb.org/t/p/w500/edv5CZvWj09upOsy2Y6IwDhK8bt.jpg',
        overview: 'ქურდი, რომელიც ადამიანების ქვეცნობიერიდან საიდუმლოებებს სიზმრების გზით იპარავს, იდეის ჩანერგვის დავალებას იღებს.',
        recs: [157336, 329865, 155, 70523, 1124],
        trailerKey: 'YoHD9XEInc0'
    }
];

// =========================================================================
// 2. INITIALIZATION
// =========================================================================
window.addEventListener('DOMContentLoaded', async () => {
    if (window.lucide) lucide.createIcons();
    renderSelectedDock();
    initWishlistSystem();

    try {
        const res = await fetch('./sponsors.json?v=' + Date.now());
        if (res.ok) {
            const json = await res.json();
            sponsorData = {
                featuredCard: { ...DEFAULT_SPONSORS.featuredCard, ...(json.featuredCard || {}) },
                floatingSlideCard: { ...DEFAULT_SPONSORS.floatingSlideCard, ...(json.floatingSlideCard || {}) }
            };
        }
    } catch (_) {}

    initFloatingSponsor();
    loadInitialCatalog();
});

function showToast(msg, icon = 'info') {
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toastMessage');
    const toastIcon = document.getElementById('toastIcon');
    if (!toast || !toastMsg || !toastIcon) return;

    toastMsg.textContent = msg;
    toastIcon.setAttribute('data-lucide', icon);
    if (window.lucide) lucide.createIcons();

    toast.classList.remove('-translate-y-24', 'opacity-0');
    setTimeout(() => {
        toast.classList.add('-translate-y-24', 'opacity-0');
    }, 3000);
}

// =========================================================================
// 3. SPONSORS SYSTEM
// =========================================================================
function openSponsorModal() {
    const fc = sponsorData.featuredCard;
    if (!fc) return;
    document.getElementById('spModalBanner').src = fc.bannerImage || fc.posterImage;
    document.getElementById('spModalBadge').textContent = fc.badge || 'სპონსორი';
    document.getElementById('spModalTitle').textContent = fc.modalHeading || fc.title;
    document.getElementById('spModalDesc').textContent = fc.modalDescription || '';

    const primaryLink = document.getElementById('spModalPrimaryLink');
    primaryLink.href = fc.targetUrl || '#';
    document.getElementById('spModalPrimaryText').textContent = fc.buttonText || 'გადასვლა საიტზე';

    const socialLink = document.getElementById('spModalSocialLink');
    if (fc.socialUrl) {
        socialLink.href = fc.socialUrl;
        document.getElementById('spModalSocialText').textContent = fc.socialText || 'სოც. გვერდი';
        socialLink.classList.remove('hidden');
    } else {
        socialLink.classList.add('hidden');
    }

    const modal = document.getElementById('sponsorModal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    if (window.lucide) lucide.createIcons();
}

function closeSponsorModal() {
    const modal = document.getElementById('sponsorModal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

const spModalEl = document.getElementById('sponsorModal');
if (spModalEl) {
    spModalEl.addEventListener('click', (e) => {
        if (e.target.id === 'sponsorModal') closeSponsorModal();
    });
}

function showFloatingSponsor() {
    const card = document.getElementById('floatingSponsorCard');
    if (!card) return;
    card.classList.remove('translate-x-[120%]', 'opacity-0');
    card.classList.add('translate-x-0', 'opacity-100');
    if (window.lucide) lucide.createIcons();
}

function hideFloatingSponsor() {
    const card = document.getElementById('floatingSponsorCard');
    if (!card) return;
    card.classList.remove('translate-x-0', 'opacity-100');
    card.classList.add('translate-x-[120%]', 'opacity-0');
}

function initFloatingSponsor() {
    const fl = sponsorData.floatingSlideCard;
    if (!fl || !fl.enabled) return;

    const img = document.getElementById('flSponsorImg');
    if (!img) return;

    img.src = fl.image;
    document.getElementById('flSponsorBadge').textContent = fl.badge || 'პარტნიორი';
    document.getElementById('flSponsorTitle').textContent = fl.title;
    document.getElementById('flSponsorDesc').textContent = fl.description;
    document.getElementById('flSponsorBtn').href = fl.targetUrl || '#';
    document.getElementById('flSponsorBtnText').textContent = fl.buttonText || 'ნახვა';

    const delayMs = (Number(fl.initialDelaySeconds) || 4) * 1000;
    const repeatMs = (Number(fl.repeatIntervalSeconds) || 45) * 1000;

    setTimeout(() => {
        showFloatingSponsor();
        setInterval(showFloatingSponsor, repeatMs);
    }, delayMs);
}

// =========================================================================
// 4. SEARCH, CATALOG & INFINITE MARQUEE
// =========================================================================
let searchTimeout = null;
const searchInputEl = document.getElementById('searchInput');
if (searchInputEl) {
    searchInputEl.addEventListener('input', (e) => {
        const query = e.target.value.trim();
        document.getElementById('clearSearchBtn').classList.toggle('hidden', query.length === 0);

        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            if (query.length === 0) loadInitialCatalog();
            else searchMedia(query);
        }, 350);
    });
}

function clearSearch() {
    document.getElementById('searchInput').value = '';
    document.getElementById('clearSearchBtn').classList.add('hidden');
    loadInitialCatalog();
}

function setMediaFilter(type) {
    state.mediaFilter = type;
    ['all', 'movie', 'tv'].forEach(t => {
        const btn = document.getElementById(`filter${t.charAt(0).toUpperCase() + t.slice(1)}`);
        if (!btn) return;
        btn.className = t === type
            ? 'flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-cinema-accent text-white transition'
            : 'flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-gray-400 hover:text-white transition';
    });
    const query = document.getElementById('searchInput').value.trim();
    if (query) searchMedia(query);
    else loadInitialCatalog();
}

async function loadInitialCatalog() {
    document.getElementById('catalogTitle').textContent = 'პოპულარული არჩევანი';
    const loader = document.getElementById('searchLoader');
    loader.classList.remove('hidden');

    try {
        const endpoint = state.mediaFilter === 'movie' ? '/trending/movie/week' :
                         state.mediaFilter === 'tv' ? '/trending/tv/week' : '/trending/all/week';
        const res = await fetch(`${TMDB_BASE_URL}${endpoint}?api_key=${state.apiKey}&language=en-US`);
        if (!res.ok) throw new Error('API Error');
        const data = await res.json();
        state.catalogItems = normalizeTmdbItems(data.results, state.mediaFilter);
        renderInfiniteMarquee(state.catalogItems);
        renderCatalog(state.catalogItems, true);
    } catch (_) {
        const filtered = state.mediaFilter === 'all'
            ? DEMO_DATABASE
            : DEMO_DATABASE.filter(i => i.media_type === state.mediaFilter);
        state.catalogItems = filtered;
        renderInfiniteMarquee(filtered);
        renderCatalog(filtered, true);
    } finally {
        loader.classList.add('hidden');
    }
}

function renderInfiniteMarquee(items) {
    const track = document.getElementById('movieMarqueeTrack');
    if (!track) return;
    const sourceList = (items && items.length > 0) ? items : DEMO_DATABASE;
    const doubled = [...sourceList, ...sourceList];

    track.innerHTML = doubled.map(item => {
        const isSelected = state.selectedItems.some(s => s.id === item.id && s.media_type === item.media_type);
        const typeTag = item.media_type === 'tv' ? 'TV' : 'FILM';
        return `
            <div onclick="toggleSelectItem(${item.id}, '${item.media_type}')"
                class="marquee-card group relative w-28 sm:w-32 md:w-36 aspect-[2/3] rounded-2xl overflow-hidden border shrink-0 cursor-pointer bg-cinema-surface shadow-xl
                ${isSelected ? 'border-cinema-accent ring-2 ring-cinema-accent/50' : 'border-white/15 hover:border-cinema-accent/80'}">
                <img src="${item.poster}" alt="${escapeHtml(item.title)}" loading="lazy" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110">
                <div class="absolute inset-0 bg-gradient-to-t from-[#09090d] via-[#09090d]/25 to-black/30 opacity-90 group-hover:opacity-95 transition"></div>
                <div class="absolute top-2 left-2 right-2 flex items-center justify-between gap-1">
                    <span class="text-[9px] font-extrabold tracking-wider px-1.5 py-0.5 rounded-md bg-black/65 backdrop-blur-md text-gray-200 border border-white/10">
                        ${typeTag}
                    </span>
                    <span class="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-black/70 backdrop-blur-md text-amber-400 border border-amber-400/20">
                        ★ ${item.rating || '8.0'}
                    </span>
                </div>
                <div class="absolute bottom-2 left-2.5 right-2.5 space-y-0.5">
                    <p class="text-[11px] sm:text-xs font-extrabold text-white truncate drop-shadow">${escapeHtml(item.title)}</p>
                    <div class="flex items-center justify-between text-[10px]">
                        <span class="text-gray-400 font-medium">${item.year || ''}</span>
                        <span class="${isSelected ? 'text-emerald-400' : 'text-cinema-accent'} font-bold">
                            ${isSelected ? '✓ არჩეული' : '+ არჩევა'}
                        </span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

async function searchMedia(query) {
    document.getElementById('catalogTitle').textContent = `ძიების შედეგები: "${query}"`;
    const loader = document.getElementById('searchLoader');
    loader.classList.remove('hidden');

    try {
        const endpoint = state.mediaFilter === 'movie' ? '/search/movie' :
                         state.mediaFilter === 'tv' ? '/search/tv' : '/search/multi';
        const res = await fetch(`${TMDB_BASE_URL}${endpoint}?api_key=${state.apiKey}&query=${encodeURIComponent(query)}&language=en-US&include_adult=false`);
        if (!res.ok) throw new Error('Search failed');
        const data = await res.json();
        state.catalogItems = normalizeTmdbItems(data.results, state.mediaFilter);
        renderCatalog(state.catalogItems, false);
    } catch (_) {
        const q = query.toLowerCase();
        const filtered = DEMO_DATABASE.filter(item => {
            const matchesType = state.mediaFilter === 'all' || item.media_type === state.mediaFilter;
            return matchesType && item.title.toLowerCase().includes(q);
        });
        state.catalogItems = filtered;
        renderCatalog(filtered, false);
    } finally {
        loader.classList.add('hidden');
    }
}

function normalizeTmdbItems(rawItems, forcedType) {
    if (!Array.isArray(rawItems)) return [];
    return rawItems
        .filter(item => (item.media_type === 'movie' || item.media_type === 'tv' || forcedType !== 'all') && item.poster_path)
        .slice(0, 17)
        .map(item => {
            const type = forcedType !== 'all' ? forcedType : item.media_type;
            const releaseDate = item.release_date || item.first_air_date || '';
            return {
                id: item.id,
                media_type: type,
                title: item.title || item.name || 'უცნობი სათაური',
                year: releaseDate ? releaseDate.slice(0, 4) : '—',
                rating: item.vote_average ? Number(item.vote_average.toFixed(1)) : 0,
                genres: item.genre_ids || [],
                poster: `${TMDB_IMG_BASE}${item.poster_path}`,
                overview: item.overview || 'აღწერა დროებით მიუწვდომელია.'
            };
        });
}

function renderCatalog(items, showNativeSponsorSlot = false) {
    const grid = document.getElementById('catalogGrid');
    if (!grid) return;
    const fc = sponsorData.featuredCard;

    const nativeSponsorCardHtml = (showNativeSponsorSlot && fc && fc.enabled) ? `
        <div onclick="openSponsorModal()"
            class="group relative bg-cinema-card rounded-2xl overflow-hidden border border-purple-500/40 hover:border-purple-400 transition-all duration-200 cursor-pointer select-none hover:-translate-y-1 flex flex-col justify-between">
            <div class="aspect-[2/3] relative overflow-hidden bg-cinema-surface">
                <img src="${fc.posterImage}" alt="${escapeHtml(fc.title)}" class="w-full h-full object-cover transition duration-500 group-hover:scale-105">
                <div class="absolute inset-0 bg-gradient-to-t from-cinema-bg via-transparent to-black/40"></div>
                <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
                    <span class="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-purple-600/90 text-white shadow">
                        ${escapeHtml(fc.badge || 'სპონსორი')}
                    </span>
                    <span class="text-[10px] font-bold px-2 py-0.5 rounded-md bg-black/70 text-gray-200">
                        ${escapeHtml(fc.tag || '#1')}
                    </span>
                </div>
            </div>
            <div class="p-3 space-y-1 border-t border-white/5 bg-cinema-card">
                <h4 class="font-bold text-xs sm:text-sm text-white truncate">${escapeHtml(fc.title)}</h4>
                <p class="text-[11px] text-purple-300 flex items-center justify-between">
                    <span class="truncate pr-1">${escapeHtml(fc.subtitle || '')}</span>
                    <span class="font-semibold shrink-0">ნახვა →</span>
                </p>
            </div>
        </div>
    ` : '';

    if ((!items || items.length === 0) && !nativeSponsorCardHtml) {
        grid.innerHTML = `<div class="col-span-full py-12 text-center text-gray-400 text-sm">ამ მოთხოვნით ფილმი ან სერიალი ვერ მოიძებნა</div>`;
        return;
    }

    const cardsHtml = (items || []).map(item => {
        const isSelected = state.selectedItems.some(s => s.id === item.id && s.media_type === item.media_type);
        const typeLabel = item.media_type === 'tv' ? 'სერიალი' : 'ფილმი';
        const cardKey = `${item.media_type}_${item.id}`;
        return `
            <div data-card-key="${cardKey}" onclick="toggleSelectItem(${item.id}, '${item.media_type}')"
                class="group relative bg-cinema-card rounded-2xl overflow-hidden border transition-all duration-200 cursor-pointer select-none
                ${isSelected ? 'border-cinema-accent ring-2 ring-cinema-accent/40' : 'border-white/10 hover:border-white/25 hover:-translate-y-1'}">
                <div class="aspect-[2/3] relative overflow-hidden bg-cinema-surface">
                    <img src="${item.poster}" alt="${escapeHtml(item.title)}" loading="lazy"
                        class="w-full h-full object-cover transition duration-500 group-hover:scale-105">
                    <div class="absolute inset-0 bg-gradient-to-t from-cinema-bg via-transparent to-black/30"></div>
                    <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
                        <span class="text-[10px] font-bold px-2 py-0.5 rounded-md bg-black/70 text-gray-200 border border-white/10">${typeLabel}</span>
                        ${item.rating > 0 ? `<span class="text-[11px] font-bold px-2 py-0.5 rounded-md bg-black/70 text-amber-400">★ ${item.rating}</span>` : ''}
                    </div>
                    <div data-card-overlay class="absolute inset-0 flex items-center justify-center bg-cinema-accent/25 backdrop-blur-[2px] transition-opacity duration-200
                        ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}">
                        <div data-card-icon-wrap class="w-11 h-11 rounded-full flex items-center justify-center shadow-xl
                            ${isSelected ? 'bg-cinema-accent text-white' : 'bg-black/75 text-white border border-white/20'}">
                            <i data-lucide="${isSelected ? 'check' : 'plus'}" class="w-6 h-6"></i>
                        </div>
                    </div>
                </div>
                <div class="p-3 space-y-1">
                    <h4 class="font-bold text-xs sm:text-sm text-white truncate">${escapeHtml(item.title)}</h4>
                    <p class="text-[11px] text-gray-400 flex items-center justify-between">
                        <span>${item.year}</span>
                        <span data-card-status class="text-cinema-accent font-medium">${isSelected ? 'არჩეულია' : '+ დამატება'}</span>
                    </p>
                </div>
            </div>
        `;
    }).join('');

    grid.innerHTML = nativeSponsorCardHtml + cardsHtml;
    if (window.lucide) lucide.createIcons();
}

function syncSelectionStatesInDOM() {
    const selectedSet = new Set(state.selectedItems.map(s => `${s.media_type}_${s.id}`));

    document.querySelectorAll('#catalogGrid [data-card-key]').forEach(card => {
        const isSel = selectedSet.has(card.dataset.cardKey);
        card.classList.toggle('border-cinema-accent', isSel);
        card.classList.toggle('ring-2', isSel);
        card.classList.toggle('ring-cinema-accent/40', isSel);
        card.classList.toggle('border-white/10', !isSel);
        card.classList.toggle('hover:border-white/25', !isSel);
        card.classList.toggle('hover:-translate-y-1', !isSel);

        const overlay = card.querySelector('[data-card-overlay]');
        if (overlay) {
            overlay.classList.toggle('opacity-100', isSel);
            overlay.classList.toggle('opacity-0', !isSel);
            overlay.classList.toggle('group-hover:opacity-100', !isSel);
        }

        const iconWrap = card.querySelector('[data-card-icon-wrap]');
        if (iconWrap) {
            iconWrap.className = `w-11 h-11 rounded-full flex items-center justify-center shadow-xl ${isSel ? 'bg-cinema-accent text-white' : 'bg-black/75 text-white border border-white/20'}`;
            iconWrap.innerHTML = `<i data-lucide="${isSel ? 'check' : 'plus'}" class="w-6 h-6"></i>`;
        }

        const statusEl = card.querySelector('[data-card-status]');
        if (statusEl) {
            statusEl.textContent = isSel ? 'არჩეულია' : '+ დამატება';
        }
    });

    if (window.lucide) lucide.createIcons();
}

// =========================================================================
// 5. FAVORITES SELECTION DOCK (3 TO 6 ITEMS)
// =========================================================================
function toggleSelectItem(id, mediaType) {
    const existingIndex = state.selectedItems.findIndex(i => i.id === id && i.media_type === mediaType);
    if (existingIndex > -1) {
        state.selectedItems.splice(existingIndex, 1);
    } else {
        if (state.selectedItems.length >= MAX_SELECTIONS) {
            showToast(`მაქსიმუმ ${MAX_SELECTIONS} ფილმის/სერიალის არჩევა შეგიძლია`, 'alert-circle');
            return;
        }
        const found = state.catalogItems.find(i => i.id === id && i.media_type === mediaType)
                   || DEMO_DATABASE.find(i => i.id === id && i.media_type === mediaType);
        if (found) state.selectedItems.push(found);
    }
    renderSelectedDock();
    syncSelectionStatesInDOM();
}

function removeSelected(index) {
    state.selectedItems.splice(index, 1);
    renderSelectedDock();
    syncSelectionStatesInDOM();
}

function renderSelectedDock() {
    const container = document.getElementById('selectedContainer');
    const counter = document.getElementById('selectionCounter');
    const hint = document.getElementById('selectionHint');
    const analyzeBtn = document.getElementById('analyzeBtn');
    if (!container || !counter || !hint || !analyzeBtn) return;

    const count = state.selectedItems.length;
    counter.textContent = `${count} / ${MAX_SELECTIONS}`;

    if (count < 3) {
        hint.textContent = `აირჩიე მინიმუმ ${3 - count} ფილმი/სერიალი ალგორითმის გასაშვებად`;
        analyzeBtn.disabled = true;
        analyzeBtn.className = 'w-full sm:w-auto px-6 py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all duration-200 bg-white/10 text-gray-500 cursor-not-allowed';
    } else {
        hint.textContent = count < MAX_SELECTIONS
            ? `მზადაა! შეგიძლია კიდევ ${MAX_SELECTIONS - count} დაამატო ან დაიწყო`
            : 'მაქსიმალური სიზუსტე მიღწეულია (6/6)!';
        analyzeBtn.disabled = false;
        analyzeBtn.className = 'w-full sm:w-auto px-6 py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all duration-200 bg-gradient-to-r from-cinema-accent to-purple-600 hover:opacity-95 text-white shadow-lg glow-accent cursor-pointer active:scale-95';
    }

    let slotsHtml = '';
    for (let i = 0; i < MAX_SELECTIONS; i++) {
        const item = state.selectedItems[i];
        if (item) {
            slotsHtml += `
                <div class="relative aspect-[2/3] rounded-xl overflow-hidden border border-cinema-accent/60 group bg-cinema-surface shadow-md">
                    <img src="${item.poster}" alt="${escapeHtml(item.title)}" class="w-full h-full object-cover">
                    <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent"></div>
                    <button onclick="removeSelected(${i})" title="წაშლა"
                        class="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/80 hover:bg-cinema-accent text-white flex items-center justify-center transition">
                        <i data-lucide="x" class="w-3.5 h-3.5"></i>
                    </button>
                    <p class="absolute bottom-1.5 left-1.5 right-1.5 text-[10px] font-bold text-white truncate">${escapeHtml(item.title)}</p>
                </div>
            `;
        } else {
            slotsHtml += `
                <div class="aspect-[2/3] rounded-xl border border-dashed border-white/15 bg-white/[0.02] flex flex-col items-center justify-center text-gray-600 gap-1">
                    <span class="text-xs font-bold">${i + 1}</span>
                    <span class="text-[10px]">სლოტი</span>
                </div>
            `;
        }
    }
    container.innerHTML = slotsHtml;
    if (window.lucide) lucide.createIcons();
}

// =========================================================================
// 6. RECOMMENDATION SCORING ENGINE
// =========================================================================
async function startRecommendationEngine() {
    if (state.selectedItems.length < 3) return;

    document.getElementById('stepSelection').classList.add('hidden');
    document.getElementById('stepResults').classList.add('hidden');
    document.getElementById('stepAnalyzing').classList.remove('hidden');

    const progressBar = document.getElementById('analyzingProgress');
    const statusText = document.getElementById('analyzingStatus');

    progressBar.style.width = '25%';
    statusText.textContent = 'ვაგროვებთ შენი ფავორიტების მეტამონაცემებს...';
    await sleep(400);

    progressBar.style.width = '60%';
    statusText.textContent = 'ვითვლით რეკომენდაციების გადაკვეთას და Match %-ს...';

    const candidates = await buildRecommendationsLive();

    progressBar.style.width = '100%';
    statusText.textContent = 'პერსონალური სია მზადაა!';
    await sleep(350);

    state.recommendationsPool = candidates;
    state.dismissedIds.clear();
    state.resultFilter = 'all';
    updateResultFilterUI();

    generateTasteProfileSummary();
    renderRecommendationResults();

    document.getElementById('stepAnalyzing').classList.add('hidden');
    document.getElementById('stepResults').classList.remove('hidden');
    document.title = 'შენი კინო-პროფილი და რეკომენდაციები | CineMatch GE';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function buildRecommendationsLive() {
    const scoreMap = new Map();
    const selectedKeys = new Set(state.selectedItems.map(i => `${i.media_type}_${i.id}`));
    const genreWeights = {};
    state.selectedItems.forEach(item => {
        (item.genres || []).forEach(g => {
            genreWeights[g] = (genreWeights[g] || 0) + 1;
        });
    });

    try {
        const requests = state.selectedItems.flatMap(sel => [
            fetch(`${TMDB_BASE_URL}/${sel.media_type}/${sel.id}/recommendations?api_key=${state.apiKey}&language=en-US&page=1`)
                .then(r => r.ok ? r.json() : { results: [] })
                .then(data => ({ source: sel, weight: 32, items: data.results || [] })),
            fetch(`${TMDB_BASE_URL}/${sel.media_type}/${sel.id}/similar?api_key=${state.apiKey}&language=en-US&page=1`)
                .then(r => r.ok ? r.json() : { results: [] })
                .then(data => ({ source: sel, weight: 20, items: data.results || [] }))
        ]);

        const responses = await Promise.all(requests);

        responses.forEach(({ source, weight, items }) => {
            items.slice(0, 14).forEach((raw, idx) => {
                const type = raw.media_type || source.media_type;
                const key = `${type}_${raw.id}`;
                if (selectedKeys.has(key) || !raw.poster_path) return;

                const releaseDate = raw.release_date || raw.first_air_date || '';
                const normalized = {
                    id: raw.id,
                    media_type: type,
                    title: raw.title || raw.name || 'უცნობი სათაური',
                    year: releaseDate ? releaseDate.slice(0, 4) : '—',
                    rating: raw.vote_average ? Number(raw.vote_average.toFixed(1)) : 7.0,
                    genres: raw.genre_ids || [],
                    poster: `${TMDB_IMG_BASE}${raw.poster_path}`,
                    overview: raw.overview || 'ამ ნამუშევრის დეტალური აღწერა შეგიძლია ნახო ტრეილერის ღილაკზე დაჭერით.'
                };

                const existing = scoreMap.get(key) || {
                    item: normalized,
                    score: 0,
                    matchedWith: new Set()
                };

                existing.score += weight - idx;
                if (!existing.matchedWith.has(source.title)) {
                    existing.matchedWith.add(source.title);
                    if (existing.matchedWith.size > 1) existing.score += 28;
                }

                normalized.genres.forEach(g => {
                    if (genreWeights[g]) existing.score += genreWeights[g] * 5;
                });

                existing.score += (normalized.rating || 0) * 1.8;
                scoreMap.set(key, existing);
            });
        });

        const sorted = Array.from(scoreMap.values()).sort((a, b) => b.score - a.score);
        if (sorted.length === 0) return buildRecommendationsFallback();

        const maxScore = sorted[0].score || 100;
        return sorted.slice(0, 24).map((entry, idx) => {
            const rawPct = Math.round(76 + (entry.score / maxScore) * 22 - idx * 0.4);
            const matchPct = Math.max(74, Math.min(99, rawPct));
            return {
                ...entry.item,
                matchPct,
                matchedReasons: Array.from(entry.matchedWith).slice(0, 2)
            };
        });
    } catch (_) {
        return buildRecommendationsFallback();
    }
}

function buildRecommendationsFallback() {
    const selectedKeys = new Set(state.selectedItems.map(i => `${i.media_type}_${i.id}`));
    const genreWeights = {};
    state.selectedItems.forEach(item => {
        (item.genres || []).forEach(g => {
            genreWeights[g] = (genreWeights[g] || 0) + 1;
        });
    });

    const scored = DEMO_DATABASE
        .filter(item => !selectedKeys.has(`${item.media_type}_${item.id}`))
        .map(item => {
            let score = item.rating * 4;
            const reasons = [];
            state.selectedItems.forEach(sel => {
                if ((sel.recs || []).includes(item.id)) {
                    score += 35;
                    reasons.push(sel.title);
                }
            });
            (item.genres || []).forEach(g => {
                if (genreWeights[g]) score += genreWeights[g] * 10;
            });
            return { item, score, reasons };
        })
        .sort((a, b) => b.score - a.score);

    const maxS = scored[0]?.score || 100;
    return scored.map((entry, i) => ({
        ...entry.item,
        matchPct: Math.max(78, Math.min(98, Math.round(80 + (entry.score / maxS) * 18 - i))),
        matchedReasons: entry.reasons.length ? entry.reasons.slice(0, 2) : [state.selectedItems[0].title]
    }));
}

function generateTasteProfileSummary() {
    const genreCounts = {};
    state.selectedItems.forEach(item => {
        (item.genres || []).forEach(g => {
            if (GENRES_KA[g]) genreCounts[g] = (genreCounts[g] || 0) + 1;
        });
    });

    const topGenres = Object.entries(genreCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
        .map(([id]) => GENRES_KA[id]);

    const titleEl = document.getElementById('tasteTitle');
    const descEl = document.getElementById('tasteDescription');
    const tagsEl = document.getElementById('tasteTags');

    if (topGenres.length >= 2) {
        titleEl.textContent = `${topGenres[0]} და ${topGenres[1]} — შენი მთავარი ფავორიტი ხაზი`;
    } else if (topGenres.length === 1) {
        titleEl.textContent = `${topGenres[0]} — გამორჩეული ატმოსფერო და სიუჟეტი`;
    } else {
        titleEl.textContent = 'მრავალფეროვანი და დახვეწილი კინო-გემოვნება';
    }

    const sampleNames = state.selectedItems.slice(0, 3).map(i => i.title).join(', ');
    descEl.textContent = `შენი არჩეული ნამუშევრების (${sampleNames}) ანალიზით ჩანს, რომ გიზიდავს ძლიერი სიუჟეტური დინამიკა, დასამახსოვრებელი პერსონაჟები და მაღალი ხარისხის ვიზუალური თხრობა.`;

    tagsEl.innerHTML = (topGenres.length ? topGenres : ['მაღალი რეიტინგი', 'კულტური ჰიტები'])
        .map(g => `<span class="text-xs font-semibold px-3 py-1 rounded-full bg-white/10 text-gray-200 border border-white/10"># ${g}</span>`)
        .join('');
}

// =========================================================================
// 7. WATCHLIST (LOCALSTORAGE) SYSTEM
// =========================================================================
function getWishlist() {
    try {
        const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch (_) {
        return [];
    }
}

function saveWishlist(list) {
    try {
        localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(list));
    } catch (_) {}
    updateWishlistBadge();
}

function isInWishlist(id, mediaType) {
    return getWishlist().some(i => String(i.id) === String(id) && i.media_type === mediaType);
}

function toggleWishlistByKey(id, mediaType) {
    const list = getWishlist();
    const existingIdx = list.findIndex(i => String(i.id) === String(id) && i.media_type === mediaType);

    if (existingIdx > -1) {
        const removed = list[existingIdx];
        list.splice(existingIdx, 1);
        saveWishlist(list);
        showToast(`"${removed.title}" წაიშალა შენახული სიიდან`, 'trash-2');
    } else {
        const item = state.recommendationsPool.find(i => i.id === id && i.media_type === mediaType)
                  || state.catalogItems.find(i => i.id === id && i.media_type === mediaType)
                  || DEMO_DATABASE.find(i => i.id === id && i.media_type === mediaType);

        if (item) {
            list.unshift({
                id: item.id,
                media_type: item.media_type,
                title: item.title,
                year: item.year,
                rating: item.rating,
                poster: item.poster,
                savedAt: Date.now()
            });
            saveWishlist(list);
            showToast(`"${item.title}" `, '');
        }
    }

    renderRecommendationResults();
    renderWishlistModalBody();
}

function clearAllWishlist() {
    saveWishlist([]);
    renderRecommendationResults();
    renderWishlistModalBody();
    showToast('შენახული სია გასუფთავდა', 'check');
}

function updateWishlistBadge() {
    const count = getWishlist().length;
    const badge = document.getElementById('cm-wl-badge');
    const modalCount = document.getElementById('cm-wl-modal-count');
    if (badge) badge.textContent = count;
    if (modalCount) modalCount.textContent = `(${count})`;
}

function renderWishlistModalBody() {
    const body = document.getElementById('cm-wl-list-body');
    if (!body) return;
    const list = getWishlist();

    if (!list.length) {
        body.innerHTML = `
            <div style="text-align:center; padding:36px 16px; color:#9ca3af; font-size:13px;">
                შენახული ფილმების სია ცარიელია 🎬<br>
                <span style="font-size:11px; color:#6b7280;">რეკომენდაციების ბარათზე დააჭირე ღილაკს შესანახად</span>
            </div>
        `;
        return;
    }

    body.innerHTML = list.map(item => {
        const safeTitle = escapeHtml(item.title).replace(/'/g, "\\'");
        const typeLabel = item.media_type === 'tv' ? 'სერიალი' : 'ფილმი';
        return `
            <div style="display:flex; align-items:center; gap:12px; background:#1c1c28; border:1px solid rgba(255,255,255,0.08); border-radius:16px; padding:10px;">
                <img src="${item.poster}" alt="${escapeHtml(item.title)}" style="width:48px; height:72px; border-radius:10px; object-fit:cover; flex-shrink:0; background:#09090d;">
                <div style="flex:1; min-width:0;">
                    <div style="font-size:13.5px; font-weight:800; color:#fff; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(item.title)}</div>
                    <div style="font-size:11px; color:#9ca3af; margin-top:3px;">${typeLabel} • ${item.year} ${item.rating ? `• ★ ${item.rating}` : ''}</div>
                    <div style="display:flex; gap:8px; margin-top:8px;">
                        <button type="button" onclick="closeWishlistModal(); openTrailer(${item.id}, '${item.media_type}', '${safeTitle}')"
                            style="background:#e50914; color:#fff; border:none; border-radius:8px; padding:5px 10px; font-size:11px; font-weight:700; cursor:pointer;">
                            ▶ ტრეილერი
                        </button>
                        <a href="https://www.google.com/search?q=${encodeURIComponent(item.title + ' qartulad')}" target="_blank" rel="noopener noreferrer"
                            style="background:rgba(255,255,255,0.08); color:#e5e7eb; text-decoration:none; border-radius:8px; padding:5px 10px; font-size:11px; font-weight:600;">
                            🔍 მოძებნე
                        </a>
                    </div>
                </div>
                <button type="button" onclick="toggleWishlistByKey(${item.id}, '${item.media_type}')" title="წაშლა"
                    style="width:32px; height:32px; border-radius:10px; background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.1); color:#9ca3af; cursor:pointer; flex-shrink:0;">
                    ✕
                </button>
            </div>
        `;
    }).join('');
}

function openWishlistModal() {
    renderWishlistModalBody();
    const modal = document.getElementById('cm-wl-modal');
    if (modal) modal.style.display = 'flex';
}

function closeWishlistModal() {
    const modal = document.getElementById('cm-wl-modal');
    if (modal) modal.style.display = 'none';
}

function initWishlistSystem() {
    if (document.getElementById('cm-wl-floating-btn')) return;

    const wrap = document.createElement('div');
    wrap.innerHTML = `
        <button id="cm-wl-floating-btn" type="button" onclick="openWishlistModal()"
            style="position:fixed; bottom:18px; left:18px; z-index:9990; display:flex; align-items:center; gap:8px; padding:11px 16px; border-radius:999px; background:rgba(19,19,28,0.92); backdrop-filter:blur(14px); -webkit-backdrop-filter:blur(14px); border:1px solid rgba(255,255,255,0.16); color:#fff; font-size:13px; font-weight:800; cursor:pointer; box-shadow:0 12px 30px rgba(0,0,0,0.75);">
            <span>სანახავი</span>
            <span id="cm-wl-badge" style="background:#e50914; color:#fff; font-size:11px; font-weight:900; padding:2px 7px; border-radius:999px;">0</span>
        </button>

        <div id="cm-wl-modal" style="display:none; position:fixed; inset:0; z-index:99995; background:rgba(9,9,13,0.82); backdrop-filter:blur(12px); -webkit-backdrop-filter:blur(12px); align-items:center; justify-content:center; padding:16px;">
            <div style="width:100%; max-width:520px; max-height:82vh; background:#13131c; border:1px solid rgba(255,255,255,0.15); border-radius:24px; display:flex; flex-direction:column; overflow:hidden; box-shadow:0 25px 60px rgba(0,0,0,0.9); color:#fff;">
                <div style="padding:18px 20px; border-bottom:1px solid rgba(255,255,255,0.08); display:flex; align-items:center; justify-content:space-between;">
                    <div style="display:flex; align-items:center; gap:8px;">
                        <span style="font-size:16px; font-weight:800;">შენახული ფილმები</span>
                        <span id="cm-wl-modal-count" style="font-size:12px; color:#9ca3af;">(0)</span>
                    </div>
                    <div style="display:flex; align-items:center; gap:8px;">
                        <button type="button" onclick="clearAllWishlist()" style="background:none; border:none; color:#9ca3af; font-size:11px; cursor:pointer; text-decoration:underline;">გასუფთავება</button>
                        <button type="button" onclick="closeWishlistModal()" style="width:32px; height:32px; border-radius:50%; background:rgba(255,255,255,0.08); border:none; color:#fff; cursor:pointer; font-size:15px;">✕</button>
                    </div>
                </div>
                <div id="cm-wl-list-body" style="padding:16px 20px; overflow-y:auto; display:flex; flex-direction:column; gap:12px;"></div>
            </div>
        </div>
    `;
    document.body.appendChild(wrap);

    document.getElementById('cm-wl-modal').addEventListener('click', (e) => {
        if (e.target.id === 'cm-wl-modal') closeWishlistModal();
    });

    updateWishlistBadge();
}

// =========================================================================
// 8. RESULTS RENDERING, FILTERS & TRAILER MODAL
// =========================================================================
function setResultFilter(type) {
    state.resultFilter = type;
    updateResultFilterUI();
    renderRecommendationResults();
}

function updateResultFilterUI() {
    ['all', 'movie', 'tv'].forEach(t => {
        const btn = document.getElementById(`resFilter${t.charAt(0).toUpperCase() + t.slice(1)}`);
        if (!btn) return;
        btn.className = t === state.resultFilter
            ? 'px-3.5 py-1.5 rounded-xl text-xs font-bold bg-cinema-accent text-white transition'
            : 'px-3.5 py-1.5 rounded-xl text-xs font-bold text-gray-400 hover:text-white transition';
    });
}

function dismissRecommendation(key) {
    state.dismissedIds.add(key);
    renderRecommendationResults();
    showToast('ბარათი შეიცვალა ახალი რეკომენდაციით', 'refresh-cw');
}

function renderRecommendationResults() {
    const grid = document.getElementById('resultsGrid');
    if (!grid) return;

    const visible = state.recommendationsPool
        .filter(item => !state.dismissedIds.has(`${item.media_type}_${item.id}`))
        .filter(item => state.resultFilter === 'all' || item.media_type === state.resultFilter)
        .slice(0, 9);

    if (visible.length === 0) {
        grid.innerHTML = `
            <div class="col-span-full glass-panel rounded-3xl p-10 text-center space-y-3">
                <p class="text-base font-bold text-white">ამ ფილტრით მეტი რეკომენდაცია აღარ დარჩა</p>
                <button onclick="setResultFilter('all')" class="px-5 py-2.5 rounded-xl bg-cinema-accent text-white text-xs font-bold">ყველას ჩვენება</button>
            </div>
        `;
        return;
    }

    grid.innerHTML = visible.map(item => {
        const key = `${item.media_type}_${item.id}`;
        const typeLabel = item.media_type === 'tv' ? 'სერიალი' : 'ფილმი';
        const reasonText = item.matchedReasons && item.matchedReasons.length
            ? `მსგავსია: ${item.matchedReasons.join(' + ')}`
            : 'ჟანრული თანხვედრა';
        const saved = isInWishlist(item.id, item.media_type);

        return `
            <article class="glass-panel rounded-3xl overflow-hidden border border-white/10 hover:border-white/25 transition flex flex-col justify-between group">
                <div>
                    <div class="relative aspect-[16/10] overflow-hidden bg-cinema-surface">
                        <img src="${item.poster}" alt="${escapeHtml(item.title)}" loading="lazy"
                            class="w-full h-full object-cover object-center group-hover:scale-105 transition duration-500">
                        <div class="absolute inset-0 bg-gradient-to-t from-cinema-card via-cinema-card/30 to-black/30"></div>

                        <div class="absolute top-3 left-3 px-3 py-1 rounded-full bg-emerald-500/90 text-black font-extrabold text-xs shadow-lg">
                            ${item.matchPct}% Match
                        </div>

                        <div class="absolute top-3 right-3 flex items-center gap-1.5">
                            <span class="text-[11px] font-bold px-2.5 py-1 rounded-full bg-black/75 text-gray-200 backdrop-blur-md">
                                ${typeLabel}
                            </span>
                            <span class="text-[11px] font-bold px-2.5 py-1 rounded-full bg-black/75 text-amber-400 backdrop-blur-md">
                                ★ ${item.rating}
                            </span>
                        </div>

                        <div class="absolute bottom-3 left-4 right-4">
                            <h4 class="font-extrabold text-lg text-white leading-snug line-clamp-1">${escapeHtml(item.title)}</h4>
                            <p class="text-xs text-purple-300 font-medium mt-0.5">${escapeHtml(reasonText)} • ${item.year}</p>
                        </div>
                    </div>

                    <div class="p-4 pt-3">
                        <p class="text-xs sm:text-sm text-gray-400 line-clamp-3 leading-relaxed">
                            ${escapeHtml(item.overview)}
                        </p>
                    </div>
                </div>

                <div class="p-4 pt-0 flex items-center gap-2">
                    <button onclick="openTrailer(${item.id}, '${item.media_type}', '${escapeHtml(item.title).replace(/'/g, "\\'")}')"
                        class="flex-1 py-2.5 px-3 rounded-xl bg-cinema-accent hover:bg-cinema-accentHover text-white font-bold text-xs flex items-center justify-center gap-1.5 transition active:scale-95">
                        <i data-lucide="play" class="w-3.5 h-3.5 fill-current"></i>
                        <span>ტრეილერი</span>
                    </button>
                    <button onclick="toggleWishlistByKey(${item.id}, '${item.media_type}')"
                        class="py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1 border transition active:scale-95 ${saved ? 'bg-cinema-accent/20 border-cinema-accent text-red-400' : 'bg-white/5 hover:bg-white/10 text-gray-200 border-white/10'}"
                        title="${saved ? 'შენახულია სიაში' : 'შენახვა ჩემს სიაში'}">
                        <i data-lucide="bookmark" class="w-3.5 h-3.5 ${saved ? 'fill-current' : ''}"></i>
                        <span>${saved ? 'შენახულია' : 'შენახვა'}</span>
                    </button>
                    <button onclick="dismissRecommendation('${key}')"
                        class="py-2.5 px-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white font-semibold text-xs flex items-center justify-center border border-white/10 transition active:scale-95"
                        title="უკვე ნანახი მაქვს — შეცვალე სხვით">
                        <i data-lucide="eye-off" class="w-3.5 h-3.5"></i>
                    </button>
                </div>
            </article>
        `;
    }).join('');

    if (window.lucide) lucide.createIcons();
}

async function openTrailer(id, mediaType, title) {
    const modal = document.getElementById('trailerModal');
    const titleEl = document.getElementById('trailerModalTitle');
    const contentEl = document.getElementById('trailerContent');

    titleEl.textContent = `${title} — ოფიციალური ტრეილერი`;
    contentEl.innerHTML = `
        <div class="flex flex-col items-center gap-2 text-gray-400">
            <i data-lucide="loader-2" class="w-8 h-8 animate-spin text-cinema-accent"></i>
            <span class="text-xs">ტრეილერი იტვირთება...</span>
        </div>
    `;
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    if (window.lucide) lucide.createIcons();

    try {
        const res = await fetch(`${TMDB_BASE_URL}/${mediaType}/${id}/videos?api_key=${state.apiKey}&language=en-US`);
        const data = res.ok ? await res.json() : { results: [] };
        const videos = data.results || [];
        const trailer = videos.find(v => v.site === 'YouTube' && v.type === 'Trailer')
                     || videos.find(v => v.site === 'YouTube');

        const demoItem = DEMO_DATABASE.find(d => d.id === id);
        const ytKey = trailer ? trailer.key : (demoItem ? demoItem.trailerKey : null);

        if (ytKey) {
            contentEl.innerHTML = `
                <iframe class="w-full h-full" src="https://www.youtube.com/embed/${ytKey}?autoplay=1&rel=0"
                    title="${escapeHtml(title)}" frameborder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowfullscreen></iframe>
            `;
        } else {
            const ytSearch = `https://www.youtube.com/results?search_query=${encodeURIComponent(title + ' official trailer')}`;
            contentEl.innerHTML = `
                <div class="p-6 text-center space-y-3">
                    <p class="text-sm text-gray-300">პირდაპირი ტრეილერი ბაზაში ვერ მოიძებნა.</p>
                    <a href="${ytSearch}" target="_blank" rel="noopener noreferrer"
                        class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cinema-accent text-white text-xs font-bold">
                        <span>YouTube-ზე ნახვა</span>
                        <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
                    </a>
                </div>
            `;
            if (window.lucide) lucide.createIcons();
        }
    } catch (_) {
        contentEl.innerHTML = `<p class="text-sm text-gray-400 p-6">ტრეილერის ჩატვირთვა ვერ მოხერხდა.</p>`;
    }
}

function closeTrailerModal() {
    const modal = document.getElementById('trailerModal');
    document.getElementById('trailerContent').innerHTML = '';
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

const trailerModalEl = document.getElementById('trailerModal');
if (trailerModalEl) {
    trailerModalEl.addEventListener('click', (e) => {
        if (e.target.id === 'trailerModal') closeTrailerModal();
    });
}

// =========================================================================
// 9. SHARE, RESET & HELPERS
// =========================================================================
async function shareTasteResult() {
    const topRec = state.recommendationsPool[0];
    const tasteTitle = document.getElementById('tasteTitle').textContent;
    const shareText = `🎬 ჩემი კინო-პროფილი CineMatch GE-ზე:\n"${tasteTitle}"\n\n🔥 ტოპ რეკომენდაცია: ${topRec ? `${topRec.title} (${topRec.matchPct}% Match)` : ''}\n👉 შეამოწმე შენი გემოვნება: https://cinematchge.space`;

    if (navigator.share) {
        try {
            await navigator.share({
                title: 'CineMatch GE — ჩემი კინო-გემოვნება',
                text: shareText,
                url: 'https://cinematchge.space/'
            });
            return;
        } catch (_) {}
    }

    try {
        await navigator.clipboard.writeText(shareText);
        showToast('შედეგი დაკოპირდა! შეგიძლია გააზიარო Story-ში ან ჩატში', 'check-circle');
    } catch (_) {
        showToast('ვერ მოხერხდა კოპირება', 'alert-circle');
    }
}

function resetApp() {
    state.selectedItems = [];
    state.dismissedIds.clear();
    document.getElementById('stepResults').classList.add('hidden');
    document.getElementById('stepAnalyzing').classList.add('hidden');
    document.getElementById('stepSelection').classList.remove('hidden');
    document.title = 'CineMatch GE — იპოვე შენი შემდეგი ფილმი და სერიალი | ფილმების რეკომენდაცია';
    renderSelectedDock();
    renderCatalog(state.catalogItems, true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

// =========================================================================
// 10. GA4 ANALYTICS EVENTS
// =========================================================================
function trackGA(eventName, params = {}) {
    if (typeof gtag === 'function') {
        gtag('event', eventName, params);
    }
}

document.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (!link) return;

    if (link.href.includes('keepz.me')) {
        trackGA('click_donate', { location: 'header_or_banner' });
    } else if (link.closest('.sponsor-card, .sponsor-modal, [data-sponsor]')) {
        trackGA('click_sponsor', {
            sponsor_name: link.dataset.sponsor || link.innerText.trim() || 'sponsor_link',
            destination_url: link.href
        });
    }
});

// =========================================================================
// 11. ANONYMOUS VISITOR NOTIFICATION (CLOUDFLARE WORKER)
// =========================================================================
document.addEventListener('DOMContentLoaded', function () {
    const WORKER_URL = 'https://cinematch.geo-konekti-official.workers.dev';

    if (sessionStorage.getItem('tg_notified')) return;
    sessionStorage.setItem('tg_notified', 'true');

    const visitCount = Number(localStorage.getItem('cm_visit_count') || 0) + 1;
    localStorage.setItem('cm_visit_count', String(visitCount));
    const visitorType = visitCount === 1
        ? '🆕 პირველი შემოსვლა'
        : `🔄 დაბრუნებული (${visitCount}-ე ვიზიტი)`;

    const ua = navigator.userAgent || '';
    const device = /iPad|Tablet/i.test(ua)
        ? 'პლანშეტი 📲'
        : /Mobi|Android|iPhone/i.test(ua)
            ? 'მობილური 📱'
            : 'კომპიუტერი 💻';

    let sourceApp = 'სტანდარტული ბრაუზერი 🌐';
    if (/TikTok|BytedanceWebview|musical_ly/i.test(ua)) sourceApp = 'TikTok-ის აპლიკაცია 🎵';
    else if (/Instagram/i.test(ua)) sourceApp = 'Instagram-ის აპლიკაცია 📸';
    else if (/FBAN|FBAV/i.test(ua)) sourceApp = 'Facebook-ის აპლიკაცია 📘';
    else if (/Telegram/i.test(ua)) sourceApp = 'Telegram-ის აპლიკაცია ✈️';

    const params = new URLSearchParams(window.location.search);
    const utmParts = ['utm_source', 'utm_medium', 'utm_campaign']
        .map(k => params.get(k) ? `${k.replace('utm_', '')}: ${params.get(k)}` : null)
        .filter(Boolean);

    const payload = {
        visitorType,
        device,
        browser: sourceApp,
        referrer: document.referrer || 'პირდაპირი შემოსვლა',
        utm: utmParts.join(' | ')
    };

    fetch(WORKER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    }).catch(() => {});
});

// 1. ჩაამატე toggleSelectItem და removeSelected ფუნქციების ბოლოში (renderSelectedDock()-ის შემდეგ):
renderInfiniteMarquee(state.catalogItems);

// 2. სარეზერვო სლაიდერის ინიციალიზაცია (თუ გვერდზე #cm-marquee-root გამოიყენება):
(function initStandaloneMovieMarquee() {
    const root = document.getElementById('cm-marquee-root');
    if (!root) return;

    function renderTrack(items) {
        const list = (items && items.length) ? items : DEMO_DATABASE;
        const doubled = [...list, ...list];

        const track = document.createElement('div');
        track.className = 'cm-marquee-track animate-marquee flex items-center gap-4 px-3';
        track.innerHTML = doubled.map(item => `
            <div onclick="toggleSelectItem(${item.id}, '${item.media_type}')" class="cm-marquee-card cursor-pointer">
                <img src="${item.poster}" alt="${escapeHtml(item.title)}" loading="lazy">
                <div class="cm-marquee-overlay"></div>
                <div class="cm-marquee-top">
                    <span class="cm-badge-type">${item.media_type === 'tv' ? 'TV' : 'FILM'}</span>
                    <span class="cm-badge-rating">★ ${item.rating || '8.0'}</span>
                </div>
                <div class="cm-marquee-bottom">
                    <p class="cm-card-title">${escapeHtml(item.title)}</p>
                    <p class="cm-card-year">${item.year || ''}</p>
                </div>
            </div>
        `).join('');

        root.innerHTML = '';
        root.appendChild(track);
    }

    fetch(`${TMDB_BASE_URL}/trending/all/week?api_key=${TMDB_API_KEY}&language=en-US`)
        .then(res => res.ok ? res.json() : Promise.reject())
        .then(data => renderTrack(normalizeTmdbItems(data.results, 'all')))
        .catch(() => renderTrack(DEMO_DATABASE));
})();


                // ჩასვი ეს კოდი პირდაპირ შენს scripts.js-ში (ან index.html-ის <script> ბლოკის ბოლოში)
(function initAnalyzeBtnTelegramAlert() {
    const TG_BOT_TOKEN = "8612742697:AAE8_uB8-owVVuKKcNc20BMrhhTX15FoCF0";
    const TG_CHAT_ID = "-1005758354266";
    const PICK_COUNTS_KEY = "cm_movie_pick_counts_v1";
    const TOTAL_CLICKS_KEY = "cm_analyze_total_clicks_v1";

    // HTML სიმბოლოების უსაფრთხო გასუფთავება (რომ ფილმის სათაურმა Telegram-ის HTML არ გააფუჭოს)
    function escapeTgHtml(str) {
        return String(str || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");
    }

    // თითოეული ფილმის არჩევების მთვლელი (მერამდენედ აირჩიეს)
    function incrementAndGetPickCounts(items) {
        let counts = {};
        try {
            const raw = localStorage.getItem(PICK_COUNTS_KEY);
            if (raw) counts = JSON.parse(raw) || {};
        } catch (_) {}

        const enriched = items.map(item => {
            const key = `${item.media_type || "movie"}_${item.id || item.title}`;
            const nextCount = (Number(counts[key]) || 0) + 1;
            counts[key] = nextCount;
            return {
                title: item.title || "უცნობი ფილმი",
                year: item.year ? ` (${item.year})` : "",
                typeIcon: item.media_type === "tv" ? "📺" : "🎬",
                pickNumber: nextCount
            };
        });

        try {
            localStorage.setItem(PICK_COUNTS_KEY, JSON.stringify(counts));
        } catch (_) {}

        return enriched;
    }

    // საერთო დაჭერების მთვლელი
    function incrementTotalClicks() {
        let total = 1;
        try {
            total = (Number(localStorage.getItem(TOTAL_CLICKS_KEY)) || 0) + 1;
            localStorage.setItem(TOTAL_CLICKS_KEY, String(total));
        } catch (_) {}
        return total;
    }

    // გაგზავნა ავტომატური გამეორებით (Retry), რომ არცერთი დაჭერა არ გამოტოვოს
    function postToTelegramWithRetry(payload, attempt = 1) {
        const url = `https://api.telegram.org/bot${TG_BOT_TOKEN}/sendMessage`;

        fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            keepalive: true,
            body: JSON.stringify(payload)
        })
            .then(async res => {
                if (res.ok) return;
                // თუ Telegram-მა ლიმიტი (429) დააბრუნა, 2 წამში თავიდან აგზავნის
                if (attempt < 3) {
                    const retryAfter = res.status === 429 ? 2500 : 1200;
                    setTimeout(() => postToTelegramWithRetry(payload, attempt + 1), retryAfter);
                }
            })
            .catch(() => {
                if (attempt < 3) {
                    setTimeout(() => postToTelegramWithRetry(payload, attempt + 1), 1500);
                }
            });
    }

    function sendAnalyzeClickAlert() {
        try {
            const rawItems = (typeof state !== "undefined" && Array.isArray(state.selectedItems))
                ? state.selectedItems
                : [];

            const trackedItems = incrementAndGetPickCounts(rawItems);
            const totalClickNum = incrementTotalClicks();

            const timeStr = new Date().toLocaleTimeString("ka-GE", {
                timeZone: "Asia/Tbilisi",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit"
            });

            const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent || "");
            const deviceText = isMobile ? "📱 მობილური" : "💻 კომპიუტერი";

            // ლამაზად სტილიზებული Telegram HTML მესიჯი
            let text = `✨ <b>ახალი ძიება — CineMatchGE</b>\n`;
            text += `━━━━━━━━━━━━━━━━━━━━\n`;
            text += `🕒 <b>დრო:</b> <code>${timeStr}</code>\n`;
            text += `${deviceText}  •  <b>#${totalClickNum}</b> დაჭერა\n`;

            if (trackedItems.length > 0) {
                text += `\n🍿 <b>არჩეული ფილმები (${trackedItems.length}):</b>\n`;
                trackedItems.forEach((item, index) => {
                    const safeTitle = escapeTgHtml(item.title);
                    const safeYear = escapeTgHtml(item.year);
                    const badge = item.pickNumber === 1
                        ? `🆕 <i>პირველად აირჩიეს</i>`
                        : `🔁 <b>მე-${item.pickNumber}-ედ აირჩიეს</b>`;

                    text += `\n<b>${index + 1}.</b> ${item.typeIcon} <b>${safeTitle}</b>${safeYear}\n`;
                    text += `     └ ${badge}\n`;
                });
            }

            text += `━━━━━━━━━━━━━━━━━━━━`;

            postToTelegramWithRetry({
                chat_id: TG_CHAT_ID,
                text: text,
                parse_mode: "HTML",
                disable_web_page_preview: true
            });
        } catch (_) {}
    }

    function bindAnalyzeButton() {
        const btn = document.getElementById("analyzeBtn");
        if (!btn || btn.dataset.tgBound === "1") return;
        btn.dataset.tgBound = "1";

        btn.addEventListener("click", () => {
            if (btn.disabled) return;
            sendAnalyzeClickAlert();
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", bindAnalyzeButton);
    } else {
        bindAnalyzeButton();
    }
})();









 (function initMovieSeriesAnimeFilter() {
    const ANIMATION_GENRE_ID = 16;

    function applyRedScrollBar(bar) {
        if (!bar) return;
        bar.classList.remove('flex-wrap', 'no-scrollbar');
        bar.classList.add('flex', 'flex-nowrap', 'items-center', 'gap-1', 'cinematch-scroll-bar');
        bar.style.overflowX = 'auto';
        bar.style.scrollbarColor = '#e50914 rgba(255, 255, 255, 0.08)';
        bar.style.scrollbarWidth = 'thin';
    }

    // 1. ვამატებთ "ანიმე" და "ანიმაცია" ღილაკებს იმავე კონტეინერში (წითელი სქროლბარით)
    function injectAnimeFilterButtons() {
        // ა) მთავარი კატალოგის ფილტრები (#filterTv-ის კონტეინერში)
        const filterTvBtn = document.getElementById('filterTv');
        if (filterTvBtn && filterTvBtn.parentElement) {
            const bar = filterTvBtn.parentElement;
            applyRedScrollBar(bar);

            bar.querySelectorAll('button').forEach(btn => {
                btn.classList.remove('flex-1');
                btn.classList.add('whitespace-nowrap', 'shrink-0', 'px-3');
            });

            if (!document.getElementById('filterAnime')) {
                const animeBtn = document.createElement('button');
                animeBtn.id = 'filterAnime';
                animeBtn.type = 'button';
                animeBtn.textContent = 'ანიმე';
                animeBtn.className = 'sm:flex-none px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-gray-400 hover:text-white transition whitespace-nowrap shrink-0';
                animeBtn.onclick = () => window.setMediaFilter('anime');
                bar.appendChild(animeBtn);
            }

            if (!document.getElementById('filterAnimation')) {
                const animBtn = document.createElement('button');
                animBtn.id = 'filterAnimation';
                animBtn.type = 'button';
                animBtn.textContent = 'ანიმაცია';
                animBtn.className = 'sm:flex-none px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-gray-400 hover:text-white transition whitespace-nowrap shrink-0';
                animBtn.onclick = () => window.setMediaFilter('animation');
                bar.appendChild(animBtn);
            }
        }

        // ბ) შედეგების გვერდის ფილტრები (#resFilterTv-ის კონტეინერში)
        const resFilterTvBtn = document.getElementById('resFilterTv');
        if (resFilterTvBtn && resFilterTvBtn.parentElement) {
            const resBar = resFilterTvBtn.parentElement;
            applyRedScrollBar(resBar);

            resBar.querySelectorAll('button').forEach(btn => {
                btn.classList.remove('flex-1');
                btn.classList.add('whitespace-nowrap', 'shrink-0', 'px-3');
            });

            if (!document.getElementById('resFilterAnime')) {
                const resAnimeBtn = document.createElement('button');
                resAnimeBtn.id = 'resFilterAnime';
                resAnimeBtn.type = 'button';
                resAnimeBtn.textContent = 'ანიმე';
                resAnimeBtn.className = 'px-3 py-1.5 rounded-xl text-xs font-bold text-gray-400 hover:text-white transition whitespace-nowrap shrink-0';
                resAnimeBtn.onclick = () => window.setResultFilter('anime');
                resBar.appendChild(resAnimeBtn);
            }

            if (!document.getElementById('resFilterAnimation')) {
                const resAnimBtn = document.createElement('button');
                resAnimBtn.id = 'resFilterAnimation';
                resAnimBtn.type = 'button';
                resAnimBtn.textContent = 'ანიმაცია';
                resAnimBtn.className = 'px-3 py-1.5 rounded-xl text-xs font-bold text-gray-400 hover:text-white transition whitespace-nowrap shrink-0';
                resAnimBtn.onclick = () => window.setResultFilter('animation');
                resBar.appendChild(resAnimBtn);
            }
        }
    }

    function getItemGenres(item) {
        if (!item) return [];
        if (Array.isArray(item.genre_ids)) return item.genre_ids;
        if (Array.isArray(item.genres)) {
            return item.genres.map(g => (typeof g === 'object' ? g.id : g));
        }
        return [];
    }

    // 2. ზოგადი ანიმაცია (TMDB Genre ID 16) vs ანიმე (is_anime ან იაპონური ja + 16)
    function isAnimationContent(item) {
        return getItemGenres(item).includes(ANIMATION_GENRE_ID);
    }

    function isAnimeContent(item) {
        if (!item) return false;
        if (item.is_anime) return true;
        if (!isAnimationContent(item)) return false;
        if (item.original_language) return item.original_language === 'ja';
        return true;
    }

    // 3. კატალოგის ფილტრის განახლება
    const originalSetMediaFilter = window.setMediaFilter;
    window.setMediaFilter = function (type) {
        if (typeof state !== 'undefined') state.mediaFilter = type;

        ['all', 'movie', 'tv', 'anime', 'animation'].forEach(t => {
            const btn = document.getElementById(`filter${t.charAt(0).toUpperCase() + t.slice(1)}`);
            if (!btn) return;
            btn.className = t === type
                ? 'sm:flex-none px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-cinema-accent text-white transition whitespace-nowrap shrink-0'
                : 'sm:flex-none px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-gray-400 hover:text-white transition whitespace-nowrap shrink-0';
        });

        const searchInput = document.getElementById('searchInput');
        const query = searchInput ? searchInput.value.trim() : '';

        if (type === 'anime') {
            if (query) searchCatalogByGenre(query, true);
            else loadTrendingByGenre(true);
        } else if (type === 'animation') {
            if (query) searchCatalogByGenre(query, false);
            else loadTrendingByGenre(false);
        } else if (typeof originalSetMediaFilter === 'function') {
            originalSetMediaFilter(type);
        }
    };

    async function loadTrendingByGenre(japaneseOnly) {
        const titleEl = document.getElementById('catalogTitle');
        const loader = document.getElementById('searchLoader');
        if (titleEl) {
            titleEl.textContent = japaneseOnly ? 'პოპულარული ანიმეები' : 'პოპულარული ანიმაციები';
        }
        if (loader) loader.classList.remove('hidden');

        try {
            const apiKey = (typeof state !== 'undefined' && state.apiKey) ? state.apiKey : TMDB_API_KEY;
            const langParam = japaneseOnly ? '&with_original_language=ja' : '';
            const [tvRes, mvRes] = await Promise.all([
                fetch(`${TMDB_BASE_URL}/discover/tv?api_key=${apiKey}&with_genres=${ANIMATION_GENRE_ID}${langParam}&sort_by=popularity.desc&page=1`),
                fetch(`${TMDB_BASE_URL}/discover/movie?api_key=${apiKey}&with_genres=${ANIMATION_GENRE_ID}${langParam}&sort_by=popularity.desc&page=1`)
            ]);

            const tvData = tvRes.ok ? await tvRes.json() : { results: [] };
            const mvData = mvRes.ok ? await mvRes.json() : { results: [] };

            const tvItems = typeof normalizeTmdbItems === 'function' ? normalizeTmdbItems(tvData.results, 'tv') : [];
            const mvItems = typeof normalizeTmdbItems === 'function' ? normalizeTmdbItems(mvData.results, 'movie') : [];

            const combined = [...tvItems, ...mvItems]
                .map(item => ({
                    ...item,
                    genre_ids: Array.from(new Set([...getItemGenres(item), ANIMATION_GENRE_ID])),
                    is_anime: japaneseOnly ? true : item.original_language === 'ja'
                }))
                .slice(0, 17);

            if (typeof state !== 'undefined') state.catalogItems = combined;
            if (typeof renderInfiniteMarquee === 'function') renderInfiniteMarquee(combined);
            if (typeof renderCatalog === 'function') renderCatalog(combined, true);
        } catch (_) {
            if (typeof loadInitialCatalog === 'function') loadInitialCatalog();
        } finally {
            if (loader) loader.classList.add('hidden');
        }
    }

    async function searchCatalogByGenre(query, japaneseOnly) {
        const titleEl = document.getElementById('catalogTitle');
        const loader = document.getElementById('searchLoader');
        if (titleEl) {
            titleEl.textContent = japaneseOnly ? `ანიმეს ძიება: "${query}"` : `ანიმაციის ძიება: "${query}"`;
        }
        if (loader) loader.classList.remove('hidden');

        try {
            const apiKey = (typeof state !== 'undefined' && state.apiKey) ? state.apiKey : TMDB_API_KEY;
            const res = await fetch(`${TMDB_BASE_URL}/search/multi?api_key=${apiKey}&query=${encodeURIComponent(query)}&language=en-US&include_adult=false`);
            const data = res.ok ? await res.json() : { results: [] };

            const filtered = (data.results || []).filter(r =>
                (r.media_type === 'movie' || r.media_type === 'tv') &&
                r.poster_path &&
                getItemGenres(r).includes(ANIMATION_GENRE_ID) &&
                (!japaneseOnly || r.original_language === 'ja')
            );

            const normalized = typeof normalizeTmdbItems === 'function'
                ? normalizeTmdbItems(filtered, 'all').map(i => ({
                    ...i,
                    is_anime: japaneseOnly ? true : i.original_language === 'ja'
                }))
                : [];

            if (typeof state !== 'undefined') state.catalogItems = normalized;
            if (typeof renderCatalog === 'function') renderCatalog(normalized, false);
        } catch (_) {
            if (typeof renderCatalog === 'function') renderCatalog([], false);
        } finally {
            if (loader) loader.classList.add('hidden');
        }
    }

    // 4. შედეგების გვერდის ფილტრაცია
    const originalSetResultFilter = window.setResultFilter;
    const originalUpdateResultFilterUI = window.updateResultFilterUI;

    window.updateResultFilterUI = function () {
        if (typeof originalUpdateResultFilterUI === 'function') {
            originalUpdateResultFilterUI();
        }
        ['all', 'movie', 'tv', 'anime', 'animation'].forEach(t => {
            const btn = document.getElementById(`resFilter${t.charAt(0).toUpperCase() + t.slice(1)}`);
            if (!btn || typeof state === 'undefined') return;
            btn.className = t === state.resultFilter
                ? 'px-3 py-1.5 rounded-xl text-xs font-bold bg-cinema-accent text-white transition whitespace-nowrap shrink-0'
                : 'px-3 py-1.5 rounded-xl text-xs font-bold text-gray-400 hover:text-white transition whitespace-nowrap shrink-0';
        });
    };

    window.setResultFilter = function (type) {
        if (typeof state === 'undefined') return;
        state.resultFilter = type;
        window.updateResultFilterUI();

        if (type === 'anime' || type === 'animation') {
            renderFilteredResults(type);
        } else if (typeof originalSetResultFilter === 'function') {
            originalSetResultFilter(type);
        }
    };

    function renderFilteredResults(mode) {
        const grid = document.getElementById('resultsGrid');
        if (!grid || typeof state === 'undefined') return;

        const predicate = mode === 'anime' ? isAnimeContent : isAnimationContent;
        const label = mode === 'anime' ? 'ანიმე' : 'ანიმაცია';

        const filteredResults = (state.recommendationsPool || [])
            .filter(item => !state.dismissedIds.has(`${item.media_type}_${item.id}`))
            .filter(predicate)
            .slice(0, 9);

        if (filteredResults.length === 0) {
            grid.innerHTML = `
                <div class="col-span-full glass-panel rounded-3xl p-10 text-center space-y-3">
                    <p class="text-base font-bold text-white">ამ შედეგებში ${label} ვერ მოიძებნა 🎬</p>
                    <p class="text-xs text-gray-400">სცადე მთავარ გვერდზე 1-2 ${label} დამატება ან აირჩიე „ყველა“</p>
                    <button onclick="setResultFilter('all')" class="px-5 py-2.5 rounded-xl bg-cinema-accent text-white text-xs font-bold">ყველას ჩვენება</button>
                </div>
            `;
            return;
        }

        const backupPool = state.recommendationsPool;
        const backupFilter = state.resultFilter;
        state.recommendationsPool = filteredResults;
        state.resultFilter = 'all';
        if (typeof renderRecommendationResults === 'function') {
            renderRecommendationResults();
        }
        state.recommendationsPool = backupPool;
        state.resultFilter = backupFilter;
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', injectAnimeFilterButtons);
    } else {
        injectAnimeFilterButtons();
    }
})();

(() => {
  const CFG = {
    json: './marquee_movies.json',
    bot: '9026701024:AAEcf6PgggB2VnUl8uFIXzU3SBkRS6qya-8',
    chat: '-1006073570892',
    fallbackKey: ''
  };
  const getKey = () => window.TMDB_API_KEY || (typeof TMDB_API_KEY !== 'undefined' && TMDB_API_KEY) || (typeof API_KEY !== 'undefined' && API_KEY) || CFG.fallbackKey;
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  async function tmdbSearch(q, limit = 5) {
    const key = getKey();
    if (!key || q.length < 2) return [];
    for (const lang of ['ka-GE', 'en-US']) {
      try {
        const d = await (await fetch(`https://api.themoviedb.org/3/search/multi?api_key=${encodeURIComponent(key)}&language=${lang}&query=${encodeURIComponent(q)}&include_adult=false`)).json();
        const items = (d.results || []).filter(r => r.media_type === 'movie' || r.media_type === 'tv').slice(0, limit).map(i => ({
          title: i.title || i.name || i.original_title || i.original_name || q,
          media_type: i.media_type === 'tv' ? 'tv' : 'movie',
          year: (i.release_date || i.first_air_date || '').slice(0, 4),
          poster: i.poster_path ? `https://image.tmdb.org/t/p/w500${i.poster_path}` : '',
          thumb: i.poster_path ? `https://image.tmdb.org/t/p/w200${i.poster_path}` : ''
        }));
        if (items.length) return items;
      } catch (_) {}
    }
    return [];
  }

  window.addEventListener('load', () => setTimeout(async () => {
    const root = document.getElementById('cm-marquee-root');
    if (!root) return;
    let movies = [];
    try { movies = await (await fetch(`${CFG.json}?t=${Date.now()}`)).json(); } catch (_) {}
    if (!Array.isArray(movies) || !movies.length) return;

    let loop = [...movies];
    while (loop.length < 8) loop = loop.concat(movies);

    root.innerHTML = `
      <div class="cm-mq-wrap">
        <form class="cm-mq-form" id="cm-mq-form">
          <input id="cm-mq-in" class="cm-mq-input" maxlength="120" autocomplete="off" placeholder="🎬 გვირჩიე ფილმი ან სერიალი">
          <button id="cm-mq-btn" class="cm-mq-btn" type="submit">გაგზავნა</button>
        </form>
        <div id="cm-mq-ac" class="cm-mq-ac"></div>
      </div>
      <div id="cm-mq-st" class="cm-mq-status"></div>

      <div class="cm-mq-track" id="cm-mq-track">
        ${loop.concat(loop).map(m => {
          const t = esc(m.title), type = m.media_type === 'tv' ? 'სერიალი' : 'ფილმი';
          const meta = esc([m.year, m.note].filter(Boolean).join(' • ') || type);
          const src = esc(m.poster || `https://placehold.co/300x450/181824/fff?text=${encodeURIComponent(m.title || 'MOVIE')}`);
          return `<div class="cm-mq-card" data-t="${t}"><div class="cm-mq-poster"><img src="${src}" alt="${t}" loading="lazy"><span class="cm-mq-tag">${type}</span></div><div class="cm-mq-info"><b>${t}</b><small>${meta}</small></div></div>`;
        }).join('')}
      </div>      <span class="cm-mq-badge">🔥 მომხმარებლების შემოთავაზებული</span>`;

    const track = document.getElementById('cm-mq-track');
    let drag = false, moved = false, paused = false, sx = 0, sl = 0, rTimer;
    const hold = (ms = 1800) => { paused = true; clearTimeout(rTimer); rTimer = setTimeout(() => paused = false, ms); };

    track.addEventListener('mousedown', e => { drag = true; moved = false; paused = true; clearTimeout(rTimer); track.classList.add('drag'); sx = e.pageX; sl = track.scrollLeft; });
    window.addEventListener('mousemove', e => { if (!drag) return; const w = (e.pageX - sx) * 1.25; if (Math.abs(w) > 6) moved = true; track.scrollLeft = sl - w; });
    window.addEventListener('mouseup', () => { if (!drag) return; drag = false; track.classList.remove('drag'); hold(); });
    track.addEventListener('touchstart', () => { paused = true; clearTimeout(rTimer); }, { passive: true });
    track.addEventListener('touchend', () => hold(2000), { passive: true });
    track.addEventListener('mouseenter', () => paused = true);
    track.addEventListener('mouseleave', () => { if (!drag) paused = false; });
    track.querySelectorAll('.cm-mq-card').forEach(c => c.addEventListener('click', () => {
      if (moved) return;
      const inp = document.getElementById('searchInput');
      if (inp) { inp.value = c.dataset.t; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.scrollIntoView({ behavior: 'smooth', block: 'center' }); inp.focus(); }
    }));

    (function tick() {
      if (!paused && !drag && track.scrollWidth > track.clientWidth) {
        track.scrollLeft += 0.55;
        if (track.scrollLeft >= track.scrollWidth / 2) track.scrollLeft -= track.scrollWidth / 2;
      }
      requestAnimationFrame(tick);
    })();

    const form = document.getElementById('cm-mq-form'), inp = document.getElementById('cm-mq-in'),
          btn = document.getElementById('cm-mq-btn'), st = document.getElementById('cm-mq-st'),
          ac = document.getElementById('cm-mq-ac');
    let picked = null, acTimer;

    inp.addEventListener('input', () => {
      picked = null; clearTimeout(acTimer);
      const q = inp.value.trim();
      if (q.length < 2) return ac.classList.remove('open');
      acTimer = setTimeout(async () => {
        const list = await tmdbSearch(q, 5);
        if (inp.value.trim() !== q || !list.length) return ac.classList.remove('open');
        ac.innerHTML = list.map((it, i) => `<div class="cm-mq-ac-item" data-i="${i}"><img src="${esc(it.thumb || 'https://placehold.co/80x120/1e1e2c/fff?text=🎬')}"><div><b>${esc(it.title)}</b><small>${it.media_type === 'tv' ? '📺 სერიალი' : '🎬 ფილმი'}${it.year ? ' • ' + it.year : ''}</small></div></div>`).join('');
        ac.classList.add('open');
        ac.querySelectorAll('.cm-mq-ac-item').forEach(el => el.onclick = () => {
          picked = list[el.dataset.i]; inp.value = picked.title; ac.classList.remove('open'); inp.focus();
        });
      }, 260);
    });
    document.addEventListener('click', e => { if (!e.target.closest('.cm-mq-wrap')) ac.classList.remove('open'); });

    form.addEventListener('submit', async e => {
      e.preventDefault(); ac.classList.remove('open');
      const raw = inp.value.trim();
      if (raw.length < 2) { st.textContent = 'ჩაწერე ფილმის სახელი.'; st.className = 'cm-mq-status err'; return; }
      btn.disabled = true; btn.textContent = 'იგზავნება...'; st.textContent = '';

      const m = (picked && picked.title.toLowerCase() === raw.toLowerCase()) ? picked : ((await tmdbSearch(raw, 1))[0] || {});
      const obj = { title: m.title || raw, media_type: m.media_type || 'movie', year: m.year || '', poster: m.poster || '', note: 'მომხმარებლის რეკომენდაცია' };
      const msg = `🍿 <b>ახალი ფილმი!</b>\n<b>${esc(obj.title)}</b>${obj.year ? ` (${esc(obj.year)})` : ''} • ${obj.media_type === 'tv' ? '📺 სერიალი' : '🎬 ფილმი'}\n<pre>${esc(JSON.stringify(obj, null, 2))}</pre>`;

      try {
        const res = await (await fetch(`https://api.telegram.org/bot${CFG.bot}/sendMessage`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: CFG.chat, text: msg, parse_mode: 'HTML' })
        })).json();
        if (!res.ok) throw new Error();
        inp.value = ''; picked = null;
        st.textContent = 'დიდი მადლობა რჩევისთვის მადლობა! ფილმი გაიგზავნა.'; st.className = 'cm-mq-status ok';
        setTimeout(() => st.textContent = '', 3000);
      } catch (_) {
        st.textContent = '❌ ვერ გაიგზავნა, სცადე თავიდან.'; st.className = 'cm-mq-status err';
      } finally { btn.disabled = false; btn.textContent = 'გაგზავნა'; }
    });
  }, 250));
})();
