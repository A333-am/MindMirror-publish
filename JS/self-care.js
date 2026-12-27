/* =========================================
   MINDMIRROR SELF-CARE
   ========================================= */

import { auth } from "./firebase-config.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

/* =====================================
   CONFIGURATION
   ===================================== */

const API_URL = "https://mindmirror-backend-b6zj.onrender.com";

const VAPID_PUBLIC_KEY = "BCczlQ-IYhzA4R17AcKCoTKwBRM39K7p79YJ7Fe6dp-ZIFbYNliySBKzn0dW1Eh8nwsc2SvlTMNygAlbLx4iMpo";


/* =====================================
   VAPID KEY CONVERSION
   ===================================== */

function urlBase64ToUint8Array(base64String) {

    const padding = "=".repeat(
        (4 - base64String.length % 4) % 4
    );

    const base64 = (base64String + padding)
        .replace(/-/g, "+")
        .replace(/_/g, "/");

    const rawData = window.atob(base64);

    return Uint8Array.from(
        [...rawData].map(char => char.charCodeAt(0))
    );
}


/* =====================================
   FIREBASE TOKEN
   ===================================== */

function getFirebaseToken() {

    return new Promise((resolve, reject) => {

        const unsubscribe = onAuthStateChanged(auth, async (user) => {

            unsubscribe();

            if (!user) {
                reject(new Error("Please login first."));
                return;
            }

            try {

                const token = await user.getIdToken();

                resolve(token);

            } catch (error) {

                reject(error);

            }

        });

    });

}


