// ==========================================
// SUPABASE CONNECTION
// ==========================================

const SUPABASE_URL = "https://ypqtbxfzuhgyaqxxisrr.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_KSK82jqR9SsBv1MERsojew_Bpcse0Ip";

const supabaseClient = supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

console.log("Supabase connected!");
// ==========================================
// SUPABASE REALTIME
// ==========================================

let currentMultiplayerRoomId = null;
let playerRealtimeChannel = null;
let myPlayerName = "";
let isMultiplayerHost = false;
let myPlayerId = null;


// ==========================================
// START ROOM REALTIME
// ==========================================

 

   function startRoomRealtime(roomId, playerListElementId) {

    currentMultiplayerRoomId = roomId;

    // Rfunction startRoomRealtime(roomId, playerListElementId)emove old subscription
    if (playerRealtimeChannel) {
        supabaseClient.removeChannel(
            playerRealtimeChannel
        );
    }

    // ==========================================
    // CREATE REALTIME CHANNEL
    // ==========================================

    playerRealtimeChannel =
        supabaseClient
            .channel(`room-${roomId}`)

            // ==================================
            // PLAYER CHANGES
            // ==================================

            .on(
                "postgres_changes",
                {
                    event: "*",
                    schema: "public",
                    table: "players",
                    filter: `room_id=eq.${roomId}`
                },
                async payload => {

    console.log(
        "Player list updated!",
        payload
    );

    // ==========================================
    // CHECK IF I WAS KICKED
    // ==========================================

    if (
        payload.eventType === "DELETE" &&
        payload.old &&
        payload.old.id
    ) {

        const deletedPlayerId =
            payload.old.id;

        // Check whether deleted player
        // was ME
        if (
            deletedPlayerId === myPlayerId
        ) {

            console.log(
                "🚨 I WAS KICKED FROM THE ROOM!"
            );

            showMessage(
                "You were kicked from the room! 🚪"
            );

            // Stop realtime
            if (playerRealtimeChannel) {

                await supabaseClient.removeChannel(
                    playerRealtimeChannel
                );

                playerRealtimeChannel = null;
            }

            // Reset multiplayer state
            currentMultiplayerRoomId = null;
            currentRoomCode = "";
            isMultiplayerHost = false;

            // Go back to online menu
            hideAllOnlinePanels();

            const onlineMenu =
                document.getElementById(
                    "onlineMenu"
                );

            if (onlineMenu) {

                onlineMenu.style.display =
                    "block";

                onlineMenu.scrollIntoView({
                    behavior: "smooth"
                });
            }

            return;
        }
    }

    // ==========================================
    // NORMAL PLAYER LIST UPDATE
    // ==========================================

    await loadRoomPlayers(
        roomId,
        playerListElementId
    );
}
            )

                        // ==================================
            // ROOM CHANGES
            // ==================================

            .on(
                "postgres_changes",
                {
                    event: "UPDATE",
                    schema: "public",
                    table: "rooms",
                    filter: `id=eq.${roomId}`
                },
                async payload => {

                    console.log(
                        "ROOM REALTIME PAYLOAD:",
                        payload.new
                    );

                    // ==========================================
// SPICE LEVEL SYNC RECEIVED
// ==========================================

if (
    payload.new.spice_level &&
    payload.new.spice_level !== payload.old.spice_level
) {

    selectedSpice =
        payload.new.spice_level;

    console.log(
        "REMOTE SPICE RECEIVED:",
        selectedSpice
    );

}
                    // ==================================
                    // GAME START RECEIVED
                    // ==================================

                    if (
                        payload.new.status === "playing" &&
                        payload.old.status !== "playing"
                    ) {

                        console.log(
                            "Remote game start received!"
                        );

                        await showMultiplayerGame();
                    }


  // ==================================
// SPIN RESULT RECEIVED
// ==================================

// ==========================================
// SPIN RESULT RECEIVED
// ==========================================

// Spin should ONLY happen when selected_player
// changes AND the question has NOT changed.

// ==========================================
// REMOTE SPIN RECEIVED
// ==========================================

if (
    payload.new.spin_id &&
    payload.new.spin_id !== payload.old.spin_id
) {

    console.log("🔥 REMOTE SPIN EVENT RECEIVED");

    const selectedPlayer =
        payload.new.selected_player;

    console.log(
        "Remote selected player:",
        selectedPlayer
    );

    const selectedIndex =
        players.findIndex(
            player => player === selectedPlayer
        );

    if (selectedIndex === -1) {

        console.log(
            "❌ Selected player not found:",
            selectedPlayer
        );

        return;
    }

    currentPlayerIndex =
        selectedIndex;

    // Host already spun locally.
    // Only JOINER should perform remote spin.
    if (isMultiplayerHost) {

        console.log(
            "HOST: ignoring remote spin animation"
        );

        return;
    }

    performBottleSpin(
        selectedIndex
    );

    console.log(
        "🔥 REMOTE BOTTLE SPIN STARTED"
    );
}
                    // ==================================
                    // QUESTION SYNC RECEIVED
                    // ==================================

                    if (
                        payload.new.current_question &&
                        payload.new.question_type
                    ) {

                        console.log(
                            "REMOTE QUESTION RECEIVED:",
                            payload.new.current_question
                        );

                        const question =
                            document.getElementById("question");

                        if (question) {

                            question.textContent =
                                payload.new.current_question;

                            animateQuestion();
                        }

                        challengeActive = true;

                        const selectedPlayer =
                            payload.new.selected_player;

                        if (selectedPlayer) {

                            playerSelected =
                                selectedPlayer === myPlayerName;

                        } else {

                            playerSelected = false;
                        }

                        setChoiceButtons(false);

                        console.log(
                            "Question displayed on this device:",
                            payload.new.current_question
                        );

                        console.log(
                            "Selected player:",
                            selectedPlayer
                        );

                        console.log(
                            "My name:",
                            myPlayerName
                        );
                    }

                }
            )

            // ==================================
            // SUBSCRIBE
            // ==================================

            .subscribe(
                status => {

                    console.log(
                        "Realtime status:",
                        status
                    );

                }
            );

}
// ==========================================
// TRUTH OR DARE — ULTIMATE EDITION
// ==========================================

const players = [];
let currentPlayerIndex = 0;
let round = 1;
let scores = {};
let timerInterval = null;
let timeLeft = 45;


// ==========================================
// QUESTIONS
// ==========================================

