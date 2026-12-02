const addToQueueBtn = document.getElementById("queue-button");
const sharedQueueHTML = document.getElementById("shared-queue");

/**
 * ROUND-ROBIN SKAL STARTE MED 0
 * 
 */

// her gemmer vi playlist_id'et - kommer enten fra 'saveNewPlaylist.js' eller 'savedPlaylist.js'
let addToQueuePlaylisteId; // Så ved add to queue, hvilken playliste der skal i køen

addToQueueBtn.addEventListener('click', addToQueue);

let nextQueueId;
async function addToQueue() {
    if (!addToQueuePlaylisteId) {
        alert("Create or select a playlist first!");
        return;
    }


    console.log("Den valgte playliste, kan nu hentes af 'Add To Queue'-knap, pl_ID:", addToQueuePlaylisteId)

    const response = await fetch(`/api/queue/id/`);
    const svar = await response.json();
    console.log(svar)

    if (Number(svar[0].last_queue) === 0){
        nextQueueId = 1;
        await fetch(`/api/queue/${nextQueueId}/newQueue`);
        console.log(nextQueueId);
        return;
    } else if (svar[0].last_queue === 1){
        console.log(nextQueueId)
        
    }

    

}