const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
        const TMDB_IMG_BASE = 'https://image.tmdb.org/t/p/w500';
        const TMDB_API_KEY = '1c872eeebf4c7b5fd548ee63e8ea00fe';
        const MAX_SELECTIONS = 6;

        let state = {
            apiKey: TMDB_API_KEY,
            selectedItems: [], // Max 6 items
            mediaFilter: 'all', // 'all' | 'movie' | 'tv'
            resultFilter: 'all', // 'all' | 'movie' | 'tv'
            catalogItems: [],
            recommendationsPool: [],
            dismissedIds: new Set()
        };

        // Genre Map (TMDB Standard IDs -> Georgian Labels)
        const GENRES_KA = {
            28: 'მძაფრსიუჟეტიანი', 12: 'სათავგადასავლო', 16: 'ანიმაცია', 35: 'კომედია',
            80: 'კრიმინალური', 99: 'დოკუმენტური', 18: 'დრამა', 10751: 'საოჯახო',
            14: 'ფენტეზი', 36: 'ისტორიული', 27: 'საშინელებათა', 10402: 'მუსიკალური',
            9648: 'მისტიკა / დეტექტივი', 10749: 'რომანტიკა', 878: 'სამეცნიერო ფანტასტიკა',
            53: 'თრილერი', 10752: 'საომარი', 37: 'ვესტერნი', 10759: 'ექშენი და თავგადასავალი',
            10765: 'Sci-Fi & ფენტეზი'
        };

        // Built-in Curated Demo Dataset (Fallback if network fails)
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
            },
            {
                id: 60059, media_type: 'tv', title: 'Better Call Saul', year: '2015', rating: 8.7,
                genres: [80, 18],
                poster: 'https://image.tmdb.org/t/p/w500/fC2HDm5t0kHl7mTm7jxMR31b7by.jpg',
                overview: 'წვრილმანი ადვოკატის ჯიმი მაკგილის ტრანსფორმაცია კრიმინალური სამყაროს მთავარ იურისტ სოლ გუდმანად.',
                recs: [1396, 155, 475557, 95396],
                trailerKey: 'HN4oydykJFc'
            },
            {
                id: 95396, media_type: 'tv', title: 'Severance', year: '2022', rating: 8.4,
                genres: [18, 9648, 10765],
                poster: 'https://image.tmdb.org/t/p/w500/lFf6LLrQjYldcZItzOkGmMMigP7.jpg',
                overview: 'თანამშრომლებს ქირურგიულად უყოფენ სამსახურისა და პირადი ცხოვრების მეხსიერებას, რაც შემზარავ სიმართლეს მალავს.',
                recs: [70523, 27205, 329865, 335984],
                trailerKey: 'xEQP4VVuyrY'
            },
            {
                id: 329865, media_type: 'movie', title: 'Arrival', year: '2016', rating: 7.6,
                genres: [18, 878, 9648],
                poster: 'https://image.tmdb.org/t/p/w500/x2FJsf1ElAgr63Y3PNPtJrcmpoe.jpg',
                overview: 'ლინგვისტი ცდილობს გაშიფროს დედამიწაზე ჩამოსული უცხოპლანეტელების ენა, სანამ გლობალური ომი დაიწყება.',
                recs: [157336, 335984, 27205, 95396],
                trailerKey: 'tFMo3UJ4B4g'
            },
            {
                id: 414906, media_type: 'movie', title: 'The Batman', year: '2022', rating: 7.7,
                genres: [80, 9648, 53],
                poster: 'https://image.tmdb.org/t/p/w500/74xTEgt7R36Fpooo50r9T25onhq.jpg',
                overview: 'ახალგაზრდა ბრიუს უეინი გოთემში კორუფციისა და სერიული მკვლელის გამოცანების კვალს მიჰყვება.',
                recs: [155, 475557, 1124, 1396],
                trailerKey: 'mqqft2x_Aa4'
            },
            {
                id: 475557, media_type: 'movie', title: 'Joker', year: '2019', rating: 8.2,
                genres: [80, 53, 18],
                poster: 'https://image.tmdb.org/t/p/w500/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg',
                overview: 'საზოგადოებისგან გარიყული კომიკოსის ფსიქოლოგიური ვარდნა და ქაოსის სიმბოლოდ ქცევის ისტორია.',
                recs: [155, 414906, 1396, 60059],
                trailerKey: 'zAGVQLHvwOY'
            },
            {
                id: 335984, media_type: 'movie', title: 'Blade Runner 2049', year: '2017', rating: 7.6,
                genres: [878, 18],
                poster: 'https://image.tmdb.org/t/p/w500/gajva2L0rPYkEWjzgFlBXCAVBE5.jpg',
                overview: 'ახალგაზრდა ბლეიდ რანერი აღმოაჩენს საიდუმლოს, რომელსაც შეუძლია საზოგადოების ნარჩენები ქაოსში ჩაძიროს.',
                recs: [157336, 329865, 27205, 95396],
                trailerKey: 'gCcx85zbxz4'
            },
            {
                id: 76479, media_type: 'tv', title: 'The Boys', year: '2019', rating: 8.5,
                genres: [10765, 10759],
                poster: 'https://image.tmdb.org/t/p/w500/2zmTngn1tYC1AvfnrFLhxeD82hz.jpg',
                overview: 'ადამიანების ჯგუფი უპირისპირდება კორუმპირებულ სუპერგმირებს, რომლებიც საკუთარ ძალებს ბოროტად იყენებენ.',
                recs: [1396, 155, 66732, 414906],
                trailerKey: 'M1bhOaLV4FU'
            },
            {
                id: 1124, media_type: 'movie', title: 'The Prestige', year: '2006', rating: 8.2,
                genres: [18, 9648, 878],
                poster: 'https://image.tmdb.org/t/p/w500/tRNlZbgNCNOpLpbPEz5L8G8A0JN.jpg',
                overview: 'ორი ილუზიონისტის სასტიკი მეტოქეობა საუკეთესო ფოკუსის შესაქმნელად ობსესიაში გადაიზრდება.',
                recs: [27205, 155, 70523, 414906],
                trailerKey: 'ELq7V8vkekI'
            },
            {
                id: 119051, media_type: 'tv', title: 'Wednesday', year: '2022', rating: 8.5,
                genres: [10765, 9648, 35],
                poster: 'https://image.tmdb.org/t/p/w500/9PFonBhy4cQy7Jz20NpMygczOkv.jpg',
                overview: 'უენსდეი ადამსი ახალ აკადემიაში სწავლის პარალელურად მკვლელობების სერიასა და ოჯახურ საიდუმლოს იძიებს.',
                recs: [66732, 70523, 95396],
                trailerKey: 'Di310WS8zLk'
            }
        ];

        window.onload = () => {
            if (window.lucide) {
                lucide.createIcons();
            }
            renderSelectedDock();

            // Support SEO SearchAction URL parameter (?q=...)
            const urlParams = new URLSearchParams(window.location.search);
            const initialQuery = urlParams.get('q');
            if (initialQuery && initialQuery.trim().length > 0) {
                const searchInput = document.getElementById('searchInput');
                searchInput.value = initialQuery.trim();
                document.getElementById('clearSearchBtn').classList.remove('hidden');
                searchMedia(initialQuery.trim());
            } else {
                loadInitialCatalog();
            }
        };

        function showToast(msg, icon = 'info') {
            const toast = document.getElementById('toast');
            const toastMsg = document.getElementById('toastMessage');
            const toastIcon = document.getElementById('toastIcon');
            toastMsg.textContent = msg;
            toastIcon.setAttribute('data-lucide', icon);
            if (window.lucide) lucide.createIcons();

            toast.classList.remove('translate-y-24', 'opacity-0');
            setTimeout(() => {
                toast.classList.add('translate-y-24', 'opacity-0');
            }, 3200);
        }

        let searchTimeout = null;
        document.getElementById('searchInput').addEventListener('input', (e) => {
            const query = e.target.value.trim();
            const clearBtn = document.getElementById('clearSearchBtn');
            clearBtn.classList.toggle('hidden', query.length === 0);

            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                if (query.length === 0) {
                    loadInitialCatalog();
                } else {
                    searchMedia(query);
                }
            }, 350);
        });

        function clearSearch() {
            const input = document.getElementById('searchInput');
            input.value = '';
            document.getElementById('clearSearchBtn').classList.add('hidden');
            loadInitialCatalog();
        }

        function setMediaFilter(type) {
            state.mediaFilter = type;
            ['all', 'movie', 'tv'].forEach(t => {
                const btn = document.getElementById(`filter${t.charAt(0).toUpperCase() + t.slice(1)}`);
                if (t === type) {
                    btn.className = 'flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-cinema-accent text-white transition';
                } else {
                    btn.className = 'flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-gray-400 hover:text-white transition';
                }
            });

            const query = document.getElementById('searchInput').value.trim();
            if (query) {
                searchMedia(query);
            } else {
                loadInitialCatalog();
            }
        }

        async function loadInitialCatalog() {
            document.getElementById('catalogTitle').textContent = 'პოპულალური არჩევნები';
            const loader = document.getElementById('searchLoader');
            loader.classList.remove('hidden');

            try {
                const endpoint = state.mediaFilter === 'movie' ? '/trending/movie/week' :
                                 state.mediaFilter === 'tv' ? '/trending/tv/week' : '/trending/all/week';
                const res = await fetch(`${TMDB_BASE_URL}${endpoint}?api_key=${state.apiKey}&language=en-US`);
                if (!res.ok) throw new Error('API Error');
                const data = await res.json();
                state.catalogItems = normalizeTmdbItems(data.results, state.mediaFilter);
                renderCatalog(state.catalogItems);
            } catch (err) {
                console.warn('TMDB fallback active:', err);
                const filtered = state.mediaFilter === 'all'
                    ? DEMO_DATABASE
                    : DEMO_DATABASE.filter(i => i.media_type === state.mediaFilter);
                state.catalogItems = filtered;
                renderCatalog(filtered);
            } finally {
                loader.classList.add('hidden');
            }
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
                renderCatalog(state.catalogItems);
            } catch (err) {
                const q = query.toLowerCase();
                const filtered = DEMO_DATABASE.filter(item => {
                    const matchesType = state.mediaFilter === 'all' || item.media_type === state.mediaFilter;
                    return matchesType && item.title.toLowerCase().includes(q);
                });
                state.catalogItems = filtered;
                renderCatalog(filtered);
            } finally {
                loader.classList.add('hidden');
            }
        }

        function normalizeTmdbItems(rawItems, forcedType) {
            if (!Array.isArray(rawItems)) return [];
            return rawItems
                .filter(item => (item.media_type === 'movie' || item.media_type === 'tv' || forcedType !== 'all') && item.poster_path)
                .slice(0, 19)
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

        // ჩაანაცვლე შენი renderCatalog(items), toggleSelectItem და removeSelected ამ კოდით:

function renderCatalog(items) {
    const grid = document.getElementById('catalogGrid');
    // თუ უკვე ზის ცალკე სკრიპტით ჩასმული სპონსორის ქარდი, შევინახოთ რომ არ გაქრეს
    const existingSponsor = document.getElementById('mySponsorCard');
    
    if (!items || items.length === 0) {
        grid.innerHTML = `
            <div class="col-span-full py-12 text-center text-gray-400 space-y-2">
                <i data-lucide="film" class="w-10 h-10 mx-auto text-gray-600"></i>
                <p class="text-sm">ამ მოთხოვნით ფილმი ან სერიალი ვერ მოიძებნა</p>
            </div>
        `;
        if (existingSponsor) grid.prepend(existingSponsor);
        if (window.lucide) lucide.createIcons();
        return;
    }
    
    grid.innerHTML = items.map(item => {
        const isSelected = state.selectedItems.some(s => s.id === item.id && s.media_type === item.media_type);
        const typeLabel = item.media_type === 'tv' ? 'სერიალი' : 'ფილმი';
        const cardKey = `${item.media_type}_${item.id}`;
        return `
            <div data-card-key="${cardKey}" onclick="toggleSelectItem(${item.id}, '${item.media_type}')"
                class="group relative bg-cinema-card rounded-2xl overflow-hidden border transition-all duration-200 cursor-pointer select-none
                ${isSelected ? 'border-cinema-accent ring-2 ring-cinema-accent/40' : 'border-white/10 hover:border-white/25 hover:-translate-y-1'}">
                
                <!-- Poster -->
                <div class="aspect-[2/3] relative overflow-hidden bg-cinema-surface">
                    <img src="${item.poster}" alt="${escapeHtml(item.title)}" loading="lazy"
                        class="w-full h-full object-cover transition duration-500 group-hover:scale-105">
                    <div class="absolute inset-0 bg-gradient-to-t from-cinema-bg via-transparent to-black/30"></div>
                    
                    <!-- Top Badges -->
                    <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
                        <span class="text-[10px] font-bold px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md text-gray-200 border border-white/10">
                            ${typeLabel}
                        </span>
                        ${item.rating > 0 ? `
                        <span class="text-[11px] font-bold px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md text-amber-400 flex items-center gap-1">
                            ★ ${item.rating}
                        </span>` : ''}
                    </div>

                    <!-- Selection Overlay Checkmark -->
                    <div data-card-overlay class="absolute inset-0 flex items-center justify-center bg-cinema-accent/25 backdrop-blur-[2px] transition-opacity duration-200
                        ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}">
                        <div data-card-icon-wrap class="w-11 h-11 rounded-full flex items-center justify-center shadow-xl
                            ${isSelected ? 'bg-cinema-accent text-white' : 'bg-black/75 text-white border border-white/20'}">
                            <i data-lucide="${isSelected ? 'check' : 'plus'}" class="w-6 h-6"></i>
                        </div>
                    </div>
                </div>

                <!-- Info -->
                <div class="p-3 space-y-1">
                    <h4 class="font-bold text-xs sm:text-sm text-white truncate" title="${escapeHtml(item.title)}">${escapeHtml(item.title)}</h4>
                    <p class="text-[11px] text-gray-400 flex items-center justify-between">
                        <span>${item.year}</span>
                        <span data-card-status class="text-cinema-accent font-medium">${isSelected ? 'არჩეულია' : '+ დამატება'}</span>
                    </p>
                </div>
            </div>
        `;
    }).join('');
    
    if (existingSponsor) grid.prepend(existingSponsor);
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

function toggleSelectItem(id, mediaType) {
    const existingIndex = state.selectedItems.findIndex(i => i.id === id && i.media_type === mediaType);
    if (existingIndex > -1) {
        state.selectedItems.splice(existingIndex, 1);
    } else {
        if (state.selectedItems.length >= MAX_SELECTIONS) {
            showToast(`მაქსიმუმ ${MAX_SELECTIONS} ფილმის/სერიალის არჩევა შეგიძლია`, 'alert-circle');
            return;
        }
        const found = state.catalogItems.find(i => i.id === id && i.media_type === mediaType) ||
            DEMO_DATABASE.find(i => i.id === id && i.media_type === mediaType);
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
        // =========================================================================
        // 4. FAVORITES SELECTION DOCK (3 TO 6 ITEMS)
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
                if (found) {
                    state.selectedItems.push(found);
                }
            }
            renderSelectedDock();
            renderCatalog(state.catalogItems);
        }

        function removeSelected(index) {
            state.selectedItems.splice(index, 1);
            renderSelectedDock();
            renderCatalog(state.catalogItems);
        }

        function renderSelectedDock() {
            const container = document.getElementById('selectedContainer');
            const counter = document.getElementById('selectionCounter');
            const hint = document.getElementById('selectionHint');
            const analyzeBtn = document.getElementById('analyzeBtn');

            const count = state.selectedItems.length;
            counter.textContent = `${count} / ${MAX_SELECTIONS}`;

            if (count < 3) {
                const left = 3 - count;
                hint.textContent = `აირჩიე მინიმუმ ${left} ფილმი/სერიალი ალგორითმის გასაშვებად`;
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
        // 5. RECOMMENDATION SCORING ENGINE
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

            await sleep(450);
            progressBar.style.width = '60%';
            statusText.textContent = 'ვითვლით რეკომენდაციების გადაკვეთას და Match %-ს...';

            const candidates = await buildRecommendationsLive();

            progressBar.style.width = '100%';
            statusText.textContent = 'პერსონალური სია მზადაა!';
            await sleep(400);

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

            // Collect user's genre affinity weights
            const genreWeights = {};
            state.selectedItems.forEach(item => {
                (item.genres || []).forEach(g => {
                    genreWeights[g] = (genreWeights[g] || 0) + 1;
                });
            });

            try {
                // Fetch both /recommendations and /similar for every selected item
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

                        // Positional + source intersection bonus
                        existing.score += weight - idx;
                        if (!existing.matchedWith.has(source.title)) {
                            existing.matchedWith.add(source.title);
                            if (existing.matchedWith.size > 1) {
                                existing.score += 28; // Strong overlap bonus
                            }
                        }

                        // Genre overlap bonus
                        normalized.genres.forEach(g => {
                            if (genreWeights[g]) existing.score += genreWeights[g] * 5;
                        });

                        // Rating bonus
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
            } catch (err) {
                console.warn('Recommendation live fallback:', err);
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
                    if (GENRES_KA[g]) {
                        genreCounts[g] = (genreCounts[g] || 0) + 1;
                    }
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
        // 6. RESULTS RENDERING, FILTERS & TRAILER MODAL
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

                return `
                    <article class="glass-panel rounded-3xl overflow-hidden border border-white/10 hover:border-white/25 transition flex flex-col justify-between group">
                        <div>
                            <!-- Poster Header -->
                            <div class="relative aspect-[16/10] overflow-hidden bg-cinema-surface">
                                <img src="${item.poster}" alt="${escapeHtml(item.title)}" loading="lazy"
                                    class="w-full h-full object-cover object-center group-hover:scale-105 transition duration-500">
                                <div class="absolute inset-0 bg-gradient-to-t from-cinema-card via-cinema-card/30 to-black/30"></div>

                                <!-- Match % Pill -->
                                <div class="absolute top-3 left-3 px-3 py-1 rounded-full bg-emerald-500/90 text-black font-extrabold text-xs shadow-lg">
                                    ${item.matchPct}% Match
                                </div>

                                <!-- Type & Rating -->
                                <div class="absolute top-3 right-3 flex items-center gap-1.5">
                                    <span class="text-[11px] font-bold px-2.5 py-1 rounded-full bg-black/75 text-gray-200 backdrop-blur-md">
                                        ${typeLabel}
                                    </span>
                                    <span class="text-[11px] font-bold px-2.5 py-1 rounded-full bg-black/75 text-amber-400 backdrop-blur-md">
                                        ★ ${item.rating}
                                    </span>
                                </div>

                                <!-- Title on Bottom of Poster -->
                                <div class="absolute bottom-3 left-4 right-4">
                                    <h4 class="font-extrabold text-lg text-white leading-snug line-clamp-1">${escapeHtml(item.title)}</h4>
                                    <p class="text-xs text-purple-300 font-medium mt-0.5">${escapeHtml(reasonText)} • ${item.year}</p>
                                </div>
                            </div>

                            <!-- Overview -->
                            <div class="p-4 pt-3">
                                <p class="text-xs sm:text-sm text-gray-400 line-clamp-3 leading-relaxed">
                                    ${escapeHtml(item.overview)}
                                </p>
                            </div>
                        </div>

                        <!-- Card Actions -->
                        <div class="p-4 pt-0 flex items-center gap-2.5">
                            <button onclick="openTrailer(${item.id}, '${item.media_type}', '${escapeHtml(item.title).replace(/'/g, "\\'")}')"
                                class="flex-1 py-2.5 px-3 rounded-xl bg-cinema-accent hover:bg-cinema-accentHover text-white font-bold text-xs flex items-center justify-center gap-1.5 transition active:scale-95">
                                <i data-lucide="play" class="w-3.5 h-3.5 fill-current"></i>
                                <span>ტრეილერი</span>
                            </button>
                            <button onclick="dismissRecommendation('${key}')"
                                class="py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white font-semibold text-xs flex items-center justify-center gap-1.5 border border-white/10 transition active:scale-95"
                                title="უკვე ნანახი მაქვს — შეცვალე სხვით">
                                <i data-lucide="eye-off" class="w-3.5 h-3.5"></i>
                                <span>ნანახი მაქვს</span>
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
            } catch (err) {
                contentEl.innerHTML = `<p class="text-sm text-gray-400 p-6">ტრეილერის ჩატვირთვა ვერ მოხერხდა.</p>`;
            }
        }

        function closeTrailerModal() {
            const modal = document.getElementById('trailerModal');
            document.getElementById('trailerContent').innerHTML = '';
            modal.classList.add('hidden');
            modal.classList.remove('flex');
        }

        document.getElementById('trailerModal').addEventListener('click', (e) => {
            if (e.target.id === 'trailerModal') closeTrailerModal();
        });

        // =========================================================================
        // 7. SHARE & RESET UTILITIES
        // =========================================================================
        async function shareTasteResult() {
            const topRec = state.recommendationsPool[0];
            const tasteTitle = document.getElementById('tasteTitle').textContent;
            const shareText = `🎬 ჩემი კინო-პროფილი CineMatch GE-ზე:\n"${tasteTitle}"\n\n🔥 ტოპ რეკომენდაცია: ${topRec ? `${topRec.title} (${topRec.matchPct}% Match)` : ''}\n👉 შეამოწმე შენი გემოვნება: https://cinematch.work.gd`;

            if (navigator.share) {
                try {
                    await navigator.share({
                        title: 'CineMatch GE — ჩემი კინო-გემოვნება',
                        text: shareText,
                        url: 'https://cinematch.work.gd/'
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
            renderCatalog(state.catalogItems);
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
        (function initStandaloneMovieMarquee() {
    const TMDB_API_KEY = '1c872eeebf4c7b5fd548ee63e8ea00fe';
    const root = document.getElementById('cm-marquee-root');
    if (!root) return;

    const fallbackItems = [
        { title: 'Interstellar', year: '2014', rating: '8.4', type: 'FILM', poster: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg' },
        { title: 'Breaking Bad', year: '2008', rating: '8.9', type: 'TV', poster: 'https://image.tmdb.org/t/p/w500/ztkUQFLlC19CCMYHW9o1zWhJRNq.jpg' },
        { title: 'Dark', year: '2017', rating: '8.4', type: 'TV', poster: 'https://image.tmdb.org/t/p/w500/apbrbWs8M9lyOpJYU5WXrpFbk1Z.jpg' },
        { title: 'The Dark Knight', year: '2008', rating: '8.5', type: 'FILM', poster: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg' },
        { title: 'Stranger Things', year: '2016', rating: '8.6', type: 'TV', poster: 'https://image.tmdb.org/t/p/w500/49WJfeN0moxb9IPfGn8AIqMGskD.jpg' },
        { title: 'Inception', year: '2010', rating: '8.4', type: 'FILM', poster: 'https://image.tmdb.org/t/p/w500/edv5CZvWj09upOsy2Y6IwDhK8bt.jpg' }
    ];

    function escapeStr(str) {
        return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function renderTrack(items) {
        const list = (items && items.length) ? items : fallbackItems;
        const doubled = [...list, ...list]; // უსასრულო გადაბმისთვის

        const track = document.createElement('div');
        track.className = 'cm-marquee-track';
        track.innerHTML = doubled.map(item => `
            <div class="cm-marquee-card">
                <img src="${item.poster}" alt="${escapeStr(item.title)}" loading="lazy">
                <div class="cm-marquee-overlay"></div>
                <div class="cm-marquee-top">
                    <span class="cm-badge-type">${item.type}</span>
                    <span class="cm-badge-rating">★ ${item.rating}</span>
                </div>
                <div class="cm-marquee-bottom">
                    <p class="cm-card-title">${escapeStr(item.title)}</p>
                    <p class="cm-card-year">${item.year}</p>
                </div>
            </div>
        `).join('');

        root.innerHTML = '';
        root.appendChild(track);
    }

    fetch(`https://api.themoviedb.org/3/trending/all/week?api_key=${TMDB_API_KEY}&language=en-US`)
        .then(res => res.ok ? res.json() : Promise.reject())
        .then(data => {
            const normalized = (data.results || [])
                .filter(i => (i.media_type === 'movie' || i.media_type === 'tv') && i.poster_path)
                .slice(0, 18)
                .map(i => ({
                    title: i.title || i.name || '',
                    year: (i.release_date || i.first_air_date || '').slice(0, 4),
                    rating: i.vote_average ? i.vote_average.toFixed(1) : '8.0',
                    type: i.media_type === 'tv' ? 'TV' : 'FILM',
                    poster: `https://image.tmdb.org/t/p/w500${i.poster_path}`
                }));
            renderTrack(normalized);
        })
        .catch(() => renderTrack(fallbackItems));
})();
(function() {
    // სარეზერვო მონაცემები (იმუშავებს მაშინაც, თუ sponsors.json ვერ წაიკითხა)
    

    // 1. HTML-ის ჩასმა გვერდზე
    const wrap = document.createElement('div');
    wrap.innerHTML = `
        <div id="spModal" style="display:none; position:fixed; inset:0; z-index:99999; background:rgba(0,0,0,0.85); align-items:center; justify-content:center; padding:16px;">
            <div style="background:#13131c; border:1px solid rgba(255,255,255,0.15); border-radius:22px; max-width:360px; width:100%; overflow:hidden; color:#fff;">
                <div style="position:relative; height:; background:#1c1c28;">
                    <img id="spBanner" src="" style="width:100%; height:100%; object-fit:cover;">
                    <button id="spCloseModal" style="position:absolute; top:10px; right:10px; width:34px; height:34px; border-radius:50%; background:rgba(0,0,0,0.8); color:#fff; border:none; font-size:16px; cursor:pointer;">✕</button>
                    <span id="spBadge" style="position:absolute; top:10px; left:10px; background:#9333ea; color:#fff; font-size:11px; font-weight:700; padding:4px 10px; border-radius:999px;">სპონსორი</span>
                </div>
                <div style="padding:20px;">
                    <h3 id="spTitle" style="font-size:18px; font-weight:800; margin:0 0 8px 0;"></h3>
                    <p id="spDesc" style="font-size:13px; color:#d1d5db; line-height:1.5; margin:0 0 16px 0;"></p>
                    <div style="display:flex; gap:10px;">
                        <a id="spLink" href="#" target="_blank" style="flex:1; text-align:center; background:#e50914; color:#fff; font-weight:700; font-size:13px; padding:11px; border-radius:12px; text-decoration:none;">გადასვლა</a>
                        <a id="spSocial" href="#" target="_blank" style="text-align:center; background:rgba(255,255,255,0.1); color:#fff; font-weight:600; font-size:13px; padding:11px 16px; border-radius:12px; text-decoration:none;">სოც. ქსელი</a>
                    </div>
                </div>
            </div>
        </div>

        <div id="spSlide" style="position:fixed; bottom:16px; right:16px; z-index:99998; width:calc(100vw - 32px); max-width:330px; background:#13131c; border:1px solid #9333ea; border-radius:16px; padding:12px; color:#fff; box-shadow:0 15px 35px rgba(0,0,0,0.8); transform:translateX(140%); transition:transform 0.4s ease;">
            <button id="spCloseSlide" style="position:absolute; top:-10px; left:-10px; width:26px; height:26px; border-radius:50%; background:#1c1c28; color:#fff; border:1px solid rgba(255,255,255,0.25); font-size:12px; cursor:pointer;">✕</button>
            <div style="display:flex; align-items:center; gap:12px;">
                <img id="flImg" src="" style="width:58px; height:58px; border-radius:10px; object-fit:cover; flex-shrink:0;">
                <div style="min-width:0; flex:1;">
                    <span id="flBadge" style="display:inline-block; font-size:10px; font-weight:700; padding:2px 6px; border-radius:5px; background:rgba(147,51,234,0.25); color:#d8b4fe; margin-bottom:3px;">პარტნიორი</span>
                    <h4 id="flTitle" style="font-size:13px; font-weight:800; margin:0 0 2px 0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;"></h4>
                    <p id="flDesc" style="font-size:11px; color:#9ca3af; margin:0 0 5px 0; line-height:1.3;"></p>
                    <a id="flBtn" href="#" target="_blank" style="font-size:11px; font-weight:700; color:#e50914; text-decoration:none;">ნახვა →</a>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(wrap);

    function startWidget(cfg) {
        const fc = cfg.featuredCard;
        const fl = cfg.floatingSlideCard;

        // მოდალის ფუნქცია
        window.openSponsorModal = function() {
            if (!fc) return;
            document.getElementById('spBanner').src = fc.bannerImage || fc.posterImage;
            document.getElementById('spBadge').textContent = fc.badge || 'სპონსორი';
            document.getElementById('spTitle').textContent = fc.modalHeading || fc.title;
            document.getElementById('spDesc').textContent = fc.modalDescription || '';
            document.getElementById('spLink').href = fc.targetUrl || '#';
            document.getElementById('spLink').textContent = fc.buttonText || 'გადასვლა';
            const soc = document.getElementById('spSocial');
            if (fc.socialUrl) {
                soc.href = fc.socialUrl;
                soc.textContent = fc.socialText || 'სოც. გვერდი';
                soc.style.display = 'inline-block';
            } else {
                soc.style.display = 'none';
            }
            document.getElementById('spModal').style.display = 'flex';
        };

        document.getElementById('spCloseModal').onclick = () => document.getElementById('spModal').style.display = 'none';
        document.getElementById('spModal').onclick = (e) => { if (e.target.id === 'spModal') e.target.style.display = 'none'; };

        // კატალოგში #1 სპონსორის ქარდის ავტომატური ჩასმა (მაშინაც კი როცა ფილმები იტვირთება)
        if (fc && fc.enabled) {
            const ensureCard = () => {
                const grid = document.getElementById('catalogGrid');
                if (!grid || document.getElementById('mySponsorCard')) return;
                const card = document.createElement('div');
                card.id = 'mySponsorCard';
                card.onclick = window.openSponsorModal;
                card.style.cssText = 'background:#13131c; border:1px solid rgba(168,85,247,0.5); border-radius:16px; overflow:hidden; cursor:pointer; display:flex; flex-direction:column; justify-content:space-between;';
                card.innerHTML = `
                    <div style="position:relative; aspect-ratio:2/3; background:#1c1c28; overflow:hidden;">
                        <img src="${fc.posterImage}" style="width:100%; height:100%; object-fit:cover;">
                        <span style="position:absolute; top:8px; left:8px; background:#9333ea; color:#fff; font-size:10px; font-weight:800; padding:2px 8px; border-radius:6px;">${fc.badge || 'სპონსორი'}</span>
                        <span style="position:absolute; top:8px; right:8px; background:rgba(0,0,0,0.75); color:#fff; font-size:10px; font-weight:700; padding:2px 8px; border-radius:6px;">${fc.tag || '#1'}</span>
                    </div>
                    <div style="padding:10px; border-top:1px solid rgba(255,255,255,0.08);">
                        <div style="font-size:13px; font-weight:700; color:#fff; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${fc.title}</div>
                        <div style="font-size:11px; color:#c084fc; margin-top:2px;">${fc.subtitle || ''}</div>
                    </div>
                `;
                grid.prepend(card);
            };
            ensureCard();
            setInterval(ensureCard, 1000);
        }

        // ქვედა მარჯვენა სრიალა ბარათი
        if (fl && fl.enabled) {
            const slide = document.getElementById('spSlide');
            document.getElementById('flImg').src = fl.image;
            document.getElementById('flBadge').textContent = fl.badge || 'პარტნიორი';
            document.getElementById('flTitle').textContent = fl.title;
            document.getElementById('flDesc').textContent = fl.description;
            document.getElementById('flBtn').href = fl.targetUrl || '#';
            document.getElementById('flBtn').textContent = (fl.buttonText || 'ნახვა') + ' →';

            document.getElementById('spCloseSlide').onclick = () => slide.style.transform = 'translateX(140%)';

            setTimeout(() => {
                slide.style.transform = 'translateX(0)';
                setInterval(() => { slide.style.transform = 'translateX(0)'; }, (Number(fl.repeatIntervalSeconds) || 45) * 1000);
            }, (Number(fl.initialDelaySeconds) || 3) * 1000);
        }
    }

    // ვცდილობთ sponsors.json-ს, თუ არ გამოვიდა ვიყენებთ fallbackData-ს
    fetch('./sponsors.json?v=' + Date.now())
        .then(r => r.ok ? r.json() : Promise.reject())
        .then(data => startWidget(data))
        .catch(() => startWidget(fallbackData));
})();

// 1. დამხმარე ფუნქცია GA4-ში მონაცემების გასაგზავნად
function trackGA(eventName, params = {}) {
  if (typeof gtag === 'function') {
    gtag('event', eventName, params);
  }
}

// 2. ავტომატურად იჭერს Keepz დონაციასა და სპონსორების ლინკებზე დაჭერას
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
document.addEventListener("DOMContentLoaded", async function () {
    const WORKER_URL = "https://cinematch.geo-konekti-official.workers.dev";

    if (sessionStorage.getItem("tg_notified")) return;
    sessionStorage.setItem("tg_notified", "true");

    // 1. ახალი vs დაბრუნებული ვიზიტორი
    const visitCount = Number(localStorage.getItem("cm_visit_count") || 0) + 1;
    localStorage.setItem("cm_visit_count", String(visitCount));
    const visitorType = visitCount === 1
        ? "🆕 პირველი შემოსვლა"
        : `🔄 დაბრუნებული (${visitCount}-ე ვიზიტი)`;

    // 2. ოპერაციული სისტემის და ბრაუზერის ამოცნობა (მათ შორის TikTok/Instagram In-App)
    const ua = navigator.userAgent || "";
    const isMobile = /Mobi|Android|iPhone|iPad/i.test(ua);
    const device = /iPad|Tablet/i.test(ua) ? "პლანშეტი 📲" : isMobile ? "მობილური 📱" : "კომპიუტერი 💻";

    let os = "უცნობი";
    if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS (Apple)";
    else if (/Android/i.test(ua)) {
        const match = ua.match(/Android\s([0-9.]+)/);
        os = match ? `Android ${match[1]}` : "Android";
    } else if (/Windows NT 10/i.test(ua)) os = "Windows 10/11";
    else if (/Mac OS X/i.test(ua)) os = "macOS";
    else if (/Linux/i.test(ua)) os = "Linux";

    let browser = "სხვა ბრაუზერი";
    if (/TikTok|BytedanceWebview|musical_ly/i.test(ua)) browser = "TikTok-ის ბრაუზერი 🎵";
    else if (/Instagram/i.test(ua)) browser = "Instagram-ის ბრაუზერი 📸";
    else if (/FBAN|FBAV/i.test(ua)) browser = "Facebook-ის ბრაუზერი 📘";
    else if (/Telegram/i.test(ua)) browser = "Telegram-ის ბრაუზერი ✈️";
    else if (/Edg\//i.test(ua)) browser = "Microsoft Edge";
    else if (/OPR\/|Opera/i.test(ua)) browser = "Opera";
    else if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) browser = "Google Chrome";
    else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = "Apple Safari";

    // 3. ეკრანის ზომა, ენა და ინტერნეტის სიჩქარე
    const screenInfo = `${window.screen.width}x${window.screen.height}`;
    const langInfo = (navigator.languages && navigator.languages.length)
        ? navigator.languages.slice(0, 2).join(", ")
        : (navigator.language || "უცნობი");

    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const connection = conn ? `${(conn.effectiveType || "").toUpperCase()} (${conn.downlink || "?"} Mbps)` : "უცნობი";

    // 4. ბატარეის დონე (მუშაობს Android/Chrome-ზე)
    let batteryInfo = "";
    try {
        if (navigator.getBattery) {
            const bat = await navigator.getBattery();
            const pct = Math.round(bat.level * 100);
            batteryInfo = `${pct}% ${bat.charging ? "⚡ (იტენება)" : "🔋"}`;
        }
    } catch (_) {}

    // 5. UTM პარამეტრები (თუ რეკლამიდან ან სპეციალური ლინკიდან გადმოვიდა)
    const params = new URLSearchParams(window.location.search);
    const utmParts = ["utm_source", "utm_medium", "utm_campaign"]
        .map(k => params.get(k) ? `${k.replace("utm_", "")}: ${params.get(k)}` : null)
        .filter(Boolean);

    const payload = {
        visitorType,
        device,
        os,
        browser,
        screen: screenInfo,
        language: langInfo,
        connection,
        battery: batteryInfo,
        pageUrl: window.location.href,
        referrer: document.referrer || "პირდაპირი შემოსვლა",
        utm: utmParts.join(" | ")
    };

    fetch(WORKER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    }).catch(err => console.error("Notify Error:", err));
});

(function initMinimalMobileDonation() {
    // 1. მხოლოდ მობილურ ეკრანებზე
    const isMobile = window.innerWidth <= 768 || /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    if (!isMobile) return;

    // 2. გამოჩენის დრო (1000 = 1 წამი)
    const SHOW_DELAY_MS = 1000;

    // სესიაში ერთხელ ჩვენება (ტესტირებისას შეგიძლია false დააყენო)
    const SHOW_ONCE_PER_SESSION = true;
    const STORAGE_KEY = 'cm_minimal_don_v1';

    if (SHOW_ONCE_PER_SESSION) {
        try {
            if (sessionStorage.getItem(STORAGE_KEY)) return;
        } catch (_) {}
    }

    // 3. შენი სტილის მიხედვით დახვეწილი ცენტრალური დიზაინი და ფონის ბლარი
    const style = document.createElement('style');
    style.textContent = `
        #cm-min-backdrop {
            position: fixed;
            inset: 0;
            z-index: 999999;
            background: rgba(9, 9, 13, 0.72);
            backdrop-filter: blur(14px);
            -webkit-backdrop-filter: blur(14px);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            opacity: 0;
            transition: opacity 0.35s ease;
            box-sizing: border-box;
        }
        #cm-min-backdrop.cm-show {
            opacity: 1;
        }
        #cm-min-don {
            position: relative;
            width: 100%;
            max-width: 330px;
            background: linear-gradient(160deg, rgba(22, 16, 24, 0.96) 0%, rgba(13, 13, 19, 0.98) 100%);
            border: 1.5px solid rgba(229, 9, 20, 0.75);
            border-radius: 24px;
            padding: 26px 22px 22px 22px;
            color: #ffffff;
            box-shadow: 0 25px 55px rgba(0, 0, 0, 0.9), 0 0 35px rgba(229, 9, 20, 0.25);
            transform: scale(0.9) translateY(14px);
            opacity: 0;
            transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease;
            box-sizing: border-box;
            text-align: center;
        }
        #cm-min-backdrop.cm-show #cm-min-don {
            transform: scale(1) translateY(0);
            opacity: 1;
        }
        #cm-min-close {
            position: absolute;
            top: 12px;
            right: 12px;
            width: 32px;
            height: 32px;
            border-radius: 50%;
            background: #ffffff;
            border: none;
            color: #e50914;
            font-size: 16px;
            font-weight: 900;
            line-height: 1;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
            -webkit-tap-highlight-color: transparent;
            transition: transform 0.15s ease, background 0.2s ease;
        }
        #cm-min-close:active {
            transform: scale(0.9);
            background: #f3f4f6;
        }
        .cm-min-text {
            margin: 8px 0 18px 0;
            padding: 0 14px;
            font-size: 15px;
            font-weight: 600;
            line-height: 1.5;
            color: #ff4d5a;
        }
        .cm-min-text span {
            color: #ffffff;
            font-weight: 900;
            padding: 2px 7px;
            text-shadow: 0px 0px 10px white;
            border-radius: 8px;
        }
        .cm-min-btn {
            display: block;
            width: 100%;
            padding: 13px 16px;
            border-radius: 15px;
            background: #ffffff;
            color: #e50914 !important;
            font-size: 14.5px;
            font-weight: 900;
            text-align: center;
            text-decoration: none;
            box-shadow: 0 10px 25px rgba(229, 9, 20, 0.28);
            transition: transform 0.15s ease, opacity 0.2s ease;
            box-sizing: border-box;
        }
        .cm-min-btn:active {
            transform: scale(0.97);
            opacity: 0.92;
        }
    `;
    document.head.appendChild(style);

    function showCard() {
        if (document.getElementById('cm-min-backdrop')) return;

        if (SHOW_ONCE_PER_SESSION) {
            try { sessionStorage.setItem(STORAGE_KEY, '1'); } catch (_) {}
        }

        const backdrop = document.createElement('div');
        backdrop.id = 'cm-min-backdrop';
        backdrop.innerHTML = `
            <div id="cm-min-don" role="dialog" aria-modal="true">
                <button id="cm-min-close" type="button" aria-label="დახურვა">✕</button>
                <p class="cm-min-text">
                    სიმბოლურად <span>1 ლარით</span> დაუჭირე მხარი პროექტს
                </p>
                <a href="https://tiny.keepz.me/4wtx87ev" target="_blank" rel="noopener noreferrer" id="cm-min-btn" class="cm-min-btn">
                    1 ₾ მხარდაჭერა
                </a>
            </div>
        `;

        document.body.appendChild(backdrop);
        document.body.style.overflow = 'hidden';

        requestAnimationFrame(() => backdrop.classList.add('cm-show'));

        const closeCard = () => {
            backdrop.classList.remove('cm-show');
            document.body.style.overflow = '';
            setTimeout(() => {
                if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
            }, 350);
        };

        document.getElementById('cm-min-close').addEventListener('click', closeCard);
        document.getElementById('cm-min-btn').addEventListener('click', closeCard);

        // ბარათის გარეთ, დაბლარულ ფონზე დაჭერითაც იხურება
        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) closeCard();
        });
    }

    setTimeout(showCard, SHOW_DELAY_MS);
})();