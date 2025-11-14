/// <reference path="./config.js" />
// @ts-check

/** @type {HTMLButtonElement} */
const adminAddEventBtn = /** @type {HTMLButtonElement} */ (document.getElementById('addEventBtn'));
/** @type {HTMLButtonElement} */
const adminResetFormBtn = /** @type {HTMLButtonElement} */ (document.getElementById('resetFormBtn'));
/** @type {HTMLButtonElement} */
const adminClearEventsBtn = /** @type {HTMLButtonElement} */ (document.getElementById('clearEventsBtn'));
/** @type {HTMLInputElement} */
const adminEventNameInput = /** @type {HTMLInputElement} */ (document.getElementById('eventName'));
/** @type {HTMLSelectElement} */
const adminEventTypeSelect = /** @type {HTMLSelectElement} */ (document.getElementById('eventType'));
/** @type {HTMLSelectElement} */
const adminEventStatusSelect = /** @type {HTMLSelectElement} */ (document.getElementById('eventStatus'));
/** @type {HTMLInputElement} */
const adminEventStartInput = /** @type {HTMLInputElement} */ (document.getElementById('eventStart'));
/** @type {HTMLInputElement} */
const adminEventDurationInput = /** @type {HTMLInputElement} */ (document.getElementById('eventDuration'));
/** @type {HTMLElement} */
const adminLoadingSpinner = /** @type {HTMLElement} */ (document.getElementById('loadingSpinner'));
/** @type {HTMLElement} */
const adminEventsList = /** @type {HTMLElement} */ (document.getElementById('eventsList'));
/** @type {HTMLElement} */
const adminToast = /** @type {HTMLElement} */ (document.getElementById('toast'));

// Edit Modal Elements
/** @type {HTMLElement} */
const editModal = /** @type {HTMLElement} */ (document.getElementById('editModal'));
/** @type {HTMLButtonElement} */
const closeModalBtn = /** @type {HTMLButtonElement} */ (document.getElementById('closeModalBtn'));
/** @type {HTMLButtonElement} */
const cancelEditBtn = /** @type {HTMLButtonElement} */ (document.getElementById('cancelEditBtn'));
/** @type {HTMLButtonElement} */
const saveEditBtn = /** @type {HTMLButtonElement} */ (document.getElementById('saveEditBtn'));
/** @type {HTMLInputElement} */
const editEventNameInput = /** @type {HTMLInputElement} */ (document.getElementById('editEventName'));
/** @type {HTMLSelectElement} */
const editEventTypeSelect = /** @type {HTMLSelectElement} */ (document.getElementById('editEventType'));
/** @type {HTMLSelectElement} */
const editEventStatusSelect = /** @type {HTMLSelectElement} */ (document.getElementById('editEventStatus'));
/** @type {HTMLInputElement} */
const editEventStartInput = /** @type {HTMLInputElement} */ (document.getElementById('editEventStart'));
/** @type {HTMLInputElement} */
const editEventDurationInput = /** @type {HTMLInputElement} */ (document.getElementById('editEventDuration'));

// Current editing event ID
let currentEditingEventId = '';

// Drag and drop state
/** @type {HTMLElement | null} */
let draggedElement = null;
/** @type {Array<{id: string} & EventData>} */
let allEventsData = [];

/**
 * Check if user is authenticated
 */
function checkAuthentication() {
    const win = /** @type {any} */ (window);
    const auth = win.firebase.auth();
    
    auth.onAuthStateChanged((/** @type {any} */ user) => {
        if (!user) {
            // User not logged in, redirect to login page
            console.log('Not authenticated, redirecting to login...');
            window.location.href = 'login.html';
        } else {
            // User is logged in, show email and initialize app
            const userEmailEl = document.getElementById('userEmail');
            if (userEmailEl) {
                userEmailEl.textContent = user.email;
            }
            console.log('Admin authenticated:', user.email);
            initializeAdminPanel();
        }
    });
}

/**
 * Initialize admin panel (replaces DOMContentLoaded initialization)
 */
function initializeAdminPanel() {
    const win = /** @type {Window & WindowWithFirebase} */ (/** @type {unknown} */ (window));
    if (!win.eventsRef) {
        showAdminToast('Firebase not initialized. Please check config.js', 'error');
        return;
    }
    setAdminDefaultFormValues();
    loadAdminEventsList();
}

