const STORAGE_KEY = "lucknow-hostel-favorites";

const hostels = [
  {
    id: 1,
    name: "Gomti Nest Girls Hostel",
    area: "Gomti Nagar",
    price: 7500,
    roomType: "Double",
    facilities: ["WiFi", "Meals", "Laundry", "AC"],
    contact: "+91 98765 10234",
    description: "A tidy girls hostel near coaching centers and market areas with evening security and regular meals.",
    audience: "Girls",
    image: "linear-gradient(135deg, rgba(17, 24, 39, 0.1), rgba(17, 24, 39, 0.45)), url('https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80')"
  },
  {
    id: 2,
    name: "Aliganj Scholar Stay",
    area: "Aliganj",
    price: 6200,
    roomType: "Triple",
    facilities: ["WiFi", "Meals", "Library Zone", "Laundry"],
    contact: "+91 91234 56780",
    description: "Budget-friendly hostel designed for college students who want a study room, meals, and easy transport access.",
    audience: "Boys",
    image: "linear-gradient(135deg, rgba(17, 24, 39, 0.1), rgba(17, 24, 39, 0.45)), url('https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80')"
  },
  {
    id: 3,
    name: "Hazratganj Comfort Rooms",
    area: "Hazratganj",
    price: 9800,
    roomType: "Single",
    facilities: ["WiFi", "AC", "Meals", "Transport"],
    contact: "+91 99887 61234",
    description: "Comfort-focused single rooms in central Lucknow, ideal for students who prefer privacy and quick city access.",
    audience: "Unisex",
    image: "linear-gradient(135deg, rgba(17, 24, 39, 0.1), rgba(17, 24, 39, 0.45)), url('https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80')"
  },
  {
    id: 4,
    name: "Charbagh Transit Hostel",
    area: "Charbagh",
    price: 5400,
    roomType: "Triple",
    facilities: ["WiFi", "Meals", "Transport"],
    contact: "+91 90909 33445",
    description: "Affordable shared hostel near railway and metro connectivity, suitable for students who travel often.",
    audience: "Boys",
    image: "linear-gradient(135deg, rgba(17, 24, 39, 0.1), rgba(17, 24, 39, 0.45)), url('https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80')"
  },
  {
    id: 5,
    name: "Indira Nagar Study Haven",
    area: "Indira Nagar",
    price: 8300,
    roomType: "Double",
    facilities: ["WiFi", "Library Zone", "Laundry", "AC"],
    contact: "+91 93110 22446",
    description: "Quiet study-oriented hostel with reading spaces and clean rooms near educational hubs and food courts.",
    audience: "Girls",
    image: "linear-gradient(135deg, rgba(17, 24, 39, 0.1), rgba(17, 24, 39, 0.45)), url('https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80')"
  },
  {
    id: 6,
    name: "Jankipuram Student Square",
    area: "Jankipuram",
    price: 6900,
    roomType: "Double",
    facilities: ["WiFi", "Meals", "Laundry", "Transport"],
    contact: "+91 95555 88990",
    description: "Balanced option for students looking for value, decent facilities, and straightforward transport to colleges.",
    audience: "Unisex",
    image: "linear-gradient(135deg, rgba(17, 24, 39, 0.1), rgba(17, 24, 39, 0.45)), url('https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=1200&q=80')"
  }
];

const searchInput = document.getElementById("searchInput");
const priceFilter = document.getElementById("priceFilter");
const roomTypeFilter = document.getElementById("roomTypeFilter");
const facilityFilter = document.getElementById("facilityFilter");
const hostelList = document.getElementById("hostelList");
const emptyState = document.getElementById("emptyState");
const favoriteList = document.getElementById("favoriteList");
const favoriteEmptyState = document.getElementById("favoriteEmptyState");
const listingCount = document.getElementById("listingCount");
const favoriteCount = document.getElementById("favoriteCount");
const resultsText = document.getElementById("resultsText");
const detailsModal = document.getElementById("detailsModal");
const modalContent = document.getElementById("modalContent");
const closeModalButton = document.getElementById("closeModalButton");

let favorites = loadFavorites();

searchInput.addEventListener("input", render);
priceFilter.addEventListener("change", render);
roomTypeFilter.addEventListener("change", render);
facilityFilter.addEventListener("change", render);

hostelList.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return;
  }

  const hostelId = Number(target.dataset.hostelId);

  if (target.matches("[data-action='favorite']")) {
    toggleFavorite(hostelId);
  }

  if (target.matches("[data-action='details']")) {
    openDetails(hostelId);
  }
});

favoriteList.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return;
  }

  const hostelId = Number(target.dataset.hostelId);

  if (target.matches("[data-action='remove-favorite']")) {
    toggleFavorite(hostelId);
  }

  if (target.matches("[data-action='favorite-details']")) {
    openDetails(hostelId);
  }
});

closeModalButton.addEventListener("click", closeDetails);
detailsModal.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return;
  }

  if (target.dataset.closeModal === "true") {
    closeDetails();
  }

  const hostelId = Number(target.dataset.hostelId);

  if (target.matches("[data-action='favorite']")) {
    toggleFavorite(hostelId);
    openDetails(hostelId);
  }
});

render();

function render() {
  const filteredHostels = getFilteredHostels();

  listingCount.textContent = String(hostels.length);
  favoriteCount.textContent = String(favorites.length);
  resultsText.textContent = `Showing ${filteredHostels.length} hostel${filteredHostels.length === 1 ? "" : "s"}`;

  renderHostelList(filteredHostels);
  renderFavorites();
}