const truths = [
    "What is your most embarrassing moment?",
    "Who was your first crush?",
    "What is the biggest lie you have ever told?",
    "What is one secret you have never told your friends?",
    "Who in this group knows you the best?",
    "What is your weirdest habit?",
    "What is your biggest fear?",
    "What is your most useless talent?",
    "What is your biggest guilty pleasure?",
    "What is your worst habit?",
    "Who was your first celebrity crush?",
    "What is your biggest insecurity?",
    "What is the last thing you searched on your phone?",
    "What is something you regret doing?",
    "What is your biggest achievement?",
    "What is the dumbest thing you have ever argued about?",
    "What is your dream job?",
    "What is your biggest goal right now?",
    "What is something you pretend to understand but don't?",
    "What is the craziest thing you have done with friends?",
    "Who would you trust with your biggest secret?",
    "What is something you have never tried but want to?",
    "What is your favorite memory with friends?",
    "What is something that instantly annoys you?",
    "What is the longest you have stayed awake?",
    "What is your biggest weakness?",
    "What would you do if you became famous tomorrow?",
    "What is your strangest dream?",
    "What is the most awkward text you have sent?",
    "What is one thing you would change about yourself?"
];

const dares = [
    "Do your best dance for 45 seconds.",
    "Talk in a funny accent for the next round.",
    "Sing your favorite song.",
    "Do 15 jumping jacks.",
    "Act like a celebrity for 30 seconds.",
    "Do your best impression of someone here.",
    "Dance without music for 30 seconds.",
    "Do your best animal impression.",
    "Speak like a news reporter for 30 seconds.",
    "Do 15 squats.",
    "Make your funniest face for 10 seconds.",
    "Do a dramatic movie introduction.",
    "Pretend the floor is lava for 20 seconds.",
    "Make up a rap about the person next to you.",
    "Do your best evil villain laugh.",
    "Act like a confused tourist.",
    "Pretend you are receiving an award and give a speech.",
    "Do a runway walk across the room.",
    "Speak only in questions for one minute.",
    "Pretend you are a motivational speaker.",
    "Sing everything you say for 30 seconds.",
    "Create a handshake with another player.",
    "Do an impression of a teacher.",
    "Act like a football commentator.",
    "Do 20 high knees.",
    "Pretend you are a waiter taking everyone's order.",
    "Do a slow-motion dance.",
    "Try to make everyone laugh without speaking.",
    "Speak in slow motion for 45 seconds.",
    "Pretend you are a superhero for 30 seconds."
];


// ==========================================
// SOUND SYSTEM
// ==========================================

let audioContext;

function getAudioContext() {

    if (!audioContext) {
        audioContext =
            new (window.AudioContext ||
                window.webkitAudioContext)();
    }

    return audioContext;
}

function playSound(type) {

    try {

        const ctx = getAudioContext();

        const oscillator =
            ctx.createOscillator();

        const gain =
            ctx.createGain();

        oscillator.connect(gain);
        gain.connect(ctx.destination);

        if (type === "click") {

            oscillator.frequency.value = 500;

            gain.gain.setValueAtTime(
                0.08,
                ctx.currentTime
            );

            gain.gain.exponentialRampToValueAtTime(
                0.001,
                ctx.currentTime + 0.12
            );

            oscillator.start();
            oscillator.stop(
                ctx.currentTime + 0.12
            );

        } else if (type === "success") {

            oscillator.frequency.value = 800;

            gain.gain.setValueAtTime(
                0.12,
                ctx.currentTime
            );

            oscillator.frequency.exponentialRampToValueAtTime(
                1200,
                ctx.currentTime + 0.25
            );

            gain.gain.exponentialRampToValueAtTime(
                0.001,
                ctx.currentTime + 0.35
            );

            oscillator.start();
            oscillator.stop(
                ctx.currentTime + 0.35
            );

        } else if (type === "warning") {

            oscillator.frequency.value = 250;

            gain.gain.setValueAtTime(
                0.15,
                ctx.currentTime
            );

            gain.gain.exponentialRampToValueAtTime(
                0.001,
                ctx.currentTime + 0.2
            );

            oscillator.start();
            oscillator.stop(
                ctx.currentTime + 0.2
            );
        }

    } catch (error) {
        console.log("Audio unavailable");
    }
}


// ==========================================
// ADD PLAYER
// ==========================================

function addPlayer() {

    const input =
        document.getElementById("playerInput");

    const name =
        input.value.trim();

    if (!name) {

        showMessage("Enter a player name!");

        return;
    }

    if (
        players.some(
            player =>
                player.toLowerCase() ===
                name.toLowerCase()
        )
    ) {

        showMessage("Player already exists!");

        return;
    }

    if (players.length >= 10) {

        showMessage("Maximum 10 players!");

        return;
    }

    players.push(name);

    scores[name] = 0;

    input.value = "";

    updatePlayers();
    updateCurrentPlayer();
    updateScore();

    playSound("success");

    showMessage(`${name} joined the game!`);
}


// ==========================================
// UPDATE PLAYERS
// ==========================================

function updatePlayers() {

    const list =
        document.getElementById("playerList");

    list.innerHTML =
        players
            .map(
                (player, index) =>
                    `${index + 1}. ${player}`
            )
            .join(" • ");
}


// ==========================================
// CURRENT PLAYER
// ==========================================

function updateCurrentPlayer() {

    const current =
        document.getElementById("currentPlayer");

    if (!players.length) {

        current.textContent =
            "Add players to start";

        return;
    }

    current.textContent =
        `${players[currentPlayerIndex]}'s turn`;
}


// ==========================================
// PLAY TRUTH / DARE
// ==========================================

function playGame(type) {

    if (!players.length) {

        showMessage("Add players first!");

        return;
    }

    clearInterval(timerInterval);

    const question =
        document.getElementById("question");

    let selected;

    if (type === "truth") {

        selected =
            truths[
                Math.floor(
                    Math.random() *
                    truths.length
                )
            ];

        stopTimer();

    } else {

        selected =
            dares[
                Math.floor(
                    Math.random() *
                    dares.length
                )
            ];

        startDareTimer();
    }

    question.textContent =
        selected;

    scores[
        players[currentPlayerIndex]
    ]++;

    updateScore();

    animateQuestion();

    playSound("click");
}


// ==========================================
// DARE TIMER
// ==========================================

