let activeUser = null; // = null indtil en bruger er valgt

const userButtonsBox = document.querySelector("#user-buttons"); // Finder elementet, hvor bruger-knapperne skal indsættes

/*
  Henter brugerne fra serveren og bygger knapperne
*/
async function loadUsers() {

  // sender en forespørgsel på users og venter på svar
  const response = await fetch("/api/users/"); 
  const users = await response.json();

  userButtonsBox.innerHTML = ""; // Rydder indholdet før nyt bliver tilføjet

  // Kører hver bruger i listen igennem og opretter en ny knap for hver bruger
  users.forEach((user) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = user.screen_name;
    btn.className = "user-btn";

    btn.addEventListener("click", () => selectUser(user, btn));
    userButtonsBox.appendChild(btn);
  }); 
  
}

function selectUser(user, clickedBtn) {
  activeUser = user;

  document.querySelectorAll(".user-btn").forEach((btn) => {
    btn.classList.remove("active");
  });
  clickedBtn.classList.add("active");

  console.log("Aktiv bruger:", activeUser);
}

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