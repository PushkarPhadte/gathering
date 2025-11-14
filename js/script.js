/// <reference path="./config.js" />
// @ts-check

/** @type {Object.<string, EventData>} */
let allEvents = {};
/** @type {Object.<string, number>} */
let updateIntervals = {};

/** @type {NodeListOf<HTMLElement>} */
const navButtons = document.querySelectorAll('.nav-btn');
/** @type {NodeListOf<HTMLElement>} */
const tabContents = document.querySelectorAll('.tab-content');
/** @type {HTMLElement} */
const currentEventContainer = /** @type {HTMLElement} */ (document.getElementById('currentEvent'));
/** @type {HTMLElement} */
const upcomingEventsContainer = /** @type {HTMLElement} */ (document.getElementById('upcomingEvents'));
/** @type {HTMLElement} */
const completedEventsContainer = /** @type {HTMLElement} */ (document.getElementById('completedEvents'));
/** @type {HTMLElement} */
const loadingSpinner = /** @type {HTMLElement} */ (document.getElementById('loadingSpinner'));

// Templates
/** @type {HTMLTemplateElement} */
const eventCardTemplate = /** @type {HTMLTemplateElement} */ (document.getElementById('eventCardTemplate'));
/** @type {HTMLTemplateElement} */
const currentEventTemplate = /** @type {HTMLTemplateElement} */ (document.getElementById('currentEventTemplate'));

/**
 * Listen for real-time changes in Firestore
 */
function setupFirebaseListener() {
    showLoadingSpinner(true);

    const win = /** @type {Window & WindowWithFirebase} */ (/** @type {unknown} */ (window));
    
    // Firestore real-time listener
    win.eventsRef.onSnapshot((/** @type {any} */ snapshot) => {
        // Store events in array first to sort by order
        /** @type {Array<{id: string, data: EventData}>} */
        const eventsArray = [];
        
        snapshot.forEach((/** @type {any} */ doc) => {
            eventsArray.push({
                id: doc.id,
                data: doc.data()
            });
        });
        
        // Sort by order field (or createdAt if no order)
        eventsArray.sort((a, b) => {
            const orderA = a.data.order !== undefined ? a.data.order : a.data.createdAt;
            const orderB = b.data.order !== undefined ? b.data.order : b.data.createdAt;
            return orderA - orderB;
        });
        
        // Convert back to object with sorted order
        allEvents = {};
        eventsArray.forEach(event => {
            allEvents[event.id] = event.data;
        });
        
        renderAllEvents();
        showLoadingSpinner(false);
    }, (/** @type {any} */ error) => {
        console.error('Firestore error:', error);
        showLoadingSpinner(false);
        showAlert('Error loading events: ' + (error.message || error), 'error');
    });
}

/**
 * Display or hide loading spinner
 * @param {boolean} show
 */
function showLoadingSpinner(show) {
    if (show) {
        loadingSpinner.classList.remove('hidden');
    } else {
        loadingSpinner.classList.add('hidden');
    }
}

/**
 * Show temporary alert message
 * @param {string} message
 * @param {'success' | 'error'} [type]
 */