/**
 * Logout function
 */
function logoutAdmin() {
    const win = /** @type {any} */ (window);
    const auth = win.firebase.auth();
    
    auth.signOut().then(() => {
        console.log('Logged out successfully');
        window.location.href = 'login.html';
    }).catch((/** @type {any} */ error) => {
        console.error('Logout error:', error);
        showAdminToast('Error logging out', 'error');
    });
}

/**
 * Show loading spinner
 * @param {boolean} show
 */
function showAdminLoadingSpinner(show) {
    if (show) {
        adminLoadingSpinner.classList.remove('hidden');
    } else {
        adminLoadingSpinner.classList.add('hidden');
    }
}

/**
 * Show toast notification
 * @param {string} message
 * @param {'success' | 'error'} [type]
 */
function showAdminToast(message, type = 'success') {
    adminToast.textContent = message;
    adminToast.className = `toast toast-${type}`;
    adminToast.classList.remove('hidden');
    setTimeout(() => {
        adminToast.classList.add('hidden');
    }, 3000);
}

/**
 * Format timestamp to readable date and time
 * @param {Date} date
 * @returns {string}
 */
function formatAdminDateTime(date) {
    /** @type {Intl.DateTimeFormatOptions} */
    const options = {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return new Intl.DateTimeFormat('en-US', options).format(date);
}

/**
 * Format minutes to readable duration
 * @param {number} minutes
 * @returns {string}
 */
function formatAdminDuration(minutes) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
        return `${hours}h ${mins}m`;
    } else {
        return `${mins}m`;
    }
}

/**
 * Capitalize first letter
 * @param {string} str
 * @returns {string}
 */
function capitalizeAdmin(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Open edit modal
 * @param {string} eventId
 * @param {EventData} eventData
 */
function openEditModal(eventId, eventData) {
    currentEditingEventId = eventId;

    editEventNameInput.value = eventData.name;
    editEventTypeSelect.value = eventData.type;
    editEventStatusSelect.value = eventData.status;
    editEventStartInput.value = new Date(eventData.startTime).toISOString().slice(0, 16);
    editEventDurationInput.value = eventData.estimatedDuration.toString();

    editModal.classList.remove('hidden');
}

/**
 * Close edit modal
 */
function closeEditModal() {
    editModal.classList.add('hidden');
    currentEditingEventId = '';
}

// ============================================
// DRAG AND DROP FUNCTIONS
// ============================================

/**
 * Handle drag start
 * @param {DragEvent} e
 */
function handleDragStart(e) {
    const target = /** @type {HTMLElement} */ (e.target);
    draggedElement = target;
    target.classList.add('dragging');
    if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
    }
}

/**
 * Handle drag over
 * @param {DragEvent} e
 */
function handleDragOver(e) {
    e.preventDefault();
    const target = /** @type {HTMLElement} */ (e.currentTarget);
    if (draggedElement && target !== draggedElement) {
        target.classList.add('drag-over');
    }
    if (e.dataTransfer) {
        e.dataTransfer.dropEffect = 'move';
    }
}

/**
 * Handle drag leave
 * @param {DragEvent} e
 */
function handleDragLeave(e) {
    const target = /** @type {HTMLElement} */ (e.currentTarget);
    target.classList.remove('drag-over');
}

/**
 * Handle drop
 * @param {DragEvent} e
 */
function handleDrop(e) {
    e.preventDefault();
    const target = /** @type {HTMLElement} */ (e.currentTarget);
    target.classList.remove('drag-over');

    if (draggedElement && target !== draggedElement) {
        const draggedId = draggedElement.getAttribute('data-event-id');
        const targetId = target.getAttribute('data-event-id');

        if (draggedId && targetId) {
            reorderEvents(draggedId, targetId);
        }
    }
}

/**
 * Handle drag end
 * @param {DragEvent} e
 */
function handleDragEnd(e) {
    const target = /** @type {HTMLElement} */ (e.target);
    target.classList.remove('dragging');

    // Remove all drag-over classes
    document.querySelectorAll('.event-item').forEach(item => {
        item.classList.remove('drag-over');
    });

    draggedElement = null;
}

