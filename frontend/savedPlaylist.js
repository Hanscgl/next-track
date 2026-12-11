const saveButton = document.getElementById("saved-button")  
saveButton.addEventListener("click", function () {          

    hentPlaylists();
});

/* --- ideen bag funktionen hentPlaylists ---
1. Tømmer variablen addToQueuePlaylisteId i sharedQueue.js, så der ikke er nogen playliste valgt
2. Finder området til visning af numre og fjerner det gamle indhold. Hvis der ikke er valgt en bruger, vises en besked og funktionen afsluttes.
3. Henter den valgte brugers gemte playlister fra serveren og læser svaret som JSON.
4. Finder området til playlister og fjerner det gamle indhold.
5. Gennemgår alle gemte playlister og opretter en knap for hver playliste med dens navn.
6. Lytter efter klik på en playlisteknap, og når der klikkes, hentes numrene fra den valgte playliste fra serveren.
7. Fjerner det gamle indhold i midtersektionen og viser numrene i playlisten. Hvis playlisten er tom, vises en besked.
8. Gemmer de hentede numre i currentTracks og opdaterer addToQueuePlaylisteId med den valgte playliste's id.
9. Til sidst tilføjes playlistens knap til venstre sektion.  
 
*/

async function hentPlaylists() {
    addToQueuePlaylisteId = "";                                     // tømmer variablen i sharedQueue.js !
    const playlistView = document.getElementById("playlist-view");  // Finder området til visning af numre
    playlistView.innerHTML = "";                                    

    if (!activeUser) {                          // Tjekker om en bruger er valgt
        console.log("Ingen bruger valgt!");
        alert("Vælg først en bruger");
        return;
    }

      

    const queueBtn = document.getElementById("queue-button");
    const savePlaylistBtn = document.getElementById("save-button")
    savePlaylistBtn.classList.add("hidden");        // HVIS playlisten er gemt - TILFØJES 'hidden'-class til savePlaylistBtn
    queueBtn.classList.remove("hidden");            // derefter FJERNES 'hidden'-class fra queueBtn


    const response = await fetch(`/api/users/${activeUser.user_id}/playlists/`);        // Henter den valgte brugers playlister
    const savedPlaylists = await response.json() ;                                      
    
    console.log(activeUser.screen_name, savedPlaylists.length, 'har gemte playlister'); 

    const newPlaylist = document.getElementById("new-playlist");        
        newPlaylist.innerHTML = "";                                    
    for (const playlist of savedPlaylists) {                            // Gennemgår alle gemte playlister og pretter en knap for hver playliste
        console.log(playlist.name, 'ved id:', playlist.playlist_id);
        
        const button = document.createElement("button");    
        button.textContent = playlist.name;                 

        button.addEventListener("click", async function () {                                
            const response = await fetch(`/api/playlist/${playlist.playlist_id}/tracks/`);  // Henter numrene fra den valgte playliste
            const tracks = await response.json();                                           

            playlistView.innerHTML = "";    

            if (tracks.length === 0) {                                          // Tjekker om playlisten er tom
                playlistView.textContent = "Ingen numre i denne playliste.";    
            }

            for (const track of tracks) {                                           // Gennemgår alle numrene i playlisten og HTML-dom
                const p = document.createElement("p");                              
                p.textContent = track.title + "----Artist: " + track.stage_name;    
                playlistView.appendChild(p);                                        
            }
            currentTracks = tracks ;
            console.log(currentTracks);
            addToQueuePlaylisteId = playlist.playlist_id;   // Så ved add to queue, hvilken playliste der skal i køen !!
            console.log("playlisten med id'et", addToQueuePlaylisteId, "er valgt");
            
        });

        newPlaylist.appendChild(button); 
    }
};
