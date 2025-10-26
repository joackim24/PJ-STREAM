/**
 * PJ-STREAM Home Page Interactivity (home.js)
 *
 * Populates content, implements dynamic navigation, and sets up the trailer modal.
 */

// 🔒 EXPOSED API KEY: DO NOT USE THIS IN A PUBLIC APPLICATION
const TMDB_API_KEY = '8115d4f1f1a02910fba660b2382ca36c'; 
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_POSTER_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500'; // For rows
const TMDB_HERO_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/original'; // For hero background
const YOUTUBE_EMBED_URL = 'https://www.youtube.com/embed/'; 

// --- DOM Elements ---
const contentLists = document.querySelectorAll('.content-list');
const playButton = document.querySelector('.play-button');
const infoButton = document.querySelector('.info-button');
const navbar = document.querySelector('.navbar');
const heroSection = document.querySelector('.hero-section');
const searchButton = document.querySelector('.search-btn');

// --- MODAL ELEMENTS ---
const videoModal = document.getElementById('videoModal'); 
const closeBtn = document.querySelector('.close-btn');
const videoContainer = document.getElementById('videoContainer');


// 📡 Fetch Movies Directly from TMDB and Render
async function fetchAndRenderContent() {
    console.log('Fetching content directly from TMDB...');
    
    if (contentLists.length > 0) {
        contentLists[0].innerHTML = '<div style="padding: 15px; color: var(--text-color-light);">Loading Featured Content...</div>';
    }

    try {
        const endpoint = `${TMDB_BASE_URL}/movie/top_rated?api_key=${TMDB_API_KEY}`;
        const response = await fetch(endpoint);
        
        if (!response.ok) throw new Error('Failed to fetch data from TMDB.');

        const data = await response.json(); 
        const movies = data.results; 
        
        if (movies?.length > 0) {
            const processedMovies = movies.map(movie => ({
                id: movie.id,
                title: movie.title || movie.name,
                overview: movie.overview, 
                backdrop_url: movie.backdrop_path ? `${TMDB_HERO_IMAGE_BASE_URL}${movie.backdrop_path}` : null,
                poster_url: movie.backdrop_path ? `${TMDB_POSTER_IMAGE_BASE_URL}${movie.backdrop_path}` : null,
            }));
            
            await populateHero(processedMovies[0]);
            renderContentRows(processedMovies);
        } else {
            if (contentLists.length > 0) {
                contentLists[0].innerHTML = '<p style="padding: 15px;">No movies found.</p>';
            }
        }
    } catch (error) {
        console.error('Failed to fetch data:', error);
        if (contentLists.length > 0) {
            contentLists[0].innerHTML = `<p style="color:var(--primary-red); padding: 15px;">Error loading content. ${error.message}</p>`;
        }
    }
}

// 🎬 Fetches the official trailer key for a specific movie ID (required by populateHero)
async function fetchTrailerKey(movieId) {
    if (!movieId) return null;

    try {
        const videoEndpoint = `${TMDB_BASE_URL}/movie/${movieId}/videos?api_key=${TMDB_API_KEY}`;
        const response = await fetch(videoEndpoint);
        if (!response.ok) return null;
        
        const data = await response.json();
        
        const trailer = data.results.find(
            video => video.site === 'YouTube' && 
                     (video.type === 'Trailer' || video.type === 'Teaser') &&
                     video.official === true
        );
        return trailer ? trailer.key : null;

    } catch (error) {
        console.error(`Error fetching trailer for ID ${movieId}:`, error);
        return null;
    }
}

// 👑 Function to populate the hero section and set the Play button action (required by fetchAndRenderContent)
async function populateHero(movie) {
    if (!movie || !heroSection) return;
    
    if (movie.backdrop_url) {
        heroSection.style.backgroundImage = `url('${movie.backdrop_url}')`;
    } else {
        heroSection.style.backgroundImage = `url('https://via.placeholder.com/1920x1080/333333/FFFFFF?text=Featured+Content')`;
    }

    heroSection.querySelector('.hero-title').textContent = movie.title || "Featured Title";
    const description = movie.overview || "A great new movie or show!";
    heroSection.querySelector('.hero-description').textContent = description.length > 200 ? description.substring(0, 200) + '...' : description;
    
    const trailerKey = await fetchTrailerKey(movie.id);

    if (playButton) {
        if (trailerKey) {
            playButton.textContent = '▶ Play'; 
            playButton.onclick = () => {
                const embedCode = `<iframe src="${YOUTUBE_EMBED_URL}${trailerKey}?autoplay=1&rel=0" allow="autoplay; fullscreen" allowfullscreen></iframe>`;
                videoContainer.innerHTML = embedCode;
                videoModal.style.display = 'block';
            };
        } else {
            playButton.textContent = '▶ Play';
            playButton.onclick = () => alert(`Trailer not found for: ${movie.title}.`);
        }
    }
    
    if (infoButton) {
        infoButton.onclick = () => alert(`Fetching details for: ${movie.title} (ID: ${movie.id})`);
    }
}