/**
 * Reorder events in Firestore
 * @param {string} draggedId
 * @param {string} targetId
 */
function reorderEvents(draggedId, targetId) {
    showAdminLoadingSpinner(true);

    const draggedIndex = allEventsData.findIndex(e => e.id === draggedId);
    const targetIndex = allEventsData.findIndex(e => e.id === targetId);

    if (draggedIndex === -1 || targetIndex === -1) return;

    // Reorder array
    const [draggedItem] = allEventsData.splice(draggedIndex, 1);
    allEventsData.splice(targetIndex, 0, draggedItem);

    // Update order field for all events
    const win = /** @type {Window & WindowWithFirebase} */ (/** @type {unknown} */ (window));
    const batch = win.db.batch();

    allEventsData.forEach((event, index) => {
        const docRef = win.eventsRef.doc(event.id);
        batch.update(docRef, { order: index });
    });

    batch.commit()
        .then(() => {
            showAdminToast('✓ Order updated!', 'success');
            showAdminLoadingSpinner(false);
        })
        .catch((/** @type {any} */ error) => {
            console.error('Error updating order:', error);
            showAdminToast('✗ Error updating order: ' + (error.message || error), 'error');
            showAdminLoadingSpinner(false);
        });
}

/**
 * Validate form inputs
 * @returns {boolean}
 */
function validateAdminForm() {
    const name = adminEventNameInput.value.trim();
    const type = adminEventTypeSelect.value;
    const status = adminEventStatusSelect.value;
    const startDateTime = adminEventStartInput.value;
    const duration = parseInt(adminEventDurationInput.value, 10);

    if (!name) {
        showAdminToast('Please enter event name', 'error');
        return false;
    }
    if (!type) {
        showAdminToast('Please select event type', 'error');
        return false;
    }
    if (!status) {
        showAdminToast('Please select event status', 'error');
        return false;
    }
    if (!startDateTime) {
        showAdminToast('Please select start date and time', 'error');
        return false;
    }
    if (!duration || duration <= 0 || duration > 1440) {
        showAdminToast('Duration must be between 1 and 1440 minutes', 'error');
        return false;
    }
    return true;
}

/**
 * Reset form to default state
 */
function resetAdminForm() {
    adminEventNameInput.value = '';
    adminEventTypeSelect.value = '';
    adminEventStatusSelect.value = '';
    adminEventStartInput.value = '';
    adminEventDurationInput.value = '';
    adminEventNameInput.focus();
}

/**
 * Set default form values
 */
function setAdminDefaultFormValues() {
    const now = new Date();
    now.setHours(now.getHours(), 0, 0, 0);
    adminEventStartInput.value = now.toISOString().slice(0, 16);
    adminEventDurationInput.value = '60';
}

/**
 * Add new event to Firestore
 */
function addAdminEvent() {
    if (!validateAdminForm()) {
        return;
    }
    showAdminLoadingSpinner(true);

    const name = adminEventNameInput.value.trim();
    const type = adminEventTypeSelect.value;
    const status = adminEventStatusSelect.value;
    const startDateTime = adminEventStartInput.value;
    const duration = parseInt(adminEventDurationInput.value, 10);
    const startTime = new Date(startDateTime).getTime();

    /** @type {EventData} */
    const event = {
        name,
        type,
        status,
        startTime,
        estimatedDuration: duration,
        createdAt: Date.now(),
        order: allEventsData.length // Set order to end of list
    };

    const win = /** @type {Window & WindowWithFirebase} */ (/** @type {unknown} */ (window));

    win.eventsRef.add(event)
        .then(() => {
            showAdminToast('✓ Event added successfully!', 'success');
            resetAdminForm();
            showAdminLoadingSpinner(false);
        })
        .catch((/** @type {any} */ error) => {
            console.error('Error adding event:', error);
            showAdminToast('✗ Error adding event: ' + (error.message || error), 'error');
            showAdminLoadingSpinner(false);
        });
}

/**
 * Update an event in Firestore
 */
