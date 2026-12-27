
/* =========================================================
   MINDMIRROR - MOOD BOOSTER MAIN CONTROLLER
   Existing HTML and CSS are preserved.
========================================================= */

import { auth } from "./firebase-config.js";
import { createMoodBoosterActivities } from "./mood-booster-activities.js";


import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

const API_URL = "https://mindmirror-backend-b6zj.onrender.com/api/mood-booster";

let currentUser = null;
let firebaseCompletedActivities = new Set();

/* =========================================================
   ALL 25 EXISTING ACTIVITIES - UNCHANGED
========================================================= */

const activities = [
    { id: 1, icon: "🚶", title: "Go for a Walk", category: "Fitness", description: "Take a mindful walk and notice the world around you.", type: "walk" },
    { id: 2, icon: "🎵", title: "Listen to Music", category: "Music", description: "Choose a track that matches the mood you want to create.", type: "music" },
    { id: 3, icon: "🎨", title: "Drawing & Sketching", category: "Creative", description: "Express yourself using the interactive drawing canvas.", type: "drawing" },
    { id: 4, icon: "📸", title: "Photography", category: "Creative", description: "Choose a photography challenge and capture something interesting.", type: "photography" },
    { id: 5, icon: "🌱", title: "Gardening", category: "Nature", description: "Interact with a simple plant-care checklist.", type: "gardening" },
    { id: 6, icon: "🧘", title: "Meditation", category: "Relaxation", description: "Use a simple breathing and focus interaction without a timer.", type: "meditation" },
    { id: 7, icon: "💃", title: "Dancing", category: "Fitness", description: "Choose a movement challenge and mark the steps you complete.", type: "dancing" },
    { id: 8, icon: "🍳", title: "Try a New Recipe", category: "Cooking", description: "Build a simple recipe plan and check your ingredients.", type: "recipe" },
    { id: 9, icon: "📖", title: "Read a Book", category: "Learning", description: "Choose a reading goal and reflect on what you read.", type: "reading" },
    { id: 10, icon: "✍️", title: "Creative Writing", category: "Creative", description: "Use a writing prompt and create your own short response.", type: "writing" },
    { id: 11, icon: "🎤", title: "Singing", category: "Music", description: "Choose a song style and write the song you want to sing.", type: "singing" },
    { id: 12, icon: "🎸", title: "Learn an Instrument", category: "Music", description: "Choose a small practice goal for your instrument.", type: "instrument" },
    { id: 13, icon: "🧩", title: "Solve Puzzles", category: "Games", description: "Solve an interactive positive-word puzzle.", type: "puzzle" },
    { id: 14, icon: "♟️", title: "Play Chess", category: "Games", description: "Interact with a simple chessboard and make moves.", type: "chess" },
    { id: 15, icon: "🧶", title: "Try Arts & Crafts", category: "Creative", description: "Choose a craft idea and prepare your materials.", type: "craft" },
    { id: 16, icon: "🗣️", title: "Talk to a Friend", category: "Social", description: "Choose how you would like to connect with someone.", type: "friend" },
    { id: 17, icon: "🧳", title: "Explore a New Place", category: "Exploration", description: "Plan a small exploration using an interactive checklist.", type: "explore" },
    { id: 18, icon: "🏸", title: "Play a Sport", category: "Fitness", description: "Choose a sport and build a simple activity plan.", type: "sport" },
    { id: 19, icon: "🌿", title: "Spend Time in Nature", category: "Nature", description: "Complete a mindful nature observation.", type: "nature" },
    { id: 20, icon: "🧁", title: "Baking", category: "Cooking", description: "Choose a baking idea and prepare an ingredient checklist.", type: "baking" },
    { id: 21, icon: "📝", title: "Start a Personal Journal", category: "Personal", description: "Write a small personal reflection.", type: "journal" },
    { id: 22, icon: "🧑‍💻", title: "Learn a New Skill", category: "Learning", description: "Choose something new to learn and create a small goal.", type: "skill" },
    { id: 23, icon: "🎮", title: "Play a Casual Game", category: "Games", description: "Play an interactive matching game.", type: "game" },
    { id: 24, icon: "🛠️", title: "Try a DIY Project", category: "Creative", description: "Choose a DIY project and prepare the required steps.", type: "diy" },
    { id: 25, icon: "🌟", title: "Start a Personal Mini-Project", category: "Personal", description: "Create a small project plan and choose your first step.", type: "project" }
];

/* =========================================================
   LOCAL STORAGE
========================================================= */