function startDareTimer() {

    clearInterval(timerInterval);

    timeLeft = 45;

    let timer =
        document.getElementById("dareTimer");

    if (!timer) {

        timer =
            document.createElement("div");

        timer.id = "dareTimer";

        const box =
            document.getElementById(
                "questionBox"
            );

        box.appendChild(timer);
    }

    styleTimer(timer);

    updateTimer(timer);

    timerInterval =
        setInterval(() => {

            timeLeft--;

            updateTimer(timer);

            if (timeLeft <= 5 &&
                timeLeft > 0) {

                playSound("warning");

                timer.classList.add(
                    "timer-danger"
                );
            }

            if (timeLeft <= 0) {

                clearInterval(timerInterval);

                timer.textContent =
                    "🔥 TIME'S UP!";

                timer.classList.add(
                    "timer-finished"
                );

                playSound("success");
            }

        }, 1000);
}


function updateTimer(timer) {

    timer.textContent =
        `DARE TIMER  •  ${timeLeft}s`;

    timer.style.textAlign =
        "center";

    timer.style.marginTop =
        "20px";

    timer.style.fontWeight =
        "800";

    timer.style.letterSpacing =
        "3px";

    timer.style.color =
        timeLeft <= 5
            ? "#ff3b8d"
            : "#c12dff";

    timer.style.transition =
        "0.2s";

    timer.style.fontSize =
        "13px";
}


function styleTimer(timer) {

    timer.style.width =
        "100%";
}


function stopTimer() {

    clearInterval(timerInterval);

    const timer =
        document.getElementById(
            "dareTimer"
        );

    if (timer) {

        timer.remove();
    }
}


// ==========================================
// NEXT PLAYER
// ==========================================

function nextPlayer() {

    if (!players.length) {

        showMessage("Add players first!");

        return;
    }

    clearInterval(timerInterval);

    currentPlayerIndex =
        (currentPlayerIndex + 1) %
        players.length;

    round++;

    updateCurrentPlayer();

    document.getElementById(
        "question"
    ).textContent =
        "Choose Truth or Dare!";

    stopTimer();

    updateScore();

    playSound("click");

    // Every 10 rounds
    if (round > 1 && round % 10 === 1) {

        setTimeout(() => {

            showWinnerScreen();

        }, 400);
    }
}


// ==========================================
// SCOREBOARD
// ==========================================

function updateScore() {

    let scoreboard =
        document.getElementById(
            "scoreBoard"
        );

    if (!scoreboard) {

        scoreboard =
            document.createElement("div");

        scoreboard.id =
            "scoreBoard";

        const card =
            document.querySelector(
                ".game-card"
            );

        card.appendChild(
            scoreboard
        );
    }

    scoreboard.innerHTML =
        `
        <div class="score-title">
            ROUND ${round}
        </div>

        <div class="score-list">
            ${
                Object.entries(scores)
                    .sort(
                        (a, b) =>
                            b[1] - a[1]
                    )
                    .map(
                        ([player, score], index) =>
                            `
                            <span>
                                ${index + 1}. ${player}
                                <b>${score}</b>
                            </span>
                            `
                    )
                    .join("")
            }
        </div>
        `;

    scoreboard.style.marginTop =
        "25px";

    scoreboard.style.textAlign =
        "center";

    scoreboard.style.color =
        "#777";
}


// ==========================================
// WINNER SCREEN
// ==========================================

function showWinnerScreen() {

    if (!players.length) return;

    const sorted =
        Object.entries(scores)
            .sort(
                (a, b) =>
                    b[1] - a[1]
            );

    const winner =
        sorted[0];

    const overlay =
        document.createElement("div");

    overlay.className =
        "winner-overlay";

    overlay.innerHTML =
        `
        <div class="winner-card">

            <div class="winner-confetti">
                🎉
            </div>

            <p class="winner-small">
                CURRENT CHAMPION
            </p>

            <h2>
                ${winner[0]}
            </h2>

            <div class="winner-score">
                ${winner[1]} POINTS
            </div>

            <div class="leaderboard">
                ${sorted
                    .map(
                        ([player, score], index) =>
                            `
                            <div class="leader-row">
                                <span>
                                    #${index + 1}
                                    ${player}
                                </span>

                                <strong>
                                    ${score}
                                </strong>
                            </div>
                            `
                    )
                    .join("")
                }
            </div>

            <button
                class="close-winner"
                onclick="closeWinner()"
            >
                CONTINUE PLAYING →
            </button>

        </div>
        `;

    document.body.appendChild(
        overlay
    );

    playSound("success");
}


function closeWinner() {

    const overlay =
        document.querySelector(
            ".winner-overlay"
        );

    if (overlay) {

        overlay.remove();
    }
}


// ==========================================
// QUESTION ANIMATION
// ==========================================

function animateQuestion() {

    const box =
        document.getElementById(
            "questionBox"
        );

    box.style.transform =
        "scale(0.94)";

    box.style.opacity =
        "0.3";

    setTimeout(() => {

        box.style.transform =
            "scale(1)";

        box.style.opacity =
            "1";

    }, 130);
}


// ==========================================
// MESSAGE
// ==========================================

function showMessage(message) {

    let box =
        document.getElementById(
            "messageBox"
        );

    if (!box) {

        box =
            document.createElement("div");

        box.id =
            "messageBox";

        document.body.appendChild(
            box
        );
    }

    box.textContent =
        message;

    box.classList.add(
        "message-visible"
    );

    setTimeout(() => {

        box.classList.remove(
            "message-visible"
        );

    }, 2200);
}


// ==========================================
// ENTER KEY
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    () => {

        const input =
            document.getElementById(
                "playerInput"
            );

        if (input) {

            input.addEventListener(
                "keydown",
                event => {

                    if (
                        event.key ===
                        "Enter"
                    ) {

                        addPlayer();
                    }
                }
            );
        }
    }
);
// ==========================================
// SPIN THE BOTTLE SYSTEM
// ==========================================

let bottleSpinning = false;

// ==========================================
// UPDATE SPIN BUTTON PERMISSION
// ==========================================

function updateSpinButtonState() {

    const spinButton =
        document.querySelector("#spinButton");

    if (!spinButton) return;

    // LOCAL GAME
    if (!currentMultiplayerRoomId) {

        spinButton.disabled = false;
        spinButton.style.opacity = "1";
        spinButton.style.pointerEvents = "auto";
        spinButton.style.cursor = "pointer";

        return;
    }

    // MULTIPLAYER
    const myTurn =
        players[currentPlayerIndex] === myPlayerName;

    if (myTurn) {

        spinButton.disabled = false;
        spinButton.style.opacity = "1";
        spinButton.style.pointerEvents = "auto";
        spinButton.style.cursor = "pointer";

    } else {

        spinButton.disabled = true;
        spinButton.style.opacity = "0.35";
        spinButton.style.pointerEvents = "none";
        spinButton.style.cursor = "not-allowed";
    }

    console.log(
        "SPIN PERMISSION:",
        myTurn,
        "Current:",
        players[currentPlayerIndex],
        "Me:",
        myPlayerName
    );
}


