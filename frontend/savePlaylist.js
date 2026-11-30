const savePlaylistBtn = document.getElementById("save-button")
savePlaylistBtn.addEventListener('click', savePlaylist)

async function savePlaylist() {
    if (!activeUser) {          // TJEKKER OM DER ER VALGT EN BRUGER FØR DER FORSØGES, AT GEMME PLAYLISTEN
        alert("Vælg først en bruger.");
        return;
    }

    const trackIds = [];
    for (const track of currentTracks) {
        trackIds.push(track.track_id);
    }

    const playlistName = genreId.name + " fra år " + minV + " til " + maxV;

    const response = await fetch('/api/playlists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }, //fortæller Express, at indholdet er JSON så Express ved, at den skal pakke det ud i request.body
        body: JSON.stringify({  //oversætter objektet til en tekststreng, fordi HTTP kun kan sende rå tekst
            userId: activeUser.user_id,
            name: playlistName,
            trackIds: trackIds
        })
    });
    const result = await response.json();
    console.log("Ny playliste gemt med ID: ", result.playlistId)
    alert("Playlisten " + playlistName + " er blevet gemt.")
}

