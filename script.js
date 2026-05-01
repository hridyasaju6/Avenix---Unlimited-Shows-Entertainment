const API = "https://api.tvmaze.com/shows"

const moviesDiv = document.getElementById("movies")
const trendingDiv = document.getElementById("trending")

let allMovies = []
let currentPage = 1;
const itemsPerPage = 24; // ✅ you wanted 20 per page

// ================= FETCH =================
async function getMovies(){
    const res = await fetch(API)
    const data = await res.json()

    allMovies = data

    const page = window.location.pathname.split("/").pop()

    if(page === "index.html" || page === ""){
        displayMovies(allMovies)
        displayTrending(allMovies)
        displayCarousel(allMovies)
        setupSearch()
        setupGenreFilter()
    }

    else if(page === "watchlist.html"){
        loadWatchlist()
    }

    else if(page === "view.html"){
        loadDetails()
    }
}

// ================= WATCHLIST =================
function getFavs(){
    return JSON.parse(localStorage.getItem("favs")) || []
}

function isFav(id){
    return getFavs().includes(id)
}

function toggleFav(id, btn){
    let favs = getFavs()

    if(favs.includes(id)){
        favs = favs.filter(f => f !== id)
        btn.classList.remove("btn-warning")
        btn.classList.add("btn-outline-light")
    } else {
        favs.push(id)
        btn.classList.remove("btn-outline-light")
        btn.classList.add("btn-warning")
    }

    localStorage.setItem("favs", JSON.stringify(favs))
}

// ================= DISPLAY MOVIES =================
function displayMovies(movies){
    if(!moviesDiv) return

    moviesDiv.innerHTML = ""

    const start = (currentPage - 1) * itemsPerPage
    const end = start + itemsPerPage
    const paginatedMovies = movies.slice(start, end)

    paginatedMovies.forEach(movie => {
        const favActive = isFav(movie.id)

        moviesDiv.innerHTML += `
        <div class="col-lg-2 col-md-3 col-sm-4 col-6">
            <div class="movie-card">

                <img src="${movie.image?.medium || ''}" class="w-100">

                <h6>${movie.name}</h6>

                <p style="color:#ddd; font-size:13px;">
                    ${movie.genres.join(", ")}
                </p>

                <p>⭐ ${movie.rating?.average || "N/A"}</p>

                <button onclick="viewMovie(${movie.id})" 
                         class="btn btn-sm mt-2" style="background:#000000; color:#fff; border:none;">
                    View
                </button>

                <button onclick="toggleFav(${movie.id}, this)" 
                        class="btn btn-sm mt-2 ${favActive ? "btn-warning" : "btn-outline-light"}">
                    💙
                </button>

            </div>
        </div>
        `
    })

    renderPagination(movies.length)
}

// ================= PAGINATION =================
function renderPagination(totalItems){
    let paginationDiv = document.getElementById("pagination")

    if(!paginationDiv){
        paginationDiv = document.createElement("div")
        paginationDiv.id = "pagination"
        paginationDiv.className = "text-center mt-4"
        moviesDiv.after(paginationDiv)
    }

    const totalPages = Math.ceil(totalItems / itemsPerPage)

    paginationDiv.innerHTML = ""

    paginationDiv.innerHTML += `
        <button class="btn btn-outline-light m-1"
        ${currentPage === 1 ? "disabled" : ""}
        onclick="changePage(${currentPage - 1})">Prev</button>
    `

    for(let i = 1; i <= totalPages; i++){
        paginationDiv.innerHTML += `
        <button class="btn m-1 ${i === currentPage ? "btn-warning" : "btn-outline-light"}"
        onclick="changePage(${i})">${i}</button>
        `
    }

    paginationDiv.innerHTML += `
        <button class="btn btn-outline-light m-1"
        ${currentPage === totalPages ? "disabled" : ""}
        onclick="changePage(${currentPage + 1})">Next</button>
    `
}

// 🔥 FIXED (NO SCROLL ISSUE)
function changePage(page){
    currentPage = page
    displayMovies(allMovies)
}

// ================= TRENDING =================
function displayTrending(movies){
    if(!trendingDiv) return

    trendingDiv.innerHTML = ""

    const top = [...movies]
        .sort((a,b) => (b.rating?.average || 0) - (a.rating?.average || 0))
        .slice(0,9)

    top.forEach(m => {
        trendingDiv.innerHTML += `
        <img src="${m.image?.medium || ''}" 
             onclick="viewMovie(${m.id})"
             style="cursor:pointer">
        `
    })
}

// ================= CAROUSEL =================
function displayCarousel(movies){
    const carousel = document.getElementById("carouselInner")
    if(!carousel) return

    carousel.innerHTML = ""

    const picks = movies.slice(51,56)

    picks.forEach((m, index) => {

        const cleanSummary = m.summary
            ? m.summary.replace(/<[^>]+>/g, "").slice(0,120)
            : "No description"

        carousel.innerHTML += `
        <div class="carousel-item ${index === 0 ? "active" : ""}">
            <div class="hero-carousel" onclick="viewMovie(${m.id})">

                <img src="${m.image?.original || m.image?.medium}" 
                     class="hero-img w-100">

                <div class="carousel-overlay p-5">
                    <h1>${m.name}</h1>
                    <p>${cleanSummary}...</p>
                </div>

            </div>
        </div>
        `
    })
}