// ------------------------------------------
// UPDATE BOTTLE PLAYERS
// ------------------------------------------

function updateBottlePlayers() {

    const circle =
        document.getElementById("bottleCircle");

    if (!circle) return;

    // Remove old player circles
    circle
        .querySelectorAll(".bottle-player")
        .forEach(player => player.remove());

    if (!players.length) return;

    const total = players.length;

    players.forEach((name, index) => {

        const player =
            document.createElement("div");

        player.className =
            "bottle-player";

        player.textContent =
            name;

        // Arrange players in a perfect circle
        const angle =
            (360 / total) * index - 90;

        const radius = 44;

        const x =
            50 +
            radius *
            Math.cos(angle * Math.PI / 180);

        const y =
            50 +
            radius *
            Math.sin(angle * Math.PI / 180);

        player.style.left =
            `${x}%`;

        player.style.top =
            `${y}%`;

        player.style.transform =
            "translate(-50%, -50%)";

        circle.appendChild(player);

    });
}


// ------------------------------------------
// UPDATE PLAYERS
// ------------------------------------------

// Save the original player list behaviour
// and add bottle player updates.

function updatePlayers() {

    const list =
        document.getElementById("playerList");

    if (list) {

        list.innerHTML =
            players
                .map(
                    (player, index) =>
                        `${index + 1}. ${player}`
                )
                .join(" • ");
    }

    updateBottlePlayers();
}


// ------------------------------------------
// SPIN BOTTLE
// ------------------------------------------

// ==========================================
// MULTIPLAYER BOTTLE SPIN
// ==========================================

// ==========================================
// MULTIPLAYER BOTTLE SPIN
// ==========================================

async function spinBottle() {

    // ==========================================
// MULTIPLAYER TURN CHECK
// ==========================================

if (currentMultiplayerRoomId) {
    

    const myTurn =
        players[currentPlayerIndex] === myPlayerName;

    if (!myTurn) {

        showMessage(
            `${players[currentPlayerIndex]}'s turn!`
        );

        return;
    }
}

    console.log("SPIN BUTTON CLICKED");
    console.log("Players:", players);
    console.log(
        "Bottle:",
        document.getElementById("bottle")
    );

    if (bottleSpinning) return;

    if (!players.length) {
        showMessage("No players in the room!");
        return;
    }

    if (players.length < 2) {
        showMessage("Need at least 2 players!");
        return;
    }

    const bottle =
        document.getElementById("bottle");

    const playerElements =
    document.querySelectorAll(
        ".bottle-player"
    );

console.log(
    "BOTTLE PLAYERS COUNT:",
    playerElements.length
);

if (!bottle || !playerElements.length) {
    console.log("STOPPED: bottle or players missing");
    showMessage("Players are not loaded!");
    return;
}

console.log("PASSED PLAYER CHECK");

    // ==========================================
    // SELECT RANDOM PLAYER
    // ==========================================

    const selectedIndex =
        Math.floor(
            Math.random() * players.length
        );

    const selectedPlayer =
        players[selectedIndex];

    console.log(
        "Selected player:",
        selectedPlayer
    );

    // ==========================================
    // SAVE SELECTED PLAYER TO SUPABASE
    // ==========================================

    if (currentMultiplayerRoomId) {

        console.log("🔥 HOST SPIN: saving selected player =", selectedPlayer);

        const { error } =
            await supabaseClient
                .from("rooms")
                .update({
    selected_player: selectedPlayer,
    spin_id: Date.now()
})
                .eq(
                    "id",
                    currentMultiplayerRoomId
                );

        if (error) {

            console.error(
                "Spin sync error:",
                error
            );

            showMessage(
                "Could not sync spin!"
            );

            return;
        }
    }

    // ==========================================
    // UPDATE LOCAL PLAYER INDEX
    // ==========================================

    currentPlayerIndex =
        selectedIndex;

    // ==========================================
    // SPIN LOCALLY
    // ==========================================

    performBottleSpin(
        selectedIndex
    );
}
// ==========================================
// PERFORM BOTTLE SPIN
// ==========================================

// ==========================================
// PERFORM BOTTLE SPIN — FINAL FIX
// ==========================================

function performBottleSpin(selectedIndex) {

    console.log(
        "PERFORM BOTTLE SPIN CALLED:",
        selectedIndex
    );

    if (bottleSpinning) return;

    const bottle =
        document.getElementById("bottle");

    const playerElements =
        document.querySelectorAll(
            "#bottleCircle .bottle-player"
        );

    if (!bottle || !playerElements.length) {

        console.log(
            "Bottle or players missing"
        );

        return;
    }

    bottleSpinning = true;

    // Remove previous selection
    playerElements.forEach(player => {
        player.classList.remove("selected");
    });

    currentPlayerIndex = selectedIndex;

    // ==========================================
    // IMPORTANT:
    // Keep the translate positioning
    // and animate ONLY rotation.
    // ==========================================

    const startTransform =
        "translate(-50%, -50%) rotate(0deg)";

    const playerCount = playerElements.length;

const anglePerPlayer = 360 / playerCount;

const targetAngle =
    -90 + (selectedIndex * anglePerPlayer);

const finalRotation =
    360 * 8 + targetAngle;

    const endTransform =
        `translate(-50%, -50%) rotate(${finalRotation}deg)`;

    // Remove old animation
    bottle.getAnimations().forEach(animation => {
        animation.cancel();
    });

    // Force starting position
    bottle.style.transform = startTransform;

    // Force browser reflow
    void bottle.offsetWidth;

    console.log(
        "BOTTLE SPIN STARTING..."
    );

    console.log(
        "FINAL ROTATION:",
        finalRotation
    );

    // ==========================================
    // REAL BOTTLE ANIMATION
    // ==========================================

    const animation =
        bottle.animate(
            [
                {
                    transform:
                        startTransform
                },
                {
                    transform:
                        `translate(-50%, -50%) rotate(${finalRotation}deg)`
                }
            ],
            {
                duration: 4000,
                easing:
                    "cubic-bezier(0.12, 0.8, 0.2, 1)",
                fill: "forwards"
            }
        );

    playSound("click");

    // ==========================================
    // SPIN FINISHED
    // ==========================================

    animation.onfinish = () => {

        console.log(
            "SPIN FINISHED"
        );

        // Keep final position
        bottle.style.transform =
            endTransform;

        // Selected player
        const selected =
            playerElements[selectedIndex];

        if (selected) {

            selected.classList.add(
                "selected"
            );
        }

        updateCurrentPlayer();
        updateSpinButtonState();

        const question =
            document.getElementById(
                "question"
            );

        if (question) {

            question.textContent =
                `${players[selectedIndex]}, it's your turn! Choose Truth or Dare.`;

        }

        // ==========================================
        // GAME FLOW LOCK
        // ==========================================

        if (currentMultiplayerRoomId) {

            playerSelected =
                players[selectedIndex] ===
                myPlayerName;

        } else {

            playerSelected = true;
        }

        challengeActive = false;

        setChoiceButtons(
            playerSelected
        );

        playSound("success");

        bottleSpinning = false;

        console.log(
            "BOTTLE READY"
        );
    };
}


