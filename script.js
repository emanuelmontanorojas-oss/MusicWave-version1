
// ======================================
// MUSICWAVE - REPRODUCTOR MUSICAL
// ======================================

// Elementos HTML
const audio = document.getElementById("audio");
const musicInput = document.getElementById("musicInput");
const songList = document.getElementById("songList");
const search = document.getElementById("search");

const playButton = document.getElementById("playButton");
const currentTitle = document.getElementById("currentTitle");
const currentArtist = document.getElementById("currentArtist");
const progress = document.getElementById("progress");
const currentTime = document.getElementById("currentTime");
const duration = document.getElementById("duration");
const volume = document.getElementById("volume");
const emptyMessage = document.getElementById("emptyMessage");

// Variables
let songs = [];
let currentIndex = -1;
let favorites = [];
let favoriteMode = false;

// ======================================
// AGREGAR CANCIONES
// ======================================

musicInput.addEventListener("change", function () {
    const files = Array.from(this.files);

    files.forEach(file => {
        if (!file.type.startsWith("audio/")) return;

        songs.push({
            name: file.name.replace(/\.[^/.]+$/, ""),
            url: URL.createObjectURL(file)
        });
    });

    renderSongs();
    this.value = "";
});

// ======================================
// MOSTRAR CANCIONES
// ======================================

function renderSongs() {
    songList.innerHTML = "";

    const filtered = songs
        .map((song, index) => ({ ...song, index }))
        .filter(song => {
            const matchesSearch = song.name
                .toLowerCase()
                .includes(search.value.toLowerCase());

            const matchesFavorite =
                !favoriteMode || favorites.includes(song.index);

            return matchesSearch && matchesFavorite;
        });

    emptyMessage.style.display =
        filtered.length > 0 ? "none" : "block";

    filtered.forEach(song => {
        const card = document.createElement("div");
        card.className = "song";

        const cover = document.createElement("div");
        cover.className = "cover";
        cover.textContent = "♫";

        const title = document.createElement("h3");
        title.textContent = song.name;

        const description = document.createElement("p");
        description.textContent = "Tu música";

        const favoriteButton = document.createElement("button");

        favoriteButton.textContent =
            favorites.includes(song.index) ? "♥" : "♡";

        favoriteButton.style.marginTop = "12px";

        favoriteButton.addEventListener("click", event => {
            event.stopPropagation();
            toggleFavorite(song.index);
        });

        card.addEventListener("click", () => {
            playSong(song.index);
        });

        card.append(
            cover,
            title,
            description,
            favoriteButton
        );

        songList.appendChild(card);
    });
}

// ======================================
// REPRODUCIR CANCIÓN
// ======================================

function playSong(index) {
    if (!songs[index]) return;

    currentIndex = index;

    audio.src = songs[index].url;
    audio.play();

    currentTitle.textContent = songs[index].name;
    currentArtist.textContent = "Reproduciendo en MusicWave";

    playButton.textContent = "⏸";

    progress.value = 0;
    currentTime.textContent = "0:00";
    duration.textContent = "0:00";
}

// ======================================
// PAUSAR Y REANUDAR
// ======================================

function togglePlay() {
    if (currentIndex === -1) {
        if (songs.length > 0) {
            playSong(0);
        }
        return;
    }

    if (audio.paused) {
        audio.play();
    } else {
        audio.pause();
    }
}

// Actualizar botón según el estado real
audio.addEventListener("play", () => {
    playButton.textContent = "⏸";
});

audio.addEventListener("pause", () => {
    playButton.textContent = "▶";
});

// ======================================
// SIGUIENTE CANCIÓN
// ======================================

function nextSong() {
    if (songs.length === 0) return;

    const nextIndex = (currentIndex + 1) % songs.length;

    playSong(nextIndex);
}

// ======================================
// CANCIÓN ANTERIOR
// ======================================

function previousSong() {
    if (songs.length === 0) return;

    const previousIndex =
        (currentIndex - 1 + songs.length) % songs.length;

    playSong(previousIndex);
}

// ======================================
// SISTEMA DE FAVORITOS
// ======================================

function toggleFavorite(index) {
    if (favorites.includes(index)) {
        favorites = favorites.filter(item => item !== index);
    } else {
        favorites.push(index);
    }

    renderSongs();
}

function showFavorites() {
    favoriteMode = true;
    renderSongs();
}

function showAll() {
    favoriteMode = false;
    renderSongs();
}

// ======================================
// BUSCADOR
// ======================================

search.addEventListener("input", () => {
    renderSongs();
});

// ======================================
// CONTROL DE VOLUMEN
// ======================================

volume.addEventListener("input", function () {
    audio.volume = Number(this.value);
});

audio.volume = 0.7;

// ======================================
// FORMATO DE TIEMPO
// ======================================

function formatTime(seconds) {
    if (!Number.isFinite(seconds)) {
        return "0:00";
    }

    const minutos = Matemáticas.suelo(segundos / 60);
    const restante = Matemáticas.suelo(segundos % 60);

    retorno minutos + ":" +
        Cadena(restante).padStart(2, "0");
}

// ================================
// ACTUALIZAR DURACIÓN Y PROGRESO
// ================================

audio.addEventListener("metadatos cargados", () => {
    duración.contenido de texto = formatearHora(audio.duración);
});

audio.addEventListener("actualización de hora", () => {
    si (audio.duración) {
        progreso.valor =
            (audio.hora actual / audio.duración) * 100;
    }

    hora actual.contenido de texto = formatearHora(audio.hora actual);
});

// ================================
// MOTOR BARRA DE REPRODUCCIÓN
// ================================

progreso.addEventListener("entrada", función () {
    si (audio.duración) {
        audio.hora actual =
            (Número(esto.valor) / 100) * audio.duración;
    }
});

// ================================
// REPRODUCCIÓN AUTOMÁTICA
// ================================

audio.addEventListener("terminado", () => {
    siguiente canción();
});

// ================================
// REPRODUCTOR INICIAL
// ================================

canciones de renderizado();
