const addToQueueBtn = document.getElementById("queue-button");
const sharedQueueHTML = document.getElementById("shared-queue");

// Her gemmer vi playlist_id'et - kommer enten fra 'saveNewPlaylist.js' eller 'savedPlaylist.js'
let addToQueuePlaylisteId;
let nextQueueId;

addToQueueBtn.addEventListener("click", addToQueue);

async function addToQueue() {
    if (!addToQueuePlaylisteId) {
        alert("Create or select a playlist first!");
        return;
    }

    // 1. Find eller opret kø-ID
    const queueRes = await fetch("/api/queue/id/"); //Læser det sidste kø-id fra serveren
    const queueData = await queueRes.json();
    const lastQueue = Number(queueData[0].last_queue); // Undersøg

    if (lastQueue === 0) {
        nextQueueId = 1;
        await fetch(`/api/queue/${nextQueueId}/newQueue`);
    } else {
        nextQueueId = lastQueue;
    }

    // 2. Tilføj playlisten til køen på serveren
    await fetch(`/api/queue/${nextQueueId}/playlists/${addToQueuePlaylisteId}`, {
        method: "POST",
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            playlistId: addToQueuePlaylisteId,
            queueId: nextQueueId
        })
    });

    // 3. Hent sangene fra playlisten og vis dem i #shared-queue
    const tracksRes = await fetch(`/api/playlist/${addToQueuePlaylisteId}/tracks/`);
    const tracks = await tracksRes.json();

    for (const track of tracks) {
        const p = document.createElement("p");
        p.textContent = `${track.title} ---- Artist: ${track.stage_name}`;
        sharedQueueHTML.appendChild(p);
    }
}