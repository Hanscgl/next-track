// OPRETTER VARIABLER FOR DE RELEVANTE ELEMENTER - SANG TITEL, ARTIST OG NEXT SONG KNAPPEN.
const songTitleElement = document.getElementById("song-title");
const artistNameElement = document.getElementById("artist-name");
const nextSongBtn = document.getElementById("next-song-btn");
const pauseBtn = document.getElementById("pause-btn")
const progressBar = document.getElementById("progress-bar");

let currentlyPlayingSong = 0;   // Currently playing song bliver sat til 0

function NowPlaying(track) {
    songTitleElement.textContent = track.title;
    artistNameElement.textContent = track.stage_name;
    
    progressBar.value = 0;                          // Nulstiller progress baren når en ny sang bliver sat på.
    progressBar.max = track.milliseconds / 1000;    // laver sangens længe om til sekunder i stedet for millisekunder
    
    console.log(track.title + " by " + track.stage_name);
}

nextSongBtn.addEventListener('click', nextSong)

function nextSong() {
    if (currentQueueTracks.length === 0) {
        alert("Ingen sange i køen.");
        return;
    }
    NowPlaying(currentQueueTracks[currentlyPlayingSong]); // det nye her er variablen currentQueueTracks som hentes fra sharedQueue 
    currentlyPlayingSong ++;

    if (currentlyPlayingSong >= currentQueueTracks.length) { 
        currentlyPlayingSong = 0;
    }
}

// ÆNDRER PAUSE/PLAY KNAPPENS UDSEENDE

let isPaused = true;

updateButtonIcon()

pauseBtn.addEventListener("click", pauseAndPlay);

function pauseAndPlay() {
    isPaused = !isPaused
    updateButtonIcon()
    console.log(isPaused)
}
function updateButtonIcon() {
    if (isPaused) {
        pauseBtn.innerHTML = "<img src='play-circle.svg' alt='Play button'>"
    }
    else {
        pauseBtn.innerHTML = "<img src='pause-circle.svg' alt='Pause button'>"
    }
}
    
// PROGRESS BAR

setInterval(function () {
    if (!isPaused && progressBar.value < progressBar.max) {
        progressBar.value++;
    }
}, 1000);