function getFilteredHostels() {
  const query = searchInput.value.trim().toLowerCase();
  const maxPrice = priceFilter.value;
  const roomType = roomTypeFilter.value;
  const facility = facilityFilter.value;

  return hostels.filter((hostel) => {
    const matchesQuery =
      !query ||
      hostel.name.toLowerCase().includes(query) ||
      hostel.area.toLowerCase().includes(query);

    const matchesPrice = maxPrice === "all" || hostel.price <= Number(maxPrice);
    const matchesRoomType = roomType === "all" || hostel.roomType === roomType;
    const matchesFacility = facility === "all" || hostel.facilities.includes(facility);

    return matchesQuery && matchesPrice && matchesRoomType && matchesFacility;
  });
}

function renderHostelList(items) {
  hostelList.innerHTML = "";

  if (items.length === 0) {
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = true;

  const cards = items.map((hostel) => {
    const article = document.createElement("article");
    article.className = "hostel-card";
    article.innerHTML = `
      <div class="hostel-card__image" style="background-image: ${hostel.image}">
        <span class="hostel-card__badge">${hostel.audience}</span>
      </div>
      <div class="hostel-card__content">
        <h3>${hostel.name}</h3>
        <div class="hostel-meta">
          <span>${hostel.area}</span>
          <span>${hostel.roomType} Room</span>
          <span class="price">Rs ${hostel.price.toLocaleString("en-IN")}/month</span>
        </div>
        <p class="hostel-description">${hostel.description}</p>
        <div class="tags">
          ${hostel.facilities.map((facility) => `<span class="tag">${facility}</span>`).join("")}
        </div>
        <div class="hostel-card__actions">
          <button type="button" class="card-button card-button--ghost" data-action="details" data-hostel-id="${hostel.id}">
            View Details
          </button>
          <button
            type="button"
            class="card-button favorite-toggle ${favorites.includes(hostel.id) ? "is-favorite card-button--soft" : "card-button--ghost"}"
            data-action="favorite"
            data-hostel-id="${hostel.id}"
          >
            ${favorites.includes(hostel.id) ? "Saved" : "Save Favorite"}
          </button>
          <a class="contact-link" href="tel:${hostel.contact.replace(/\s+/g, "")}">Call Owner</a>
        </div>
      </div>
    `;
    return article;
  });

  hostelList.append(...cards);
}

function renderFavorites() {
  favoriteList.innerHTML = "";

  const favoriteHostels = hostels.filter((hostel) => favorites.includes(hostel.id));

  if (favoriteHostels.length === 0) {
    favoriteEmptyState.hidden = false;
    return;
  }

  favoriteEmptyState.hidden = true;

  const cards = favoriteHostels.map((hostel) => {
    const article = document.createElement("article");
    article.className = "favorite-card";
    article.innerHTML = `
      <strong>${hostel.name}</strong>
      <p class="favorite-card__mini">${hostel.area} • Rs ${hostel.price.toLocaleString("en-IN")}/month</p>
      <div class="favorite-card__actions">
        <button type="button" class="card-button card-button--ghost" data-action="favorite-details" data-hostel-id="${hostel.id}">
          Details
        </button>
        <button type="button" class="card-button card-button--soft" data-action="remove-favorite" data-hostel-id="${hostel.id}">
          Remove
        </button>
      </div>
    `;
    return article;
  });

  favoriteList.append(...cards);
}

function toggleFavorite(hostelId) {
  if (favorites.includes(hostelId)) {
    favorites = favorites.filter((id) => id !== hostelId);
  } else {
    favorites = [...favorites, hostelId];
  }

  saveFavorites();
  render();
}

function openDetails(hostelId) {
  const hostel = hostels.find((item) => item.id === hostelId);

  if (!hostel) {
    return;
  }

  modalContent.innerHTML = `
    <div class="modal__hero" style="background-image: ${hostel.image}">
      <div>
        <p class="eyebrow">Lucknow Hostel Detail</p>
        <h2 class="modal__title">${hostel.name}</h2>
        <p class="modal__subtitle">${hostel.area} • ${hostel.audience}</p>
      </div>
    </div>

    <div class="modal__details">
      <article class="detail-box">
        <span>Monthly Rent</span>
        <strong>Rs ${hostel.price.toLocaleString("en-IN")}</strong>
      </article>
      <article class="detail-box">
        <span>Room Type</span>
        <strong>${hostel.roomType}</strong>
      </article>
      <article class="detail-box">
        <span>Contact</span>
        <strong>${hostel.contact}</strong>
      </article>
    </div>

    <section class="modal__section">
      <h3>About this hostel</h3>
      <p>${hostel.description}</p>
    </section>

    <section class="modal__section">
      <h3>Facilities</h3>
      <div class="tags">
        ${hostel.facilities.map((facility) => `<span class="tag">${facility}</span>`).join("")}
      </div>
    </section>

    <div class="hostel-card__actions">
      <button
        type="button"
        class="card-button ${favorites.includes(hostel.id) ? "card-button--soft" : "card-button--ghost"}"
        data-action="favorite"
        data-hostel-id="${hostel.id}"
      >
        ${favorites.includes(hostel.id) ? "Saved in Favorites" : "Save Favorite"}
      </button>
      <a class="contact-link" href="tel:${hostel.contact.replace(/\s+/g, "")}">Contact Owner</a>
    </div>
  `;

  detailsModal.hidden = false;
}

function closeDetails() {
  detailsModal.hidden = true;
}

function loadFavorites() {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (!saved) {
    return [];
  }

  try {
    return JSON.parse(saved);
  } catch (error) {
    console.error("Could not read saved favorites.", error);
    return [];
  }
}

function saveFavorites() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
}
