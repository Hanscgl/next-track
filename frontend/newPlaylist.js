const newButton = document.getElementById("new-button");
newButton.addEventListener('click', visNyPlaylisteMenu);

/* --- skjult fejl kan opstå uden de første to tomme variabler ---
    Ved saveNewPlaylist.js kan der opstå fejl, hvis den kun læser hvad der er valgt og 
    ikke hvad svaret fra serveren er.
    
    Løser en skjult fejl: ved at hente genren-navnet til den nyoprettet playlist ud fra det svar vi får fra serveren, så
    er vi ikke afhængige af hvad der er valgt i browseren.
*/

let currentTracks = [];             // Koblet til saveNewPlaylist.js for at fortælle hvilke sange, som skal gemmes i den nye playliste
let valgteParametreForPlaylisten;   // koblet til saveNewPlaylist.js - indhold kommer fra svaret fra serveren

let genreId;
let genreName;
let minV;
let maxV;


async function visNyPlaylisteMenu() {
    const response = await fetch('/api/genres/');
    const genres = await response.json();

    // Tømmer variablerne - så virker !genreId tjekket længere nede
    genreId = "";
    genreName = "";
    currentTracks = [];


    const venstreKolonne = document.getElementById("new-playlist");
    venstreKolonne.innerHTML = "Select Genre <br>";

    for (const genre of genres) {
        const genreButton = document.createElement("button");
        genreButton.textContent = genre.name;

        genreButton.classList.add("standardKnap");


        /* --- Hvad skal der ske når der trykkes på en af genre-knapperne? ---

        IDEEN: En knap skal kunne vælges og skifte farve! Hvis en anden knap vælges, 
                skal den første valgte knap skifte tilbage til 'ikke valgt farve'

                Ved hvert click henter vi genre.name & genre.genre_id og sætter dem i variablerne genreName & genreId,
                det skal bruges senere!

                giv den valgte genre den nye CSS Class 'valgtGenre' og ændre farven til sort fra blå
        */

        genreButton.addEventListener('click',
            function () {
                for (const knap of document.querySelectorAll(".standardKnap")) {
                    knap.classList.remove("valgtGenre");
                }

                genreId = genre.genre_id;
                genreName = genre.name;
                console.log('Valgte genre:', genreName, '- ID:', genreId);

                genreButton.classList.add("valgtGenre");

            }); 
        venstreKolonne.appendChild(genreButton);

    }; 
    console.log(genres.length, 'genre hentet fra databasen - som vises i knapper');


    //                  ------ SELECT-MENUEN for årtierne ------

    // Der oprettes en ny 'div'-kasse under genre-knapperne, så vi kan indsætte en select-menu
    const selectDiv = document.createElement("div");
    venstreKolonne.appendChild(selectDiv);

    selectDiv.innerHTML =
        '<br>' +                                   
        '<label for="year-select">Årti:</label>' +   
        '<select id="year-select" name="year">' +
        '<option value="">-- Vælg et årti! --</option>' +
        '</select>';

    // Et datasæt / tabel over årtier og deres min og max værdier, som bruges både i select-menuen og for filteringen senere
    const timePeriod = [{ periode: "50's", min: 1950, max: 1959 },
                        { periode: "60's", min: 1960, max: 1969 },
                        { periode: "70's", min: 1970, max: 1979 },
                        { periode: "80's", min: 1980, max: 1989 },
                        { periode: "90's", min: 1990, max: 1999 },
                        { periode: "00's", min: 2000, max: 2009 },
                        { periode: "10's", min: 2010, max: 2014 }
                        ];


    const yearSelect = document.getElementById("year-select");

    /* 
    Vi bygger på vores select-menu og tilføjer flere options, som indeholder både noget visuelt tekst
    og en skjult værdi. 
    */

    for (const periode of timePeriod) {
        const option = document.createElement("option");
        option.value = periode.periode;
        option.textContent = periode.periode;
        yearSelect.appendChild(option);
    }


    /* 
    IDEEN HER: at bygge en knap der kan rapportere ved tryk, hvilken option der er valgt i 'select-menuen'
            Knappen læser det valgte årti (f.eks. "80's") og slår min. og max. op i timePeriod-tabellen.
    */
    const sendKnap = document.createElement("button");

    sendKnap.addEventListener('click', hentAarti);
    sendKnap.textContent = "Godkend valg";
    sendKnap.id = "godkend-valg";
    selectDiv.appendChild(sendKnap);



    /*
    ----- Funktionens opgave (hentAarti) -----
        1. der oprettes en variabel, den valgte option i 'select-menu' har en value som hentes.
            Værdien findes frem og placeres i variablen længere oppe i dokumentet
        2. værdien bliver vist i browserens konsol
    */

    async function hentAarti() {
        const valgteAar = document.getElementById("year-select").value; 

        // Tjekker om brugeren har valgt noget ellers hop ud af funktionen
        if (!valgteAar) {
            alert('Intet Årti er valgt')
            return;
        } else if (!genreId) {
            alert('Ingen genre er valgt')
            return;
        }

        // herunder beder vi om knapperne under den viste playliste om, at skifte mellem 'hidden' og 'ikke hidden' 
        // - så brugeren kan gemme playlisten
        const queueBtn = document.getElementById("queue-button");
        const savePlaylistBtn = document.getElementById("save-button")
        savePlaylistBtn.classList.remove("hidden");
        queueBtn.classList.add("hidden");

        // Find årti interval ud fra brugerens valg - kan slåes sammen, bevidst valg
        for (let i = 0; i < timePeriod.length; i++) {
            if (timePeriod[i]["periode"] == valgteAar) {
                minV = timePeriod[i]["min"];
            };
        };

        for (let i = 0; i < timePeriod.length; i++) {
            if (timePeriod[i]["periode"] == valgteAar) {
                maxV = timePeriod[i]["max"];
            };
        };
        console.log('- - - - -', genreName, 'Musik - - - - -')
        console.log(valgteAar, 'interval:', 'fra', minV, "til", maxV);


        /* --- Filtrerings Magi i Databasen ---
        IDEEN: Vi skal kunne sende vores valgte værdier afsted til serveren, som spørger databasen og kører 
                en filtrering ud fra de givne værdier. Hvorefter vi vil modtage en playliste 
                med op til 15 tilfældige sange (random).
                Dernæst skal playlisten vises for brugeren og derfor skal der køres et for .. of - loop
                med noget HTML-Dom

                   Vi laver en fetch-kommando til serveren (vores API), og værdierne sendes med i URL'en.
                    ${ } = template literal: indsætter værdien af variablerne (genreId, minV, maxV),
                    som er gemt længere oppe i dokumentet. Serveren læser dem med request.params
                
                   Når vi får svar fra serveren i JSON-format udføres der et tjek.

                   FOR .. OF - loop:
                    Vi gennemgår hver sang i arrayet currentTracks og laver noget HTML-DOM
        */

        const response = await fetch(`/api/newPlaylist/${genreId}/${minV}/${maxV}`)
        const svar = await response.json();
    
        console.log("Serveren svarede tilbage med", svar.length, "sange")
        if (svar.length === 0) {
            currentTracks = [];             // Tømmer currentTracks - HVIS der er intet svar fra serveren 
            alert("Vælg et andet Årti :)");
            return;
        }  //       Hvis serveren svarer tilbage med nogle sange, så kører funktionen videre !

        const playlistView = document.getElementById("playlist-view");
        const playlistViewDiv = document.createElement("div");
        playlistView.innerHTML = "";
        playlistView.appendChild(playlistViewDiv);

       
        currentTracks = svar // <-- ! Koblet til saveNewPlaylist.js for at fortælle hvilke sange, som skal gemmes i den nye playliste

        // Hvorfor bruges [0] herunder? Alle sange har samme genre, første er nok !
        valgteParametreForPlaylisten = { genreNavn: currentTracks[0]["name"], genreId: currentTracks[0]["genre_id"] };
        console.log('Parametre der sendes videre:', valgteParametreForPlaylisten);

        for (const newP of currentTracks) {
            const p = document.createElement("p");
            p.textContent = newP.title + " ---- Artist: " + newP.stage_name;
            playlistViewDiv.appendChild(p);
        }
    };



}; 

