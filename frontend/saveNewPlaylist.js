const savePlaylistBtn = document.getElementById("save-button")
savePlaylistBtn.addEventListener('click', savePlaylist)

async function savePlaylist() {

    // TJEKKER OM DER ER VALGT EN BRUGER FØR DER FORSØGES, AT GEMME PLAYLISTEN
    if (!activeUser) {
        alert("Vælg først en bruger.");
        return;
    }

    const trackIds = [];
    for (const track of currentTracks) { // currentTracks i newPlaylist.js linje 159
        trackIds.push(track.track_id);
    }

    const playlistName = genreName + " fra " + minV + " til " + maxV; // Navnet på playlisten som oprettes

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
    alert("Playlisten " + playlistName + " er blevet gemt.")
    
    /* Skift visning mellem knapperne, HVIS playlisten er gemt - FJERNES 
        'hidden'-class fra queueBtn OG derefter tilføjes 'hidden'-class 
        til savePlaylistBtn

    */
    const queueBtn = document.getElementById("queue-button");
    queueBtn.classList.remove("hidden");
    savePlaylistBtn.classList.add("hidden");
    console.log("Queue-KNAP:", queueBtn.className, "Save-KNAP:", savePlaylistBtn.className)

}

