# School Gathering Event Tracking Website

A modern, sleek web application for tracking school gathering events in real-time using Firebase Realtime Database.

## 📋 Features

### Core Functionality
- **Real-Time Event Tracking**: Watch events update live as they happen
- **Event Status Management**: Track event status (Upcoming, Ongoing, Completed, Cancelled)
- **Duration Tracking**: Monitor event duration and elapsed time
- **Live Progress Visualization**: See event progress with animated progress bars
- **Time Estimation**: Automatic calculation of remaining time based on duration
- **Multi-Tab Navigation**: Easy switching between Current, Upcoming, and Completed events

### Design Features
- **Modern & Sleek UI**: Contemporary design with smooth animations
- **Responsive Layout**: Works perfectly on desktop, tablet, and mobile devices
- **Real-Time Updates**: Firebase integration for instant event synchronization
- **Visual Hierarchy**: Clear categorization with color-coded status badges
- **Gradient Accents**: Beautiful gradient backgrounds and hover effects
- **Loading States**: Professional loading indicator during data fetch
- **Pulse Animation**: Live event indicator with pulsing animation

## 📁 File Structure

```
school-gathering-tracker/
├── index.html              # Main HTML structure
├── styles.css              # All styling and animations
├── script.js               # JavaScript logic and Firebase integration
└── firebase-setup-guide.md # Firebase configuration guide
```

## 🚀 Quick Start

### 1. Download/Clone Files
Save all three main files (index.html, styles.css, script.js) in the same directory.

### 2. Set Up Firebase (See firebase-setup-guide.md)
- Create a Firebase project
- Set up Realtime Database
- Get your Firebase configuration
- Copy your config to script.js

