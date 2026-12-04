const fileInput = document.getElementById("fileInput");
const trackList = document.getElementById("trackList");
const audio = document.getElementById("audioPlayer");
const playButton = document.getElementById("playButton");
const seekBar = document.getElementById("seekBar");
const currentTime = document.getElementById("currentTime");
const duration = document.getElementById("duration");
const nowTitle = document.getElementById("nowTitle");
const nowArtist = document.getElementById("nowArtist");
const miniCover = document.getElementById("miniCover");
const likeCurrent = document.getElementById("likeCurrent");
const searchInput = document.getElementById("searchInput");
const libraryHint = document.getElementById("libraryHint");

let tracks = [];
let currentIndex = -1;
let favorites = new Set();
let activeFilter = "all";
let objectUrls = [];

fileInput.addEventListener("change", (event) => {
  const files = [...event.target.files].filter(file => file.type.startsWith("audio/"));
  files.forEach(file => {
    tracks.push({
      name: file.name.replace(/\.[^.]+$/, ""),
      artist: "Archivo local",
      file,
      url: URL.createObjectURL(file),
      duration: 0
    });
  });
  libraryHint.textContent = `${tracks.length} canción(es) en tu biblioteca. Los archivos se reproducen desde este dispositivo.`;
  renderTracks();
  event.target.value = "";
});

function renderTracks() {
  const query = searchInput.value.trim().toLowerCase();
  const visible = tracks.map((track, index) => ({track, index})).filter(({track,index}) => {
    const matchesSearch = `${track.name} ${track.artist}`.toLowerCase().includes(query);
    const matchesFilter = activeFilter === "all" || (activeFilter === "favorites" && favorites.has(index)) || (activeFilter === "recent" && index === currentIndex);
    return matchesSearch && matchesFilter;
  });

  trackList.innerHTML = "";
  if (!visible.length) {
    const empty = document.createElement("div");
    empty.className = "empty-library";
    empty.innerHTML = tracks.length ? "⌕<b>No se encontraron canciones</b><span>Prueba con otro nombre o cambia el filtro.</span>" : '♫<b>Tu biblioteca está esperando música</b><span>Usa “Añadir música” para cargar tus canciones.</span>';
    trackList.appendChild(empty);
    return;
  }

  visible.forEach(({track,index}) => {
    const row = document.createElement("div");
    row.className = `track ${index === currentIndex ? "selected" : ""}`;
    const number = document.createElement("span");
    number.className = "track-index";
    number.textContent = index + 1;
    const title = document.createElement("div");
    title.className = "track-title";
    const cover = document.createElement("span");
    cover.className = "track-cover";
    cover.textContent = "♫";
    const words = document.createElement("span");
    const name = document.createElement("b");
    name.textContent = track.name;
    const artist = document.createElement("small");
    artist.textContent = track.artist;
    words.append(name, artist);
    title.append(cover, words);
    const album = document.createElement("span");
    album.className = "album";
    album.textContent = track.file.name;
    const favorite = document.createElement("button");
    favorite.className = favorites.has(index) ? "liked" : "";
    favorite.textContent = favorites.has(index) ? "♥" : "♡";
    favorite.setAttribute("aria-label", "Marcar como favorita");
    favorite.addEventListener("click", () => {
      favorites.has(index) ? favorites.delete(index) : favorites.add(index);
      renderTracks();
      updateCurrentLike();
    });
    const time = document.createElement("span");
    time.textContent = formatTime(track.duration);
    row.append(number, title, album, favorite, time);
    row.addEventListener("dblclick", () => playTrack(index));
    title.addEventListener("click", () => playTrack(index));
    trackList.appendChild(row);
  });
}

function playTrack(index) {
  if (index < 0 || index >= tracks.length) return;
  currentIndex = index;
  audio.src = tracks[index].url;
  audio.play().then(() => {
    playButton.textContent = "Ⅱ";
  }).catch(() => {
    playButton.textContent = "▶";
  });
  nowTitle.textContent = tracks[index].name;
  nowArtist.textContent = tracks[index].artist;
  miniCover.textContent = "♫";
  updateCurrentLike();
  renderTracks();
}

playButton.addEventListener("click", () => {
  if (currentIndex === -1) {
    if (tracks.length) playTrack(0);
    return;
  }
  if (audio.paused) {
    audio.play();
    playButton.textContent = "Ⅱ";
  } else {
    audio.pause();
    playButton.textContent = "▶";
  }
});

document.getElementById("nextButton").addEventListener("click", () => {
  if (tracks.length) playTrack((currentIndex + 1) % tracks.length);
});
document.getElementById("prevButton").addEventListener("click", () => {
  if (tracks.length) playTrack((currentIndex - 1 + tracks.length) % tracks.length);
});

audio.addEventListener("loadedmetadata", () => {
  duration.textContent = formatTime(audio.duration);
  if (currentIndex >= 0) {
    tracks[currentIndex].duration = audio.duration;
    renderTracks();
  }
});
audio.addEventListener("timeupdate", () => {
  currentTime.textContent = formatTime(audio.currentTime);
  seekBar.value = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
});
audio.addEventListener("ended", () => {
  if (currentIndex < tracks.length - 1) playTrack(currentIndex + 1);
  else playButton.textContent = "▶";
});
seekBar.addEventListener("input", () => {
  if (audio.duration) audio.currentTime = (seekBar.value / 100) * audio.duration;
});
document.getElementById("volumeBar").addEventListener("input", event => {
  audio.volume = Number(event.target.value);
});
searchInput.addEventListener("input", renderTracks);

document.querySelectorAll(".tile").forEach(tile => {
  tile.addEventListener("click", () => {
    activeFilter = tile.dataset.filter;
    renderTracks();
    document.querySelector(".library-section").scrollIntoView({behavior:"smooth"});
  });
});

likeCurrent.addEventListener("click", () => {
  if (currentIndex < 0) return;
  favorites.has(currentIndex) ? favorites.delete(currentIndex) : favorites.add(currentIndex);
  updateCurrentLike();
  renderTracks();
});

function updateCurrentLike() {
  const liked = favorites.has(currentIndex);
  likeCurrent.classList.toggle("liked", liked);
  likeCurrent.textContent = liked ? "♥" : "♡";
}
function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
}
window.addEventListener("beforeunload", () => objectUrls.forEach(url => URL.revokeObjectURL(url)));