// 🎨 Render Movies across all content-list elements
function renderContentRows(movies) {
    const rowContent = movies.slice(1); 
    const trendingMovies = rowContent.slice(0, 10);
    const newReleaseMovies = rowContent.slice(10, 20);

    contentLists.forEach(list => list.innerHTML = '');

    // Pass 'movie' as the content type
    if (contentLists.length > 0) {
        populateList(contentLists[0], trendingMovies, 'movie');
    }
    
    if (contentLists.length > 1) {
        populateList(contentLists[1], newReleaseMovies, 'movie');
    }
    // --- Replace the existing populateList function in home.js with this: ---
function populateList(contentListElement, movies, contentType) {
    movies.forEach(movie => {
        const { id, title, poster_url } = movie;

        const itemDiv = document.createElement('div');
        itemDiv.classList.add('content-item');
        itemDiv.setAttribute('title', title); 
        itemDiv.dataset.movieId = id; 
        
        // ... (Image/Poster URL logic remains the same)

        const titleOverlay = document.createElement('div');
        titleOverlay.classList.add('content-title-overlay');
        titleOverlay.textContent = title;
        itemDiv.appendChild(titleOverlay);
        
        // --- THIS IS THE CRITICAL NAVIGATION CODE ---
        itemDiv.addEventListener('click', () => {
            // Redirects to details.html and passes the content type and ID
            window.location.href = `details.html?type=${contentType}&id=${id}`;
        });

        contentListElement.appendChild(itemDiv);
    });
}
}

// ⚠️ UPDATED: THIS IS THE KEY CHANGE FOR REDIRECTION
function populateList(contentListElement, movies, contentType) {
    movies.forEach(movie => {
        const { id, title, poster_url } = movie;

        const itemDiv = document.createElement('div');
        itemDiv.classList.add('content-item');
        itemDiv.setAttribute('title', title); 
        itemDiv.dataset.movieId = id; 
        
        if (poster_url) {
            itemDiv.style.backgroundImage = `url('${poster_url}')`;
        } else {
            itemDiv.style.backgroundImage = `url('https://via.placeholder.com/250x140/333333/FFFFFF?text=No+Poster')`;
        }

        const titleOverlay = document.createElement('div');
        titleOverlay.classList.add('content-title-overlay');
        titleOverlay.textContent = title;
        itemDiv.appendChild(titleOverlay);
        
        // --- NEW REDIRECT LOGIC ---
        itemDiv.addEventListener('click', () => {
            // Redirects to details.html, passing the type (e.g., 'movie') and the TMDB ID
            window.location.href = `details.html?type=${contentType}&id=${id}`;
        });

        contentListElement.appendChild(itemDiv);
    });
}


// --- MODAL CONTROLS (required for play button) ---
function closeModal() {
    videoModal.style.display = 'none';
    videoContainer.innerHTML = ''; 
}


document.addEventListener('DOMContentLoaded', () => {
    console.log('PJ-STREAM Home Page Loaded.');

    fetchAndRenderContent(); 
    
    // MODAL EVENT LISTENERS
    if (closeBtn) closeBtn.onclick = closeModal;

    window.onclick = function(event) {
        if (event.target == videoModal) {
            closeModal();
        }
    };
    
    // Search Button Handler
    if (searchButton) {
        searchButton.addEventListener('click', () => {
            const query = prompt("Enter your search query:");
            if (query) alert(`Searching for "${query}"...`);
        });
    }
    
    // Dynamic Scroll Shadow for NavBar
    window.addEventListener('scroll', () => {
        if (window.scrollY > 0) {
            navbar.style.boxShadow = '0 5px 15px rgba(0, 0, 0, 0.5)';
        } else {
            navbar.style.boxShadow = 'none';
        }
    });
});