// ------------------------------------------
// RESET BOTTLE AFTER NEXT ROUND
// ------------------------------------------

function resetBottleSelection() {

    document
        .querySelectorAll(".bottle-player")
        .forEach(player => {

            player.classList.remove(
                "selected"
            );

        });

    const bottle =
        document.getElementById("bottle");

    if (bottle) {

        bottle.getAnimations().forEach(
            animation => animation.cancel()
        );

        bottle.style.transform =
            "translate(-50%, -50%) rotate(0deg)";
    }
}


// ------------------------------------------
// OVERRIDE NEXT PLAYER
// ------------------------------------------

function nextPlayer() {

    if (!players.length) {

        showMessage(
            "Add players first!"
        );

        return;
    }


    if (bottleSpinning) return;


    clearInterval(timerInterval);


    currentPlayerIndex =
        (currentPlayerIndex + 1) %
        players.length;


    round++;


    resetBottleSelection();

    updateCurrentPlayer();


    const question =
        document.getElementById(
            "question"
        );

    if (question) {

        question.textContent =
            "Spin the bottle to choose a player.";
    }


    stopTimer();

    updateScore();

    playSound("click");


    // Every 10 rounds
    if (
        round > 1 &&
        round % 10 === 1
    ) {

        setTimeout(() => {

            showWinnerScreen();

        }, 400);

    }

}


// ------------------------------------------
// INITIAL BOTTLE SETUP
// ------------------------------------------

document.addEventListener(
    "DOMContentLoaded",
    () => {

        updateBottlePlayers();

    }
);
// ==========================================
// GAME FLOW LOCK SYSTEM
// ==========================================

let playerSelected = false;
let challengeActive = false;


// ------------------------------------------
// DISABLE / ENABLE TRUTH DARE
// ------------------------------------------

function setChoiceButtons(enabled) {

    const buttons =
        document.querySelectorAll(
            ".choice-buttons .choice"
        );

    buttons.forEach(button => {

        button.disabled = !enabled;

        if (enabled) {

            button.style.opacity = "1";
            button.style.pointerEvents = "auto";
            button.style.cursor = "pointer";

        } else {

            button.style.opacity = "0.35";
            button.style.pointerEvents = "none";
            button.style.cursor = "not-allowed";

        }

    });
}


// ------------------------------------------
// INITIAL STATE
// ------------------------------------------

document.addEventListener(
    "DOMContentLoaded",
    () => {

        setChoiceButtons(false);

    }
);


// ------------------------------------------
// SPIN BOTTLE — UPDATED
// ------------------------------------------




// ------------------------------------------
// TRUTH / DARE LOCK
// ------------------------------------------

const originalPlayGame =
    playGame;

playGame = function (type) {

    if (!playerSelected) {

        showMessage(
            "Spin the bottle first!"
        );

        return;

    }


    challengeActive = true;

    originalPlayGame(type);


    // Change button state
    const buttons =
        document.querySelectorAll(
            ".choice-buttons .choice"
        );

    buttons.forEach(button => {

        button.style.opacity = "0.5";

        button.style.pointerEvents =
            "none";

    });

};


// ------------------------------------------
// SPIN AGAIN BUTTON
// ------------------------------------------

function spinAgain() {

    if (bottleSpinning) return;


    if (!challengeActive) {

        showMessage(
            "Choose Truth or Dare first!"
        );

        return;

    }


    stopTimer();

    challengeActive = false;
    playerSelected = false;

    setChoiceButtons(false);


    const question =
        document.getElementById(
            "question"
        );

    if (question) {

        question.textContent =
            "Get ready... spinning the bottle!";

    }


    // Move to next round
    round++;


    // Select next player randomly
    setTimeout(() => {

        spinBottle();

    }, 300);

}
// ==========================================
// SPICE LEVEL QUESTION SYSTEM
// ==========================================

const spiceTruths = {

    mild: [
        "What is your funniest childhood memory?",
        "What is your favorite food?",
        "What is your weirdest habit?",
        "What is your favorite movie?",
        "What is something that always makes you laugh?",
        "What is your dream holiday destination?",
        "What is your most useless talent?",
        "What was your favorite cartoon as a kid?",
        "What is the funniest thing you've done with friends?",
        "What is one thing you are really good at?"
    ],

    medium: [
        "Who in this group knows you the best?",
        "What is the most embarrassing thing you've done in public?",
        "Have you ever lied to get out of plans?",
        "What is your biggest pet peeve?",
        "Who was your first crush?",
        "What is one thing you secretly want to try?",
        "What is the biggest mistake you've learned from?",
        "Who would you call first if you were in trouble?",
        "What is the most awkward message you've ever sent?",
        "What is something you pretend to understand?"
    ],

    hot: [
        "Who in this group would you go on a date with?",
        "Have you ever had a crush on someone unexpected?",
        "What is the most awkward romantic moment you've had?",
        "Who was your most memorable crush?",
        "Have you ever liked someone who didn't know?",
        "What is the boldest thing you've done to impress someone?",
        "Who in this group has the best flirting skills?",
        "What is your biggest relationship red flag?",
        "Have you ever been caught lying about a crush?",
        "What is the most unexpected compliment you've received?"
    ],

    extreme: [
        "What is a secret you've never shared with this group?",
        "What is something you've done that you still can't believe?",
        "What is your biggest insecurity?",
        "What is one decision you seriously regret?",
        "What is something you would never post publicly?",
        "What is the most embarrassing moment you still remember?",
        "What is something you've always wanted to confess?",
        "What is one thing about yourself you wish people understood?",
        "What is the biggest risk you've ever taken?",
        "What is something you've kept hidden because you were embarrassed?"
    ]

};