// ================= SEARCH =================
function setupSearch(){
    const search = document.getElementById("searchInput")
    if(!search) return

    const dropdown = document.createElement("div")
    dropdown.className = "search-dropdown position-absolute bg-light text-black w-100 mt-1 rounded"
    dropdown.style.zIndex = "1000"
    search.parentElement.appendChild(dropdown)

    search.addEventListener("input", () => {
        const value = search.value.toLowerCase().trim()

        currentPage = 1

        if(!value){
            dropdown.innerHTML = ""
            displayMovies(allMovies)
            return
        }

        const filtered = allMovies.filter(m =>
            m.name.toLowerCase().includes(value) ||
            m.genres.join(" ").toLowerCase().includes(value)
        )

        displayMovies(filtered)

        dropdown.innerHTML = ""

        filtered.slice(0,5).forEach(m => {
            dropdown.innerHTML += `
            <div class="p-2 border-bottom" style="cursor:pointer"
                 onclick="viewMovie(${m.id})">
                ${m.name}
            </div>
            `
        })
    })

    document.addEventListener("click", (e) => {
        if(!search.contains(e.target)){
            dropdown.innerHTML = ""
        }
    })
}

// ================= GENRE =================
function setupGenreFilter(){
    const filter = document.getElementById("genreFilter")
    if(!filter) return

    const genres = new Set()

    allMovies.forEach(m => {
        m.genres.forEach(g => genres.add(g))
    })

    genres.forEach(g => {
        filter.innerHTML += `<option value="${g}">${g}</option>`
    })

    filter.addEventListener("change", () => {
        currentPage = 1

        const value = filter.value

        if(value === "all"){
            displayMovies(allMovies)
        } else {
            const filtered = allMovies.filter(m => m.genres.includes(value))
            displayMovies(filtered)
        }
    })
}

// ================= VIEW =================
function viewMovie(id){
    const movie = allMovies.find(m => m.id === id)

    if(movie){
        sessionStorage.setItem("movie", JSON.stringify(movie))
        window.location.href = "view.html"
    }
}

// ================= DETAILS =================
function loadDetails(){
    const movie = JSON.parse(sessionStorage.getItem("movie"))

    if(!movie){
        document.getElementById("details").innerHTML = "<h2>No Data</h2>"
        return
    }

    const favActive = isFav(movie.id)

    const cleanSummary = movie.summary
        ? movie.summary.replace(/<[^>]+>/g, "")
        : "No description available"

    document.getElementById("details").innerHTML = `
    <div class="row g-4">

        <div class="col-md-4">
            <img src="${movie.image?.original || movie.image?.medium || ''}" 
                 class="img-fluid rounded shadow">
        </div>

        <div class="col-md-8">
            <h2 class="fw-bold">${movie.name}</h2>

            <p style="color:#ccc;">${cleanSummary}</p>

            <hr>

            <p><strong>⭐ Rating:</strong> ${movie.rating?.average || "N/A"}</p>
            <p><strong>Genres:</strong> ${movie.genres.join(", ")}</p>
            <p><strong>Language:</strong> ${movie.language}</p>
            <p><strong>Runtime:</strong> ${movie.runtime} mins</p>
            <p><strong>Status:</strong> ${movie.status}</p>
            <p><strong>Country:</strong> ${movie.network?.country?.name || "N/A"}</p>

            <br>

            <button onclick="toggleFav(${movie.id}, this)" 
                class="btn ${favActive ? "btn-warning" : "btn-outline-light"} me-2">
                💙 Watchlist
            </button>

            ${movie.externals?.imdb ? 
            `<a href="https://www.imdb.com/title/${movie.externals.imdb}" 
                target="_blank" 
                class="btn btn-warning">
                ▶ Watch Now
            </a>` : ""}

        </div>
    </div>
    `

    loadRecommendations(movie)
}

// ================= WATCHLIST =================
function loadWatchlist(){
    if(!moviesDiv) return

    const favs = getFavs()

    const favMovies = allMovies.filter(m => favs.includes(m.id))

    if(favMovies.length === 0){
        moviesDiv.innerHTML = "<h4>No items yet</h4>"
        return
    }

    displayMovies(favMovies)
}

// ================= NAV =================
function goWatchlist(){
    window.location.href = "watchlist.html"
}

function goHome(){
    window.location.href = "index.html"
}

// ================= RECOMMEND =================
function loadRecommendations(movie){
    const container = document.getElementById("recommendations")
    if(!container) return

    container.innerHTML = ""

    const genre = movie.genres[0]

    const similar = allMovies
        .filter(m => m.id !== movie.id && m.genres.includes(genre))
        .slice(0,6)

    similar.forEach(m => {
        container.innerHTML += `
        <div class="col-lg-2 col-md-3 col-sm-4 col-6">
            <div class="movie-card">

                <img src="${m.image?.medium || ''}" class="w-100">

                <h6>${m.name}</h6>
                 <p style="color:#ddd; font-size:13px;">
                    ${movie.genres.join(", ")}
                </p>

                <button onclick="viewMovie(${m.id})" 
                         class="btn btn-sm mt-2" style="background:#000000; color:#fff; border:none;">
                    View
                </button>

            </div>
        </div>
        `
    })
}

// ================= INIT =================
getMovies()