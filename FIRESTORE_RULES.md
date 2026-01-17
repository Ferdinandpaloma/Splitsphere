# Firestore Security Rules

## Current Issue
The app gets stuck during signup. This might be because Firestore security rules are blocking the user document creation.

## Fix: Update Firestore Security Rules

### Step 1: Go to Firestore Rules
1. Open: **https://console.firebase.google.com/project/splitsphere-b408e/firestore/rules**
2. Or navigate: Firestore Database → Rules tab

### Step 2: Copy and Paste These Rules

Replace ALL existing rules with this:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own user document
    match /users/{userId} {
      allow read: if request.auth != null;
      allow create, update: if request.auth != null && request.auth.uid == userId;
      allow delete: if request.auth != null && request.auth.uid == userId;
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

### Step 3: Publish Rules
1. Click **"Publish"** button
2. Wait for confirmation

### Step 4: Test Again
1. Go back to your app
2. Try signing up again
3. Check the browser console for any error messages

---

## Important Notes

The key rule for signup is:
```javascript
match /users/{userId} {
  allow create: if request.auth != null && request.auth.uid == userId;
}
```

This allows a newly authenticated user to create their own user document in Firestore.