const spiceDares = {

    mild: [
        "Do your funniest dance for 20 seconds.",
        "Make your best animal impression.",
        "Sing the chorus of your favorite song.",
        "Do 10 jumping jacks.",
        "Make everyone laugh without speaking.",
        "Do your best superhero pose.",
        "Talk like a news reporter for 20 seconds.",
        "Do a dramatic movie entrance.",
        "Do your funniest facial expression.",
        "Walk around like a robot for 30 seconds."
    ],

    medium: [
        "Dance without music for 30 seconds.",
        "Do an impression of someone in the group.",
        "Speak in a funny accent for one round.",
        "Do a dramatic love-song performance.",
        "Let the group choose your next dance move.",
        "Pretend to be a celebrity for 30 seconds.",
        "Give an imaginary award speech.",
        "Do a runway walk across the room.",
        "Create a handshake with another player.",
        "Act like a confused tourist for 30 seconds."
    ],

    hot: [
        "Give someone in the group a dramatic compliment.",
        "Do your best romantic movie scene for 30 seconds.",
        "Let another player choose your dance style.",
        "Give a dramatic pickup line to someone in the group.",
        "Act out your idea of a perfect date.",
        "Sing a romantic song dramatically.",
        "Do a slow-motion dance for 30 seconds.",
        "Give someone a ridiculously over-the-top compliment.",
        "Pretend you are proposing to a fictional character.",
        "Act like you are on a dating show for 30 seconds."
    ],

    extreme: [
        "Give a completely honest compliment to every player.",
        "Perform your most embarrassing dance for 45 seconds.",
        "Give a dramatic confession to an imaginary audience.",
        "Let the group choose a harmless funny nickname for you for one round.",
        "Act out your most embarrassing school moment.",
        "Do a 45-second stand-up comedy routine about yourself.",
        "Tell the group your funniest embarrassing story.",
        "Perform an exaggerated dramatic breakup scene with a chair.",
        "Let the group give you three harmless words you must use in a story.",
        "Give a 30-second motivational speech about the most ridiculous topic."
    ]

};


// ==========================================
// GET CURRENT SPICE QUESTIONS
// ==========================================

function getSpiceQuestion(type) {

    const pool =
        type === "truth"
            ? spiceTruths[selectedSpice]
            : spiceDares[selectedSpice];

    return pool[
        Math.floor(
            Math.random() * pool.length
        )
    ];
}


// ==========================================
// UPDATED PLAY GAME
// ==========================================

const oldPlayGame =
    playGame;

playGame = async function(type) {

    if (!playerSelected) {

        showMessage(
            "Spin the bottle first!"
        );

        return;
    }


    clearInterval(timerInterval);


    const question =
        document.getElementById(
            "question"
        );


    const selected =
        getSpiceQuestion(type);

        // SYNC QUESTION TO ROOM
if (currentMultiplayerRoomId) {

    const { error } =
        await supabaseClient
            .from("rooms")
            .update({
                current_question: selected,
                question_type: type
            })
            .eq(
                "id",
                currentMultiplayerRoomId
            );

    if (error) {
        console.error(
            "Question sync error:",
            error
        );
    }
}


    if (question) {

        question.textContent =
            selected;

    }


    scores[
        players[currentPlayerIndex]
    ]++;


    updateScore();

    animateQuestion();

    playSound("click");


    challengeActive = true;


    // Disable both buttons after selection

    const buttons =
        document.querySelectorAll(
            ".choice-buttons .choice"
        );


    buttons.forEach(button => {

        button.style.opacity = "0.5";

        button.style.pointerEvents =
            "none";

    });


    // Start timer only for Dare

    if (type === "dare") {

        startDareTimer();

    } else {

        stopTimer();

    }

};
// ==========================================
// SPICE LEVEL FIX
// ==========================================

let selectedSpice = "mild";

function selectSpice(level) {

    selectedSpice = level;

    const buttons = document.querySelectorAll(
        ".spice-option"
    );

    buttons.forEach(button => {
        button.classList.remove("active");
    });

    const selectedButton = document.querySelector(
        `.spice-option[data-level="${level}"]`
    );

    if (selectedButton) {
        selectedButton.classList.add("active");
    }

    const messages = {
        mild: "🌱 Mild mode selected",
        medium: "🌶️ Medium mode selected",
        hot: "🌶️🌶️ Hot mode selected",
        extreme: "🔥 Extreme mode selected"
    };

    showMessage(messages[level]);

    playSound("click");

    // SYNC SPICE WITH ROOM
    if (
        currentMultiplayerRoomId &&
        isMultiplayerHost
    ) {

        supabaseClient
            .from("rooms")
            .update({
                spice_level: level
            })
            .eq(
                "id",
                currentMultiplayerRoomId
            )
            .then(({ error }) => {

                if (error) {
                    console.error(
                        "Spice sync error:",
                        error
                    );
                } else {
                    console.log(
                        "Spice synced:",
                        level
                    );
                }

            });
    }
}
// ==========================================
// ONLINE MULTIPLAYER UI NAVIGATION
// ==========================================

function hideAllOnlinePanels() {

    const onlineMenu =
        document.getElementById("onlineMenu");

    const createRoom =
        document.getElementById("createRoom");

    const joinRoom =
        document.getElementById("joinRoom");

    if (onlineMenu)
        onlineMenu.style.display = "none";

    if (createRoom)
        createRoom.style.display = "none";

    if (joinRoom)
        joinRoom.style.display = "none";
}


function showOnlineMenu() {

    hideAllOnlinePanels();

    document.getElementById(
        "onlineMenu"
    ).style.display = "block";

    document
        .getElementById("onlineMenu")
        .scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
}

window.showOnlineMenu = showOnlineMenu;

function showCreateRoom() {

    hideAllOnlinePanels();

    document.getElementById(
        "createRoom"
    ).style.display = "block";

    document
        .getElementById("createRoom")
        .scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
}


function showJoinRoom() {

    hideAllOnlinePanels();

    document.getElementById(
        "joinRoom"
    ).style.display = "block";

    document
        .getElementById("joinRoom")
        .scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
}


function backToOnlineMenu() {

    hideAllOnlinePanels();

    document.getElementById(
        "onlineMenu"
    ).style.display = "block";
}


function showLocalGame() {

    const gameCard =
        document.querySelector(".game-card");

    if (gameCard) {

        gameCard.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    }
}


// ==========================================
// ROOM LOBBY SYSTEM
// ==========================================

let currentRoomCode = "";

function generateRoomCode() {

    const chars =
        "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    let code = "";

    for (let i = 0; i < 5; i++) {

        code +=
            chars[
                Math.floor(
                    Math.random() * chars.length
                )
            ];
    }

    return code;
}