document.addEventListener("DOMContentLoaded", function () {

    /* =====================================
       ELEMENTS
       ===================================== */

    const dashboardBtn =
        document.getElementById("dashboardBtn");

    const selfCareForm =
        document.getElementById("selfCareForm");

    const selfCareType =
        document.getElementById("selfCareType");

    const reminderDate =
        document.getElementById("reminderDate");

    const reminderTime =
        document.getElementById("reminderTime");

    const reminderMessage =
        document.getElementById("reminderMessage");

    const reminderList =
        document.getElementById("reminderList");

    const notificationBtn =
        document.getElementById("notificationBtn");

    const notificationStatus =
        document.getElementById("notificationStatus");

    const dailyMessage =
        document.getElementById("dailyMessage");

    const toast =
        document.getElementById("toast");


    /* =====================================
       STORAGE
       ===================================== */

    const STORAGE_KEY =
        "mindmirrorSelfCareReminders";


    /* =====================================
       FETCH REMINDERS
       ===================================== */

    async function fetchRemindersFromFirebase() {

        const token = await getFirebaseToken();

        const user = auth.currentUser;

        if (!user) {
            throw new Error("Please login first.");
        }

        const response = await fetch(
            `${API_URL}/api/reminder/${encodeURIComponent(user.uid)}`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok || data.status !== "success") {
            throw new Error(
                data.message || "Unable to load reminders."
            );
        }

        const reminders = (data.reminders || []).map(item => ({
            id: item.id,
            type: item.reminder_type || "Personal",
            date: item.reminder_date,
            time: item.reminder_time,
            message: item.reminder_text,
            completed: item.completed === true,
            created_at: item.created_at
        }));

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(reminders)
        );

        reminders.forEach(reminder => {

            if (!reminder.completed) {
                scheduleNotification(reminder);
            }

        });

        return reminders;

    }


    /* =====================================
       ICONS
       ===================================== */

    const typeIcons = {
        Mental: "🧠",
        Physical: "🏃",
        Emotional: "💗",
        Social: "👥",
        Personal: "✨"
    };


    /* =====================================
       SUPPORTIVE MESSAGES
       ===================================== */

    const supportiveMessages = [

        "Be kind to yourself. You're doing the best you can.",

        "You deserve rest, care, and kindness.",

        "Small steps still count.",

        "Take a little time to care for yourself today.",

        "Your feelings matter.",

        "It's okay to slow down and breathe.",

        "You don't have to do everything at once.",

        "Give yourself the same kindness you give others.",

        "Today is another chance to take care of yourself."

    ];


    /* =====================================
       DEFAULT DATE
       ===================================== */

    function setDefaultDate() {

        const today = new Date();

        const year = today.getFullYear();

        const month = String(today.getMonth() + 1)
            .padStart(2, "0");

        const day = String(today.getDate())
            .padStart(2, "0");

        reminderDate.value = `${year}-${month}-${day}`;

    }


    /* =====================================
       DAILY MESSAGE
       ===================================== */

    function showDailyMessage() {

        const today = new Date();

        const index =
            today.getDate() % supportiveMessages.length;

        dailyMessage.textContent =
            supportiveMessages[index];

    }


    /* =====================================
       GET REMINDERS
       ===================================== */

    function getReminders() {

        try {

            const saved =
                localStorage.getItem(STORAGE_KEY);

            if (!saved) {
                return [];
            }

            const reminders = JSON.parse(saved);

            return Array.isArray(reminders)
                ? reminders
                : [];

        } catch (error) {

            console.error(
                "Unable to load reminders:",
                error
            );

            return [];

        }

    }


    /* =====================================
       SAVE REMINDERS
       ===================================== */

    function saveReminders(reminders) {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(reminders)
        );

    }


    /* =====================================
       FORMAT DATE
       ===================================== */

    function formatDate(dateString) {

        if (!dateString) {
            return "";
        }

        const parts = dateString.split("-");

        if (parts.length !== 3) {
            return dateString;
        }

        const date = new Date(
            Number(parts[0]),
            Number(parts[1]) - 1,
            Number(parts[2])
        );

        return date.toLocaleDateString(
            "en-IN",
            {
                day: "numeric",
                month: "short",
                year: "numeric"
            }
        );

    }


    /* =====================================
       FORMAT TIME
       ===================================== */

    function formatTime(timeString) {

        if (!timeString) return "";

        if (/\b(AM|PM)\b/i.test(timeString)) {
            return timeString;
        }

        const [hours, minutes] = timeString.split(":");

        const date = new Date();

        date.setHours(Number(hours));
        date.setMinutes(Number(minutes));

        return date.toLocaleTimeString(
            "en-US",
            {
                hour: "numeric",
                minute: "2-digit",
                hour12: true
            }
        );

    }


    /* =====================================
       TOAST
       ===================================== */

    let toastTimer;

    function showToast(message) {

        toast.textContent = message;

        toast.classList.add("show");

        clearTimeout(toastTimer);

        toastTimer = setTimeout(function () {

            toast.classList.remove("show");

        }, 2500);

    }


    /* =====================================
       RENDER REMINDERS
       ===================================== */

    function renderReminders() {

        const reminders = getReminders();

        reminderList.innerHTML = "";

        const historyList =
            document.getElementById("reminderHistory");

        historyList.innerHTML = "";

        const now = new Date();

        const today =
            now.getFullYear() + "-" +
            String(now.getMonth() + 1).padStart(2, "0") + "-" +
            String(now.getDate()).padStart(2, "0");

        const activeReminders = reminders.filter(
            reminder => reminder.date >= today
        );

        const oldReminders = reminders.filter(
            reminder => reminder.date < today
        );


        function createReminderCard(
            reminder,
            isHistory = false
        ) {

            const item = document.createElement("div");

            item.className = "reminder-item";

            if (reminder.completed) {
                item.classList.add("completed");
            }

            const icon = document.createElement("div");

            icon.className = "reminder-type-icon";

            icon.textContent =
                typeIcons[reminder.type] || "🌱";

            const details = document.createElement("div");

            details.className = "reminder-details";

            const type = document.createElement("div");

            type.className = "reminder-type";

            type.textContent =
                (reminder.type || "Personal").toUpperCase();

            const message = document.createElement("div");

            message.className = "reminder-message";

            message.textContent = reminder.message;

            const dateTime = document.createElement("div");

            dateTime.className = "reminder-date-time";

            dateTime.textContent =
                `${formatDate(reminder.date)} • ${formatTime(reminder.time)}`;

            details.appendChild(type);
            details.appendChild(message);
            details.appendChild(dateTime);


            if (isHistory) {

                const status = document.createElement("div");

                status.className = "reminder-date-time";

                status.textContent = reminder.completed
                    ? "✓ Completed"
                    : "Missed";

                details.appendChild(status);

            }


            if (!isHistory) {

                const actions = document.createElement("div");

                actions.className = "reminder-actions";

                const doneButton =
                    document.createElement("button");

                doneButton.type = "button";

                doneButton.className = "done-btn";

                doneButton.textContent = reminder.completed
                    ? "Completed"
                    : "Done";

                doneButton.disabled = reminder.completed;

                doneButton.addEventListener(
                    "click",
                    function () {
                        toggleReminder(reminder.id);
                    }
                );

                const deleteButton =
                    document.createElement("button");

                deleteButton.type = "button";

                deleteButton.className = "delete-btn";

                deleteButton.textContent = "Delete";

                deleteButton.addEventListener(
                    "click",
                    function () {
                        deleteReminder(reminder.id);
                    }
                );

                actions.appendChild(doneButton);
                actions.appendChild(deleteButton);

                item.appendChild(icon);
                item.appendChild(details);
                item.appendChild(actions);

            } else {

                item.appendChild(icon);
                item.appendChild(details);

            }

            return item;

        }


        if (activeReminders.length === 0) {

            const empty = document.createElement("div");

            empty.className = "empty-state";

            empty.textContent =
                "No upcoming self-care reminders. Take a moment for yourself.";

            reminderList.appendChild(empty);

        } else {

            activeReminders
                .slice()
                .sort((a, b) =>
                    (a.date + a.time).localeCompare(
                        b.date + b.time
                    )
                )
                .forEach(reminder => {

                    reminderList.appendChild(
                        createReminderCard(reminder)
                    );

                });

        }


        if (oldReminders.length === 0) {

            const empty = document.createElement("div");

            empty.className = "empty-state";

            empty.textContent =
                "Your previous self-care activities will appear here.";

            historyList.appendChild(empty);

            return;

        }


        const groupedHistory = {};

        oldReminders.forEach(reminder => {

            if (!groupedHistory[reminder.date]) {
                groupedHistory[reminder.date] = [];
            }

            groupedHistory[reminder.date].push(reminder);

        });


        Object.keys(groupedHistory)
            .sort()
            .reverse()
            .forEach(date => {

                const dateHeading =
                    document.createElement("h3");

                dateHeading.className = "reminder-type";

                dateHeading.textContent = formatDate(date);

                historyList.appendChild(dateHeading);

                groupedHistory[date].forEach(reminder => {

                    historyList.appendChild(
                        createReminderCard(reminder, true)
                    );

                });

            });

    }


    /* =====================================
       CONVERT TIME
       ===================================== */

    function convertToBackendTime(time) {

        const [hourStr, minute] = time.split(":");

        let hour = Number(hourStr);

        const period = hour >= 12 ? "PM" : "AM";

        hour = hour % 12 || 12;

        return `${hour}:${minute} ${period}`;

    }


    /* =====================================
       ADD REMINDER
       ===================================== */

    async function addReminder() {

        const type = selfCareType.value.trim();

        const date = reminderDate.value;

        const time = reminderTime.value;

        const message = reminderMessage.value.trim();


        if (!type) {
            alert("Please select a self-care type.");
            selfCareType.focus();
            return;
        }

        if (!date) {
            alert("Please select a date.");
            reminderDate.focus();
            return;
        }

        if (!time) {
            alert("Please select a time.");
            reminderTime.focus();
            return;
        }

        if (!message) {
            alert("Please enter a reminder.");
            reminderMessage.focus();
            return;
        }


        try {

            const token = await getFirebaseToken();

            const response = await fetch(
                `${API_URL}/api/reminder`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },

                    body: JSON.stringify({
                        reminder_text: message,
                        reminder_date: date,
                        reminder_time: convertToBackendTime(time),
                        reminder_type: type
                    })
                }
            );

            const data = await response.json();

            if (
                !response.ok ||
                data.status !== "success" ||
                !data.id
            ) {
                throw new Error(
                    data.message || "Failed to save reminder."
                );
            }

            const reminder = {
                id: data.id,
                type: type,
                date: date,
                time: time,
                message: message,
                completed: false,
                created_at: new Date().toISOString()
            };

            const reminders = getReminders();

            reminders.push(reminder);

            saveReminders(reminders);

            renderReminders();

            selfCareForm.reset();

            setDefaultDate();

            showToast(
                "Self-care reminder added successfully."
            );

            scheduleNotification(reminder);

        } catch (error) {

            console.error(
                "Reminder saving error:",
                error
            );

            alert(
                "Could not save reminder. Please try again."
            );

        }

    }


    /* =====================================
       COMPLETE REMINDER
       ===================================== */

    async function toggleReminder(id) {

        const reminders = getReminders();

        const reminder = reminders.find(
            item => item.id === id
        );

        if (!reminder) return;

        const newCompleted = !reminder.completed;

        try {

            const token = await getFirebaseToken();

            const response = await fetch(
                `${API_URL}/api/reminder/${encodeURIComponent(id)}`,
                {
                    method: "PUT",

                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },

                    body: JSON.stringify({
                        completed: newCompleted
                    })
                }
            );

            const data = await response.json();

            if (
                !response.ok ||
                data.status !== "success"
            ) {
                throw new Error(
                    data.message || "Unable to update reminder."
                );
            }

            reminder.completed = newCompleted;

            saveReminders(reminders);

            renderReminders();

            showToast(
                newCompleted
                    ? "Well done! You completed your self-care activity. 💜"
                    : "Reminder marked as not completed."
            );

        } catch (error) {

            console.error(
                "Reminder update error:",
                error
            );

            alert(
                "Could not update reminder. Please try again."
            );

        }

    }


    /* =====================================
       DELETE REMINDER
       ===================================== */

    async function deleteReminder(id) {

        if (!confirm("Delete this self-care reminder?")) {
            return;
        }

        try {

            const token = await getFirebaseToken();

            const response = await fetch(
                `${API_URL}/api/reminder/${encodeURIComponent(id)}`,
                {
                    method: "DELETE",

                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (
                !response.ok ||
                data.status !== "success"
            ) {
                throw new Error(
                    data.message || "Unable to delete reminder."
                );
            }

            const reminders = getReminders();

            const updated = reminders.filter(
                item => item.id !== id
            );

            saveReminders(updated);

            renderReminders();

            showToast("Reminder deleted successfully.");

        } catch (error) {

            console.error(
                "Reminder deletion error:",
                error
            );

            alert(
                "Could not delete reminder. Please try again."
            );

        }

    }


    /* =====================================
       NOTIFICATION UI
       ===================================== */

    function updateNotificationUI() {

        if (!("Notification" in window)) {

            notificationStatus.textContent =
                "Notifications are not supported by this browser.";

            notificationBtn.textContent =
                "Not Available";

            notificationBtn.disabled = true;

            return;

        }


        if (Notification.permission === "granted") {

            notificationStatus.textContent =
                "Notifications are enabled.";

            notificationBtn.textContent =
                "Notifications Enabled";

            return;

        }


        if (Notification.permission === "denied") {

            notificationStatus.textContent =
                "Notifications are blocked. Enable them from browser settings.";

            notificationBtn.textContent =
                "Notifications Blocked";

            return;

        }


        notificationStatus.textContent =
            "Enable notifications to receive your self-care reminder alerts.";

        notificationBtn.textContent =
            "Enable Notifications";

    }


    /* =====================================
       ENABLE PUSH NOTIFICATIONS
       ===================================== */

    async function enableNotifications() {

        if (!("Notification" in window)) {

            alert(
                "Your browser does not support notifications."
            );

            return;

        }

        if (
            !("serviceWorker" in navigator) ||
            !("PushManager" in window)
        ) {

            alert(
                "Push notifications are not supported by this browser."
            );

            return;

        }

        if (
            !VAPID_PUBLIC_KEY ||
            VAPID_PUBLIC_KEY === "PASTE_YOUR_ACTUAL_PUBLIC_KEY_HERE"
        ) {

            showToast(
                "Please configure the VAPID public key first."
            );

            return;

        }


        try {

            const permission =
                await Notification.requestPermission();

            updateNotificationUI();

            if (permission !== "granted") {

                showToast(
                    "Please allow notifications in your browser."
                );

                return;

            }


            const token = await getFirebaseToken();


            /* Register existing service worker */

            const registration =
                await navigator.serviceWorker.register(
                    "./sw.js",
                    { scope: "./" }
                );

            await navigator.serviceWorker.ready;


            /* Get or create push subscription */

            let subscription =
                await registration.pushManager.getSubscription();


            if (!subscription) {

                subscription =
                    await registration.pushManager.subscribe({

                        userVisibleOnly: true,

                        applicationServerKey:
                            urlBase64ToUint8Array(VAPID_PUBLIC_KEY)

                    });

            }


            /* Save subscription in backend */

            const response = await fetch(
                `${API_URL}/api/push/subscribe`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },

                    body: JSON.stringify(
                        subscription.toJSON()
                    )

                }
            );

            const result = await response.json();

            if (!response.ok) {

                throw new Error(
                    result.message ||
                    "Subscription could not be saved."
                );

            }


            showToast(
                "Notifications enabled successfully."
            );

            new Notification(
                "MindMirror 🌿",
                {
                    body:
                        "Your self-care notifications are enabled."
                }
            );

            console.log(
                "Push subscription saved successfully."
            );

        } catch (error) {

            console.error(
                "Notification error:",
                error
            );

            showToast(
                "Unable to enable notifications. Please try again."
            );

        }

    }


    /* =====================================
       SCHEDULE LOCAL NOTIFICATION
       ===================================== */

    function scheduleNotification(reminder) {

        if (
            !("Notification" in window) ||
            Notification.permission !== "granted"
        ) {
            return;
        }

        let time24 = reminder.time;


        if (/\b(AM|PM)\b/i.test(time24)) {

            const match = time24.match(
                /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i
            );

            if (!match) return;

            let hours = Number(match[1]);

            const minutes = match[2];

            const period = match[3].toUpperCase();

            if (period === "PM" && hours !== 12) {
                hours += 12;
            }

            if (period === "AM" && hours === 12) {
                hours = 0;
            }

            time24 =
                String(hours).padStart(2, "0") +
                ":" +
                minutes;

        }


        const reminderDateTime = new Date(
            `${reminder.date}T${time24}:00`
        );

        const now = new Date();

        const delay =
            reminderDateTime.getTime() - now.getTime();


        if (delay <= 0) {
            return;
        }


        setTimeout(function () {

            if (Notification.permission === "granted") {

                new Notification(
                    "MindMirror Self-Care 🌿",
                    {
                        body: reminder.message
                    }
                );

            }

        }, delay);

    }


    /* =====================================
       DASHBOARD
       ===================================== */

    if (dashboardBtn) {

        dashboardBtn.addEventListener(
            "click",
            function () {

                window.location.href = "dashboard.html";

            }
        );

    }


    /* =====================================
       FORM
       ===================================== */

    selfCareForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();

            addReminder();

        }
    );


    /* =====================================
       NOTIFICATION BUTTON
       ===================================== */

    notificationBtn.addEventListener(
        "click",
        function () {

            enableNotifications();

        }
    );


    /* =====================================
       INITIALIZE
       ===================================== */

    setDefaultDate();

    showDailyMessage();

    fetchRemindersFromFirebase()
        .then(() => {

            renderReminders();

        })
        .catch(error => {

            console.error(
                "Error loading reminders:",
                error
            );

            showToast(
                "Unable to load saved reminders."
            );

        });

    updateNotificationUI();

});
