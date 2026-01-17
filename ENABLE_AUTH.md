# Enable Firebase Authentication

## Quick Fix: Enable Email/Password Authentication

The error you're seeing means Firebase Authentication is not enabled for your project. Follow these steps:

### Step 1: Go to Firebase Console
Open this link directly:
**https://console.firebase.google.com/project/splitsphere-b408e/authentication**

### Step 2: Get Started
1. If you see a "Get started" button, click it
2. This will initialize Authentication for your project

### Step 3: Enable Email/Password
1. Click on the **"Sign-in method"** tab (at the top)
2. Find **"Email/Password"** in the list of providers
3. Click on **"Email/Password"**
4. **Toggle the "Enable" switch** to ON
5. Leave "Email link (passwordless sign-in)" disabled (optional)
6. Click **"Save"**

### Step 4: Test Again
1. Go back to your app: http://localhost:5173
2. Try signing up again with:
   - Name: test
   - Email: test@gmail.com
   - Password: (any password 6+ characters)

### If You Still See Errors:
1. Make sure you clicked "Save" after enabling Email/Password
2. Wait 10-20 seconds for Firebase to update
3. Hard refresh your browser (Cmd+Shift+R or Ctrl+Shift+R)
4. Try signing up again

The error should go away once Email/Password authentication is enabled!
