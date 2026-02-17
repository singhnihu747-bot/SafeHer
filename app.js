const statusText = document.getElementById("status");

let contacts = JSON.parse(localStorage.getItem("contacts")) || [];

// ================= SHOW CONTACTS =================
function showContacts() {
  const list = document.getElementById("contactList");
  list.innerHTML = "";

  contacts.forEach((c, i) => {
    list.innerHTML += `
      <li>
        ${c.name} - ${c.phone}
        <button onclick="deleteContact(${i})">❌ Delete</button>
      </li>`;
  });
}

// ================= ADD CONTACT =================
function addContact() {
  const name = document.getElementById("contactName").value.trim();
  const phone = document.getElementById("contactPhone").value.trim();

  if (!name || !phone) {
    alert("Enter name & phone");
    return;
  }

  contacts.push({ name, phone });
  localStorage.setItem("contacts", JSON.stringify(contacts));

  document.getElementById("contactName").value = "";
  document.getElementById("contactPhone").value = "";

  showContacts();
  alert("Contact Added ✅");
}

// ================= DELETE =================
function deleteContact(i) {
  contacts.splice(i, 1);
  localStorage.setItem("contacts", JSON.stringify(contacts));
  showContacts();
}

showContacts();

// ================= SOS =================
document.getElementById("sos").onclick = async () => {

  if (contacts.length === 0) {
    alert("Add emergency contacts first!");
    return;
  }

  if (!navigator.geolocation){
    statusText.innerText = "Location not supported.";
    return;
  }

  statusText.innerText = "Getting location...";

  navigator.geolocation.getCurrentPosition(pos => {

    const lat = pos.coords.latitude;
    const lon = pos.coords.longitude;

    let message =
      " EMERGENCY SOS!\n" +
      "I need help immediately.\n" +
      "Location:\n" +
      "https://maps.google.com/?q=" + lat + "," + lon;

    contacts.forEach(c => {
      let url =
        "https://wa.me/" + c.phone +
        "?text=" + encodeURIComponent(message);

      window.open(url, "_blank");
    });

    statusText.innerText =
      "WhatsApp opened. Press SEND.";

  }, () => {
    statusText.innerText = "Location permission denied.";
  });
};
async function openSafeRoute(){

  const src = document.getElementById("source").value;
  const dest = document.getElementById("destination").value;

  if(!src || !dest){
    alert("Enter source & destination");
    return;
  }

  // OpenStreetMap geocoder
  const geo = async(place)=>{
    let r = await fetch(
      "https://nominatim.openstreetmap.org/search?format=json&q="
      + encodeURIComponent(place)
    );
    let d = await r.json();
    return [d[0].lat, d[0].lon];
  };

  try{

    let s = await geo(src);
    let d = await geo(dest);

    // 👉 Open route directly in OpenStreetMap
    let url =
      `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${s[0]}%2C${s[1]}%3B${d[0]}%2C${d[1]}`;

    window.open(url, "_blank");

  }catch{
    alert("Location not found 😭");
  }
}

function openMapRoute(){

  const src = document.getElementById("source").value;
  const dest = document.getElementById("destination").value;

  if(!src || !dest){
    alert("Enter source & destination");
    return;
  }

  const url =
  `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${encodeURIComponent(src)}%3B${encodeURIComponent(dest)}`;

  window.open(url, "_blank");
}
let map;

// ===== INIT MAP =====
function initMap(lat, lon){
  if(map) map.remove();

  map = L.map("map").setView([lat, lon], 13);

  L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    { maxZoom: 19 }
  ).addTo(map);
}


// ===== MULTIPLE ROUTES =====
async function showRoutes(src, dest){

  const geo = async(place)=>{
    let r = await fetch(
      "https://nominatim.openstreetmap.org/search?format=json&q="
      + encodeURIComponent(place)
    );
    let d = await r.json();
    return [d[0].lat, d[0].lon];
  };

  let s = await geo(src);
  let d = await geo(dest);

  initMap(s[0], s[1]);

  // Example routes (dummy alternatives)
  const routes = [
    [s, d],
    [[s[0], s[1]+0.02], d],
    [[s[0]-0.02, s[1]], d]
  ];

  routes.forEach((r,i)=>{
    L.polyline(
      [r[0], r[1]],
      {color: i==0 ? "blue" : "gray"}
    ).addTo(map);
  });

  showSafetyZones();
}


// ===== SAFE + DANGER ZONES =====
function showSafetyZones(){

  // Example zones (tum real data API se la sakti ho)
  const zones = [
    {
      name:"Safe Area",
      color:"green",
      coords:[[26.91,75.78],[26.92,75.78],[26.92,75.79],[26.91,75.79]]
    },
    {
      name:"Danger Area",
      color:"red",
      coords:[[26.93,75.77],[26.94,75.77],[26.94,75.78],[26.93,75.78]]
    }
  ];

  zones.forEach(z=>{
    L.polygon(z.coords,{
      color:z.color,
      fillOpacity:0.4
    })
    .addTo(map)
    .bindPopup(z.name);
  });
}
// ================= INSTALL POPUP =================
let deferredPrompt;

// Chrome install popup capture
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();   // automatic banner hide
  deferredPrompt = e;   // save event
});

// 👇 Register ke baad call karna
async function showInstallPopup() {

  if (!deferredPrompt) return;

  // Popup open
  deferredPrompt.prompt();

  const choice = await deferredPrompt.userChoice;

  if (choice.outcome === "accepted") {
    alert("App added to Home Screen ✅");
  } else {
    alert("Install cancelled");
  }

  deferredPrompt = null;
}
