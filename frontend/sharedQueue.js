const addToQueueBtn = document.getElementById("queue-button");
const queueTracksHTML = document.getElementById("queue-tracks");


let addToQueuePlaylisteId;  // Her gemmer vi playlist_id'et - kommer enten fra 'saveNewPlaylist.js' eller 'savedPlaylist.js'
let valgteQueueId;          // Den kø som bruges og som skal have de nye playlister i  
let nextPlaylistPosition;   // Positionen for den NYE playliste-position i køen

 // UDEN array - vil det crashe, hvis man trykker next før playlisten er lagt i køen. Da vi læser denne variabel som et array senere
let currentQueueTracks = [];     // Køens sange, som hentes fra databasen - bruges i nowPlaying 

addToQueueBtn.addEventListener("click", addToQueue);

/* ----- IDEEN step 1: Find den eksisterende kø ved ID, hvis der er ingen kø så opret en kø i databasen ---
    Serveren bedes om at læse tabellen, hvor den sender et svar tilbage som kan 
    enten indholde noget eller intet:  1 / NULL
 */

async function addToQueue() {
    if (!addToQueuePlaylisteId) {
        alert("Create or select a playlist first!");
        return;
    }

    // 1. Find eller opret kø-ID
    const queueRes = await fetch("/api/queue/id/");     //Læser det sidste kø-id fra serveren
    const queueData = await queueRes.json();            // SQL 'MAX' Giver null når tabellen er tom!
    const lastQueue = Number(queueData[0].last_queue);  // Der er kun en kø... bevidst
    console.log("Serveren bedes om at tjekke efter sidste / største queue_id ... ID:", lastQueue)
    
    console.log("TJEK UDFØRES")
    if (lastQueue === 0) {
        valgteQueueId = 1;
        await fetch(`/api/queue/${valgteQueueId}/newQueue`, {method: "POST"});      // opretter et nyt kø-ID hvis der ikke er nogen kø
        console.log("Serveren har TILFØJET næste Queue ved ID:", valgteQueueId);
    } else {
        valgteQueueId = lastQueue;
        console.log("Serveren har FUNDET SIDSTE Queue ved ID:", valgteQueueId);
    }
    
      /* ----- IDEEN step 2: Find den næste ledige plads i køen, og gem playlisten der ---
        a) Serveren bedes om den HØJESTE playlist_position i køen (SQL 'MAX ... where queue_id = $1')
           Svaret er et array:  [{ last_position: 3 }]  eller  [{ last_position: null }] hvis køen er tom
        b) null  → køen er tom, så playlisten får plads 0
           ellers → sidste plads + 1  (samme idé som nextPlaylistId i server.js)
        c) Vi sender queueId, playlistId og position som JSON i body (POST)
           → serveren indsætter en ny række i tabellen playlist_in_queue
           
        OBS: unique(queue_id, playlist_position) i databasen sørger for,
             at to playlister aldrig kan få samme plads i samme kø
     */
    // Undersøger om køen har playlister og ved hvilke positioner
    // henter en positionsværdi
    const sidstePositionResult = await fetch (`/api/queue/${valgteQueueId}/playlistPositions`);
    const posResult = await sidstePositionResult.json();
    const sidstePosition = posResult[0].last_position;
    console.log("FIND kø-positionen for forrige playliste i databasen")

    console.log("Database-svar:", posResult, "FORRIGE playlist_position:", sidstePosition);
    if ( sidstePosition === null) {
        nextPlaylistPosition = 0;
        console.log("Der var ingen playlister til køen med ID'et:", valgteQueueId)
    } else {
        nextPlaylistPosition = sidstePosition + 1;
    }
    console.log("Playlisten får position:", nextPlaylistPosition, " - ikke sendt endnu")

    
    
    // 2. Tilføj playlisten til køen på serveren
    const tilføjPlaylistTilKøen = await fetch(`/api/queue/${valgteQueueId}/playlists/${addToQueuePlaylisteId}`, {
        method: "POST",
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            playlistId: addToQueuePlaylisteId,
            queueId: valgteQueueId,
            position: nextPlaylistPosition
        })
    });
    const svarPlaylistIkø = await tilføjPlaylistTilKøen.json();
    
    console.log("Blev playlisten", addToQueuePlaylisteId, " tilføjet til kø", valgteQueueId, "? -", svarPlaylistIkø.ok)
    
    /* ----- IDEEN step 3: Hent HELE køens sange og vis dem i #queue-tracks ---
        a) Serveren samler sangene via joins: playlist_in_queue → playlist_track → tracks → albums → artists
           og sorterer først efter playlistens plads i køen, derefter efter sangens plads i playlisten
        b) Sangene gemmes i currentQueueTracks, så nowPlaying.js kan afspille dem
        c) Vi tømmer #queue-tracks med innerHTML = "" FØR løkken.
           Ellers vises de gamle sange to gange, fordi vi henter HELE køen hver gang
        d) for...of laver ét <p> pr. sang
        
        OBS: Det er kun visningen (HTML) der tømmes – køen i databasen bliver ikke slettet
     */

    // 3. Hent sangene fra hele køen og vis dem i div kassen med id'et #queue-tracks - KØEN TØMMES IKKE I DB
    const tracksRes = await fetch(`/api/queue/tracks/${valgteQueueId}`);
    const tracks = await tracksRes.json();
    currentQueueTracks = tracks;
    console.log("--- Her hentes køens sange --- ", tracks)

    // Byg derfor noget HTML med de tracks der er i køen
    queueTracksHTML.innerHTML = "";
    for (const track of tracks) {
        const p = document.createElement("p");
        p.textContent = `${track.title} ---- Artist: ${track.stage_name}`;
        queueTracksHTML.appendChild(p);
    }
}