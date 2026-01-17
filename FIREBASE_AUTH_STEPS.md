# Step-by-Step: Enable Firebase Email/Password Authentication

## Detailed Instructions

### Step 1: Open Firebase Console
1. Go to: **https://console.firebase.google.com/**
2. You should see your projects list

### Step 2: Open Your Project
1. Find **"splitsphere-b408e"** in the list
2. Click on it to open the project dashboard

### Step 3: Navigate to Authentication
Look at the **left sidebar** menu. You should see these options:
- Overview (Home icon)
- **Build** (expand this section)
  - Authentication
  - Firestore Database
  - Storage
  - Functions
  - etc.

**Click on "Authentication"** under the Build section.

### Step 4: Initialize Authentication (if needed)
If you see a page that says:
- **"Get started"** button → Click it
- Or shows "To get started, select a sign-in method" → Continue to next step

### Step 5: Add Sign-in Method
1. At the top of the Authentication page, you'll see tabs:
   - **Users** tab
   - **Sign-in method** tab ← **Click this one!**
2. Click the **"Sign-in method"** tab

### Step 6: Enable Email/Password
1. You'll see a list of sign-in providers:
   - Email/Password
   - Anonymous
   - Google
   - Phone
   - etc.

2. Find **"Email/Password"** (should be at the top)
3. Click on **"Email/Password"** (click the text itself, not just the row)

4. A popup/modal will appear with options:
   - **Enable** toggle switch at the top
   - **Turn this on** (toggle it to the right/ON position)
   - Leave "Email link (passwordless sign-in)" as OFF (unless you want it)
   
5. Click **"Save"** button at the bottom

### Step 7: Verify It's Enabled
After saving, you should see:
- "Email/Password" in the list with a green checkmark or "Enabled" status
- The status should say "Enabled"

### Alternative: Direct Link
If you can't find it through navigation, try this direct link:
**https://console.firebase.google.com/project/splitsphere-b408e/authentication/providers**

---

## Troubleshooting

**If you don't see "Authentication" in the sidebar:**
- Make sure you're in the correct project (splitsphere-b408e)
- Check if your Firebase project was fully created
- Try refreshing the page

**If you see "Authentication" but it's grayed out:**
- You might need to upgrade to the Blaze plan (but usually Spark plan works fine)
- Contact Firebase support if needed

**If "Sign-in method" tab is missing:**
- Make sure you clicked "Get started" first if you saw that button
- Wait a few seconds and refresh the page
