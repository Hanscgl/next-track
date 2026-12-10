const addToQueueBtn = document.getElementById("queue-button");
const sharedQueueHTML = document.getElementById("shared-queue");


let addToQueuePlaylisteId;  // Her gemmer vi playlist_id'et - kommer enten fra 'saveNewPlaylist.js' eller 'savedPlaylist.js'
let valgteQueueId;          // Den kø som bruges og som skal have de nye playlister i  
let lastPlaylistPosition;   // Positionen for den sidste playliste og nuværende playliste?

let currentQueueTracks;     // Køens sange, som hentes fra databasen - bruges i nowPlayling 

addToQueueBtn.addEventListener("click", addToQueue);

async function addToQueue() {
    if (!addToQueuePlaylisteId) {
        alert("Create or select a playlist first!");
        return;
    }

    // 1. Find eller opret kø-ID
    const queueRes = await fetch("/api/queue/id/");     //Læser det sidste kø-id fra serveren
    const queueData = await queueRes.json();
    const lastQueue = Number(queueData[0].last_queue);  // Undersøg
    console.log("Serveren bedes om at tjekke efter sidste / største queue_id ... ID:", lastQueue)
    
    console.log("TJEK UDFØRES")
    if (lastQueue === 0) {
        valgteQueueId = 1;
        await fetch(`/api/queue/${valgteQueueId}/newQueue`, {method: "POST"});      // opretter et nyt kø-ID hvis der ikke er nogen kø
        console.log("Serveren har TILFØJET næste Queue ved ID:", valgteQueueId);
    } else {
        valgteQueueId = lastQueue;
        console.log("Serveren har FUDNET SIDSTE Queue ved ID:", valgteQueueId);
    }
    

    // Undersøger om køen har playlister og ved hvilke positioner
    // henter en positionsværdi
    const lastPlaylistPositionResult = await fetch (`/api/queue/${valgteQueueId}/playlistPositions`);
    const PosResult = await lastPlaylistPositionResult.json();
    console.log("FIND kø-positionen for forrige playliste i databasen")

    console.log("Database-svar:", PosResult, "FORRIGE playlist_position:", PosResult[0].last_position);
    if ( PosResult === null) {
        lastPlaylistPosition = 0;
        console.log("Der var ingen playlister til køen med ID'et:", valgteQueueId)
    } else {
        lastPlaylistPosition = PosResult[0].last_position + 1;
    }
    console.log("Playlisten får position:", lastPlaylistPosition, " - ikke sendt endnu")

    
    
    // 2. Tilføj playlisten til køen på serveren
    const tilføjPlaylistTilKøen = await fetch(`/api/queue/${valgteQueueId}/playlists/${addToQueuePlaylisteId}`, {
        method: "POST",
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            playlistId: addToQueuePlaylisteId,
            queueId: valgteQueueId,
            position: lastPlaylistPosition
        })
    });
    const svarPlaylistIkø = await tilføjPlaylistTilKøen.json();
    
    console.log("Blev playlisten", addToQueuePlaylisteId, " tilføjet til kø", valgteQueueId, "? -", svarPlaylistIkø.ok)

    // 3. Hent sangene fra playlisten og vis dem i #shared-queue
    const tracksRes = await fetch(`/api/queue/tracks/${valgteQueueId}`);
    const tracks = await tracksRes.json();
    currentQueueTracks = tracks;
    console.log("--- Her hentes køens sange --- ", tracks)
    for (const track of tracks) {

        const p = document.createElement("p");
        p.textContent = `${track.title} ---- Artist: ${track.stage_name}`;
        sharedQueueHTML.appendChild(p);
    }
}