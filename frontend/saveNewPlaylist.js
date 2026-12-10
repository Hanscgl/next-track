const savePlaylistBtn = document.getElementById("save-button")
savePlaylistBtn.addEventListener('click', savePlaylist)

async function savePlaylist() {
    addToQueuePlaylisteId = ""; // tømmer variablen i sharedQueue.js

    if (!activeUser) {                          // TJEKKER OM DER ER VALGT EN BRUGER FØR DER FORSØGES, AT GEMME PLAYLISTEN
        alert("Vælg først en bruger.");
        return;
    } else if (currentTracks.length === 0) {    // Vi tilføjer endnu et TJEK = er der overhovedet nogle sange i playlisten skal gemmes?
        alert("Ingen sange i playlisten!");
        return;
    }

    const trackIds = [];
    for (const track of currentTracks) {        // currentTracks i newPlaylist.js linje 11 og 237
        trackIds.push(track.track_id);
    }

    const playlistName = valgteParametreForPlaylisten.genreNavn + " fra " + minV + " til " + maxV;  // Navnet på playlisten som oprettes
    console.log(valgteParametreForPlaylisten.genreNavn)                                             // Tjek øverste forklaring i newPlaylist.js
    const response = await fetch('/api/playlists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },    //fortæller Express, at indholdet er JSON så Express ved, at den skal pakke det ud i request.body
        body: JSON.stringify({                              //oversætter objektet til en tekststreng, fordi HTTP kun can sende rå tekst
            userId: activeUser.user_id,
            name: playlistName,
            trackIds: trackIds
        })
    });

    // FEEDBACK PÅ, AT PLAYLISTEN ER BLEVET GEMT
    const result = await response.json();
    console.log("Ny playliste gemt med ID: ", result.playlistId)
    addToQueuePlaylisteId = result.playlistId;                      // Så ved add to queue, hvilken playliste der skal i køen
    alert("Playlisten " + playlistName + " er blevet gemt.")
    console.log("playlisten med id'et", addToQueuePlaylisteId, "er valgt");

    const queueBtn = document.getElementById("queue-button");   // Skift visning mellem knapperne
    queueBtn.classList.remove("hidden");                        // HVIS playlisten er gemt - FJERNES 'hidden'-class fra queueBtn
    savePlaylistBtn.classList.add("hidden");                    // derefter TILFØJES 'hidden'-class til savePlaylistBtn
}

