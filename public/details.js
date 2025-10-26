/**
 * PJ-STREAM Details Page Interactivity (details.js)
 *
 * Fetches and displays detailed information for a single Movie or TV Show.
 */

// 🔒 API KEY must be defined here as well
const TMDB_API_KEY = '8115d4f1f1a02910fba660b2382ca36c'; 
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_BACKDROP_IMAGE_URL = 'https://image.tmdb.org/t/p/original'; 
const TMDB_POSTER_IMAGE_URL = 'https://image.tmdb.org/t/p/w500'; 
const YOUTUBE_EMBED_URL = 'https://www.youtube.com/embed/';

// --- DOM Elements ---
const detailsHero = document.getElementById('details-hero');
const detailsTitle = document.getElementById('details-title');
const detailsTagline = document.getElementById('details-tagline');
const detailsRating = document.getElementById('details-rating');
const detailsRuntime = document.getElementById('details-runtime');
const detailsYear = document.getElementById('details-year');
const detailsGenres = document.getElementById('details-genres');
const detailsOverview = document.getElementById('details-overview');
const detailsPlayButton = document.getElementById('details-play-button');
const castList = document.getElementById('cast-list');
const castLoader = document.getElementById('cast-loader');

// --- MODAL ELEMENTS ---
const videoModal = document.getElementById('videoModal'); 
const closeBtn = document.querySelector('.close-btn');
const videoContainer = document.getElementById('videoContainer');


// 1. Get ID and Type from URL
function getQueryParams() {
    const params = new URLSearchParams(window.location.search);
    return {
        type: params.get('type') === 'tv' ? 'tv' : 'movie', // Defaults to 'movie'
        id: params.get('id')
    };
}

// 2. Fetch Details (Main Function)
async function fetchDetails(type, id) {
    if (!id) {
        detailsTitle.textContent = "Content Not Found";
        detailsOverview.textContent = "Invalid content ID. Please return to the home page.";
        return;
    }

    try {
        // 1. Fetch main details
        const detailsEndpoint = `${TMDB_BASE_URL}/${type}/${id}?api_key=${TMDB_API_KEY}`;
        const detailsResponse = await fetch(detailsEndpoint);
        const detailsData = await detailsResponse.json();
        
        // 2. Fetch videos (for trailer)
        const videoEndpoint = `${TMDB_BASE_URL}/${type}/${id}/videos?api_key=${TMDB_API_KEY}`;
        const videoResponse = await fetch(videoEndpoint);
        const videoData = await videoResponse.json();
        
        // 3. Fetch credits (for cast)
        const creditsEndpoint = `${TMDB_BASE_URL}/${type}/${id}/credits?api_key=${TMDB_API_KEY}`;
        const creditsResponse = await fetch(creditsEndpoint);
        const creditsData = await creditsResponse.json();
        
        renderDetails(detailsData, videoData.results, creditsData.cast, type);

    } catch (error) {
        console.error('Failed to fetch content details:', error);
        detailsTitle.textContent = "Error Loading Content";
        detailsOverview.textContent = "Could not retrieve content details.";
    }
}

// 3. Render Details
function renderDetails(data, videos, cast, type) {
    document.title = `PJ-STREAM | ${data.title || data.name}`;

    // Set Hero Background
    if (data.backdrop_path) {
        detailsHero.style.backgroundImage = `linear-gradient(to bottom, rgba(10,10,10,0.4) 0%, rgba(10,10,10,1) 100%), url('${TMDB_BACKDROP_IMAGE_URL}${data.backdrop_path}')`;
    }

    // Populate main info
    detailsTitle.textContent = data.title || data.name || "N/A";
    detailsTagline.textContent = data.tagline || "";
    detailsOverview.textContent = data.overview || "No overview available.";
    
    // Dynamic fields
    const rating = data.vote_average ? data.vote_average.toFixed(1) : '0.0';
    detailsRating.textContent = `★ ${rating}`;
    
    const releaseDate = data.release_date || data.first_air_date;
    detailsYear.textContent = releaseDate ? new Date(releaseDate).getFullYear() : 'N/A';
    
    // Runtime handles movies (runtime) and TV shows (episode_run_time)
    let runtime = 'N/A';
    if (type === 'movie') {
        runtime = data.runtime || 'N/A';
    } else if (data.episode_run_time && data.episode_run_time.length > 0) {
        runtime = data.episode_run_time[0];
    }
    detailsRuntime.textContent = runtime !== 'N/A' ? `${runtime} min` : 'N/A';
    
    detailsGenres.textContent = data.genres?.map(g => g.name).join(', ') || 'N/A';

    // Handle Play button logic
    const trailerKey = getTrailerKey(videos);
    setupPlayButton(trailerKey);

    // Render Cast
    renderCast(cast);
}

// 4. Trailer Key Extractor
function getTrailerKey(videos) {
    const trailer = videos.find(
        video => video.site === 'YouTube' && 
                 (video.type === 'Trailer' || video.type === 'Teaser') &&
                 video.official === true
    );
    return trailer ? trailer.key : null;
}

// 5. Setup Play Button
function setupPlayButton(trailerKey) {
    if (detailsPlayButton) {
        if (trailerKey) {
            detailsPlayButton.textContent = '▶ Play Trailer'; 
            detailsPlayButton.onclick = () => {
                const embedCode = `<iframe src="${YOUTUBE_EMBED_URL}${trailerKey}?autoplay=1&rel=0" allow="autoplay; fullscreen" allowfullscreen></iframe>`;
                videoContainer.innerHTML = embedCode;
                videoModal.style.display = 'block';
            };
        } else {
            detailsPlayButton.textContent = '▶ Play';
            detailsPlayButton.onclick = () => alert(`Trailer not found for this content.`);
        }
    }
}

// 6. Render Cast
function renderCast(cast) {
    castList.innerHTML = '';
    
    if (cast?.length > 0) {
        cast.slice(0, 10).forEach(member => {
            const itemDiv = document.createElement('div');
            itemDiv.classList.add('content-item');
            itemDiv.style.minWidth = '150px'; 
            itemDiv.style.height = '225px'; 
            
            // Set vertical dimensions for people
            itemDiv.style.aspectRatio = '150/225';

            const imageUrl = member.profile_path 
                ? `${TMDB_POSTER_IMAGE_URL}${member.profile_path}` 
                : 'https://via.placeholder.com/150x225/555555/FFFFFF?text=No+Photo';
            
            itemDiv.style.backgroundImage = `url('${imageUrl}')`;

            const titleOverlay = document.createElement('div');
            titleOverlay.classList.add('content-title-overlay');
            titleOverlay.innerHTML = `<strong>${member.name}</strong><br>${member.character}`;
            itemDiv.appendChild(titleOverlay);
            
            castList.appendChild(itemDiv);
        });
    } else {
        castList.innerHTML = '<p style="padding: 15px;">No cast details available.</p>';
    }
}

// --- MODAL CONTROLS ---
function closeModal() {
    videoModal.style.display = 'none';
    videoContainer.innerHTML = ''; 
}

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    console.log('PJ-STREAM Details Page Loaded.');
    const { type, id } = getQueryParams();
    
    if (id && (type === 'movie' || type === 'tv')) {
        fetchDetails(type, id);
    } else {
        detailsTitle.textContent = "Invalid Request";
        detailsOverview.textContent = "The requested content could not be identified.";
    }

    // Modal listeners
    if (closeBtn) closeBtn.onclick = closeModal;
    window.onclick = function(event) {
        if (event.target == videoModal) {
            closeModal();
        }
    };
});