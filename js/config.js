// @ts-check

/**
 * @typedef {Object} FirebaseApp
 */

/**
 * @typedef {Object} FirebaseBatch
 * @property {function(any): void} delete
 * @property {function(any, Object): void} update
 * @property {function(): Promise<void>} commit
 */

/**
 * @typedef {Object} FirebaseFirestore
 * @property {function(string): FirebaseCollection} collection
 * @property {function(): FirebaseBatch} batch
 */

/**
 * @typedef {function(): void} Unsubscribe
 */

/**
 * @typedef {Object} FirebaseCollection
 * @property {function(Object): Promise<any>} add
 * @property {function(string): FirebaseDocument} doc
 * @property {function(function(any): void, function(any): void=): Unsubscribe} onSnapshot
 */

/**
 * @typedef {Object} FirebaseDocument
 * @property {function(): Promise<void>} delete
 * @property {function(Object): Promise<void>} update
 * @property {function(Object): Promise<void>} set
 */

/**
 * @typedef {Object} FirebaseStatic
 * @property {function(Object): FirebaseApp} initializeApp
 * @property {function(): FirebaseFirestore} firestore
 */

/**
 * @typedef {Object} FirebaseConfig
 * @property {string} apiKey
 * @property {string} authDomain
 * @property {string} projectId
 * @property {string} storageBucket
 * @property {string} messagingSenderId
 * @property {string} appId
 */

/**
 * @typedef {Object} WindowWithFirebase
 * @property {FirebaseFirestore} db
 * @property {FirebaseCollection} eventsRef
 */

/**
 * @typedef {Object} EventData
 * @property {string} name
 * @property {string} type
 * @property {string} status
 * @property {number} startTime
 * @property {number} estimatedDuration
 * @property {number} createdAt
 * @property {number} [order]
 */

// Declare global firebase (loaded from CDN)
/** @type {FirebaseStatic} */
const firebase = /** @type {any} */ (window).firebase;

// Firebase configuration
/** @type {FirebaseConfig} */
const firebaseConfig = {
  apiKey: "AIzaSyBkug4ygNEEIBLeHHDSUEh-7_hyE15TmIo",
  authDomain: "school-gathering.firebaseapp.com",
  projectId: "school-gathering",
  storageBucket: "school-gathering.firebasestorage.app",
  messagingSenderId: "85072669380",
  appId: "1:85072669380:web:af4d091bd9d9c88d54f791"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// Make database reference globally available
const win = /** @type {Window & WindowWithFirebase} */ (/** @type {unknown} */ (window));
win.db = db;
win.eventsRef = db.collection('events');

console.log('Firebase initialized successfully');