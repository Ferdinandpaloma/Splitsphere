# Firebase Setup Guide for SplitSphere

Follow these steps to set up Firebase for your SplitSphere application.

## Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"** or **"Create a project"**
3. Enter project name: `SplitSphere` (or your preferred name)
4. **Disable** Google Analytics (optional) - You can enable it later if needed
5. Click **"Create project"**
6. Wait for project to be created, then click **"Continue"**

## Step 2: Register Web App

1. In your Firebase project dashboard, click the **Web icon** (`</>`) to add a web app
2. Register your app:
   - App nickname: `SplitSphere Web` (optional)
   - **Don't check** "Also set up Firebase Hosting" (unless you want it)
   - Click **"Register app"**
3. **Copy your Firebase configuration** - You'll see something like:
   ```javascript
   const firebaseConfig = {
     apiKey: "AIzaSy...",
     authDomain: "your-project.firebaseapp.com",
     projectId: "your-project-id",
     storageBucket: "your-project.appspot.com",
     messagingSenderId: "123456789",
     appId: "1:123456789:web:abcdef"
   };
   ```
4. Click **"Continue to console"**

## Step 3: Enable Authentication

1. In the Firebase Console sidebar, go to **"Authentication"**
2. Click **"Get started"** if you see it
3. Click the **"Sign-in method"** tab
4. Click on **"Email/Password"**
5. **Enable** "Email/Password" (toggle it ON)
6. Click **"Save"**

## Step 4: Create Firestore Database

1. In the Firebase Console sidebar, go to **"Firestore Database"**
2. Click **"Create database"**
3. Select **"Start in test mode"** (we'll add security rules next)
4. Choose a location (select closest to your users, e.g., `us-central` for US)
5. Click **"Enable"**
6. Wait for database to be created

## Step 5: Set Up Firestore Security Rules

1. In Firestore Database, click the **"Rules"** tab
2. Replace the default rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own user document
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Groups: members can read, creator can write
    match /groups/{groupId} {
      allow read: if request.auth != null && request.auth.uid in resource.data.members;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && 
        (request.auth.uid == resource.data.createdBy || 
         request.auth.uid in resource.data.members);
    }
    
    // Expenses: authenticated users can read/write
    match /expenses/{expenseId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null;
    }
  }
}
```

3. Click **"Publish"**

## Step 6: Create Firestore Index

1. Go to **"Firestore Database"** > **"Indexes"** tab
2. Click **"Create Index"**
3. Set up the composite index:
   - **Collection ID**: `expenses`
   - **Fields to index**:
     - `groupId` - Ascending
     - `createdAt` - Descending
4. Click **"Create"**

**Note:** You can also wait - Firebase will show you a link when you first run a query that needs this index, and you can click it to create it automatically.

## Step 7: Get Your Configuration Values

1. Go to **Project Settings** (gear icon in sidebar)
2. Scroll down to **"Your apps"** section
3. Find your web app and click the **config icon** (</>) or click on the app
4. Copy these values from the `firebaseConfig` object:

## Step 8: Update .env File

Open `.env` file in your project root and replace the placeholder values:

```env
VITE_FIREBASE_API_KEY=AIzaSy... (your actual apiKey)
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef
```

## Step 9: Test Your Setup

1. Restart your dev server:
   ```bash
   npm run dev
   ```

2. Open the app in your browser
3. Try to sign up/create an account
4. Check Firebase Console > Authentication to see if user was created
5. Check Firestore Database to see if user document was created

## Troubleshooting

### "Permission denied" errors
- Make sure security rules are published (Step 5)
- Check that you're logged in when trying to access data

### "Index needed" error
- Create the composite index as described in Step 6
- Or click the link in the error message to create it automatically

### Configuration not working
- Make sure `.env` file is in the project root (same level as `package.json`)
- Restart the dev server after changing `.env`
- Make sure all values start with `VITE_` prefix

## Next Steps

Once Firebase is set up:
1. Test authentication (sign up, sign in)
2. Create a test group
3. Add some test expenses
4. Check that data appears in Firestore

Your app is now connected to Firebase! 🎉
