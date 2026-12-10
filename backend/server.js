import express from 'express';              // En pakke værktøjer, som vi importerer
import { pool } from '../db/connect.js';    // pool opretholder forbindelde til databasen, sådan at der ikke skal oprettes en ny forbindelse for hver forspørgsel

const db = pool(); // For nemmere at kunne referere til databasen

const port = process.env.PORT || 3002;         // Porten til vores lokale webserver og render
const server = express();   // Danner et server-objekt og refererer til det gennem variablen server

server.use(express.static('frontend')); // Gør hele frontend mappen tilgængelig for, at hente HTML, CSS, billeder og JavaScript


server.use(express.json());     // Alt indkommende data bliver automatisk oversat til JSON, ellers kan serveren ikke læse dette.
server.use(onEachRequest);      // Laver en console.log for hver handling

server.get('/api/genres/', onGetGenres);                            // Linje 31
server.get('/api/savedPlaylist/', onGetPlaylists)                   // Linje 54
server.get('/api/users/', onGetUsers);                              // Linje 65 | Henter alle brugere
server.get('/api/users/:userId/playlists/', onGetUserPlaylists);    // Linje 74 | Henter den valgte brugers playlister
server.get('/api/playlist/:id/tracks/', onGetPlaylistTracks);       // Linje 39 | Henter numrene fra den valgte playlist
server.get('/api/queue/id/', onGetQueueId);

server.get('/api/queue/:queueId/playlistPositions', onGetPlaylistPositionInQueue); // Vi henter sidste playlist position ud fra givne queueId

server.get('/api/queue/tracks/:queueId', onGetTracksFromQueue)

server.post('/api/queue/:id/newQueue', onPostNewQueue); // Skal køres gennem en POST regel !
server.post('/api/playlists', onPostPlaylist) // Linje 142
server.post('/api/queue/:queueId/playlists/:playlistId', onPostQueuePlaylist) // Linje 170


// Laver ny playliste: 15 tilfældige sange ud fra genre og årti
server.get('/api/newPlaylist/:genreId/:minValue/:maxValue', onGetNewPlaylist)   // Linje 90

server.listen(port, onServerReady); // Lytter på porten og laver en console.log, som fortæller at serveren er oppe 

// HENTER GENRE FRA GENRES.CSV OG OPSTILLER DEM I ALFABETISK RÆKKEFØLGE
async function onGetGenres(request, response) {

    const dbResult = await db.query(`
        select   name, genre_id
        from     genres
        order by genre_id asc
        `);
    response.json(dbResult.rows);
}

// Henter tracks fra den valgte playliste og opstiller dem efter position i stigende rækkefølge
async function onGetPlaylistTracks(request, response) {
    const playlistId = request.params.id;  // Henter playlistens ID

    // HENTER NUMRENE FRA DATABASEN
    const dbResult = await db.query(`
        select pl.user_id, pt.playlist_id, t.track_id, t.title, t.milliseconds, ar.stage_name
        from playlists pl
        
        join playlist_track pt  using (playlist_id)
        join tracks         t   using (track_id)
        join albums         al  using (album_id)
        join artists        ar  using (artist_id)
        
        where pt.playlist_id = $1
        order by pt.position asc
    `, [playlistId]);

    response.json(dbResult.rows); // Sender resultatet til frontend
}
// HENTER GEMTE PLAYLISTER FRA PLAYLISTS.CSV OG OPSTILLER DEM I RÆKKEFØLGE EFTER ID(fra laveste til højeste)
async function onGetPlaylists(request, response) {
    const dbResult = await db.query(`
        select  playlist_id, name, user_id, created
        from    playlists
        order by playlist_id asc

        `);
    response.json(dbResult.rows);
}

// HENTER BRUGERNE
async function onGetUsers(request, response) {
    const dbResult = await db.query(`
    select      user_id, screen_name
    from        users
    order by    user_id asc
  `);
    response.json(dbResult.rows);
}

// HENTER USER PLAYLISTS UD FRA userId
async function onGetUserPlaylists(request, response) {
    const userId = request.params.userId;

    const dbResult = await db.query(`
        select      playlist_id, name, user_id, created
        from        playlists
        where       user_id = $1
        order by    playlist_id asc
        `,
        [userId])
    response.json(dbResult.rows);
}

//lav en ny liste, som er en playliste lavet ud fra vores parametre
async function onGetNewPlaylist(request, response) {

    const genreNavn = request.params.genreId;
    const minYear = parseInt(request.params.minValue);
    const maxYear = parseInt(request.params.maxValue);

    /*                  --- SQL for filtreringen af sange ---
    
     IDEEN: At der skal udvælges 15 sange ud fra parametrene (genre, start-årstal & slut-årstal)
            Ud fra ER-modellen kan vi se, hvilke tabeller vi skal have fat i, og hvordan de hænger sammen.
            Vi skal bruge tabellerne: tracks, albums, artists og genres

            HUSK hvilken rækkefølge vores SQL maskine læser denne query !
                Trin 1-6 herunder følger IKKE maskinens rækkefølge !
                -> "Maskinen læser: from/join → where → select → order by → limit"

        1. vi opstiller hvilke kolonner vi vil have vist, hvori year-kolonnen er kun årstallet, hvilket
            bliver hivet ud af release_date, da udgivelsesdatoen er yyyy-mm-dd
        2. vi starter ud fra tabellen tracks, som får et alias 't'
        3. vi sammenkæder de andre tabeller og giver dem hver et alias
        4. Der søges ud fra genre OG årstal... 
            Den givne genre placeres ved '$1'.
            Det givne start-år placeres ved '$2'
            Det givne slut-år placeres ved '$3'
               ! 'between' tager begge ender !
        5. sorteres random ()
        6. limit er på 15 rækker
    */

    const dbResult = await db.query(`
        select t.track_id, t.title, t.milliseconds, al.album_id, ar.stage_name, ar.artist_id, g.name, g.genre_id,
        extract(year from al.release_date) as year

        from tracks t

        join albums     al  using (album_id)
        join artists    ar  using (artist_id)
        join genres     g   using (genre_id)

        where g.genre_id = $1   and     extract(year from al.release_date) between $2 and $3
        
        order by random()
        limit 15
        `, [genreNavn, minYear, maxYear]);

    response.json(dbResult.rows);

};


