const songTitleElement = document.getElementById("song-title");
const artistNameElement = document.getElementById("artist-name");
const nextSongButton = document.getElementById("next-song-btn");

let currentlyPlayingSong = 0;
let ispaused = false;

function NowPlaying(track) {
    songTitleElement.textContent = track.title;
    artistNameElement.textContent = track.stage_name;
    console.log(track.title + " by " + track.stage_name);
}

nextSongButton.addEventListener('click', nextSong)

function nextSong() {
    if (currentTracks.length === 0) {
        alert("Ingen sange i køen.");
        return;
    }
    NowPlaying(currentTracks[currentlyPlayingSong]);
    currentlyPlayingSong ++;

    if (currentlyPlayingSong >= currentTracks.length) {
        currentlyPlayingSong = 0;
    }
}

