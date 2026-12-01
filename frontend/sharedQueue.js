const addToQueueBtn = document.getElementById("queue-button")
addToQueueBtn.addEventListener('click', addToQueue)

let selectedPlaylistId = null;

async function addToQueue() {
    /*if (selectedPlaylistId === null {
        alert("Save or select a playlist first.");
        return;
    }*/

    const response = await fetch ("(`/api/queue/playlists/${selectedPlaylistId}´", {
        method: "POST",
    });
}

const playlistId = request.params.playlistId;

/*function addPlaylistToQueue(playlistId) {

    sharedQueue.push(playlistId);
    console.log("Queue:", sharedQueue);

SELECT playlist_id, playlist_position
FROM playlist_in_queue
WHERE queue_id = 1
ORDER BY playlist_position;    
    */


