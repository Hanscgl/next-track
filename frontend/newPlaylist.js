const newButton = document.getElementById("new-button");
newButton.addEventListener('click', visNyPlaylisteMenu);

/* --- skjult fejl kan opstå uden de første to tomme variabler ---
    Ved saveNewPlaylist.js kan der opstå fejl, hvis den kun læser hvad der er valgt og 
    ikke hvad svaret fra serveren er.
    
    Løser en skjult fejl: ved at hente genren ud fra det svar vi får fra serveren, så
    er vi ikke afhængige af hvad der er valgt i browseren.
*/ 
let currentTracks = []; // Koblet til saveNewPlaylist.js for at fortælle hvilke sange, som skal gemmes i den nye playliste
let valgteParametreForPlaylisten; // koblet til saveNewPlaylist.js - indhold kommer fra svaret fra serveren

let genreId;
let genreName;
let minV;
let maxV;


async function visNyPlaylisteMenu() {
    const response = await fetch('/api/genres/');
    const genres = await response.json();

    // Tømmer variablerne - så virker !genrId tjekket længere nede
    genreId = ""; 
    genreName = "";
    currentTracks = [];

    // Henter placering for venstre-kolonne og gemmer den i en variabel
    const venstreKolonne = document.getElementById("new-playlist");
    venstreKolonne.innerHTML = "Select Genre <br>";

    for (const genre of genres) {
        // HTML DOM - Opretter en ny knap for hver runde i for .. of loop'et
        const genreButton = document.createElement("button");
        // Giver knappen dens genre.navn
        genreButton.textContent = genre.name;

        // Vi giver hver knap en css class, som bruges til at identificere genre_knapperne
        genreButton.classList.add("standardKnap");


        /* --- Hvad skal der ske når der trykkes på en af genre-knapperne? ---

        IDEEN: En knap skal kunne vælges og skifte farve! Hvis en anden knap vælges, 
                skal den første valgte knap skifte tilbage til 'ikke valgt farve'

            1. Den skal kunne give et visuelt feedback til brugeren, der fortæller at den er VALGT
                a. addEventListener bruges, der køres en funktion ved klik
                b. querySelectorAll finder alle genre-knapper (.standardKnap). 
                    for..of går dem igennem én ad gangen og fjerner 'valgtGenre' fra hver, så ingen er markeret.
            2. Ved hvert click henter vi genre.name & genre.genre_id og sætter dem i variablerne genreName & genreId, 
                som vi har til at stå i toppen af dokumentet
            3. console.log den valgte genre
            4. giv den valgte genre den nye CSS Class 'valgtGenre' og ændre farven til sort fra blå
        */

/* 1.a */   genreButton.addEventListener('click',
            function () {
/* 1.b */           for (const knap of document.querySelectorAll(".standardKnap")) {
                        knap.classList.remove("valgtGenre");
                    }

/* 2. */            genreId = genre.genre_id;
                    genreName = genre.name;
/* 3. */            console.log('Valgte genre:', genreName, '- ID:', genreId);

/* 4. */            genreButton.classList.add("valgtGenre");

            }); // <- klik-funktionen og addEventListener slutter her
        venstreKolonne.appendChild(genreButton);

    }; // <- for .. of loop - med gennemgang af genre slutter her
    console.log(genres.length, 'genre hentet fra databasen - som vises i knapper');


    //                  ------ SELECT-MENUEN ------

    // HTML DOM - Der oprettes en ny 'div'-kasse under genre-knapperne
    const selectDiv = document.createElement("div");
    venstreKolonne.appendChild(selectDiv);

    // HTML DOM - Vi indsætter en select menu i den nye 'div'
    selectDiv.innerHTML =
        '<br>' +                                   // <br> = linebreak
        '<label for="year-select">Årti:</label>' +   //label for drop-down menuen
        '<select id="year-select" name="year">' +
        '<option value="">-- Vælg et årti! --</option>' +
        '</select>';

    // Et datasæt / tabel over årtier og deres min og max værdier
    const timePeriod = [{ periode: "50's", min: 1950, max: 1959 },
                        { periode: "60's", min: 1960, max: 1969 },
                        { periode: "70's", min: 1970, max: 1979 },
                        { periode: "80's", min: 1980, max: 1989 },
                        { periode: "90's", min: 1990, max: 1999 },
                        { periode: "00's", min: 2000, max: 2009 },
                        { periode: "10's", min: 2010, max: 2014 }
                        ];

    // Vi gemmer en reference til select-menuen i en variabel gennem dens ID
    const yearSelect = document.getElementById("year-select");

    /* 
    Vi bygger på vores select-menu og tilføjer flere options, som indeholder både noget visuelt tekst
    og en skjult værdi. 
    Til sidst placeres det som barn til 'select-menu yearSelect' = (appendChild)
            option.value (altid en tekststreng) = læser fra vores timePeriod-array, som gennemgås af for .. of - loop'et
            option.textContent = Her indsættes teksten som vises til bruger i den option - det hentes fra timePeriod tabel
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
        1. lav knappen
        2. lyt efter et klik
        3. ved 'click' kør en function
        4. HTML DOM - placere det som barnet til forældren (appendChild)

    */
    const sendKnap = document.createElement("button");

        sendKnap.addEventListener('click', hentAarti);
        sendKnap.textContent = "Godkend valg";
        sendKnap.id = "godkend-valg";
        sendKnap.style = "background-color: lightblue"
        selectDiv.appendChild(sendKnap);



    /*
    ----- Funktionens opgave (hentAarti) -----
        1. der oprettes en variabel, den valgte option i 'select-menu' har en value, som hentes
            Værdien findes frem og placeres i variablen
        2. værdien bliver vist i browserens konsol

    IDEEN: Det der sker med den klassiske for loop - Vi skal hive minimum og maximum værdierne ud!
        1. Vi bruger 'i' som tæller og index-værdi til at slå op i vores tabel
        2. dette køres når brugeren har valgt et årti og trykker på 'sendKnap'
        3. Ud fra det valgte årti, så spørger vi om ved det givne index, som slås op i tabellen,
            er lig med det valgte årti i select-menuen
        4. ved første for loop, hentes minimum værdien
            ved det andet for loop, hentes maximum værdien
        5. værdierne gemmes i to variabler lavet i toppen af dokumentet

        TODO: De to ens løkker kan blive til en ...
    */
    async function hentAarti() {
        const valgteAar = document.getElementById("year-select").value; // gemmes som tekststreng
        
        // Tjekker om brugeren har valgt noget ellers hop ud af funktionen
        if (!valgteAar){
            alert('Intet Årti er valgt')
            return;
        } else if (!genreId){
            alert('Ingen genre er valgt')
            return;
        }

        // herunder beder vi om knapperne under den viste playliste om, at skifte mellem 'hidden' og 'ikke hidden' 
        // - så brugeren kan gemme playlisten
        const queueBtn = document.getElementById("queue-button");
        const savePlaylistBtn = document.getElementById("save-button")
            savePlaylistBtn.classList.remove("hidden");
            queueBtn.classList.add("hidden");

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

                1. Vi laver en fetch-kommando til serveren (vores API), og værdierne sendes med i URL'en.
                    ${ } = template literal: indsætter værdien af variablerne (genreId, minV, maxV),
                    som er gemt længere oppe i dokumentet. Serveren læser dem med request.params
                
                2. Vi får svar fra serveren i JSON-format. response.json() laver JSON-teksten om til
                    et JavaScript-array med op til 15 sang-objekter, som gemmes i 'svar'.
                    Hvorefter der udføres et tjek.

                3. Henter placeringen for midter-kolonnen, gemmes i en variabel
                
                4. Opretter en 'div' hvor playlisten skal vises - gemmes i en variabel

                5. Smækker den nye 'div' ind som barnet af midter-kolonnen

                6. FOR .. OF - loop:
                    Vi gennemgår hver sang i arrayet currentTracks og opretter en HTML-paragraf
                    Vi indsætter noget textContent i den nyoprettet paragraf
                    paragraf = p placeres som barn ved den nye 'div' 


        */

        const response = await fetch(`/api/newPlaylist/${genreId}/${minV}/${maxV}`)
        // Den nye playliste 
        const svar = await response.json();
        // console.log(svar); 
        
        /* Der skal tjekkes for om svaret fra serveren indeholder sange, HVIS IKKE:
           TØM currentTracks variablen
           giv brugeren en alert !
           hop ud af funktionen

           Ellers
           forsæt funktionen
         */
        console.log("Serveren svarede tilbage med", svar.length, "sange") 
        if (svar.length === 0) {
            currentTracks = [];             // Tømmer currentTracks
            alert("Vælg et andet Årti :)");
            return;
        } 

        const playlistView = document.getElementById("playlist-view");
        const playlistViewDiv = document.createElement("div");
            playlistView.innerHTML = "";
            playlistView.appendChild(playlistViewDiv);

                             //       Hvis serveren svarer tilbage med nogle sange, så kører funktionen videre !
        currentTracks = svar // <-- ! Koblet til saveNewPlaylist.js for at fortælle hvilke sange, som skal gemmes i den nye playliste
        // Hvorfor bruges [0] herunder? Alle sange har samme genre, første er nok
        valgteParametreForPlaylisten = {genreNavn : currentTracks[0]["name"], genreId : currentTracks[0]["genre_id"]};
            console.log('Parametre der sendes videre:', valgteParametreForPlaylisten);
        
        for (const newP of currentTracks) {
            const p = document.createElement("p");
            p.textContent = newP.title + " ---- Artist: " + newP.stage_name;
            playlistViewDiv.appendChild(p);
        }
    };



}; // NÆSTEN alt køres inde i den asynkrone func der er opstillet i toppen

