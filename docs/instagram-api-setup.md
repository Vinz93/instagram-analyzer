# Instagram API Setup Guide

This guide details how to set up the Instagram Graph API for the Instagram Analyze Tool. This application uses the **Instagram Graph API** (for Business/Creator accounts), NOT the Instagram Basic Display API.

## 1. Prerequisites

Before setting up the developer app, ensure you have the following:

1.  **Instagram Business or Creator Account**: Personal accounts are not supported.
    *   *To convert:* Open Instagram App -> Settings -> Account -> Switch to Professional Account.
2.  **Facebook Page**: You must have a Facebook Page to link your Instagram account to.
3.  **Link Instagram to Facebook Page**:
    *   Go to your Facebook Page Settings -> Linked Accounts -> Instagram -> Connect Account.
    *   **Crucial**: Ensure you allow access to messages/comments during this connection.

## 2. Create a Meta Developer App

1.  Go to [Meta for Developers](https://developers.facebook.com/).
2.  Click **My Apps** -> **Create App**.
3.  Select **Other** (or "Business" if available as a top-level option).
4.  Select **Business** as the app type.
5.  Enter an App Name (e.g., "InstaAnalyze Local") and Contact Email.
6.  (Optional) Connect a Business Portfolio if you have one (not required for development).
7.  Click **Create App**.

## 3. Configure Products

You need to add two products to your app:

### A. Instagram Graph API
1.  On the App Dashboard, find **Instagram Graph API** and click **Set up**.
2.  You don't need to do anything else here immediately; just enabling it is enough.

### B. Facebook Login for Business
1.  On the App Dashboard, find **Facebook Login for Business** and click **Set up**.
2.  If asked, select **Web** as the platform.
3.  **Site URL**: Set this to `http://localhost:5173/` (or your production frontend URL).
4.  Click **Save**.
5.  In the left sidebar, go to **Facebook Login for Business** -> **Settings**.
6.  **Valid OAuth Redirect URIs**: Add `http://localhost:5173/auth/callback`.
    *   *Note*: This must match the frontend callback URL exactly.
7.  Click **Save Changes**.

## 4. App Settings & Credentials

1.  Go to **App Settings** -> **Basic**.
2.  Copy the **App ID** and **App Secret**.
3.  Create/Update your `apps/api/.env` file:

```env
INSTAGRAM_CLIENT_ID=your_app_id_here
INSTAGRAM_CLIENT_SECRET=your_app_secret_here
INSTAGRAM_REDIRECT_URI=http://localhost:5173/auth/callback
```

## 5. Required Permissions (Scopes)

The application requests the following permissions during login. You do not need to configure these manually in the dashboard for development; they are requested programmatically.

| Permission | Purpose |
| :--- | :--- |
| `instagram_basic` | Read basic profile info (username, bio, etc.) |
| `instagram_manage_comments` | Read, reply to, and hide comments |
| `instagram_content_publish` | Required to publish replies |
| `pages_read_engagement` | Read content posted to the linked Page (needed to find the IG account) |

## 6. Testing (Development Mode)

While your app is in **Development Mode**, only users with a role on the app (Administrator, Developer, or Tester) can log in.

1.  Go to **App Roles** -> **Roles**.
2.  Click **Add People** -> Select **Testers**.
3.  Enter the Facebook name or ID of the user you want to test with.
    *   *Note*: This user must be the admin of the Facebook Page linked to the Instagram Business Account.
4.  The user must verify the request at [developers.facebook.com/requests](https://developers.facebook.com/requests).

**To test the login:**
1.  Start your app (`pnpm dev`).
2.  Go to `http://localhost:5173`.
3.  Click "Connect Instagram".
4.  Log in with the Facebook account added as a Tester.
5.  Grant all requested permissions (Select the specific Instagram Business Account and Page).

## 7. Going Live (Production Requirements)

To allow any customer to log in (not just testers), you must switch the app to **Live Mode**. This requires **App Review**.

1.  **Business Verification**: You may need to verify your business with Meta.
2.  **App Review**: You must submit a request for each permission (`instagram_basic`, `instagram_manage_comments`, etc.).
    *   You will need to record a video showing how your app uses these permissions.
    *   Explain that the app analyzes comments to help businesses respond (Community Management).
3.  **Data Protection Assessment**: Complete the questionnaire about how you handle user data.

**Tip**: For a private tool used only by your own team, you can keep the app in Development Mode and just add team members as "Testers" or "Developers" in the App Roles.
