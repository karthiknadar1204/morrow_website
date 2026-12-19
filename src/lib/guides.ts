import { product } from "./product";

export const guides = {
  morrow: {
    title: "Google Meet from your Mac menu bar",
    description:
      "Start a call now or schedule one for later with Morrow for Mac. The calendar below shows the menu-bar app with sample dates.",
    sections: [
      {
        heading: "Connect a calendar",
        body: "Open Morrow from the menu bar. In Settings → Accounts, connect Google and choose the calendars you want to see. During the preview, Google access is limited to approved testers. You can also use the calendars already on your Mac to find existing calls.",
      },
      {
        heading: "Start an instant call",
        body: "In Meetings, choose Start a call and select the Google account that should host the call. If prompted, choose Enable Meet creation and allow access in your browser. Choose Create Google Meet, then copy the link to share it. An instant link sends no invitations and adds nothing to your calendar.",
      },
      {
        heading: "Schedule a meeting with guests",
        body: "Choose a day in Calendar and click Schedule. Select a Google calendar you own, set the time and turn on Create a Google Meet link. The selected calendar determines the host. In More options, enter guest email addresses separated by commas. Choose Check calendars and review, check for conflicts and confirm the invitations before saving.",
      },
      {
        heading: "Keep a regular meeting handy",
        body: "For a weekly check-in, choose Save as a room after creating a link. Give it a name and open it later from Saved links. The saved link stays on this Mac.",
      },
      {
        heading: "Mac requirements and pricing",
        body: `Morrow requires ${product.compatibility}. A ${product.price} one-time license covers two active Macs and has no expiry. ${product.availability}`,
      },
    ],
  },
  support: {
    title: "Morrow support",
    description:
      "Help with your calendar, meetings and license during the Mac preview.",
    sections: [
      {
        heading: "Where can I download Morrow?",
        body: "The Mac app is in private testing. There’s no public download yet. The website demo uses sample meetings and works without connecting a calendar.",
      },
      {
        heading: "Why is a meeting missing?",
        body: "Open Settings → Accounts, find the Google account that owns the event and choose Check. Expand Selected calendars and enable the calendar you need. If access has expired, choose Reconnect and select the same account in your browser.",
      },
      {
        heading: "Why can’t I create a Google Meet link?",
        body: "Google access is limited to approved testers during the preview. Creating a Meet link requires a separate permission from reading events. To schedule a call, choose a calendar you own and allow event changes for that account.",
      },
      {
        heading: "Why didn’t I get a reminder?",
        body: "Check the lead time in Morrow’s reminder settings. In System Settings → Notifications → Morrow, allow notifications and check your Focus settings. Apple Reminders uses a separate permission.",
      },
      {
        heading: "I can’t find my key",
        body: "Check the inbox and spam folder for the email address you used at checkout. Look for the receipt from Dodo Payments and its customer portal link. Your calendar email can be different.",
      },
      {
        heading: "What should I send for support?",
        body: "Include your macOS version, what you tried and the message you saw. For activation issues, include your order reference. Keep license keys, meeting links, guest details and payment information private.",
      },
    ],
  },
  privacy: {
    title: "Privacy policy",
    description:
      "How Morrow handles your calendar, connected accounts and license during the preview.",
    sections: [
      {
        heading: "On your Mac",
        body: "Morrow keeps calendar copies, hidden events, drafts and saved links on your Mac. It stores preferences in macOS settings and keeps Google access tokens and license details in separate Keychain entries. There’s no Morrow account or cloud profile.",
      },
      {
        heading: "Connecting Google",
        body: "When you connect Google, Morrow uses your account ID and email to distinguish accounts. It requests permission to read your calendar list and events so you can choose calendars, see upcoming meetings and check for conflicts. Your Mac communicates directly with Google.",
      },
      {
        heading: "Making changes and inviting guests",
        body: "Optional permissions let Morrow create, edit and delete events on calendars you own, and create and manage the Meet spaces it makes. When you confirm a change, Morrow sends the relevant event details and guest addresses to Google. Google handles invitations.",
      },
      {
        heading: "How Google data is used",
        body: "Morrow uses Google API data only for the calendar and meeting features you choose. It does not sell that data, use it for advertising or send it to Dodo Payments. Morrow’s use and transfer of Google API data follow the Google API Services User Data Policy, including its Limited Use requirements.",
      },
      {
        heading: "Apple services and notifications",
        body: "Calendar and Reminders each require your permission. Changes can sync through the accounts you’ve configured in macOS. Morrow schedules alerts locally. You can hide event titles in Settings → Appearance and change permissions in System Settings → Privacy & Security.",
      },
      {
        heading: "Checkout and license checks",
        body: "Dodo Payments hosts checkout and processes the email and billing details you enter. Morrow sends Dodo your key and a device label to activate a Mac, then uses the key and activation reference to check or release that activation. Use test payment details only during the preview.",
      },
      {
        heading: "Disconnecting an account",
        body: "In Settings → Accounts, choose Disconnect to remove that Google account’s credentials from this Mac. To withdraw access at Google too, choose Revoke at Google and disconnect. This may affect your other Macs. Events remain in Google, and the last local calendar copy stays on this Mac.",
      },
      {
        heading: "Removing local copies",
        body: "To clear Morrow’s local database, disconnect your accounts, choose Settings → Privacy → Show local data files and quit Morrow. Removing the Morrow data folder also removes local drafts and saved links. Save anything you need first. Deactivate your license separately before retiring a Mac.",
      },
      {
        heading: "Diagnostics and privacy requests",
        body: "You can review redacted diagnostics before deciding whether to share them. For help removing data or questions about information you’ve shared with support, contact us through the support page. Leave out calendar contents and license keys.",
      },
    ],
  },
  terms: {
    title: "Preview terms",
    description:
      "What the Morrow preview includes and how the test checkout works.",
    sections: [
      {
        heading: "Private testing",
        body: "The website offers a demonstration of Morrow for Mac. App downloads and Google connections are limited to invited testers. Features and availability may change before release.",
      },
      {
        heading: "Test checkout and refunds",
        body: `The ${product.price} one-time price is shown in Dodo Payments Test Mode. Use test payment details only. No real payment is collected, so there’s no charge to refund. A test key grants no paid license for the public release.`,
      },
      {
        heading: "Test license",
        body: "A Morrow test key has no scheduled expiry and supports up to two active Macs. Keep your key private. Changing computers requires a free activation slot, and a disabled key stops working when Morrow confirms its status.",
      },
      {
        heading: "Your calendars",
        body: "Connect only accounts you’re authorized to use. Calendar changes and invitations can reach real guests even when your license is in Test Mode. Check the host, calendar, time zone and guest list before confirming.",
      },
    ],
  },
  license: {
    title: "Activate Morrow on your Mac",
    description: `One ${product.price} test license covers two active Macs with no expiry. You’ll need an internet connection for the first activation.`,
    sections: [
      {
        heading: "Find your key",
        body: "After a successful test checkout, look for the Morrow license key in your Dodo Payments email or customer portal. Use the key for Morrow for Mac from Ridge. The checkout confirmation alone doesn’t unlock the app.",
      },
      {
        heading: "Activate this Mac",
        body: "In a compatible preview build, choose Enter license key, paste the key and select Activate this Mac. Once Dodo confirms the activation, choose Open meetings. Repeat on a second Mac with the same key.",
      },
      {
        heading: "Use Morrow offline",
        body: "Each successful online license check allows up to 30 days of offline use. Failed attempts don’t extend that period. Before a trip, open Settings → License and choose Verify license now. Calendar sync and Google Meet still need internet access.",
      },
      {
        heading: "Move to a new Mac",
        body: "On the old Mac, open Settings → License and choose Deactivate this Mac. Wait for confirmation before activating the new Mac. Your saved links and drafts stay on the old computer.",
      },
      {
        heading: "How the two-Mac limit was tested",
        body: "On December 19, 2026, we tested one new Morrow license through Dodo’s test API. Two activations succeeded. Dodo rejected the third, then accepted a replacement after one slot was released. We removed all test activations afterward. This check used simulated devices and no real charge.",
      },
      {
        heading: "Recover a slot",
        body: "If you’ve lost a Mac or a connection dropped during activation, choose Help recovering a key. Keep your order reference ready for support. Reinstalling the app won’t free a slot.",
      },
    ],
  },
} as const;
