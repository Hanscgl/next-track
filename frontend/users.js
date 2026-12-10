let activeUser = null; // = null indtil en bruger er valgt

const userButtonsBox = document.querySelector("#user-buttons"); // Finder elementet, hvor bruger-knapperne skal indsættes

async function loadUsers() {  //Henter brugerne fra serveren og bygger knapperne

  
  const response = await fetch("/api/users/");  // sender en forespørgsel på users og venter på svar
  
  const users = await response.json();          // Konverterer svaret fra JSON til et javascript array/objekt og venter på det

  userButtonsBox.innerHTML = ""; // Rydder indholdet før nyt bliver tilføjet

  // Kører hver bruger i listen igennem og opretter en ny knap for hver bruger
  users.forEach((user) => {
    const btn = document.createElement("button");   //Opretter nyt button-element
    btn.type = "button";                            //Bestemmer typen af knap
    btn.textContent = user.screen_name;             //Knapteksten bliver til brugerens skærmnavn
    btn.className = "user-btn";                     //CSS-klassen "user-btn" til knappen

    
    btn.addEventListener("click", () => selectUser(user, btn)); //Lytter efter hvilken knap der trykkes på og kalder på selectUser
    
    userButtonsBox.appendChild(btn);                            //Indsætter knappen som et child element i containeren på siden
  }); 
  
}

//Funktion der markerer en bruger som aktiv og opdaterer den visuelle markering
function selectUser(user, clickedBtn) {
  activeUser = user;

  document.querySelectorAll(".user-btn").forEach((btn) => { //Finder alle brugerknapper og fjerner "active" klassen
    btn.classList.remove("active");
  });
  
  clickedBtn.classList.add("active");       //Tilføjer active til den knap der trykkes på

  console.log("Aktiv bruger:", activeUser); //Log af den aktive bruger og fejlfinding
}

loadUsers();                                //Kalder funktionen, så brugerne indlæses når scriptet kører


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