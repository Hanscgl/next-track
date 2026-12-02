const savePlaylistBtn = document.getElementById("save-button")
savePlaylistBtn.addEventListener('click', savePlaylist)



async function savePlaylist() {
    addToQueuePlaylisteId = ""; // tømmer variablen i sharedQueue.js
    // TJEKKER OM DER ER VALGT EN BRUGER FØR DER FORSØGES, AT GEMME PLAYLISTEN
    // Vi tilføjer endnu et TJEK = er der overhovedet nogle sange i playlisten skal gemmes?
    if (!activeUser) {
        alert("Vælg først en bruger.");
        return;
    } else if (currentTracks.length === 0) { 
        alert("Ingen sange i playlisten!");
        return;
    }

    const trackIds = [];
    for (const track of currentTracks) { // currentTracks i newPlaylist.js linje 11 og 237
        trackIds.push(track.track_id);
    }

    const playlistName = valgteParametreForPlaylisten.genreNavn + " fra " + minV + " til " + maxV; // Navnet på playlisten som oprettes
    console.log(valgteParametreForPlaylisten.genreNavn) // Tjek øverste forklaring i newPlaylist.js
    const response = await fetch('/api/playlists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }, //fortæller Express, at indholdet er JSON så Express ved, at den skal pakke det ud i request.body
        body: JSON.stringify({  //oversætter objektet til en tekststreng, fordi HTTP kun kan sende rå tekst
            userId: activeUser.user_id,
            name: playlistName,
            trackIds: trackIds
        })
    });

    // Feedback på, at playlisten er blevet gemt
    const result = await response.json();
    console.log("Ny playliste gemt med ID: ", result.playlistId)
    addToQueuePlaylisteId = result.playlistId; // Så ved add to queue, hvilken playliste der skal i køen
    alert("Playlisten " + playlistName + " er blevet gemt.")
    console.log("playlisten med id'et", addToQueuePlaylisteId, "er valgt");

    /* Skift visning mellem knapperne, HVIS playlisten er gemt - FJERNES 
        'hidden'-class fra queueBtn OG derefter tilføjes 'hidden'-class 
        til savePlaylistBtn

    */
    const queueBtn = document.getElementById("queue-button");
    queueBtn.classList.remove("hidden");
    savePlaylistBtn.classList.add("hidden");
    // console.log("Queue-KNAP class:", queueBtn.className, "Save-KNAP class:", savePlaylistBtn.className)

}

