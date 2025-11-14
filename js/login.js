/// <reference path="./config.js" />
// @ts-check

/** @type {HTMLFormElement} */
const loginForm = /** @type {HTMLFormElement} */ (document.getElementById('loginForm'));
/** @type {HTMLButtonElement} */
const loginBtn = /** @type {HTMLButtonElement} */ (document.getElementById('loginBtn'));
/** @type {HTMLInputElement} */
const emailInput = /** @type {HTMLInputElement} */ (document.getElementById('email'));
/** @type {HTMLInputElement} */
const passwordInput = /** @type {HTMLInputElement} */ (document.getElementById('password'));
/** @type {HTMLElement} */
const errorMsg = /** @type {HTMLElement} */ (document.getElementById('errorMsg'));

/**
 * Check if user is already logged in
 */
function checkExistingAuth() {
    const win = /** @type {any} */ (window);
    const auth = win.firebase.auth();
    
    auth.onAuthStateChanged((/** @type {any} */ user) => {
        if (user) {
            // Already logged in, redirect to admin
            console.log('User already authenticated, redirecting...');
            window.location.href = 'admin.html';
        }
    });
}

/**
 * Handle login form submission
 * @param {Event} e
 */
async function handleLogin(e) {
    e.preventDefault();
    
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
        showError('Please fill in all fields');
        return;
    }

    try {
        loginBtn.disabled = true;
        loginBtn.classList.add('loading');
        loginBtn.textContent = 'Signing in...';
        errorMsg.classList.remove('show');
        
        const win = /** @type {any} */ (window);
        const auth = win.firebase.auth();
        
        await auth.signInWithEmailAndPassword(email, password);
        
        // Success - redirect happens in onAuthStateChanged
        console.log('Login successful!');
        
    } catch (/** @type {any} */ error) {
        console.error('Login error:', error);
        
        let message = 'Invalid email or password';
        
        if (error.code === 'auth/user-not-found') {
            message = 'No account found with this email';
        } else if (error.code === 'auth/wrong-password') {
            message = 'Incorrect password';
        } else if (error.code === 'auth/invalid-email') {
            message = 'Invalid email format';
        } else if (error.code === 'auth/too-many-requests') {
            message = 'Too many failed attempts. Please try again later';
        } else if (error.code === 'auth/invalid-credential') {
            message = 'Invalid credentials. Please check your email and password';
        }
        
        showError(message);
        loginBtn.disabled = false;
        loginBtn.classList.remove('loading');
        loginBtn.textContent = 'Sign In';
    }
}

/**
 * Display error message
 * @param {string} message
 */
function showError(message) {
    errorMsg.textContent = message;
    errorMsg.classList.add('show');
}

/**
 * Hide error message
 */
function hideError() {
    errorMsg.classList.remove('show');
}

loginForm.addEventListener('submit', handleLogin);

// Hide error when user starts typing
emailInput.addEventListener('input', hideError);
passwordInput.addEventListener('input', hideError);

document.addEventListener('DOMContentLoaded', () => {
    console.log('Login page initialized');
    checkExistingAuth();
});
