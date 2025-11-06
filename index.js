// state.js
let state = {
  parties: [],
  selectedParty: null
};

function setState(newState) {
  state = { ...state, ...newState };
  render();
}

// api.js
const BASE_URL = 'https://fsa-crud-2aa9294fe819.herokuapp.com/api';
const COHORT = '/2309-fsa-et-web-ft-sf';

const API_URL = BASE_URL + COHORT;

async function fetchParties() {
  try {
    const response = await fetch(`${API_URL}/events`);
    const result = await response.json();
    if (result.success) {
      return result.data;
    }
    return [];
  } catch (error) {
    console.error('Error fetching parties:', error);
    return [];
  }
}

async function createParty(partyData) {
  try {
    const response = await fetch(`${API_URL}/events`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(partyData),
    });
    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Error creating party:', error);
    throw error;
  }
}

async function deleteParty(partyId) {
  try {
    const response = await fetch(`${API_URL}/events/${partyId}`, {
      method: 'DELETE',
    });
    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Error deleting party:', error);
    throw error;
  }
}

// components.js
function PartyForm() {
  const form = document.createElement('form');
  form.className = 'party-form';
  form.innerHTML = `
    <h2>Add New Party</h2>
    <div class="form-group">
      <label for="party-name">Name:</label>
      <input type="text" id="party-name" name="name" required>
    </div>
    <div class="form-group">
      <label for="party-description">Description:</label>
      <textarea id="party-description" name="description" required></textarea>
    </div>
    <div class="form-group">
      <label for="party-date">Date:</label>
      <input type="date" id="party-date" name="date" required>
    </div>
    <div class="form-group">
      <label for="party-location">Location:</label>
      <input type="text" id="party-location" name="location" required>
    </div>
    <button type="submit">Add Party</button>
  `;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    
    const formData = new FormData(form);
    const partyData = {
      name: formData.get('name'),
      description: formData.get('description'),
      date: new Date(formData.get('date')).toISOString(),
      location: formData.get('location')
    };

    try {
      await createParty(partyData);
      // Refresh parties list
      const parties = await fetchParties();
      setState({ parties });
      form.reset();
    } catch (error) {
      alert('Error creating party. Please try again.');
    }
  });

  return form;
}

function PartyList() {
  const container = document.createElement('div');
  container.className = 'party-list';
  
  const header = document.createElement('h2');
  header.textContent = 'Upcoming Parties';
  container.appendChild(header);

  if (state.parties.length === 0) {
    const noParties = document.createElement('p');
    noParties.textContent = 'No parties scheduled.';
    container.appendChild(noParties);
    return container;
  }

  const list = document.createElement('ul');
  list.className = 'parties';

  state.parties.forEach(party => {
    const listItem = document.createElement('li');
    listItem.className = `party-item ${state.selectedParty?.id === party.id ? 'selected' : ''}`;
    
    listItem.innerHTML = `
      <h3>${party.name}</h3>
      <p class="party-date">${new Date(party.date).toLocaleDateString()}</p>
      <p class="party-location">${party.location}</p>
    `;

    listItem.addEventListener('click', () => {
      setState({ selectedParty: party });
    });

    list.appendChild(listItem);
  });

  container.appendChild(list);
  return container;
}

function PartyDetails() {
  const container = document.createElement('div');
  container.className = 'party-details';

  if (!state.selectedParty) {
    const message = document.createElement('p');
    message.textContent = 'Select a party to view details';
    container.appendChild(message);
    return container;
  }

  const party = state.selectedParty;

  const header = document.createElement('div');
  header.className = 'party-header';
  header.innerHTML = `
    <h2>${party.name}</h2>
    <button class="delete-btn">Delete Party</button>
  `;

  const deleteBtn = header.querySelector('.delete-btn');
  deleteBtn.addEventListener('click', async () => {
    if (confirm('Are you sure you want to delete this party?')) {
      try {
        await deleteParty(party.id);
        const parties = await fetchParties();
        setState({ 
          parties, 
          selectedParty: parties.length > 0 ? parties[0] : null 
        });
      } catch (error) {
        alert('Error deleting party. Please try again.');
      }
    }
  });

  const details = document.createElement('div');
  details.className = 'party-info';
  details.innerHTML = `
    <p><strong>Description:</strong> ${party.description}</p>
    <p><strong>Date:</strong> ${new Date(party.date).toLocaleString()}</p>
    <p><strong>Location:</strong> ${party.location}</p>
  `;

  const guestSection = document.createElement('div');
  guestSection.className = 'guest-section';
  guestSection.innerHTML = '<h3>Guest List</h3>';

  if (party.guests && party.guests.length > 0) {
    const guestList = document.createElement('ul');
    guestList.className = 'guest-list';
    party.guests.forEach(guest => {
      const guestItem = document.createElement('li');
      guestItem.textContent = guest.name;
      guestList.appendChild(guestItem);
    });
    guestSection.appendChild(guestList);
  } else {
    const noGuests = document.createElement('p');
    noGuests.textContent = 'No guests registered yet.';
    guestSection.appendChild(noGuests);
  }

  container.appendChild(header);
  container.appendChild(details);
  container.appendChild(guestSection);

  return container;
}

function App() {
  const container = document.createElement('div');
  container.className = 'app';

  const header = document.createElement('header');
  header.innerHTML = '<h1>Party Planner Admin</h1>';
  container.appendChild(header);

  const main = document.createElement('main');
  main.className = 'main-content';

  const leftPanel = document.createElement('div');
  leftPanel.className = 'left-panel';
  leftPanel.appendChild(PartyForm());
  leftPanel.appendChild(PartyList());

  const rightPanel = document.createElement('div');
  rightPanel.className = 'right-panel';
  rightPanel.appendChild(PartyDetails());

  main.appendChild(leftPanel);
  main.appendChild(rightPanel);
  container.appendChild(main);

  return container;
}

// render.js
function render() {
  const app = document.getElementById('app');
  app.innerHTML = '';
  app.appendChild(App());
}

// Initialize the application
async function init() {
  try {
    const parties = await fetchParties();
    setState({ 
      parties,
      selectedParty: parties.length > 0 ? parties[0] : null 
    });
  } catch (error) {
    console.error('Error initializing application:', error);
  }
}

// Start the application
init();