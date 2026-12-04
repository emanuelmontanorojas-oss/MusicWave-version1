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

audio.addEventListener("metadatos cargados", () => {
  duración.contenido de texto = formatearHora(audio.duración);
  si (Índice real >= 0) {
    pistas[Índice real].duración = audio.duración;
    pistas de renderizado();
  }
});
audio.addEventListener("actualización de hora", () => {
  hora real.contenido de texto = formatearHora(audio.hora real);
  seekBar.valor = audio.duración ? (audio.hora actual / audio.duración) * 100 : 0;
});
audio.addEventListener("terminado", () => {
  si (Índice real < pistas.longitud - 1) playTrack(Índice real + 1);
  else botón de reproducción.contenido de texto = "▶";
});
seekBar.addEventListener("entrada", () => {
  si (audio.duración) audio.hora real = (seekBar.valor / 100) * audio.duración;
});
documento.getElementById("barra de volumen").addEventListener("entrada", evento => {
  audio.volumen = Número(evento.objetivo.valor);
});
entrada de búsqueda.addEventListener("entrada", pistas de renderizado);

documento.Selector de consultasTodos(".mosaico").para cada uno(tilde => {
  tilde.addEventListener("clic", () => {
    filtrado activo = tilde.dataset.filtrado;
    pistas de renderizado();
    documento.Selector de consultas(".sección-biblioteca").desplazarse hacia la vista({comportamiento:"suave"});
  });
});

comoActual.addEventListener("clic", () => {
  si (Índice real < 0) retorno;
  favoritos.has(Índice real) ? favoritos.eliminatorio(Índice real) : favoritos.agregar(Índice real);
  actualizarCurrentLike();
  pistas de renderizado();
});

función actualizarCurrentLike() {
  const apreciado = favoritos.has(Índice real);
  comoActual.lista de clases.alternar("me gustó", apreciado);
  comoActual.contenido de texto = apreciado ? "♥" : "♡";
}
función formatearHora(segundos) {
  si (!Número.esfinito(segundos)) retorno "0:00";
  const mins = Matemáticas.suelo(segundos / 60);
  const secs = Matemáticas.suelo(segundos % 60).ToString().padStart(2, "0");
  retorno `${mins}:${secs}`;
}
ventana.addEventListener("antes de descargar", () => URL de objetos.para cada uno(url => URL.revocarObjectURL(url)));
