/**
 * PUBLIC API PLAYGROUND - CONFIG
 * Get your token at: https://huggingface.co/settings/tokens
 */
const HF_TOKEN = "YOUR_HF_TOKEN_HERE"; 

// --- HELPER FUNCTIONS ---

const showLoading = (containerId) => {
    const container = document.getElementById(containerId);
    container.innerHTML = `<div class="loader"><div class="spinner"></div></div>`;
};

const showError = (containerId, message) => {
    const container = document.getElementById(containerId);
    container.innerHTML = `<p class="error-msg"><i class="fas fa-exclamation-circle"></i> Error: ${message}</p>`;
};

const clearContent = (containerId) => {
    document.getElementById(containerId).innerHTML = '';
};

const toggleBtn = (btnId, state) => {
    const btn = document.getElementById(btnId);
    if (btn) btn.disabled = state;
};

const scrollIntoView = (id) => {
    document.getElementById(id).scrollIntoView({ behavior: 'smooth', block: 'nearest' });
};

// --- API FUNCTIONS ---

// 1. Dog Finder
async function getDog() {
    const target = 'dog-result';
    const btn = 'dog-btn';
    showLoading(target);
    toggleBtn(btn, true);

    try {
        const response = await fetch('https://dog.ceo/api/breeds/image/random');
        const data = await response.json();
        
        // Extract breed from URL
        // Format: .../breeds/hound-english/n02089973_1.jpg
        const parts = data.message.split('/');
        const breedIndex = parts.indexOf('breeds') + 1;
        const breedName = parts[breedIndex].replace('-', ' ');

        document.getElementById(target).innerHTML = `
            <img src="${data.message}" class="dog-img" alt="dog">
            <p><strong>Breed:</strong> <span style="text-transform: capitalize">${breedName}</span></p>
            <button class="btn-secondary" style="margin-top:10px; width:100%" onclick="copyToClipboard('${data.message}')">
                <i class="fas fa-copy"></i> Copy Image URL
            </button>
        `;
    } catch (err) {
        showError(target, "Failed to fetch dog.");
    } finally {
        toggleBtn(btn, false);
    }
}

// 2. Joke Generator
async function getJoke() {
    const target = 'joke-result';
    const btn = 'joke-btn';
    showLoading(target);
    toggleBtn(btn, true);

    try {
        const response = await fetch('https://official-joke-api.appspot.com/random_joke');
        const data = await response.json();
        
        document.getElementById(target).innerHTML = `
            <div style="background: var(--bg-color); padding: 15px; border-radius: 8px;">
                <p><strong>${data.setup}</strong></p>
                <hr style="margin: 10px 0; opacity: 0.2">
                <p style="color: var(--accent); font-weight: bold;">${data.punchline}</p>
            </div>
            <button class="btn-secondary" style="margin-top:10px; width:100%" onclick="getJoke()">
                <i class="fas fa-redo"></i> Next Joke
            </button>
        `;
    } catch (err) {
        showError(target, "Failed to fetch joke.");
    } finally {
        toggleBtn(btn, false);
    }
}

// 3. Random User Profile
async function getUser() {
    const target = 'user-result';
    const btn = 'user-btn';
    showLoading(target);
    toggleBtn(btn, true);

    try {
        const response = await fetch('https://randomuser.me/api/');
        const data = await response.json();
        const user = data.results[0];

        document.getElementById(target).innerHTML = `
            <div class="user-profile">
                <img src="${user.picture.large}" class="user-img">
                <div>
                    <h4>${user.name.first} ${user.name.last}</h4>
                    <p style="font-size: 0.8rem"><i class="fas fa-envelope"></i> ${user.email}</p>
                    <p style="font-size: 0.8rem"><i class="fas fa-globe"></i> ${user.location.country}</p>
                </div>
            </div>
            <div style="margin-top: 15px; font-size: 0.85rem; display: grid; grid-template-columns: 1fr 1fr; gap: 5px;">
                <span><strong>Age:</strong> ${user.dob.age}</span>
                <span><strong>Phone:</strong> ${user.phone}</span>
            </div>
        `;
    } catch (err) {
        showError(target, "Failed to fetch user.");
    } finally {
        toggleBtn(btn, false);
    }
}

// 4 & 5. AI Powered Sections (Reusable Helper)
async function fetchAI(prompt, targetId, btnId) {
    if (!HF_TOKEN || HF_TOKEN.includes("YOUR_HF")) {
        showError(targetId, "Please add your Hugging Face Token in script.js");
        return;
    }

    showLoading(targetId);
    toggleBtn(btnId, true);

    try {
        const response = await fetch("https://router.huggingface.co/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${HF_TOKEN}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: "mistralai/Mistral-7B-Instruct-v0.2",
                messages: [{ role: "user", content: prompt }],
                max_tokens: 500
            })
        });

        const data = await response.json();
        const content = data.choices[0].message.content;
        
        // Basic formatting for the AI response
        document.getElementById(targetId).innerHTML = `
            <div style="white-space: pre-line; font-size: 0.9rem;">
                ${content.trim()}
            </div>
        `;
        scrollIntoView(targetId);
    } catch (err) {
        showError(targetId, "AI Request failed. Check your token/connection.");
    } finally {
        toggleBtn(btnId, false);
    }
}

function getAnime() {
    const input = document.getElementById('anime-input').value;
    if (!input) return alert("Enter a genre!");
    const prompt = `Suggest 5 anime based on: ${input}. List them with name, short description, and rating out of 10. Be concise.`;
    fetchAI(prompt, 'anime-result', 'anime-btn');
}

function getRestaurants() {
    const input = document.getElementById('restaurant-input').value;
    if (!input) return alert("Enter a city or food type!");
    const prompt = `Suggest 5 restaurants for ${input}. Include name, cuisine, and why it is popular. Be concise.`;
    fetchAI(prompt, 'restaurant-result', 'res-btn');
}

// 6. Bonus: Quote Generator
async function getQuote() {
    const target = 'quote-result';
    showLoading(target);
    try {
        // Note: Using a proxy or direct fetch depending on CORS. 
        // ZenQuotes usually allows browser fetch but if it fails, we use an alternative.
        const response = await fetch('https://api.allorigins.win/get?url=' + encodeURIComponent('https://zenquotes.io/api/random'));
        const rawData = await response.json();
        const data = JSON.parse(rawData.contents);
        
        document.getElementById(target).innerHTML = `
            <blockquote style="font-style: italic; border-left: 3px solid var(--accent); padding-left: 10px;">
                "${data[0].q}"
                <footer style="margin-top: 5px; font-weight: bold;">— ${data[0].a}</footer>
            </blockquote>
        `;
    } catch (err) {
        showError(target, "Failed to fetch quote.");
    }
}

// --- UX & UTILS ---

function copyToClipboard(text) {
    navigator.clipboard.writeText(text);
    alert("URL copied to clipboard!");
}

// Theme Toggle
const themeBtn = document.getElementById('theme-toggle');
themeBtn.addEventListener('click', () => {
    const root = document.documentElement;
    const isDark = root.getAttribute('data-theme') === 'dark';
    root.setAttribute('data-theme', isDark ? 'light' : 'dark');
    themeBtn.innerHTML = isDark ? '<i class="fas fa-moon"></i>' : '<i class="fas fa-sun"></i>';
});

// Handle Enter Keys
document.getElementById('anime-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') getAnime();
});
document.getElementById('restaurant-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') getRestaurants();
});

// Initial Load
window.onload = () => {
    getDog();
    getJoke();
    getUser();
    getQuote();
};