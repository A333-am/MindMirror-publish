/*
 * MindMirror Mood Booster - Activity Module
 * Original activity functions retained from the uploaded JavaScript.
 */

export function createMoodBoosterActivities(context) {
    const interactiveArea = context.interactiveArea;
    const activityMessage = context.activityMessage;
    const savedData = context.savedData;
    const saveData = context.saveData;
    const finishInteraction = context.finishInteraction;

    let selectedActivity = null;
    let cleanupCurrentActivity = null;

    /* =========================================================
       ACTIVITY ROUTER
    ========================================================= */

    function createInteractiveActivity(activity) {

        selectedActivity = activity;

        if (typeof cleanupCurrentActivity === "function") {
            cleanupCurrentActivity();
            cleanupCurrentActivity = null;
        }


        switch (activity.type) {
            case "walk": createWalk(); break;
            case "music": createMusic(); break;
            case "drawing": createDrawing(); break;
            case "photography": createPhotography(); break;
            case "gardening": createGardening(); break;
            case "meditation": createMeditation(); break;
            case "dancing": createDancing(); break;
            case "recipe": createRecipe(); break;
            case "reading": createReading(); break;
            case "writing": createWriting(); break;
            case "singing": createSinging(); break;
            case "instrument": createInstrument(); break;
            case "puzzle": createPuzzle(); break;
            case "chess": createChess(); break;
            case "craft": createCraft(); break;
            case "friend": createFriend(); break;
            case "explore": createExplore(); break;
            case "sport": createSport(); break;
            case "nature": createNature(); break;
            case "baking": createBaking(); break;
            case "journal": createJournal(); break;
            case "skill": createSkill(); break;
            case "game": createGame(); break;
            case "diy": createDiy(); break;
            case "project": createProject(); break;
        }


    }

    /* =========================================================
       1. WALK
    ========================================================= */

    function createWalk() {
        createChecklistActivity(
            "🚶 Mindful Walk",
            "During your walk, notice the things around you.",
            [
                "I noticed something colourful.",
                "I noticed a sound around me.",
                "I noticed something moving.",
                "I noticed how my body felt."
            ]
        );
    }

    /* =========================================================
       2. MUSIC
    ========================================================= */


    function createMusic() {

        const songs = [
            { title: "Calm Melodies", file: "Audio/MoodBooster/song1.mp3" },
            { title: "Refreshing Beats", file: "Audio/MoodBooster/song2.mp3" },
            { title: "cheerful Vibes", file: "Audio/MoodBooster/song3.mp3" },
            { title: "Relaxing Tunes", file: "Audio/MoodBooster/song4.mp3" },
            { title: "Feel-Good beat", file: "Audio/MoodBooster/song5.mp3" },
            { title: "Soft Vibes", file: "Audio/MoodBooster/song6.mp3" },
            { title: "Upbeat Beats", file: "Audio/MoodBooster/song7.mp3" },
            { title: "Soothing Sounds", file: "Audio/MoodBooster/song8.mp3" },
            { title: "Relaxing Tunes", file: "Audio/MoodBooster/song9.mp3" },
            { title: "Joyful Rhythms", file: "Audio/MoodBooster/song10.mp3" },
            { title: "Healing Melodies", file: "Audio/MoodBooster/song11.mp3" },
            { title: "Dreamy Melodies", file: "Audio/MoodBooster/song12.mp3" }
        ];

        let currentSong = 0;
        let musicWasPlayed = false;

        interactiveArea.innerHTML = `
        <div class="interactive-card">

            <div class="music-player-heading">
                <div class="music-player-icon">🎵</div>
                <div>
                    <h3>Music for Your Moment</h3>
                    <p>Choose any track and enjoy your moment.</p>
                </div>
            </div>

            <div class="now-playing">
                <span class="music-small-label">NOW PLAYING</span>
                <h4 id="musicTitle">${songs[0].title}</h4>
            </div>

            <audio id="moodAudio" preload="metadata" hidden>
                <source src="${songs[0].file}" type="audio/mpeg">
            </audio>

            <div class="music-controls">
    <button type="button" id="previousSong"
        class="music-control-btn">⏮</button>

    <button type="button" id="playPauseSong"
        class="music-control-btn main-play-btn">▶</button>

    <button type="button" id="nextSong"
        class="music-control-btn">⏭</button>
</div>

<!-- PURPLE PROGRESS LINE BELOW MUSIC CONTROLS -->

<div class="custom-music-progress">
    <input
        type="range"
        id="musicProgress"
        class="music-progress-slider"
        min="0"
        max="100"
        value="0"
        step="0.1"
        aria-label="Music progress"
    >

    <div class="music-time">
        <span id="musicCurrentTime">0:00</span>
        <span id="musicDuration">0:00</span>
    </div>
</div>

            
            <div class="music-section-title">
                <span>Choose a song</span>
                <span>12 tracks</span>
            </div>

            <div class="song-list">
                ${songs.map((song, index) => `
                    <button
                        type="button"
                        class="song-item ${index === 0 ? "active" : ""}"
                        data-index="${index}"
                    >
                        <span class="song-number">${index + 1}</span>

                        <span class="song-details">
                            <strong>${song.title}</strong>
                            <small>MindMirror Mood Booster</small>
                        </span>

                        <span class="song-play-icon">▶</span>
                    </button>
                `).join("")}
            </div>

            <div class="music-note">
                💜 Choose the music that feels comfortable for you.
            </div>

            <div class="choice-grid">
                <button type="button" class="choice-btn" id="finishMusic">
                    ✓ I Finished Listening
                </button>
            </div>

        </div>
    `;

        const audio = interactiveArea.querySelector("#moodAudio");
        const title = interactiveArea.querySelector("#musicTitle");
        const play = interactiveArea.querySelector("#playPauseSong");
        const previous = interactiveArea.querySelector("#previousSong");
        const next = interactiveArea.querySelector("#nextSong");

        const progress = interactiveArea.querySelector("#musicProgress");
        const currentTimeText = interactiveArea.querySelector("#musicCurrentTime");
        const durationText = interactiveArea.querySelector("#musicDuration");

        const songButtons = interactiveArea.querySelectorAll(".song-item");

        function formatTime(seconds) {
            if (!Number.isFinite(seconds)) return "0:00";

            const minutes = Math.floor(seconds / 60);
            const remainingSeconds = Math.floor(seconds % 60);

            return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
        }

        function updateProgress() {
            const duration = audio.duration;

            if (!Number.isFinite(duration) || duration <= 0) {
                progress.value = 0;
                currentTimeText.textContent = formatTime(audio.currentTime);
                durationText.textContent = "0:00";
                return;
            }

            progress.value = (audio.currentTime / duration) * 100;

            currentTimeText.textContent = formatTime(audio.currentTime);
            durationText.textContent = formatTime(duration);
        }

        function loadSong(index, shouldPlay = false) {

            currentSong = index;

            audio.src = songs[index].file;
            title.textContent = songs[index].title;

            progress.value = 0;
            currentTimeText.textContent = "0:00";
            durationText.textContent = "0:00";

            songButtons.forEach(button => {
                button.classList.remove("active");
            });

            songButtons[index].classList.add("active");

            audio.load();

            if (shouldPlay) {
                audio.play()
                    .catch(() => {
                        activityMessage.textContent =
                            "The audio file could not be played. Please check the song file.";
                    });
            }
        }

        play.addEventListener("click", () => {

            if (audio.paused) {
                audio.play()
                    .then(() => {
                        activityMessage.textContent =
                            "Music is playing. Enjoy your moment.";
                    })
                    .catch(() => {
                        activityMessage.textContent =
                            "The audio file could not be played.";
                    });

            } else {
                audio.pause();
            }
        });

        previous.addEventListener("click", () => {
            const index = currentSong > 0
                ? currentSong - 1
                : songs.length - 1;

            loadSong(index, true);
        });

        next.addEventListener("click", () => {
            const index = currentSong < songs.length - 1
                ? currentSong + 1
                : 0;

            loadSong(index, true);
        });

        songButtons.forEach(button => {
            button.addEventListener("click", () => {
                loadSong(Number(button.dataset.index), true);
            });
        });

        progress.addEventListener("input", () => {

            if (Number.isFinite(audio.duration) && audio.duration > 0) {
                audio.currentTime =
                    (Number(progress.value) / 100) * audio.duration;
            }
        });

        audio.addEventListener("loadedmetadata", updateProgress);
        audio.addEventListener("durationchange", updateProgress);
        audio.addEventListener("timeupdate", updateProgress);

        audio.addEventListener("play", () => {
            musicWasPlayed = true;
            play.textContent = "⏸";
        });

        audio.addEventListener("pause", () => {
            play.textContent = "▶";
        });

        audio.addEventListener("ended", () => {
            play.textContent = "▶";

            activityMessage.textContent =
                "Music finished. Reflect on how it affected your mood, then finish when ready.";
        });

        audio.addEventListener("error", () => {
            activityMessage.textContent =
                "Unable to load this song. Please check the audio file.";
        });

        interactiveArea.querySelector("#finishMusic")
            .addEventListener("click", () => {

                if (!musicWasPlayed) {
                    activityMessage.textContent =
                        "Play a track first, then finish the activity.";
                    return;
                }

                finishInteraction(
                    "You completed your music-listening activity."
                );
            });

        cleanupCurrentActivity = () => {
            audio.pause();
            audio.removeAttribute("src");
            audio.load();
        };
    }


    /* =========================================================
       3. DRAWING
    ========================================================= */
    function createDrawing() {

        interactiveArea.innerHTML = `
        <div class="interactive-card">
            <h3>🎨 Draw Something</h3>
            <p>Express your feelings through drawing. There is no right or wrong way.</p>

            <div class="drawing-tools">
                <button type="button" class="tool-btn active" id="brushTool">✏️ Brush</button>
                <button type="button" class="tool-btn" id="eraserTool">🧹 Eraser</button>
                <button type="button" class="tool-btn" id="clearCanvas">Clear</button>
                <input type="range" class="brush-size" id="brushSize"
                    min="2" max="25" value="5" aria-label="Brush size">
            </div>

            <canvas id="drawingCanvas" class="drawing-canvas"></canvas>

            <textarea id="drawingMeaning" class="interactive-input"
                placeholder="What does your drawing represent?"></textarea>

            <div class="choice-grid">
                <button type="button" class="choice-btn" id="finishDrawing">
                    ✓ Finish Drawing
                </button>
            </div>
        </div>
    `;

        const canvas = document.getElementById("drawingCanvas");
        const ctx = canvas.getContext("2d");
        const brush = document.getElementById("brushTool");
        const eraser = document.getElementById("eraserTool");
        const clear = document.getElementById("clearCanvas");
        const size = document.getElementById("brushSize");

        function resizeCanvas() {
            const rect = canvas.getBoundingClientRect();
            const ratio = window.devicePixelRatio || 1;
            canvas.width = rect.width * ratio;
            canvas.height = 250 * ratio;
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
        }

        resizeCanvas();

        let drawing = false;
        let mode = "brush";
        let hasDrawn = false;

        function position(event) {
            const rect = canvas.getBoundingClientRect();
            return {
                x: event.clientX - rect.left,
                y: event.clientY - rect.top
            };
        }

        canvas.addEventListener("pointerdown", event => {
            drawing = true;
            hasDrawn = true;
            canvas.setPointerCapture(event.pointerId);
            const p = position(event);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
        });

        canvas.addEventListener("pointermove", event => {
            if (!drawing) return;

            const p = position(event);
            ctx.strokeStyle = mode === "eraser" ? "#FFFFFF" : "#7357A8";
            ctx.lineWidth = Number(size.value);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
        });

        ["pointerup", "pointercancel", "lostpointercapture"].forEach(type => {
            canvas.addEventListener(type, () => drawing = false);
        });

        brush.addEventListener("click", () => {
            mode = "brush";
            brush.classList.add("active");
            eraser.classList.remove("active");
        });

        eraser.addEventListener("click", () => {
            mode = "eraser";
            eraser.classList.add("active");
            brush.classList.remove("active");
        });

        clear.addEventListener("click", () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            hasDrawn = false;
        });

        document.getElementById("finishDrawing").addEventListener("click", () => {
            const meaning = document.getElementById("drawingMeaning").value.trim();

            if (!hasDrawn) {
                activityMessage.textContent = "Create a small drawing first.";
                return;
            }

            if (!meaning) {
                activityMessage.textContent = "Write a little about your drawing before finishing.";
                return;
            }

            savedData.notes[selectedActivity.id] = {
                drawing: canvas.toDataURL(),
                meaning
            };

            saveData();
            finishInteraction("Your drawing and reflection have been saved.");
        });
    }


    /* =========================================================
       4. PHOTOGRAPHY
    ========================================================= */

    function createPhotography() {

        interactiveArea.innerHTML = `
        <div class="interactive-card">
            <h3>📸 Photography Challenge</h3>
            <p>Choose a small photography challenge.</p>

            <div class="choice-grid" id="photoChoices">
                <button type="button" class="choice-btn">🌿 Nature</button>
                <button type="button" class="choice-btn">🎨 Something colourful</button>
                <button type="button" class="choice-btn">☀️ Something beautiful</button>
                <button type="button" class="choice-btn">🔍 Something unusual</button>
            </div>

            <input type="file" id="photoInput" accept="image/*"
                class="interactive-input" style="min-height:auto;margin-top:15px;">

            <div id="photoPreview" style="margin-top:15px;"></div>

            <textarea id="photoReflection" class="interactive-input"
                placeholder="What caught your attention in this photo?"></textarea>

            <button type="button" class="choice-btn" id="finishPhoto">
                ✓ Finish Photography
            </button>
        </div>
    `;

        let chosenChallenge = "";
        let photoSelected = false;

        document.querySelectorAll("#photoChoices button").forEach(button => {
            button.addEventListener("click", () => {
                chosenChallenge = button.textContent.trim();

                document.querySelectorAll("#photoChoices button")
                    .forEach(item => item.classList.remove("active"));

                button.classList.add("active");
                activityMessage.textContent = "Challenge selected: " + chosenChallenge;
            });
        });

        const input = document.getElementById("photoInput");

        input.addEventListener("change", () => {
            const file = input.files[0];
            if (!file) return;

            if (!file.type.startsWith("image/")) {
                activityMessage.textContent = "Please select an image.";
                return;
            }

            const reader = new FileReader();

            reader.onload = event => {
                document.getElementById("photoPreview").innerHTML = `
                <img src="${event.target.result}"
                    alt="Selected photo"
                    style="width:100%;max-height:260px;object-fit:contain;border-radius:14px;">
            `;
                photoSelected = true;
            };

            reader.readAsDataURL(file);
        });

        document.getElementById("finishPhoto").addEventListener("click", () => {
            const reflection = document.getElementById("photoReflection").value.trim();

            if (!chosenChallenge || !photoSelected || !reflection) {
                activityMessage.textContent =
                    "Choose a challenge, upload a photo and write a short reflection.";
                return;
            }

            savedData.notes[selectedActivity.id] = {
                challenge: chosenChallenge,
                reflection
            };

            saveData();
            finishInteraction("Your photography activity is complete.");
        });
    }


    /* =========================================================
       5. GARDENING
    ========================================================= */

    function createGardening() {

        createChecklistActivity(
            "🌱 Plant Care",
            "Choose some small actions to care for a plant.",
            [
                "Water a plant",
                "Remove dry leaves",
                "Check the soil",
                "Move the plant somewhere comfortable"
            ]
        );
    }


    /* =========================================================
       6. MEDITATION
    ========================================================= */

    function createMeditation() {

        interactiveArea.innerHTML = `
        <div class="interactive-card">
            <h3>🧘 Mindful Breathing</h3>
            <p>Tap the circle slowly. Breathe in as it expands and breathe out as it returns.</p>

            <div id="breathingOrb" class="breathing-orb">Tap</div>

            <p id="breathingText" style="text-align:center;">
                Tap the circle to begin.
            </p>

            <p id="breathingCount" style="text-align:center;">
                Breathing cycles: 0
            </p>

            <textarea id="meditationReflection" class="interactive-input"
                placeholder="How do you feel after this mindful moment?"></textarea>

            <button type="button" class="choice-btn" id="finishMeditation">
                ✓ Finish Mindful Moment
            </button>
        </div>
    `;

        const orb = document.getElementById("breathingOrb");
        const text = document.getElementById("breathingText");
        const countText = document.getElementById("breathingCount");

        let expanded = false;
        let cycles = 0;

        orb.addEventListener("click", () => {
            expanded = !expanded;

            orb.classList.toggle("expanded", expanded);

            if (expanded) {
                text.textContent = "Breathe in gently.";
            } else {
                text.textContent = "Breathe out gently.";
                cycles++;
                countText.textContent = "Breathing cycles: " + cycles;
            }
        });

        document.getElementById("finishMeditation").addEventListener("click", () => {
            const reflection = document.getElementById("meditationReflection").value.trim();

            if (cycles < 1 || !reflection) {
                activityMessage.textContent =
                    "Try at least one breathing cycle and write how you feel.";
                return;
            }

            savedData.notes[selectedActivity.id] = {
                cycles,
                reflection
            };

            saveData();
            finishInteraction("You completed your mindful breathing activity.");
        });
    }


    /* =========================================================
       7. DANCING
    ========================================================= */

    function createDancing() {

        createChecklistActivity(
            "💃 Movement Challenge",
            "Choose movements that feel comfortable for you.",
            [
                "Play a favourite song",
                "Move your shoulders",
                "Move your arms",
                "Try a simple dance step",
                "Freestyle for a while"
            ]
        );
    }


    /* =========================================================
       8. RECIPE
    ========================================================= */

    function createRecipe() {

        createChecklistActivity(
            "🍳 Recipe Builder",
            "Plan a simple recipe and prepare what you need.",
            [
                "Choose a recipe",
                "Check the ingredients",
                "Prepare the workspace",
                "Start cooking",
                "Enjoy what you created"
            ]
        );
    }
    /* =========================================================
       9. READING
    ========================================================= */

    function createReading() {

        interactiveArea.innerHTML = `
        <div class="interactive-card">
            <h3>📖 Reading Moment</h3>
            <p>Choose something you would enjoy reading.</p>

            <input id="readingBook" class="interactive-input"
                placeholder="Book or article name"
                style="min-height:auto;">

            <div class="choice-grid">
                <button type="button" class="choice-btn" data-reading="Story">📚 Story</button>
                <button type="button" class="choice-btn" data-reading="Learning">🧠 Learning</button>
                <button type="button" class="choice-btn" data-reading="Inspiration">✨ Inspiration</button>
            </div>

            <p id="readingResult"></p>
        </div>
    `;

        let selectedType = "";

        document.querySelectorAll("[data-reading]").forEach(button => {
            button.addEventListener("click", () => {
                selectedType = button.dataset.reading;

                document.querySelectorAll("[data-reading]")
                    .forEach(item => item.classList.remove("selected"));

                button.classList.add("selected");

                const book = document.getElementById("readingBook").value.trim();

                if (!book) {
                    document.getElementById("readingResult").textContent =
                        "Enter a book or article name first.";
                    return;
                }

                savedData.notes[selectedActivity.id] = {
                    book,
                    readingType: selectedType
                };

                saveData();

                document.getElementById("readingResult").textContent =
                    "Your reading choice has been saved.";

                finishInteraction("Your reading activity is ready.");
            });
        });
    }


    /* =========================================================
       10. CREATIVE WRITING
    ========================================================= */

    function createWriting() {
        createWritingActivity(
            "✍️ Creative Writing",
            "Complete this prompt: If today could become a story..."
        );
    }


    /* =========================================================
       11. SINGING
    ========================================================= */

    function createSinging() {

        interactiveArea.innerHTML = `
        <div class="interactive-card">
            <h3>🎤 Singing Moment</h3>
            <p>Choose a type of song you would like to sing.</p>

            <div class="choice-grid" id="singingChoices">
                <button type="button" class="choice-btn">😊 Happy</button>
                <button type="button" class="choice-btn">💜 Calm</button>
                <button type="button" class="choice-btn">⚡ Energetic</button>
                <button type="button" class="choice-btn">🎵 Favourite song</button>
            </div>

            <input id="singingSong" class="interactive-input"
                placeholder="Song you want to sing"
                style="min-height:auto;">

            <button type="button" id="finishSinging" class="choice-btn">
                🎤 I Sang
            </button>
        </div>
    `;

        let songType = "";

        document.querySelectorAll("#singingChoices button").forEach(button => {
            button.addEventListener("click", () => {
                songType = button.textContent.trim();

                document.querySelectorAll("#singingChoices button")
                    .forEach(item => item.classList.remove("selected"));

                button.classList.add("selected");
            });
        });

        document.getElementById("finishSinging").addEventListener("click", () => {
            const song = document.getElementById("singingSong").value.trim();

            if (!songType || !song) {
                activityMessage.textContent = "Choose a song type and enter the song name.";
                return;
            }

            savedData.notes[selectedActivity.id] = { songType, song };
            saveData();

            finishInteraction("Your singing activity is complete.");
        });
    }


    /* =========================================================
       12. INSTRUMENT PRACTICE
    ========================================================= */

    function createInstrument() {
        createWritingActivity(
            "🎸 Instrument Practice",
            "Write one small thing you would like to practise today."
        );
    }


    /* =========================================================
       13. PUZZLE
    ========================================================= */

    function createPuzzle() {

        const words = ["CALM", "HOPE", "SMILE", "PEACE"];
        const word = words[Math.floor(Math.random() * words.length)];

        let scrambled = word.split("").sort(() => Math.random() - 0.5).join("");

        if (scrambled === word) {
            scrambled = word.split("").reverse().join("");
        }

        interactiveArea.innerHTML = `
        <div class="interactive-card">
            <h3>🧩 Unscramble the Word</h3>
            <p>Rearrange the letters to find the positive word.</p>

            <h2 style="text-align:center;color:#7357A8;letter-spacing:8px;">
                ${scrambled}
            </h2>

            <input id="puzzleAnswer" class="interactive-input"
                placeholder="Your answer"
                style="min-height:auto;">

            <button type="button" id="checkPuzzle" class="choice-btn">
                Check Answer
            </button>

            <p id="puzzleResult"></p>
        </div>
    `;

        document.getElementById("checkPuzzle").addEventListener("click", () => {

            const answer = document.getElementById("puzzleAnswer")
                .value.trim().toUpperCase();

            const result = document.getElementById("puzzleResult");

            if (answer === word) {
                result.textContent = "✓ Correct! Great job.";
                result.className = "interaction-complete";

                savedData.notes[selectedActivity.id] = {
                    answer,
                    solved: true
                };

                saveData();
                finishInteraction("Puzzle completed successfully.");
            } else {
                result.textContent = "Not quite. Try again. You can do it!";
                result.className = "";
            }
        });
    }


    /* =========================================================
       14. CHESS
    ========================================================= */

    function createChess() {

        const pieces = [
            "♜", "♞", "♝", "♛", "♚", "♝", "♞", "♜",
            "♟", "♟", "♟", "♟", "♟", "♟", "♟", "♟",
            "", "", "", "", "", "", "", "",
            "", "", "", "", "", "", "", "",
            "", "", "", "", "", "", "", "",
            "", "", "", "", "", "", "", "",
            "♙", "♙", "♙", "♙", "♙", "♙", "♙", "♙",
            "♖", "♘", "♗", "♕", "♔", "♗", "♘", "♖"
        ];

        interactiveArea.innerHTML = `
        <div class="interactive-card">
            <h3>♟️ Chess Board</h3>
            <p>Select a piece and then select another square to move it.</p>
            <div id="chessBoard" class="chess-board"></div>
            <p id="chessMessage" style="text-align:center;">
                Select a piece to begin.
            </p>
        </div>
    `;

        const board = document.getElementById("chessBoard");
        const message = document.getElementById("chessMessage");

        let selected = null;
        let moveCount = 0;

        function renderChess() {
            board.innerHTML = "";

            pieces.forEach((piece, index) => {
                const square = document.createElement("button");

                square.type = "button";
                square.className = "chess-square";
                square.classList.add(
                    (Math.floor(index / 8) + index % 8) % 2 === 0
                        ? "light"
                        : "dark"
                );

                square.textContent = piece;
                square.dataset.index = index;

                if (selected === index) {
                    square.classList.add("selected");
                }

                square.addEventListener("click", () => {

                    if (selected === null) {
                        if (!pieces[index]) {
                            message.textContent = "Choose a square containing a piece.";
                            return;
                        }

                        selected = index;
                        message.textContent = "Now choose a destination square.";
                        renderChess();
                        return;
                    }

                    if (selected === index) {
                        selected = null;
                        message.textContent = "Selection cancelled.";
                        renderChess();
                        return;
                    }

                    pieces[index] = pieces[selected];
                    pieces[selected] = "";

                    selected = null;
                    moveCount++;

                    message.textContent = "Move made! You can continue playing.";

                    renderChess();

                    savedData.notes[selectedActivity.id] = {
                        moves: moveCount
                    };

                    saveData();

                    finishInteraction("You interacted with the chessboard.");
                });

                board.appendChild(square);
            });
        }

        renderChess();
    }


    /* =========================================================
       15. ARTS & CRAFTS
    ========================================================= */

    function createCraft() {

        createChecklistActivity(
            "🧶 Craft Builder",
            "Choose a craft and prepare the materials you need.",
            [
                "Choose a craft idea",
                "Collect materials",
                "Prepare your workspace",
                "Start creating",
                "Take a moment to appreciate your work"
            ]
        );
    }


    /* =========================================================
       16. CONNECT WITH A FRIEND
    ========================================================= */

    function createFriend() {

        interactiveArea.innerHTML = `
        <div class="interactive-card">
            <h3>🗣️ Connect With Someone</h3>
            <p>Choose how you would like to connect with someone you trust.</p>

            <div class="choice-grid" id="friendChoices">
                <button type="button" class="choice-btn">📞 Call</button>
                <button type="button" class="choice-btn">💬 Message</button>
                <button type="button" class="choice-btn">🤝 Meet</button>
            </div>

            <textarea id="friendMessage" class="interactive-input"
                placeholder="What would you like to say?"></textarea>

            <button type="button" id="finishFriend" class="choice-btn">
                ✓ Save My Plan
            </button>
        </div>
    `;

        let connectionType = "";

        document.querySelectorAll("#friendChoices button").forEach(button => {
            button.addEventListener("click", () => {
                connectionType = button.textContent.trim();

                document.querySelectorAll("#friendChoices button")
                    .forEach(item => item.classList.remove("selected"));

                button.classList.add("selected");
            });
        });

        document.getElementById("finishFriend").addEventListener("click", () => {

            const message = document.getElementById("friendMessage").value.trim();

            if (!connectionType || !message) {
                activityMessage.textContent =
                    "Choose how to connect and write a short message or plan.";
                return;
            }

            savedData.notes[selectedActivity.id] = {
                connectionType,
                message
            };

            saveData();
            finishInteraction("Your connection plan has been saved.");
        });
    }
    /* =========================================================
       16. EXPLORE SOMETHING NEW
    ========================================================= */
    function createExplore() {
        createChecklistActivity(
            "Explore Something New",
            "Try one small new experience. New experiences can help challenge negative expectations.",
            [
                "Learn one new word or fact",
                "Explore a new place nearby",
                "Try a different hobby",
                "Watch an educational video",
                "Learn something about another culture"
            ]
        );
    }

    /* =========================================================
       17. PHYSICAL ACTIVITY
    ========================================================= */
    function createSport() {
        createChecklistActivity(
            "Move Your Body",
            "Choose a gentle physical activity. Focus on participation, not performance.",
            [
                "Walk for a few minutes",
                "Stretch your arms and legs",
                "Try gentle yoga",
                "Dance to one song",
                "Play a simple outdoor game"
            ]
        );
    }

    /* =========================================================
       18. NATURE CONNECTION
    ========================================================= */
    function createNature() {
        createChecklistActivity(
            "Connect With Nature",
            "Pay attention to your surroundings and notice small positive details.",
            [
                "Observe the sky",
                "Notice three things you can see",
                "Listen to birds or natural sounds",
                "Touch a plant or leaf",
                "Spend a few minutes outdoors"
            ]
        );
    }

    /* =========================================================
       19. BAKING
    ========================================================= */
    function createBaking() {
        createChecklistActivity(
            "Baking Activity",
            "Choose a simple food preparation activity and enjoy the process.",
            [
                "Choose a simple recipe",
                "Collect the ingredients",
                "Prepare the ingredients",
                "Make a simple snack",
                "Notice how you feel after completing it"
            ]
        );
    }

    /* =========================================================
       20. JOURNALING
    ========================================================= */
    function createJournal() {
        createWritingActivity(
            "Emotional Journal",
            "Write about your feelings without judging yourself. Try to identify the thought behind the emotion."
        );
    }

    /* =========================================================
       21. LEARN A SKILL
    ========================================================= */
    function createSkill() {
        createWritingActivity(
            "Learn a New Skill",
            "Choose one small skill you would like to practise. Write what you learned and one step you can try next."
        );
    }

    /* =========================================================
       22. PLAY A MEMORY GAME
    ========================================================= */
    function createGame() {
        const symbols = ["🌻", "🌈", "⭐", "🌸", "🍀", "🦋"];
        const cards = [...symbols, ...symbols]
            .sort(() => Math.random() - 0.5);

        let firstCard = null;
        let secondCard = null;
        let matched = 0;
        let locked = false;

        interactiveArea.innerHTML = `
            <div class="interactive-card">
                <h3>Memory Matching Game</h3>
                <p>Find all matching pairs. Take your time and enjoy the activity.</p>

                <div id="memoryBoard"
                     style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:20px 0;">
                    ${cards.map((symbol, index) => `
                        <button type="button"
                            class="choice-btn memory-card"
                            data-index="${index}"
                            data-symbol="${symbol}"
                            style="min-height:65px;font-size:24px;">
                            ?
                        </button>
                    `).join("")}
                </div>

                <p id="memoryStatus">Matched pairs: 0 / 6</p>

                <label>How did this activity make you feel?</label>
                <textarea id="gameReflection"
    class="interactive-input"
    placeholder="Write a short reflection..."
    rows="3"></textarea>
            </div>
        `;

        const board = interactiveArea.querySelector("#memoryBoard");
        const status = interactiveArea.querySelector("#memoryStatus");
        const reflection = interactiveArea.querySelector("#gameReflection");

        board.querySelectorAll(".memory-card").forEach(card => {
            card.addEventListener("click", () => {
                if (locked || card.disabled || card === firstCard) return;

                card.textContent = card.dataset.symbol;
                card.disabled = true;

                if (!firstCard) {
                    firstCard = card;
                    return;
                }

                secondCard = card;
                locked = true;

                if (firstCard.dataset.symbol === secondCard.dataset.symbol) {
                    matched++;
                    firstCard = null;
                    secondCard = null;
                    locked = false;

                    status.textContent = `Matched pairs: ${matched} / 6`;

                    if (matched === 6) {
                        activityMessage.textContent =
                            "Wonderful! You completed the memory game. Add your reflection below.";
                    }
                } else {
                    const previousFirst = firstCard;
                    const previousSecond = secondCard;

                    firstCard = null;
                    secondCard = null;
                    locked = false;

                    previousFirst.textContent = "?";
                    previousSecond.textContent = "?";
                    previousFirst.disabled = false;
                    previousSecond.disabled = false;
                }
            });
        });

        const saveButton = document.createElement("button");
        saveButton.type = "button";
        saveButton.className = "choice-btn";
        saveButton.textContent = "Save Activity Reflection";

        saveButton.addEventListener("click", () => {
            if (matched !== 6) {
                activityMessage.textContent =
                    "Complete all matching pairs before saving your activity.";
                return;
            }

            if (!reflection.value.trim()) {
                activityMessage.textContent =
                    "Please write a short reflection before continuing.";
                reflection.focus();
                return;
            }

            savedData.notes[selectedActivity.id] = reflection.value.trim();
            saveData();

            finishInteraction(
                "Memory game completed with reflection."
            );
        });

        interactiveArea.querySelector(".interactive-card")
            .appendChild(saveButton);
    }

    /* =========================================================
       23. DIY ACTIVITY
    ========================================================= */
    function createDiy() {
        createChecklistActivity(
            "Do It Yourself",
            "Try making or organising something with items you already have.",
            [
                "Choose a simple DIY idea",
                "Collect the materials",
                "Plan the steps",
                "Create or organise something",
                "Notice what you accomplished"
            ]
        );
    }

    /* =========================================================
       24. PERSONAL PROJECT
    ========================================================= */
    function createProject() {
        createWritingActivity(
            "Personal Mini Project",
            "Choose a small project that matters to you. Write what you want to do and the first manageable step."
        );
    }

    /* =========================================================
       25. ACTIVITY MODULE CONTINUES IN PART 5
    ========================================================= */
    /* =========================================================
   SHARED CHECKLIST ACTIVITY
========================================================= */

    function createChecklistActivity(title, description, items) {
        interactiveArea.innerHTML = `
            <div class="interactive-card">
                <h3>${title}</h3>
                <p>${description}</p>

                <p><strong>Choose the steps you completed:</strong></p>

                <div class="checklist">
                    ${items.map((item, index) => `
                        <label class="check-item">
                            <input type="checkbox" value="${index}">
                            <span>${item}</span>
                        </label>
                    `).join("")}
                </div>

                <label for="checklistReflection" class="reflection-label">
    What did you notice about yourself during this activity?
</label>

<textarea id="checklistReflection"
    class="interactive-input"
    rows="4"
    placeholder="Write your experience here..."></textarea>

                <button type="button" id="saveChecklistActivity"
                    class="choice-btn">
                    Save Activity Reflection
                </button>
            </div>
        `;

        const checkboxes = interactiveArea.querySelectorAll(
            '.checklist input[type="checkbox"]'
        );

        const reflection = interactiveArea.querySelector(
            "#checklistReflection"
        );

        const saveButton = interactiveArea.querySelector(
            "#saveChecklistActivity"
        );

        saveButton.addEventListener("click", () => {
            const completedItems = [...checkboxes]
                .filter(box => box.checked)
                .map(box => items[Number(box.value)]);

            if (completedItems.length === 0) {
                activityMessage.textContent =
                    "Please select at least one completed step.";
                return;
            }

            if (!reflection.value.trim()) {
                activityMessage.textContent =
                    "Please write a short reflection before continuing.";
                reflection.focus();
                return;
            }

            savedData.notes[selectedActivity.id] = {
                completedSteps: completedItems,
                reflection: reflection.value.trim()
            };

            saveData();

            finishInteraction(
                `Completed ${completedItems.length} steps and saved a reflection.`
            );
        });
    }


    /* =========================================================
       WRITING ACTIVITY
    ========================================================= */

    function createWritingActivity(title, description) {
        interactiveArea.innerHTML = `
            <div class="interactive-card">
                <h3>${title}</h3>
                <p>${description}</p>

                <textarea id="writingReflection"
    class="interactive-input"
    rows="6"
    placeholder="Start writing here..."></textarea>
                <button type="button" id="saveWritingActivity"
                    class="choice-btn">
                    Save My Reflection
                </button>
            </div>
        `;

        const reflection = interactiveArea.querySelector(
            "#writingReflection"
        );

        const saveButton = interactiveArea.querySelector(
            "#saveWritingActivity"
        );

        saveButton.addEventListener("click", () => {
            const text = reflection.value.trim();

            if (!text) {
                activityMessage.textContent =
                    "Please write something before saving.";
                reflection.focus();
                return;
            }

            savedData.notes[selectedActivity.id] = text;
            saveData();

            finishInteraction(
                "Your written reflection has been saved."
            );
        });
    }


    /* =========================================================
       CLEANUP
    ========================================================= */

    function cleanup() {
        if (typeof cleanupCurrentActivity === "function") {
            cleanupCurrentActivity();
            cleanupCurrentActivity = null;
        }

        selectedActivity = null;
    }


    /* =========================================================
       RETURN FUNCTIONS TO MAIN CONTROLLER
    ========================================================= */

    function addCleanup(fn) {
        if (typeof fn === "function") {
            const previousCleanup = cleanupCurrentActivity;

            cleanupCurrentActivity = () => {
                if (typeof previousCleanup === "function") {
                    previousCleanup();
                }

                fn();
            };
        }
    }

    return {
        createInteractiveActivity,
        cleanup,
        addCleanup
    };

}