async function createRoom() {

    const name =
        document.getElementById(
            "hostName"
        ).value.trim();
        myPlayerName = name;
        isMultiplayerHost = true;
    

    if (!name) {

        showMessage(
            "Enter your name first!"
        );

        return;
    }

    currentRoomCode =
        generateRoomCode();


    // ==========================================
    // SAVE ROOM TO SUPABASE
    // ==========================================

    const {
        data: room,
        error: roomError
    } = await supabaseClient
        .from("rooms")
        .insert([
            {
                room_code: currentRoomCode,
                host_name: name,
                status: "waiting"
            }
        ])
        .select()
        .single();


    // ==========================================
    // ERROR CHECK
    // ==========================================

    if (roomError) {

        console.error(
            "Room creation error:",
            roomError
        );

        showMessage(
            "Could not create room!"
        );

        return;
    }


    // ==========================================
    // ADD HOST TO PLAYERS TABLE
    // ==========================================

   const {
    data: hostPlayer,
    error: playerError
} = await supabaseClient
    .from("players")
    .insert([
        {
            room_id: room.id,
            player_name: name,
            is_host: true,
            is_ready: true,
            score: 0
        }
    ])
    .select()
    .single();

if (playerError) {

    console.error(
        "Player creation error:",
        playerError
    );

    showMessage(
        "Room created, but host could not be added!"
    );

    return;
}

myPlayerId = hostPlayer.id;


    // ==========================================
    // UPDATE UI
    // ==========================================

    document.getElementById(
        "generatedRoomCode"
    ).textContent =
        currentRoomCode;


    document.getElementById(
        "hostSetup"
    ).style.display =
        "none";


    document.getElementById(
        "hostLobby"
    ).style.display =
        "block";


    document.getElementById(
        "hostPlayerList"
    ).innerHTML =
        `
        <div class="lobby-player">

            <span>
                ${name}
            </span>

            <span class="player-online">
                🟢 HOST
            </span>

        </div>
        `;


    playSound("success");

    showMessage(
        "Room created successfully!"
    );


    console.log(
        "Room saved:",
        room
    );

    currentMultiplayerRoomId =
    room.id;


startRoomRealtime(
    room.id,
    "hostPlayerList"
);
}


async function joinRoom() {

    const name =
        document.getElementById(
            "joinName"
        ).value.trim();
        myPlayerName = name;
        isMultiplayerHost = false;

    const code =
        document.getElementById(
            "roomCode"
        ).value.trim().toUpperCase();


    // ==========================================
    // BASIC VALIDATION
    // ==========================================

    if (!name) {

        showMessage(
            "Enter your name first!"
        );

        return;
    }


    if (code.length !== 5) {

        showMessage(
            "Enter a valid 5-character room code!"
        );

        return;
    }


    // ==========================================
    // FIND ROOM
    // ==========================================

    const {
        data: room,
        error: roomError
    } = await supabaseClient
        .from("rooms")
        .select("*")
        .eq("room_code", code)
        .maybeSingle();


    if (roomError) {

        console.error(
            "Room search error:",
            roomError
        );

        showMessage(
            "Could not find room!"
        );

        return;
    }


    if (!room) {

        showMessage(
            "Room not found!"
        );

        return;
    }


    // ==========================================
    // ADD PLAYER TO ROOM
    // ==========================================

    const { 
    data: hostPlayer,
    error: playerError 
} = await supabaseClient
    .from("players")
    .insert([
        {
            room_id: room.id,
            player_name: name,
            is_host: false,
            is_ready: true,
            score: 0
        }
    ])
    .select()
    .single();

if (playerError) {
    console.error(
        "Player creation error:",
        playerError
    );

    showMessage(
        "Room created, but host could not be added!"
    );

    return;
}

myPlayerId = hostPlayer.id;
    // ==========================================
    // SHOW JOINED LOBBY
    // ==========================================

    document.getElementById(
        "joinedRoomCode"
    ).textContent =
        code;


    document.getElementById(
        "joinSetup"
    ).style.display =
        "none";


    document.getElementById(
        "joinLobby"
    ).style.display =
        "block";


    // ==========================================
    // LOAD ALL PLAYERS
    // ==========================================

    await loadRoomPlayers(
        room.id,
        "joinPlayerList"
    );

    startRoomRealtime(
    room.id,
    "joinPlayerList"
);

    playSound("success");

    showMessage(
        "Joined room successfully!"
    );


    console.log(
        "Joined room:",
        room
    );
}
async function kickPlayer(playerId, playerName) {

    // Sirf HOST kick kar sakta hai
    if (!isMultiplayerHost) {
        showMessage("Only the host can kick players!");
        return;
    }

    if (!currentMultiplayerRoomId) {
        showMessage("Room not found!");
        return;
    }

    // Confirmation
    const confirmKick =
        confirm(`Kick ${playerName} from the room?`);

    if (!confirmKick) {
        return;
    }

    console.log(
        "KICKING PLAYER:",
        playerName,
        playerId
    );

    // Delete player from Supabase
    const { error } =
        await supabaseClient
            .from("players")
            .delete()
            .eq("id", playerId)
            .eq(
                "room_id",
                currentMultiplayerRoomId
            );
            console.log("DELETE RESULT:", {
    playerId,
    roomId: currentMultiplayerRoomId,
    error
});

    if (error) {

        console.error(
            "Kick player error:",
            error
        );

        showMessage(
            "Could not kick player!"
        );

        return;
    }

    // Refresh host's player list
    //await loadRoomPlayers(
      //  currentMultiplayerRoomId,
        //"hostPlayerList"
    //);
console.log("PLAYER KICK DELETE SUCCESS");

await loadRoomPlayers(
    currentMultiplayerRoomId,
    "hostPlayerList"
);

    showMessage(
        `${playerName} kicked from room!`
    );

    playSound("success");
}

function copyRoomCode() {

    if (!currentRoomCode)
        return;

    navigator.clipboard
        .writeText(currentRoomCode)
        .then(() => {

            showMessage(
                "Room code copied!"
            );

        })
        .catch(() => {

            showMessage(
                "Copy failed!"
            );

        });
}


function toggleReady() {

    const button =
        document.querySelector(
            ".ready-button"
        );

    if (!button)
        return;

    button.textContent =
        "READY ✓";

    button.classList.add(
        "ready-active"
    );

    showMessage(
        "You're ready!"
    );
}