function showAlert(message, type = 'success') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    alertDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : '#ef4444'};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        z-index: 2000;
        animation: slideDown 0.3s ease-out;
    `;
    document.body.appendChild(alertDiv);
    setTimeout(() => alertDiv.remove(), 3000);
}

/**
 * Render all events categorized by status
 */
function renderAllEvents() {
    // Clear all containers
    currentEventContainer.innerHTML = '';
    upcomingEventsContainer.innerHTML = '';
    completedEventsContainer.innerHTML = '';

    // Clear all intervals
    Object.values(updateIntervals).forEach(interval => clearInterval(interval));
    updateIntervals = {};

    // Categorize events
    const now = Date.now();
    let hasOngoing = false;
    let hasUpcoming = false;
    let hasCompleted = false;

    // Get events as array to maintain order
    const eventsEntries = Object.entries(allEvents);

    // Process events in order
    for (const [eventId, eventData] of eventsEntries) {
        const endTime = eventData.startTime + (eventData.estimatedDuration * 60 * 1000);
        
        let isOngoing = false;
        let isUpcoming = false;
        let isCompleted = false;

        // Manual status takes priority
        if (eventData.status === 'upcoming') {
            isUpcoming = true;
        } else if (eventData.status === 'ongoing') {
            isOngoing = true;
        } else if (eventData.status === 'completed' || eventData.status === 'cancelled') {
            isCompleted = true;
        } else {
            // If no explicit status, use time-based logic (fallback)
            if (now >= eventData.startTime && now < endTime) {
                isOngoing = true;
            } else if (now < eventData.startTime) {
                isUpcoming = true;
            } else {
                isCompleted = true;
            }
        }

        if (isOngoing) {
            renderCurrentEvent(eventId, eventData);
            hasOngoing = true;
        } else if (isUpcoming) {
            renderUpcomingEvent(eventId, eventData);
            hasUpcoming = true;
        } else if (isCompleted) {
            renderCompletedEvent(eventId, eventData);
            hasCompleted = true;
        }
    }

    // Show empty states if needed
    if (!hasOngoing) {
        currentEventContainer.innerHTML = '<div class="empty-state"><p>No events happening right now</p></div>';
    }
    if (!hasUpcoming) {
        upcomingEventsContainer.innerHTML = '<div class="empty-state"><p>No upcoming events scheduled</p></div>';
    }
    if (!hasCompleted) {
        completedEventsContainer.innerHTML = '<div class="empty-state"><p>No completed events yet</p></div>';
    }
}

/**
 * Render a single current/ongoing event in large format
 * @param {string} eventId
 * @param {EventData} eventData
 */
function renderCurrentEvent(eventId, eventData) {
    const card = /** @type {DocumentFragment} */ (currentEventTemplate.content.cloneNode(true));
    const endTime = eventData.startTime + (eventData.estimatedDuration * 60 * 1000);

    // Set basic info
    const nameEl = card.querySelector('.current-event-name');
    const typeEl = card.querySelector('.current-event-type');
    if (nameEl) nameEl.textContent = eventData.name;
    if (typeEl) typeEl.textContent = eventData.type;

    // Start time
    const startDate = new Date(eventData.startTime);
    const startEl = card.querySelector('.event-current-start');
    if (startEl) startEl.textContent = formatDateTime(startDate);

    // End time
    const endDate = new Date(endTime);
    const endEl = card.querySelector('.event-current-end');
    if (endEl) endEl.textContent = formatDateTime(endDate);

    // Duration
    const durationEl = card.querySelector('.event-current-duration');
    if (durationEl) durationEl.textContent = formatDuration(eventData.estimatedDuration);

    // Update progress in real-time
    const updateProgress = () => {
        const now = Date.now();
        const totalDuration = eventData.estimatedDuration * 60 * 1000;
        
        // ✅ FIX: Handle events that haven't started yet
        if (now < eventData.startTime) {
            // Event hasn't started - show 0% progress
            const timeUntilStart = eventData.startTime - now;
            
            const elapsedEl = currentEventContainer.querySelector('.event-current-elapsed');
            const remainingEl = currentEventContainer.querySelector('.event-current-remaining');
            const fillEl = /** @type {HTMLElement|null} */ (currentEventContainer.querySelector('.progress-fill-large'));
            const percentEl = currentEventContainer.querySelector('.progress-percentage');

            if (elapsedEl) elapsedEl.textContent = '0m';
            if (remainingEl) remainingEl.textContent = `Starts in ${formatDuration(Math.floor(timeUntilStart / 60000))}`;
            if (fillEl) fillEl.style.width = '0%';
            if (percentEl) percentEl.textContent = '0%';
            return;
        }
        
        const elapsed = now - eventData.startTime;
        const remaining = Math.max(0, endTime - now);
        const percentage = Math.min(100, Math.max(0, (elapsed / totalDuration) * 100));

        const elapsedEl = currentEventContainer.querySelector('.event-current-elapsed');
        const remainingEl = currentEventContainer.querySelector('.event-current-remaining');
        const fillEl = /** @type {HTMLElement|null} */ (currentEventContainer.querySelector('.progress-fill-large'));
        const percentEl = currentEventContainer.querySelector('.progress-percentage');

        if (elapsedEl) elapsedEl.textContent = formatDuration(Math.floor(elapsed / 60000));
        if (remainingEl) remainingEl.textContent = formatDuration(Math.floor(remaining / 60000));
        if (fillEl) fillEl.style.width = percentage + '%';
        if (percentEl) percentEl.textContent = Math.floor(percentage) + '%';
    };

    currentEventContainer.appendChild(card);
    updateProgress();
    const intervalId = setInterval(updateProgress, 1000);
    updateIntervals[eventId] = intervalId;
}

/**
 * Render an upcoming event in grid
 * @param {string} eventId
 * @param {EventData} eventData
 */
function renderUpcomingEvent(eventId, eventData) {
    const card = /** @type {DocumentFragment} */ (eventCardTemplate.content.cloneNode(true));
    const startDate = new Date(eventData.startTime);
    const endDate = new Date(eventData.startTime + (eventData.estimatedDuration * 60 * 1000));

    // Set basic info
    const nameEl = card.querySelector('.event-name');
    const typeEl = card.querySelector('.event-type');
    const statusEl = card.querySelector('.event-status');
    
    if (nameEl) nameEl.textContent = eventData.name;
    if (typeEl) typeEl.textContent = eventData.type;
    if (statusEl) {
        statusEl.className = 'event-status upcoming';
        statusEl.textContent = 'Upcoming';
    }

    // Details
    const startTimeEl = card.querySelector('.event-start-time');
    const durationEl = card.querySelector('.event-duration');
    const endTimeEl = card.querySelector('.event-end-time');
    const elapsedEl = card.querySelector('.event-elapsed');
    
    if (startTimeEl) startTimeEl.textContent = formatDateTime(startDate);
    if (durationEl) durationEl.textContent = formatDuration(eventData.estimatedDuration);
    if (endTimeEl) endTimeEl.textContent = formatDateTime(endDate);
    if (elapsedEl) elapsedEl.textContent = 'Not started';

    // Progress
    const fillEl = /** @type {HTMLElement|null} */ (card.querySelector('.progress-fill'));
    const textEl = card.querySelector('.progress-text');
    
    if (fillEl) fillEl.style.width = '0%';
    if (textEl) textEl.textContent = 'Event starts: ' + formatTime(startDate);

    upcomingEventsContainer.appendChild(card);
}

/**
 * Render a completed event in grid
 * @param {string} eventId
 * @param {EventData} eventData
 */
function renderCompletedEvent(eventId, eventData) {
    const card = /** @type {DocumentFragment} */ (eventCardTemplate.content.cloneNode(true));
    const startDate = new Date(eventData.startTime);
    const endDate = new Date(eventData.startTime + (eventData.estimatedDuration * 60 * 1000));
    const status = eventData.status === 'cancelled' ? 'cancelled' : 'completed';

    // Set basic info
    const nameEl = card.querySelector('.event-name');
    const typeEl = card.querySelector('.event-type');
    const statusEl = card.querySelector('.event-status');
    
    if (nameEl) nameEl.textContent = eventData.name;
    if (typeEl) typeEl.textContent = eventData.type;
    if (statusEl) {
        statusEl.className = `event-status ${status}`;
        statusEl.textContent = status.charAt(0).toUpperCase() + status.slice(1);
    }

    // Details
    const startTimeEl = card.querySelector('.event-start-time');
    const durationEl = card.querySelector('.event-duration');
    const endTimeEl = card.querySelector('.event-end-time');
    const elapsedEl = card.querySelector('.event-elapsed');
    
    if (startTimeEl) startTimeEl.textContent = formatDateTime(startDate);
    if (durationEl) durationEl.textContent = formatDuration(eventData.estimatedDuration);
    if (endTimeEl) endTimeEl.textContent = formatDateTime(endDate);
    if (elapsedEl) elapsedEl.textContent = 'Event completed';

    // Progress
    const fillEl = /** @type {HTMLElement|null} */ (card.querySelector('.progress-fill'));
    const textEl = card.querySelector('.progress-text');
    
    if (fillEl) fillEl.style.width = '100%';
    if (textEl) textEl.textContent = 'Completed on ' + formatDate(endDate);

    completedEventsContainer.appendChild(card);
}

/**
 * Format timestamp to readable date and time
 * @param {Date} date
 * @returns {string}
 */
function formatDateTime(date) {
    /** @type {Intl.DateTimeFormatOptions} */
    const options = {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    };
    return new Intl.DateTimeFormat('en-US', options).format(date);
}

/**
 * Format timestamp to time only
 * @param {Date} date
 * @returns {string}
 */
function formatTime(date) {
    /** @type {Intl.DateTimeFormatOptions} */
    const options = {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    };
    return new Intl.DateTimeFormat('en-US', options).format(date);
}

/**
 * Format timestamp to date only
 * @param {Date} date
 * @returns {string}
 */
function formatDate(date) {
    /** @type {Intl.DateTimeFormatOptions} */
    const options = {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    };
    return new Intl.DateTimeFormat('en-US', options).format(date);
}

/**
 * Format minutes to readable duration (HH:MM:SS)
 * @param {number} minutes
 * @returns {string}
 */
function formatDuration(minutes) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    const seconds = Math.floor((minutes - Math.floor(minutes)) * 60);

    if (hours > 0) {
        return `${hours}h ${mins}m`;
    } else if (mins > 0) {
        return `${mins}m ${seconds}s`;
    } else {
        return `${seconds}s`;
    }
}

/**
 * Switch between tabs
 * @param {string} tabName
 */
function switchTab(tabName) {
    // Update buttons
    navButtons.forEach(btn => btn.classList.remove('active'));
    const activeBtn = document.querySelector(`[data-tab="${tabName}"]`);
    if (activeBtn) activeBtn.classList.add('active');

    // Update content
    tabContents.forEach(content => content.classList.remove('active'));
    const activeTab = document.getElementById(tabName);
    if (activeTab) activeTab.classList.add('active');
}

// Tab navigation
navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const tabName = btn.getAttribute('data-tab');
        if (tabName) switchTab(tabName);
    });
});

/**
 * Initialize the application when DOM is ready
 */
document.addEventListener('DOMContentLoaded', () => {
    console.log('Initializing Event Tracking Application...');
    
    // Check if Firebase is initialized (from config.js)
    const win = /** @type {Window & any} */ (window);
    if (!win.eventsRef) {
        showAlert('Firebase not initialized. Please check config.js', 'error');
        return;
    }
    
    setupFirebaseListener();
    console.log('Application initialized successfully');
});

/**
 * Clean up intervals when page unloads
 */
window.addEventListener('beforeunload', () => {
    Object.values(updateIntervals).forEach(interval => clearInterval(interval));
});