const STORAGE_KEY = "mindMirrorMoodBooster25";

let savedData = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};

savedData.completed = savedData.completed || [];
savedData.completionDates = savedData.completionDates || {};
savedData.reflections = savedData.reflections || {};
savedData.notes = savedData.notes || {};
savedData.cbtReflections = savedData.cbtReflections || {};
savedData.lastActivity = savedData.lastActivity || null;

function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedData));
}

/* =========================================================
   DATE AND DAILY COMPLETION
========================================================= */

function getLocalDateKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function isActivityCompletedToday(activityId) {
    return savedData.completionDates[activityId] === getLocalDateKey();
}

/* =========================================================
   FIREBASE AUTHENTICATION HEADERS
========================================================= */

async function getAuthHeaders() {
    const user = auth.currentUser;

    if (!user) {
        throw new Error("Please log in to save your activity.");
    }

    const token = await user.getIdToken();

    return {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
    };
}

/* =========================================================
   SAVE ACTIVITY THROUGH EXISTING FLASK API
========================================================= */

async function saveActivityToFirebase(activity) {
    if (!currentUser) {
        throw new Error("User is not logged in.");
    }

    const response = await fetch(API_URL, {
        method: "POST",
        headers: await getAuthHeaders(),

        body: JSON.stringify({
            activity_name: activity.title,
            activity_type: activity.category || "mood_booster",
            completed: true,
            completion_date: getLocalDateKey(),
            completed_at: new Date().toISOString(),
            reflection: selectedFeeling,
            notes: savedData.notes?.[activity.id] || "",
            cbt_reflection: savedData.cbtReflections?.[activity.id] || null
        })
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Failed to save activity.");
    }

    return await response.json();
}

/* =========================================================
   EXISTING HTML ELEMENTS
========================================================= */

const activityGrid = document.getElementById("activityGrid");
const completedCount = document.getElementById("completedCount");
const progressPercent = document.getElementById("progressPercent");
const progressFill = document.getElementById("progressFill");

const activityPanel = document.getElementById("activityPanel");
const selectedIcon = document.getElementById("selectedIcon");
const selectedCategory = document.getElementById("selectedCategory");
const selectedTitle = document.getElementById("selectedTitle");
const selectedDescription = document.getElementById("selectedDescription");

const interactiveArea = document.getElementById("interactiveArea");
const reflectionArea = document.getElementById("reflectionArea");
const completeBtn = document.getElementById("completeBtn");
const closeBtn = document.getElementById("closeBtn");
const activityMessage = document.getElementById("activityMessage");

let selectedActivity = null;
let interactionCompleted = false;
let activityTaskCompleted = false;
let selectedFeeling = null;

/* =========================================================
   MOOD BOOSTER - AI ACTIVITY COMPANION
========================================================= */

const MB_AI_API = `${API_URL}/ai`;

const mbAiPreferences = document.getElementById("mbAiPreferences");
const mbAiSuggestBtn = document.getElementById("mbAiSuggestBtn");
const mbAiSuggestions = document.getElementById("mbAiSuggestions");
const mbAiChecklistSection = document.getElementById("mbAiChecklistSection");
const mbAiChecklist = document.getElementById("mbAiChecklist");
const mbAiAddStepBtn = document.getElementById("mbAiAddStepBtn");
const mbAiGenerateChecklistBtn = document.getElementById("mbAiGenerateChecklistBtn");
const mbAiMessage = document.getElementById("mbAiMessage");

let mbAiSelectedIdea = "";
let mbAiChecklistItems = [];


/* =========================================================
   REQUEST AI RESPONSE
========================================================= */

async function requestMoodBoosterAI(requestType, selectedIdea = "") {

    if (!selectedActivity) {
        throw new Error("Please select an activity first.");
    }

    const headers = await getAuthHeaders();

    console.log("Mood Booster AI auth:", {
        userLoggedIn: !!auth.currentUser,
        tokenPresent: !!headers.Authorization,
        tokenStartsCorrectly: headers.Authorization?.startsWith("Bearer ")
    });

    const response = await fetch(MB_AI_API, {
        method: "POST",
        headers,
        body: JSON.stringify({
            activity_name: selectedActivity.title,
            activity_type: selectedActivity.category,
            request_type: requestType,
            preferences: mbAiPreferences?.value.trim() || "",
            selected_idea: selectedIdea
        })
    });

    const result = await response.json();

    if (!response.ok || result.status !== "success") {
        throw new Error(
            result.message || "Unable to get AI suggestions."
        );
    }

    return result.result;
}


/* =========================================================
   DISPLAY AI SUGGESTIONS
========================================================= */

function renderAiSuggestions(suggestions) {

    if (!mbAiSuggestions) return;

    mbAiSuggestions.innerHTML = "";

    const heading = document.createElement("h4");
    heading.textContent = "Choose an idea you like";

    mbAiSuggestions.appendChild(heading);

    suggestions.forEach(suggestion => {

        const button = document.createElement("button");

        button.type = "button";
        button.className = "mb-ai-suggestion-option";
        button.textContent = "✨ " + suggestion;

        button.addEventListener("click", () => {

            mbAiSelectedIdea = suggestion;

            mbAiSuggestions.querySelectorAll("button").forEach(item => {
                item.classList.remove("selected");
            });

            button.classList.add("selected");

            mbAiChecklistSection?.classList.remove("hidden");

            mbAiChecklist?.replaceChildren();

            mbAiChecklistItems = [];

            if (mbAiGenerateChecklistBtn) {
                mbAiGenerateChecklistBtn.disabled = false;
            }

            if (mbAiMessage) {
                mbAiMessage.textContent =
                    "Great choice! Now create your personal checklist.";
            }
        });

        mbAiSuggestions.appendChild(button);
    });
}


/* =========================================================
   GENERATE PERSONAL CHECKLIST
========================================================= */

function addAiChecklistItem(itemText = "") {

    if (!mbAiChecklist) return;

    const row = document.createElement("div");
    row.className = "mb-ai-checklist-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.setAttribute("aria-label", "Mark checklist step");

    const textInput = document.createElement("input");
    textInput.type = "text";
    textInput.className = "mb-ai-step-input";
    textInput.placeholder = "Write your own step...";
    textInput.value = itemText;

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "mb-ai-remove-step";
    removeButton.textContent = "✕";
    removeButton.setAttribute("aria-label", "Remove this step");

    removeButton.addEventListener("click", () => {
        row.remove();
    });

    row.appendChild(checkbox);
    row.appendChild(textInput);
    row.appendChild(removeButton);

    mbAiChecklist.appendChild(row);
}


async function generateAiChecklist() {

    if (!mbAiSelectedIdea) {
        if (mbAiMessage) {
            mbAiMessage.textContent = "Please choose an idea first.";
        }
        return;
    }

    if (!mbAiGenerateChecklistBtn) return;

    mbAiGenerateChecklistBtn.disabled = true;

    if (mbAiMessage) {
        mbAiMessage.textContent = "✨ Creating your personal checklist...";
    }

    try {

        const result = await requestMoodBoosterAI(
            "checklist",
            mbAiSelectedIdea
        );

        if (!Array.isArray(result.checklist)) {
            throw new Error("The AI did not return a valid checklist.");
        }

        mbAiChecklistItems = result.checklist;

        mbAiChecklist.replaceChildren();

        mbAiChecklistItems.forEach(item => {
            addAiChecklistItem(item);
        });

        if (mbAiMessage) {
            mbAiMessage.textContent =
                result.message || "Your checklist is ready! You can edit it.";
        }

    } catch (error) {

        console.error("Mood Booster AI checklist error:", error);

        if (mbAiMessage) {
            mbAiMessage.textContent = error.message;
        }

    } finally {

        mbAiGenerateChecklistBtn.disabled = false;
    }
}


/* =========================================================
   SUGGEST ACTIVITY IDEAS
========================================================= */

async function suggestAiIdeas() {

    if (!selectedActivity) {
        if (mbAiMessage) {
            mbAiMessage.textContent = "Please select an activity first.";
        }
        return;
    }

    if (!mbAiSuggestBtn) return;

    mbAiSuggestBtn.disabled = true;

    if (mbAiMessage) {
        mbAiMessage.textContent = "✨ Finding ideas for you...";
    }

    mbAiSuggestions?.replaceChildren();

    mbAiChecklistSection?.classList.add("hidden");

    mbAiSelectedIdea = "";

    mbAiChecklistItems = [];

    if (mbAiGenerateChecklistBtn) {
        mbAiGenerateChecklistBtn.disabled = true;
    }

    try {

        const result = await requestMoodBoosterAI("suggestions");

        if (!Array.isArray(result.suggestions)) {
            throw new Error("The AI did not return valid suggestions.");
        }

        renderAiSuggestions(result.suggestions);

        if (mbAiMessage) {
            mbAiMessage.textContent =
                result.message || "Choose an idea that feels right for you.";
        }

    } catch (error) {

        console.error("Mood Booster AI suggestion error:", error);

        if (mbAiMessage) {
            mbAiMessage.textContent = error.message;
        }

    } finally {

        mbAiSuggestBtn.disabled = false;
    }
}


/* =========================================================
   RESET AI WHEN A NEW ACTIVITY OPENS
========================================================= */

function resetMoodBoosterAI() {

    mbAiSelectedIdea = "";
    mbAiChecklistItems = [];

    if (mbAiPreferences) {
        mbAiPreferences.value = "";
    }

    mbAiSuggestions?.replaceChildren();
    mbAiChecklist?.replaceChildren();

    mbAiChecklistSection?.classList.add("hidden");

    if (mbAiMessage) {
        mbAiMessage.textContent = "";
    }

    if (mbAiSuggestBtn) {
        mbAiSuggestBtn.disabled = false;
    }

    if (mbAiGenerateChecklistBtn) {
        mbAiGenerateChecklistBtn.disabled = true;
    }
}


/* =========================================================
   AI BUTTON EVENTS
========================================================= */

mbAiSuggestBtn?.addEventListener("click", suggestAiIdeas);

mbAiGenerateChecklistBtn?.addEventListener(
    "click",
    generateAiChecklist
);

mbAiAddStepBtn?.addEventListener("click", () => {
    addAiChecklistItem();
});

/* =========================================================
   CONNECT ACTIVITY MODULE
========================================================= */

const activityEngine = createMoodBoosterActivities({
    interactiveArea,
    activityMessage,
    savedData,
    saveData,
    finishInteraction,
    getSelectedActivity: () => selectedActivity
});

/* =========================================================
   PROGRESS
========================================================= */

function updateProgress() {
    const count = firebaseCompletedActivities.size;

    const percentage = Math.round(
        (count / activities.length) * 100
    );

    if (completedCount) completedCount.textContent = count;
    if (progressPercent) progressPercent.textContent = `${percentage}%`;
    if (progressFill) progressFill.style.width = `${percentage}%`;
}

/* =========================================================
   LOAD FIREBASE HISTORY
========================================================= */

async function getMoodBoosterHistory() {
    const user = auth.currentUser;

    if (!user) {
        throw new Error("User is not logged in.");
    }

    const response = await fetch(
        `${API_URL}/${user.uid}`,
        {
            method: "GET",
            headers: await getAuthHeaders()
        }
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to load activities.");
    }

    return result.activities || [];
}

function getActivityCompletionDate(activity) {
    const dateValue =
        activity.completion_date ||
        activity.completed_at ||
        activity.created_at ||
        activity.createdAt ||
        activity.timestamp ||
        activity.date;

    if (!dateValue) return null;

    if (typeof dateValue === "object") {
        if (dateValue.seconds) {
            return getLocalDateKey(new Date(dateValue.seconds * 1000));
        }

        if (dateValue._seconds) {
            return getLocalDateKey(new Date(dateValue._seconds * 1000));
        }
    }

    const parsedDate = new Date(dateValue);

    if (Number.isNaN(parsedDate.getTime())) return null;

    return getLocalDateKey(parsedDate);
}

/* =========================================================
   FIREBASE AUTH STATE
========================================================= */

onAuthStateChanged(auth, async user => {
    currentUser = user || null;

    if (!user) {
        firebaseCompletedActivities.clear();
        updateProgress();
        renderActivities();
        return;
    }

    try {
        const activitiesFromFirebase = await getMoodBoosterHistory();

        firebaseCompletedActivities.clear();

        activitiesFromFirebase.forEach(activity => {
            if (activity.completed !== true) return;

            const completionDate = getActivityCompletionDate(activity);

            if (completionDate === getLocalDateKey()) {
                firebaseCompletedActivities.add(activity.activity_name);
            }
        });

        updateProgress();
        renderActivities();

    } catch (error) {
        console.error("Failed to load Mood Booster progress:", error);
    }
});

/* =========================================================
   RENDER THE EXISTING 25 ACTIVITY CARDS
========================================================= */

function renderActivities(category = "All") {
    if (!activityGrid) return;

    activityGrid.innerHTML = "";

    const filtered = category === "All"
        ? activities
        : activities.filter(activity => activity.category === category);

    filtered.forEach(activity => {
        const card = document.createElement("div");
        card.className = "activity-card";

        const completed =
            isActivityCompletedToday(activity.id) ||
            firebaseCompletedActivities.has(activity.title);

        if (completed) {
            card.classList.add("completed");
        }

        card.innerHTML = `
            ${completed
                ? `<span class="completed-badge">✓ Completed</span>`
                : ""
            }

            <div class="activity-icon">${activity.icon}</div>
            <span class="activity-category">${activity.category}</span>
            <h3>${activity.title}</h3>
            <p>${activity.description}</p>
        `;

        card.addEventListener("click", () => openActivity(activity));

        activityGrid.appendChild(card);
    });
}

/* =========================================================
   OPEN ACTIVITY
========================================================= */

function openActivity(activity) {
    activityEngine.cleanup();

    selectedActivity = activity;
    resetMoodBoosterAI();
    interactionCompleted = false;
    activityTaskCompleted = false;
    
    selectedFeeling = null;

    selectedIcon.textContent = activity.icon;
    selectedCategory.textContent = activity.category;
    selectedTitle.textContent = activity.title;
    selectedDescription.textContent = activity.description;

    activityMessage.textContent = "";

    reflectionArea.classList.add("hidden");
    completeBtn.disabled = true;

    // Show the panel before creating the activity.
    // This is important for the drawing canvas dimensions.
    activityPanel.classList.remove("hidden");

    activityEngine.createInteractiveActivity(activity);

    activityPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

/* =========================================================
   ACTIVITY COMPLETION
========================================================= */

function finishInteraction(message) {
    activityTaskCompleted = true;
    interactionCompleted = true;

    reflectionArea.classList.remove("hidden");

    completeBtn.disabled = !selectedFeeling;

    activityMessage.textContent = message;
}

/* =========================================================
   FEELING SELECTION
========================================================= */

document.querySelectorAll(".feeling-options button").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".feeling-options button").forEach(item => {
            item.classList.remove("selected");
        });

        button.classList.add("selected");
        selectedFeeling = button.dataset.feeling;

        completeBtn.disabled =
            !(interactionCompleted && selectedFeeling);
    });
});

