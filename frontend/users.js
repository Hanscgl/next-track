let activeUser = null; // = null indtil en bruger er valgt

const userButtonsBox = document.querySelector("#user-buttons"); // Finder elementet, hvor bruger-knapperne skal indsættes

//Henter brugerne fra serveren og bygger knapperne
async function loadUsers() {

  // sender en forespørgsel på users og venter på svar
  const response = await fetch("/api/users/"); 
  // Konverterer svaret fra JSON til et javascript array/objekt og venter på det
  const users = await response.json();

  userButtonsBox.innerHTML = ""; // Rydder indholdet før nyt bliver tilføjet

  // Kører hver bruger i listen igennem og opretter en ny knap for hver bruger
  users.forEach((user) => {
    const btn = document.createElement("button"); //Opretter nyt button-element
    btn.type = "button"; //Bestemmer typen af knap
    btn.textContent = user.screen_name; //Knapteksten bliver til brugerens skærmnavn
    btn.className = "user-btn"; //CSS-klassen "user-btn" til knappen

    //Lytter efter hvilken knap der trykkes på og kalder på selectUser
    btn.addEventListener("click", () => selectUser(user, btn));
    //Indsætter knappen som et child element i containeren på siden
    userButtonsBox.appendChild(btn);
  }); 
  
}

//Funktion der markerer en bruger som aktiv og opdaterer den visuelle markering
function selectUser(user, clickedBtn) {
  activeUser = user;

  //Finder alle brugerknapper og fjerner "active" klassen
  document.querySelectorAll(".user-btn").forEach((btn) => {
    btn.classList.remove("active");
  });
  //Tilføjer active til den knap der trykkes på
  clickedBtn.classList.add("active");

  //Log af den aktive bruger og fejlfinding
  console.log("Aktiv bruger:", activeUser);
}

//Kalder funktionen, så brugerne indlæses når scriptet kører
loadUsers();


/* = lille ide til hvordan man kunne skrive en forEach-Loop om til for .. of:

for(const user of users) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = user.screen_name;
    btn.className = "user-btn";

    btn.addEventListener("click", () => selectUser(user, btn));
    userButtonsBox.appendChild(btn);
}
*/