async function startOnlineGame() {

    if (!currentMultiplayerRoomId) {

        showMessage(
            "Create a room first!"
        );

        return;
    }


    // Update room status
    const {
        error
    } = await supabaseClient
        .from("rooms")
        .update({
            status: "playing"
        })
        .eq(
            "id",
            currentMultiplayerRoomId
        );


    if (error) {

        console.error(
            "Game start error:",
            error
        );

        showMessage(
            "Could not start the game!"
        );

        return;
    }


    console.log(
        "Game started!"
    );

    playSound("success");

    showMessage(
        "Game started! 🎮"
    );


    // Host starts immediately
    await showMultiplayerGame();
}
async function showMultiplayerGame() {

    // ==========================================
    // HIDE ONLINE ROOM / LOBBY PANELS
    // ==========================================

    const roomPanels =
        document.querySelectorAll(
            ".room-panel"
        );

    roomPanels.forEach(
        panel => {
            panel.style.display = "none";
        }
    );


    // ==========================================
    // SHOW MAIN GAME SECTION
    // ==========================================

    const gameSection =
        document.getElementById("game");

    if (gameSection) {

        gameSection.style.display =
            "block";

        gameSection.scrollIntoView({
            behavior: "smooth"
        });
    }


    // ==========================================
    // UPDATE HEADING
    // ==========================================

    const heading =
        document.querySelector(
            ".game-heading"
        );

    if (heading) {

        heading.textContent =
            "GAME STARTED!";
    }


    const subtitle =
        document.querySelector(
            ".game-subtitle"
        );

    if (subtitle) {

        subtitle.textContent =
            "Spin the bottle and let the chaos begin.";
    }


    // ==========================================
    // LOAD ROOM PLAYERS
    // ==========================================

    if (!currentMultiplayerRoomId) {

        console.warn(
            "No multiplayer room ID found."
        );

        return;
    }


    const {
        data: roomPlayers,
        error
    } = await supabaseClient
        .from("players")
        .select("*")
        .eq(
            "room_id",
            currentMultiplayerRoomId
        )
        .order(
            "joined_at",
            {
                ascending: true
            }
        );


    if (error) {

        console.error(
            "Could not load room players:",
            error
        );

        showMessage(
            "Could not load players!"
        );

        return;
    }


    // ==========================================
    // COPY MULTIPLAYER PLAYERS
    // INTO LOCAL GAME ARRAY
    // ==========================================

    players.length = 0;

    roomPlayers.forEach(
        player => {

            players.push(
                player.player_name
            );

            scores[
                player.player_name
            ] = player.score || 0;
        }
    );


    // Reset turn
    currentPlayerIndex = 0;
    updateSpinButtonState();

    const spiceSection =
    document.getElementById("hostSpiceSection");

if (spiceSection) {
    spiceSection.style.display =
        isMultiplayerHost ? "block" : "none";
}


    // ==========================================
    // UPDATE BOTTLE
    // ==========================================

    await loadBottlePlayers(
        currentMultiplayerRoomId
    );


    // ==========================================
    // UPDATE CURRENT PLAYER
    // ==========================================

    updateCurrentPlayer();

    updateScore();


    // ==========================================
    // HIDE LOCAL ADD PLAYER AREA
    // ==========================================

    const playerArea =
        document.querySelector(
            ".player-area"
        );

    if (playerArea) {

        playerArea.style.display =
            "none";
    }


    console.log(
        "Multiplayer players loaded:",
        players
    );
}
// ==========================================
// LOAD PLAYERS INTO BOTTLE
// ==========================================
// ==========================================
// LOAD ROOM PLAYERS — LOBBY
// ==========================================

async function loadRoomPlayers(roomId, elementId) {

    const {
        data: roomPlayers,
        error
    } = await supabaseClient
        .from("players")
        .select("*")
        .eq("room_id", roomId)
        .order("joined_at", {
            ascending: true
        });

    if (error) {

        console.error(
            "Load room players error:",
            error
        );

        return;
    }

    const list =
        document.getElementById(elementId);

    if (!list) {

        console.error(
            "Player list element not found:",
            elementId
        );

        return;
    }

    list.innerHTML = "";

    roomPlayers.forEach(player => {

        const playerDiv =
            document.createElement("div");

        playerDiv.className =
            "lobby-player";

       playerDiv.innerHTML = `
    <span>
        ${player.player_name}
    </span>

    <span>
        ${
            player.is_host
                ? "🟢 HOST"
                : isMultiplayerHost
                    ? `
                        <button
                            class="kick-button"
                            onclick="kickPlayer('${player.id}', '${player.player_name.replace(/'/g, "\\'")}')"
                        >
                            KICK
                        </button>
                      `
                    : ""
        }
    </span>
        `;

        list.appendChild(playerDiv);
    });

    console.log(
        "Room players loaded:",
        roomPlayers
    );
}

async function loadBottlePlayers(roomId) {

    const {
        data: playersData,
        error
    } = await supabaseClient
        .from("players")
        .select("*")
        .eq("room_id", roomId)
        .order("joined_at", {
            ascending: true
        });

    if (error) {

        console.error(
            "Bottle players error:",
            error
        );

        showMessage(
            "Could not load bottle players!"
        );

        return;
    }

    const container =
        document.getElementById(
            "bottlePlayers"
        );

    if (!container) {

        console.error(
            "bottlePlayers element not found!"
        );

        return;
    }

    container.innerHTML = "";

    playersData.forEach(
        (player, index) => {

            const playerElement =
                document.createElement("div");

            playerElement.className =
                "bottle-player";

            playerElement.textContent =
                player.player_name;

            playerElement.dataset.playerId =
                player.id;

            playerElement.dataset.index =
                index;

            container.appendChild(
                playerElement
            );
        }
    );

    positionBottlePlayers();

    console.log(
        "Bottle players loaded:",
        playersData
    );
}
// ==========================================
// POSITION PLAYERS AROUND BOTTLE
// ==========================================

function positionBottlePlayers() {

    const playerElements =
        document.querySelectorAll(
            "#bottleCircle .bottle-player"
        );

    const total =
        playerElements.length;

    if (!total) return;

    const radius = 190;

    playerElements.forEach(
        (player, index) => {

            const angle =
                (360 / total) * index - 90;

            const radians =
                angle * Math.PI / 180;

            const x =
                Math.cos(radians) * radius;

            const y =
                Math.sin(radians) * radius;

            player.style.left =
                `calc(50% + ${x}px)`;

            player.style.top =
                `calc(50% + ${y}px)`;

            player.style.transform =
                "translate(-50%, -50%)";
        }
    );
}