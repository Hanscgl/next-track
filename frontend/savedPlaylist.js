const saveButton = document.getElementById("saved-button") // Finder knappen Saved Playlists i HTML
saveButton.addEventListener("click", function () { // Kalder funktionen hentPlaylists ved klik

    hentPlaylists();
});
//console.log("Sara test");
async function hentPlaylists() {
    addToQueuePlaylisteId = ""; // tømmer variablen i sharedQueue.js
    const playlistView = document.getElementById("playlist-view"); // Finder området til visning af numre
    playlistView.innerHTML = ""; // Fjerner det gamle indhold

    if (!activeUser) {  // Tjekker om en bruger er valgt
        console.log("Ingen bruger valgt!");
        alert("Vælg først en bruger");
        return;
    }

    /*
    Herunder beder vi om knapperne under den viste playliste om, at skifte mellem 'hidden' og 'ikke hidden'
    - så brugeren kan gemme playlisten 
    */    

    const queueBtn = document.getElementById("queue-button");
    const savePlaylistBtn = document.getElementById("save-button")
    savePlaylistBtn.classList.add("hidden");
    queueBtn.classList.remove("hidden");


    const response = await fetch(`/api/users/${activeUser.user_id}/playlists/`); // Henter den valgte brugers playlister
    const savedPlaylists = await response.json() ; // Læser svaret fra serveren som JSON
    
    console.log(activeUser.screen_name, savedPlaylists.length, 'har gemte playlister'); // Konsol rapport

    const newPlaylist = document.getElementById("new-playlist");  // Finder området til playlister
        newPlaylist.innerHTML = "";  // Fjerner det gamle indhold
    for (const playlist of savedPlaylists) {  // Gennemgår alle gemte playlister
        console.log(playlist.name, 'ved id:', playlist.playlist_id);
        
        const button = document.createElement("button");  // Opretter en knap for hver playliste
        button.textContent = playlist.name;  // Viser playlistens navn på knappen
        button.addEventListener("click", async function () {  // Lytter efter klik på en playliste
        
            const response = await fetch(`/api/playlist/${playlist.playlist_id}/tracks/`);  // Henter numrene fra den valgte playliste
            const tracks = await response.json();  // Læser svaret som JSON
            // console.log(tracks);  // Viser numrene i konsollen

            playlistView.innerHTML = ""; // Fjerner det gamle indhold

            if (tracks.length === 0) {  // Tjekker om playlisten er tom
                playlistView.textContent = "Ingen numre i denne playliste.";  // Viser en besked, hvis playlisten er tom
            }

            for (const track of tracks) { // Gennemgår alle numrene i playlisten
                const p = document.createElement("p"); // Opretter et p-element for hvert nummer
                p.textContent = track.title + "----Artist: " + track.stage_name; // Sætter nummerets titel som tekst
                playlistView.appendChild(p); // Tilføjer nummeret til midtersektionen
            }
            currentTracks = tracks ;
            // console.log(currentTracks);  // Viser numrene i konsollen - samt vis at JSON-objektet bliver gemt i en variabel som er vores playlist-viser-dims
            console.log(currentTracks);
            addToQueuePlaylisteId = playlist.playlist_id; // Så ved add to queue, hvilken playliste der skal i køen
            console.log("playlisten med id'et", addToQueuePlaylisteId, "er valgt");
            
        });

        newPlaylist.appendChild(button); // Tilføjer playlistens knap til venstre sektion
    }
};
    
    



/*
const savedButton = document.getElementById("saved-button");
const newPlaylist = document.getElementById("new-playlist");

savedButton.addEventListener("click", function(){
    newPlaylist.innerHTML = "";
})*/