/* =========================================================
   COMPLETE ACTIVITY
========================================================= */

completeBtn.addEventListener("click", async () => {
    if (
        !selectedActivity ||
        !interactionCompleted ||
        !selectedFeeling
    ) {
        return;
    }

    if (
        isActivityCompletedToday(selectedActivity.id) ||
        firebaseCompletedActivities.has(selectedActivity.title)
    ) {
        activityMessage.textContent =
            "This activity is already completed today.";
        return;
    }

    completeBtn.disabled = true;
    activityMessage.textContent = "Saving activity...";

    const today = getLocalDateKey();

    if (!savedData.completed.includes(selectedActivity.id)) {
        savedData.completed.push(selectedActivity.id);
    }

    savedData.completionDates[selectedActivity.id] = today;
    savedData.reflections[selectedActivity.id] = selectedFeeling;
    savedData.lastActivity = selectedActivity.title;

    firebaseCompletedActivities.add(selectedActivity.title);

    saveData();
    updateProgress();
    renderActivities();

    try {
        await saveActivityToFirebase(selectedActivity);

        updateProgress();
        renderActivities();

        activityMessage.textContent =
            "✓ Activity completed and saved to Firebase.";

    } catch (error) {
        console.error("Firebase save error:", error);

        activityMessage.textContent =
            "Activity saved locally, but Firebase failed: " +
            error.message;
    }
});

/* =========================================================
   CLOSE ACTIVITY
========================================================= */

closeBtn.addEventListener("click", () => {
    activityEngine.cleanup();

    activityPanel.classList.add("hidden");
    selectedActivity = null;
});

/* =========================================================
   CATEGORY FILTER
========================================================= */

document.querySelectorAll(".filter-btn").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");
        renderActivities(button.dataset.category);
    });
});

/* =========================================================
   CBT AND ACTIVITY BRIDGE
========================================================= */

window.MBBridge = {
    auth,

    get activity() {
        return selectedActivity;
    },

    get feeling() {
        return selectedFeeling;
    },

    get area() {
        return interactiveArea;
    },

    notes: savedData.notes,

    finish: message => finishInteraction(message),

    saveLocal: () => saveData(),

    

    addCleanup(fn) {
        activityEngine.addCleanup(fn);
    }
};

/* =========================================================
   INITIALIZE
========================================================= */

updateProgress();
renderActivities();

window.addEventListener("beforeunload", saveData);