### 3. Replace Firebase Config
In `script.js`, replace this section with your actual Firebase config:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "your-project.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_ID",
    appId: "YOUR_APP_ID",
    databaseURL: "https://your-project-name.firebaseio.com"
};
```

### 4. Open in Browser
Simply open `index.html` in a web browser. No build process or npm required!

## 📱 How to Use

### Adding Events (Admin Panel)

1. Scroll to the bottom to the "Admin Panel (Dev Mode)" section
2. Fill in the event details:
   - **Event Name**: Title of the event
   - **Event Type**: Category (Sports, Academic, Cultural, Social, Other)
   - **Event Status**: Initial status (Upcoming, Ongoing, Completed, Cancelled)
   - **Start Time**: When the event starts
   - **Duration**: How long the event lasts (in minutes)
3. Click **"Add Event"** button
4. Event will appear immediately in the appropriate tab

### Viewing Events

- **Current Event Tab**: Shows the currently happening event with live progress
- **Upcoming Events Tab**: Lists all upcoming events with start times
- **Completed Events Tab**: Shows finished and cancelled events

### Admin Controls

- **Add Event**: Create new events with automatic Firebase sync
- **Clear All Events**: Remove all events from the database (confirmation required)

## 🎨 Design Highlights

### Color Palette
- **Primary**: Teal (#0db4b9) - Main brand color
- **Secondary**: Soft Pink (#f2a1a1) - Accents
- **Accent**: Dusty Rose (#e76d89) - Highlights
- **Dark**: Deep Purple (#1d1145) - Text and contrast
- **Status Colors**: 
  - Green for ongoing events
  - Blue for upcoming
  - Purple for completed
  - Red for cancelled

### Modern Features
- Smooth CSS transitions on all interactions
- Gradient backgrounds for visual depth
- Box shadows for depth perception
- Rounded corners for contemporary look
- Hover effects on all interactive elements
- Loading spinner for better UX

## ⚙️ Event Data Structure

Each event stored in Firebase has this structure:

```javascript
{
    "events": {
        "event-id-1": {
            "name": "Annual Sports Day",
            "type": "sports",
            "status": "ongoing",
            "startTime": 1731600000000,      // Unix timestamp (milliseconds)
            "estimatedDuration": 120,        // Minutes
            "createdAt": 1731599900000       // When created
        }
    }
}
```

### Data Validation
- Event name: Required, string
- Type: Required, select from predefined categories
- Status: Required, one of (upcoming, ongoing, completed, cancelled)
- Start time: Required, Unix timestamp in milliseconds
- Duration: Required, positive number (minutes)

## 🔄 Real-Time Features

### Live Updates
- Events update in real-time across all connected browsers
- No page refresh needed
- Changes appear instantly to all users

### Automatic Progress Calculation
- Elapsed time updates every second
- Remaining time calculated from duration
- Progress percentage displayed as visual bar
- Time automatically converts to hours/minutes/seconds

### Status Transitions
- Events automatically move between tabs based on current time
- Status changes reflect in real-time
- No manual update needed

## 📊 Time Calculations

### Current Event Display
Shows live metrics:
- **Elapsed Time**: How long the event has been running
- **Total Duration**: Original planned duration
- **Remaining Time**: How much time is left
- **Progress Percentage**: Visual representation of completion

### Automatic End Time
Calculated as: `startTime + (estimatedDuration × 60 × 1000)` milliseconds

## 🛡️ Security Notes

### For Development
- Uses test mode rules that allow public read/write
- Perfect for development and testing
- **NOT** suitable for production

### For Production
- Implement proper authentication
- Update security rules in Firebase Console
- Only authenticated admins can write events
- Public can only read

### Security Rules Example (Production)
```json
{
  "rules": {
    "events": {
      ".read": true,
      ".write": "auth.uid !== null",
      "$eventId": {
        ".validate": "newData.hasChildren(['name', 'status', 'startTime', 'estimatedDuration', 'type'])"
      }
    }
  }
}
```

## 📱 Responsive Breakpoints

- **Desktop** (>1024px): Full multi-column grid
- **Tablet** (768px - 1024px): 2-column grid
- **Mobile** (<768px): Single column stack

## ⚡ Performance Optimizations

- DOM templates for efficient card cloning
- Single Firebase listener (no duplicate connections)
- Interval cleanup to prevent memory leaks
- CSS animations for smooth 60fps performance
- Minimal repaints and reflows

## 🐛 Troubleshooting

### Events not loading?
1. Check Firebase configuration in `script.js`
2. Verify database URL matches your Firebase project
3. Ensure security rules allow read access
4. Check browser console for error messages

### Real-time updates not working?
1. Confirm internet connection is stable
2. Check Firebase security rules
3. Verify database URL is correct
4. Look for Firebase errors in console

### Times showing incorrectly?
1. Verify system clock is accurate
2. Ensure start time uses local timezone
3. Check that duration is in minutes (not seconds)
4. Verify timestamps are in milliseconds

### Admin panel not showing?
- Scroll to bottom of page
- Check that styles.css is loaded
- Clear browser cache and reload

## 🎯 Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari, Chrome Mobile)

## 📝 Example Events

Here are some example events you can add through the admin panel:

**Sports Day**
- Duration: 120 minutes
- Type: Sports
- Status: Upcoming

**Science Fair**
- Duration: 180 minutes
- Type: Academic
- Status: Upcoming

**Cultural Festival**
- Duration: 240 minutes
- Type: Cultural
- Status: Upcoming

## 🔧 Customization

### Change Colors
Edit CSS variables in `styles.css`:
```css
:root {
    --primary: #0db4b9;
    --secondary: #f2a1a1;
    /* ... other colors ... */
}
```

### Add New Event Types
1. Update `eventType` select in `index.html`
2. Add new option: `<option value="type-name">Type Name</option>`

### Modify Event Status Options
Edit `eventStatus` select in `index.html` to add/remove status options

## 📚 Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Realtime Database](https://firebase.google.com/docs/database)
- [Firebase Web SDK](https://firebase.google.com/docs/web)
- [MDN Web Docs](https://developer.mozilla.org/)

## 💡 Tips

1. **Test Events**: Use the admin panel to create test events at various times
2. **Time Zones**: Use local time when creating events
3. **Backup**: Regularly backup your Firebase data
4. **Updates**: Check for Firebase SDK updates periodically
5. **Performance**: Monitor browser console for any JavaScript errors

## 📄 License

This project is provided as-is for educational and school use.

## 🤝 Support

For Firebase setup issues, refer to `firebase-setup-guide.md`

For technical issues:
1. Check browser console for errors (F12)
2. Verify all files are in same directory
3. Ensure Firebase config is correct
4. Check network tab for failed requests

---

**Version**: 1.0  
**Last Updated**: November 2025  
**Built with**: HTML5, CSS3, JavaScript, Firebase Realtime Database