function updateAdminEvent() {
    const name = editEventNameInput.value.trim();
    const type = editEventTypeSelect.value;
    const status = editEventStatusSelect.value;
    const startDateTime = editEventStartInput.value;
    const duration = parseInt(editEventDurationInput.value, 10);

    if (!name || !type || !status || !startDateTime || !duration) {
        showAdminToast('Please fill all fields', 'error');
        return;
    }

    showAdminLoadingSpinner(true);
    const startTime = new Date(startDateTime).getTime();

    /** @type {Partial<EventData>} */
    const updates = {
        name,
        type,
        status,
        startTime,
        estimatedDuration: duration
    };

    const win = /** @type {Window & WindowWithFirebase} */ (/** @type {unknown} */ (window));

    win.eventsRef.doc(currentEditingEventId).update(updates)
        .then(() => {
            showAdminToast('✓ Event updated successfully!', 'success');
            closeEditModal();
            showAdminLoadingSpinner(false);
        })
        .catch((/** @type {any} */ error) => {
            console.error('Error updating event:', error);
            showAdminToast('✗ Error updating event: ' + (error.message || error), 'error');
            showAdminLoadingSpinner(false);
        });
}

/**
 * Delete an event from Firestore
 * @param {string} eventId
 */
function deleteAdminEvent(eventId) {
    if (!confirm('Are you sure you want to delete this event?')) return;
    showAdminLoadingSpinner(true);

    const win = /** @type {Window & WindowWithFirebase} */ (/** @type {unknown} */ (window));

    win.eventsRef.doc(eventId).delete()
        .then(() => {
            showAdminToast('✓ Event deleted successfully!', 'success');
            showAdminLoadingSpinner(false);
        })
        .catch((/** @type {any} */ error) => {
            console.error('Error deleting event:', error);
            showAdminToast('✗ Error deleting event: ' + (error.message || error), 'error');
            showAdminLoadingSpinner(false);
        });
}

/**
 * Clear all events from Firestore
 */
function clearAdminAllEvents() {
    const confirmMessage = 'Are you sure you want to delete ALL events? This cannot be undone!';
    if (!confirm(confirmMessage)) return;
    showAdminLoadingSpinner(true);

    const win = /** @type {Window & WindowWithFirebase} */ (/** @type {unknown} */ (window));

    win.eventsRef.onSnapshot((/** @type {any} */ snapshot) => {
        const batch = win.db.batch();
        snapshot.forEach((/** @type {any} */ doc) => {
            batch.delete(doc.ref);
        });

        batch.commit()
            .then(() => {
                showAdminToast('✓ All events cleared!', 'success');
                showAdminLoadingSpinner(false);
            })
            .catch((/** @type {any} */ error) => {
                console.error('Error clearing events:', error);
                showAdminToast('✗ Error clearing events: ' + (error.message || error), 'error');
                showAdminLoadingSpinner(false);
            });
    }, (/** @type {any} */ error) => {
        console.error('Error clearing events:', error);
        showAdminToast('✗ Error clearing events: ' + (error.message || error), 'error');
        showAdminLoadingSpinner(false);
    });
}

/**
 * Load and display all events from Firestore
 */