// START: AT GEMME EN PLAYLISTE

async function onPostPlaylist(request, response) {
    const userId = request.body.userId;
    const name = request.body.name;
    const trackIds = request.body.trackIds;

    // FINDER DET HØJESTE ID PÅ PLAYLISTERNE I playlists
    const lastPlaylistId = await db.query(`
        select max(playlist_id) as latest_playlist_id
        from playlists
    `);

    // GÅR IND I lastPlaylistId, KIGGER PÅ DEN FØRSTE RÆKKE [0], TAGER latest_playlist_id, LAVER DET OM TIL ET NUMBER OG TILFØJER 1 TIL DET
    const currentId = lastPlaylistId.rows[0].latest_playlist_id;
    const nextPlaylistId = Number(currentId) + 1; // "Number" fordi at latest_playlist_id ligger som en "string" i lastPlaylistId | PSQL returnerer bigint værdier som strings og derfor skal det oversættes

    // NY RÆKKE I PLAYLISTS MED VÆRDIERNE:
    // $1 = den nye playlistes ID
    // now() = tidspunkt for oprettelsen af den nye playliste
    // $2 = ID'et for brugeren der har oprettet playlisten
    // $3 = navnet på den nye playliste
    await db.query(`
            insert into playlists (playlist_id, created, user_id, name)
            values ($1, now(), $2, $3)
    `, [nextPlaylistId, userId, name]);

    // FOR HVERT TRACK TILDELES playlist_id, track_id, position OG SÆTTES IND I TABELLEN playlist_track
    for (let i = 0; i < trackIds.length; i++) {
        await db.query(`
            insert into playlist_track (playlist_id, track_id, position)
            values ($1, $2, $3)
        `, [nextPlaylistId, trackIds[i], i + 1]);
    }
    // Sender det nye playlistId tilbage til klienten som JSON, så frontenden ved at playlisten er oprettet
    // uden {} sendes kun id'et, fx. "12" og ikke en nøgle som fx. "playlistId": 12"
    response.json({ playlistId: nextPlaylistId })
    console.log(response.json)
}
// SLUT: AT GEMME EN PLAYLISTE

// Find den største og sidste værdi af Queue_ID 
async function onGetQueueId(request, response) {

    console.log('hej');
    const dbResult = await db.query(`
        SELECT MAX(queue_id) AS last_queue
        FROM queue
    `);

    response.json(dbResult.rows);

}

// Henter køens sange hvor playlisterne står i rækkefølge
// Vi sorterer derfor både ud fra playlist_position asc og anden sortering med sanges position asc
async function onGetTracksFromQueue(request, response) {
    const queueId = request.params.queueId;
    console.log(queueId);

    // De nødvendige kolonner vælges og de kan tilgås ved at grave fra Queue eller playlist_in_queue
    // Der laves to sorteringer
    const dbResult = await db.query(`
        select pt.track_id, t.title, pt.position, p.playlist_id, pq.playlist_position, stage_name, t.milliseconds
        from queue

        join playlist_in_queue  pq      using (queue_id)
        join playlists          p       using (playlist_id)
        join playlist_track     pt      using (playlist_id)
        join tracks             t       using (track_id)
        join albums                     using (album_id)
        join artists                    using (artist_id)

        where queue_id = $1
        order by    pq.playlist_position asc,   pt.position asc;
    `, [queueId]);

    response.json(dbResult.rows);
}


// --- Opretter en kø og giver den sit start 'current-pos'
async function onPostNewQueue(request, response) {
    const id = request.params.id;
    await db.query(`
        INSERT INTO queue (queue_id, current_position, created_at)
        VALUES ($1, 0, now())
    `, [id]);
    response.json({ ok: true })


}
// ---- Henter den højeste playlist_pos-værdi i tabellen
async function onGetPlaylistPositionInQueue(request, response) {
    const queueId = request.params.queueId;
    const dbResult = await db.query(`
    select MAX(playlist_position) as last_position
    from playlist_in_queue
    where queue_id = $1
    `, [queueId]);
    response.json(dbResult.rows);
}

// --- Sammensæt playlist_id og kø_id og playlistens POS.
async function onPostQueuePlaylist(request, response) {
    const playlistId = request.body.playlistId;
    const queueId = request.body.queueId;
    const position = request.body.position;

    await db.query(`
        INSERT INTO playlist_in_queue (queue_id, playlist_position, playlist_id)
        VALUES ($1, $2, $3)
        `, [queueId, position, playlistId]);
    response.json({ ok: true });
    console.log(`Playlist with ID ${playlistId} added to queue with ID ${queueId} at position ${position}`);
}

// UDSKRIVER I KONSOLLEN, AT SERVEREN ER OPPE AT KØRE PÅ (PORT)
function onServerReady() {
    console.log('Webserver running on port', port);
}

function onEachRequest(request, response, next) {
    console.log(new Date(), request.method, request.url);
    next();
}