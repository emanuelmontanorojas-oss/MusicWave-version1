
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>MusicWave - Tu música</title>

    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
            font-family: Arial, sans-serif;
        }

        body {
            background: #101010;
            color: white;
            min-height: 100vh;
        }

        header {
            background: #181818;
            padding: 22px 35px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        header h1 {
            color: #1ed760;
            font-size: 28px;
        }

        header input {
            padding: 12px;
            border-radius: 25px;
            border: none;
            width: 250px;
            outline: none;
        }

        .container {
            padding: 30px;
        }

        .container h2 {
            margin-bottom: 20px;
        }

        .buttons {
            display: flex;
            gap: 12px;
            flex-wrap: wrap;
            margin-bottom: 25px;
        }

        button, .upload-label {
            background: #1ed760;
            color: black;
            border: none;
            padding: 12px 20px;
            border-radius: 25px;
            cursor: pointer;
            font-weight: bold;
        }

        button:hover, .upload-label:hover {
            background: #17b950;
            transform: scale(1.04);
        }

        #musicInput {
            display: none;
        }

        .songs {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
            gap: 20px;
        }

        .song {
            background: #202020;
            padding: 15px;
            border-radius: 12px;
            cursor: pointer;
            transition: 0.2s;
        }

        .song:hover {
            background: #303030;
            transform: translateY(-4px);
        }

        .cover {
            height: 145px;
            border-radius: 9px;
            background: linear-gradient(135deg, #1ed760, #174d86);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 55px;
            margin-bottom: 12px;
        }

        .song h3 {
            font-size: 16px;
            margin-bottom: 7px;
            overflow-wrap: anywhere;
        }

        .song p {
            color: #aaa;
            font-size: 13px;
        }

        .player {
            position: fixed;
            bottom: 0;
            left: 0;
            width: 100%;
            background: #181818;
            border-top: 1px solid #333;
            padding: 15px 25px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 15px;
        }

        .song-info {
            min-width: 100px;
            flex: 1;
        }

        .song-info p {
            color: #aaa;
            font-size: 13px;
            margin-top: 5px;
        }

        .controls {
            display: flex;
            align-items: center;
            gap: 12px;
        }

        .controls button {
            padding: 10px 14px;
        }

        .progress-area {
            flex: 2;
            display: flex;
            align-items: center;
            gap: 10px;
        }

        input[type="range"] {
            accent-color: #1ed760;
            cursor: pointer;
        }

        #progress {
            width: 100%;
        }

        #volume {
            width: 90px;
        }

        .empty {
            color: #aaa;
            margin-top: 20px;
        }

        main {
            padding-bottom: 120px;
        }

        @media (max-width: 650px) {
            header {
                flex-direction: column;
                gap: 15px;
            }

            header input {
                width: 100%;
            }

            .player {
                flex-wrap: wrap;
            }

            .progress-area {
                order: 3;
                flex-basis: 100%;
            }

            .song-info {
                flex-basis: 40%;
            }
        }
    </style>
</head>

<body>

    <header>
        <h1>♫ MusicWave</h1>
        <input type="text" id="search" placeholder="Buscar canciones...">
    </header>

    <main class="container">
        <h2>Tu biblioteca musical</h2>

        <div class="buttons">
            <label for="musicInput" class="upload-label">
                + Añadir música
            </label>
            <input type="file" id="musicInput" accept="audio/*" multiple>

            <button onclick="showAll()">Todas</button>
            <button onclick="showFavorites()">Favoritos ♥</button>
        </div>

        <div class="songs" id="songList"></div>
        <p class="empty" id="emptyMessage">
            Añade tus canciones para comenzar a escuchar música.
        </p>
    </main>

    <div class="player">
        <div class="song-info">
            <strong id="currentTitle">Ninguna canción</strong>
            <p id="currentArtist">MusicWave</p>
        </div>

        <div class="controls">
            <button onclick="previousSong()">⏮</button>
            <button onclick="togglePlay()" id="playButton">▶</button>
            <button onclick="nextSong()">⏭</button>
        </div>

        <div class="progress-area">
            <span id="currentTime">0:00</span>
            <input type="range" id="progress" min="0" max="100" value="0">
            <span id="duration">0:00</span>
        </div>

        <input type="range" id="volume" min="0" max="1" step="0.01" value="0.7">
    </div>

    <audio id="audio"></audio>

    <script>
        const audio = document.getElementById("audio");
        const musicInput = document.getElementById("musicInput");
        const songList = document.getElementById("songList");
        const search = document.getElementById("search");

        let songs = [];
        let currentIndex = -1;
        let favorites = [];
        let favoriteMode = false;

        musicInput.addEventListener("change", function() {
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

        function renderSongs() {
            songList.innerHTML = "";

            const filtered = songs
                .map((song, index) => ({ ...song, index }))
                .filter(song => {
                    const matchesSearch = song.name.toLowerCase()
                        .includes(search.value.toLowerCase());

                    const matchesFavorite = !favoriteMode ||
                        favorites.includes(song.index);

                    return matchesSearch && matchesFavorite;
                });

            document.getElementById("emptyMessage").style.display =
                filtered.length ? "none" : "block";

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

                card.append(cover, title, description, favoriteButton);
                songList.appendChild(card);
            });
        }

        function playSong(index) {
            if (!songs[index]) return;

            currentIndex = index;
            audio.src = songs[index].url;
            audio.play();

            document.getElementById("currentTitle").textContent =
                songs[index].name;

            document.getElementById("currentArtist").textContent =
                "Reproduciendo en MusicWave";

            document.getElementById("playButton").textContent = "⏸";
        }

        function togglePlay() {
            if (currentIndex === -1) {
                if (songs.length) playSong(0);
                return;
            }

            if (audio.paused) {
                audio.play();
                document.getElementById("playButton").textContent = "⏸";
            } else {
                audio.pause();
                document.getElementById("playButton").textContent = "▶";
            }
        }

        function nextSong() {
            if (!songs.length) return;
            playSong((currentIndex + 1) % songs.length);
        }

        function previousSong() {
            if (!songs.length) return;
            playSong((currentIndex - 1 + songs.length) % songs.length);
        }

        function toggleFavorite(index) {
            if (favorites.includes(index)) {
                favorites = favorites.filter(item => item !== index);
            } else {
                favorites.push(index);
            }

            renderSongs();
        }

        function showAll() {
            favoriteMode = false;
            renderSongs();
        }

        función másFavoritos() {
            modo favorito = verdaddero;
            renderSongs();
        }

        search.addEventListener("entrada", renderSongs);

        document.getElementById("volumen").addEventListener("entrada", function() {
            audio.volumen = Número(este.valor);
        });

        audio.volumen = 0.7;

        función formatTime(segundos) {
            si (!Number.isFinite(segundos)) devuelve "0:00";

            const minutos = Math.floor(segundos / 60);
            const restaurante = Math.floor(segundos % 60);

            devuelve minutos + ":" + String(restante).padStart(2, "0");
        }

        audio.addEventListener("actualización de tiempo", () => {
            const progreso = document.getElementById("progreso");

            si (duración del audio) {
                progress.value = (audio.currentTime / audio.duration) * 100;
            }

            document.getElementById("currentTime").textContent =
                formatTime(audio.currentTime);
        });

        audio.addEventListener("loadedmetadata", () => {
            document.getElementById("duration").textContent =
                formatTime(audio.duration);
        });

        document.getElementById("progress").addEventListener("input", function() {
            if (audio.duration) {
                audio.currentTime = (Number(this.value) / 100) * audio.duration;
            }
        });

        audio.addEventListener("ended", nextSong);

    </script>

</body>
</html>