function loadAdminEventsList() {
    showAdminLoadingSpinner(true);

    const win = /** @type {Window & WindowWithFirebase} */ (/** @type {unknown} */ (window));

    win.eventsRef.onSnapshot((/** @type {any} */ snapshot) => {
        if (snapshot.empty) {
            adminEventsList.innerHTML = '<div class="empty-state"><p>No events created yet</p></div>';
            showAdminLoadingSpinner(false);
            return;
        }

        // Store events data
        allEventsData = [];
        snapshot.forEach((/** @type {any} */ doc) => {
            allEventsData.push({ id: doc.id, ...doc.data() });
        });

        // Sort by order field (or createdAt if no order)
        allEventsData.sort((a, b) => {
            const orderA = a.order !== undefined ? a.order : a.createdAt;
            const orderB = b.order !== undefined ? b.order : b.createdAt;
            return orderA - orderB;
        });

        let html = '<div class="events-list">';

        allEventsData.forEach(event => {
            const eventData = /** @type {EventData} */ (event);
            const eventId = event.id;

            const startDate = new Date(eventData.startTime);
            const endDate = new Date(eventData.startTime + (eventData.estimatedDuration * 60 * 1000));
            const statusClass = `status-${eventData.status}`;

            html += `
                <div class="event-item" draggable="true" data-event-id="${eventId}">
                    <div class="event-item-header">
                        <h3>${eventData.name}</h3>
                        <span class="status-badge ${statusClass}">${capitalizeAdmin(eventData.status)}</span>
                    </div>
                    <div class="event-item-details">
                        <div class="detail">
                            <span class="label">Type:</span>
                            <span class="value">${capitalizeAdmin(eventData.type)}</span>
                        </div>
                        <div class="detail">
                            <span class="label">Starts:</span>
                            <span class="value">${formatAdminDateTime(startDate)}</span>
                        </div>
                        <div class="detail">
                            <span class="label">Ends:</span>
                            <span class="value">${formatAdminDateTime(endDate)}</span>
                        </div>
                        <div class="detail">
                            <span class="label">Duration:</span>
                            <span class="value">${formatAdminDuration(eventData.estimatedDuration)}</span>
                        </div>
                    </div>
                    <div class="event-item-actions">
                        <button type="button" class="btn btn-sm btn-primary" data-event-id="${eventId}">Edit</button>
                        <button type="button" class="btn btn-sm btn-danger" data-event-id="${eventId}">Delete</button>
                    </div>
                </div>
            `;
        });

        html += '</div>';
        adminEventsList.innerHTML = html;
        showAdminLoadingSpinner(false);

        // Setup drag and drop event listeners
        const eventItems = adminEventsList.querySelectorAll('.event-item');
        eventItems.forEach(item => {
            item.addEventListener('dragstart', /** @type {any} */(handleDragStart));
            item.addEventListener('dragover', /** @type {any} */(handleDragOver));
            item.addEventListener('dragleave', /** @type {any} */(handleDragLeave));
            item.addEventListener('drop', /** @type {any} */(handleDrop));
            item.addEventListener('dragend', /** @type {any} */(handleDragEnd));
        });

        // Add event listeners for edit buttons
        /** @type {NodeListOf<HTMLButtonElement>} */
        const editButtons = adminEventsList.querySelectorAll('.event-item-actions .btn-primary');
        editButtons.forEach(btn => {
            btn.onclick = function () {
                const eventId = btn.getAttribute('data-event-id');
                if (eventId) {
                    const event = allEventsData.find(e => e.id === eventId);
                    if (event) openEditModal(eventId, event);
                }
            };
        });

        // Add event listeners for delete buttons
        /** @type {NodeListOf<HTMLButtonElement>} */
        const deleteButtons = adminEventsList.querySelectorAll('.event-item-actions .btn-danger');
        deleteButtons.forEach(btn => {
            btn.onclick = function () {
                const eventId = btn.getAttribute('data-event-id');
                if (eventId) deleteAdminEvent(eventId);
            };
        });
    }, (/** @type {any} */ error) => {
        console.error('Error loading events:', error);
        showAdminToast('✗ Error loading events: ' + (error.message || error), 'error');
        showAdminLoadingSpinner(false);
    });
}

adminAddEventBtn.addEventListener('click', addAdminEvent);
adminResetFormBtn.addEventListener('click', resetAdminForm);
adminClearEventsBtn.addEventListener('click', clearAdminAllEvents);

// Modal event listeners
closeModalBtn.addEventListener('click', closeEditModal);
cancelEditBtn.addEventListener('click', closeEditModal);
saveEditBtn.addEventListener('click', updateAdminEvent);

// Logout button (check if exists first)
const logoutBtn = /** @type {HTMLButtonElement|null} */ (document.getElementById('logoutBtn'));
if (logoutBtn) {
    logoutBtn.addEventListener('click', logoutAdmin);
}

// Close modal on outside click
editModal.addEventListener('click', (e) => {
    if (e.target === editModal) {
        closeEditModal();
    }
});

adminEventDurationInput.addEventListener('keypress', (/** @type {KeyboardEvent} */ e) => {
    if (e.key === 'Enter') {
        addAdminEvent();
    }
});

document.addEventListener('DOMContentLoaded', function () {
    console.log('Initializing admin panel with authentication...');
    checkAuthentication();
});