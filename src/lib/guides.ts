import { googleWarning, product } from "./product";
import { reminderGuide, reminderLink } from "./reminder-guide";
import {
  calendarGuides,
  calendarSyncLink,
  calendarWidgetLink,
} from "./calendar-guides";

export type Section = {
  heading: string;
  body: string;
  id?: string;
  steps?: readonly string[];
  links?: readonly (readonly [label: string, href: string])[];
  comparison?: readonly (readonly [
    factor: string,
    meetingBar: string,
    morrow: string,
  ])[];
};

const accountGuide = [
  "Fix Google Meet opening in the wrong account",
  "/google-meet-wrong-account",
] as const;
const comparisonGuide = [
  "Compare Morrow and MeetingBar for Mac",
  "/morrow-vs-meetingbar",
] as const;
export const conflictExample = [
  "Try a scheduling conflict with two calendars",
  "/morrow#calendar-conflict",
] as const;

export const articles = {
  ...calendarGuides,
  "mac-meeting-reminders": reminderGuide,
  morrow: {
    title: "How to schedule a Google Meet on Mac",
    description:
      "Morrow’s private Mac preview lets you create a Google Meet and invite guests from the menu bar without copying a link. You can also use Google Calendar online.",
    sections: [
      {
        id: "google-calendar",
        heading: "Send a Google Meet invite from Google Calendar",
        body: "Use Google Calendar in a browser to send an invitation today. To see how Morrow for Mac handles an overlap before you send, try the example with two sample calendars below.",
        steps: [
          "Open Google Calendar and choose Create → Event. Enter the title, date, time and time zone.",
          "Choose Add Google Meet video conferencing if a link isn’t already attached. Add the guests’ email addresses and check the calendar name.",
          "Save the event and choose Send when prompted to email invitations. Reopen the event to verify the guest list and Meet link.",
        ],
        links: [
          ["Open Google Calendar", "https://calendar.google.com/"],
          conflictExample,
          [
            "Google’s instructions for scheduling a video meeting",
            "https://support.google.com/meet/answer/9302870?hl=en",
          ],
        ],
      },
      {
        id: "connect",
        heading: "Schedule from the Mac menu bar with Morrow",
        body: `In Morrow’s private preview, open Settings → Accounts → Add Google connection. Choose Connect Google, then select your calendars. ${googleWarning} You can also use Apple Calendar to see calls already synced to this Mac. To create an invitation, connect Google directly and enable calendar editing.`,
        links: [
          calendarSyncLink,
          ["How Morrow uses your calendar data", "/privacy"],
        ],
      },
      {
        heading: "Schedule a Google Meet with guests",
        id: "invite-guests",
        body: "For a 30-minute design review with two colleagues, start with the Google account that should host the call. You’ll need permission to edit events on a calendar you own.",
        steps: [
          "In Calendar, choose a day and click Schedule. Enter Design review. Under Calendar, pick a Google calendar you own that supports Meet. Set Starts, Ends and Time zone.",
          "Turn on Create a Google Meet link. In More options, enter the two guest email addresses separated by a comma.",
          "Verify the addresses and turn on “I reviewed these guests and want Google to send invitations or updates” in More options. Even during testing, real guests can receive invitations.",
          "Choose Check calendars and review. Resolve any overlap, then choose Continue to review. Check the calendar, time zone and guests before you click Create event.",
          "After saving, open the event in Google Calendar to check the Meet link and guest list. A successful request doesn’t confirm delivery to each guest.",
        ],
        links: [
          [
            "If the invitation opens the wrong account",
            "/google-meet-wrong-account#switch-now",
          ],
        ],
      },
      {
        id: "calendar-conflict",
        heading:
          "Can I check work and personal calendars before sending a Meet invite?",
        body: "Yes. In Morrow for Mac, select both calendars in Settings → Calendars. Choose Work as the host for a 09:00–09:30 call. A personal appointment from 09:15 to 09:45 blocks the last 15 minutes. The first clear start is 09:45. Adding someone as a guest doesn’t give you access to their calendar.",
        steps: [
          "In this example, both calendars are otherwise clear. Under Other times in selected calendars, Morrow offers 09:45, 10:00 and 10:15. It keeps the 30-minute duration and checks the calendars again when you pick a time.",
          "At 09:45 in New York, the call starts at 20:15 in Kolkata on January 15, 2027 and 19:15 on July 15, 2027. New York changes its clocks between those dates.",
          "If Morrow can’t check a selected calendar, verify it before continuing. Schedule anyway takes you to review. Only Create event submits the new meeting.",
        ],
        links: [
          ["Compare local start times in Morrow", "/morrow#compare-times"],
          [
            "Check which account will open the link",
            "/google-meet-wrong-account#default-profile",
          ],
        ],
      },
      {
        id: "invitation-check",
        heading: "How to check whether a guest received the event",
        body: "Ask the guest to open Google Calendar under the invited address and check the event time and organizer. In a November 24, 2026 test, we used a development build of Morrow to schedule a real Google Meet with a second Google account. The guest calendar showed the event, and we verified an edit. This check covered the calendar entry. Email delivery and attendance were outside the test.",
        links: [
          [
            "Find a missing Meet link without creating a duplicate",
            "/support#missing-meet-link",
          ],
        ],
      },
      {
        heading: "Check two calendars and compare time zones",
        id: "compare-times",
        body: "Select both your work and personal calendars before checking a draft. Morrow looks for conflicts on the selected calendars. Guests’ availability stays unknown unless you also have access to their calendars and select them.",
        steps: [
          "For a timed event, set the time zone to America/New_York. Choose Compare time zones and enter Asia/Kolkata.",
          "At 09:00 in New York, the same meeting starts at 19:30 in Kolkata on January 15, 2027 and 18:30 on July 15, 2027. Check the date if a recurring call spans a clock change.",
          "Choose Use this time to return to the draft. If you only see the event date, turn off All day before comparing start times.",
        ],
      },
      {
        heading: "How to create a Google Meet link without an invitation",
        id: "instant-link",
        body: "At meet.google.com, choose New meeting → Create a meeting for later and copy the link. In Morrow, choose Meetings → Start a call, select the host account and choose Enable Meet creation if prompted. Choose Create Google Meet and copy the link. In either case, you share it yourself. No calendar invitation goes out.",
        links: [["Create a link in Google Meet", "https://meet.google.com/"]],
      },
      {
        heading: "Which account will I join with?",
        body: "The calendar you select determines the host of a scheduled call. When you open the link, the browser has its own Google session. Check which account Meet shows before joining.",
        links: [accountGuide],
      },
      {
        id: "link-expiry",
        heading: "Do Google Meet links expire?",
        body: "Yes. Check where the code was created. A Google Calendar code expires after 60 days without use if no future event uses it. A code created on the Google Meet homepage expires 365 days after its last use. Pasting a code into Calendar leaves its original expiry rule in place.",
        steps: [
          "For a recurring Calendar meeting, open the next occurrence and use its current link. A future event using that Calendar-generated code keeps it active.",
          "In Morrow, Save as a room stores a shortcut on this Mac. Saving a link doesn’t renew it. If the invitation has a new code, save the current link instead.",
        ],
        links: [
          [
            "When Google Meet codes expire",
            "https://support.google.com/meet/answer/10710509?hl=en",
          ],
        ],
      },
      {
        heading: "Mac requirements and pricing",
        body: `Morrow requires ${product.compatibility}. A ${product.price} test license covers two active Macs and has no expiry. ${product.availability}`,
        links: [comparisonGuide, reminderLink],
      },
    ],
  },
  "google-meet-wrong-account": {
    title: "How to change accounts in Google Meet on Mac",
    description:
      "If Google Meet opens the wrong account, switch to the invited email at meet.google.com, then reopen the link. Use a Chrome profile for recurring work calls.",
    sections: [
      {
        heading: "Switch accounts for this call",
        id: "switch-now",
        body: "Check the email address on the invitation before joining. You can switch accounts for one meeting without changing your default Google account.",
        steps: [
          "Copy the meeting link. Open meet.google.com, click the Google account picture on the page and select the invited address. Choose Add account if you need to sign in.",
          "Paste the invitation link into that window. Check the email on the preview screen.",
          "If the personal account returns, click the profile picture in Chrome’s toolbar, choose your work profile and open the link there. Check the Google account inside Meet again.",
          "If the invited account still needs permission, ask the organizer to check the invitation and meeting access settings.",
        ],
        links: [
          [
            "Switch between signed-in Google accounts",
            "https://support.google.com/accounts/answer/1721977?hl=en",
          ],
          [
            "Google’s guide to Chrome profiles",
            "https://support.google.com/chrome/answer/2364824?hl=en",
          ],
          [
            "Joining a Google Meet",
            "https://support.google.com/meet/answer/9303069?hl=en",
          ],
        ],
      },
      {
        heading: "Why changing calendars may not fix it",
        body: "A calendar tells you where the event is saved. A Chrome profile opens a particular browser session. That session can contain several signed-in Google accounts. A profile named Work alone doesn’t guarantee which email Meet will use.",
        links: [
          [
            "How Google handles multiple accounts",
            "https://support.google.com/accounts/answer/1721977?hl=en",
          ],
        ],
      },
      {
        heading: "Set a default browser in Morrow",
        id: "default-profile",
        body: "In the private Mac preview, Morrow can remember where to open a Meet link. It leaves Google sign-in to the browser. Safari uses its current session.",
        steps: [
          "Open Morrow → Settings → Destinations. Click Load browsers and Chrome profiles.",
          "Under Default destination, select the work profile you checked above and click Save destination.",
          "Open a meeting from Morrow and stop at the Meet preview. Check the email once before relying on the shortcut.",
        ],
      },
      {
        id: "browser-check",
        heading: "What does opening the right profile verify?",
        body: "On November 24, 2026 we opened sample Meet links from a development build of Morrow using the system default, Safari, Chrome and a selected Chrome profile. Each opened the requested destination. The test codes were invalid, so this checked browser routing only. For a real call, verify the address on the Meet screen before you join.",
      },
      {
        heading: "Use a different profile for one recurring call",
        id: "one-room",
        body: "Suppose you use a work profile by default and a personal profile for a weekly class. In Settings → Destinations, click Load browsers and Chrome profiles.",
        steps: [
          "In Settings → Link rules, enter a label such as Class. For Meet path, enter the slash and meeting code, such as /abc-defg-hij. Choose the personal destination and click Save Meet rule.",
          "Use the code from your own invitation. A single slash matches every Meet call. Saving the same path again replaces that rule.",
          "If a different browser still opens, check any saved destination for that room or event first. Those choices take priority over link rules. A specific meeting rule takes priority over the general rule.",
          "To undo the change, choose Remove rule beside the class. To change the default, return to Destinations.",
        ],
      },
      {
        heading: "What if the profile disappears?",
        body: "If the saved destination is unavailable, Morrow asks before using the default browser. Reload the profiles and pick a replacement, or choose Use default browser and check the account again. Changing this setting won’t change the meeting organizer.",
        links: [
          [
            "Choose the host when scheduling a Google Meet",
            "/morrow#invite-guests",
          ],
          comparisonGuide,
        ],
      },
    ],
  },
  "morrow-vs-meetingbar": {
    title: "Morrow vs MeetingBar for Mac",
    description:
      "Looking for a MeetingBar alternative on Mac? Compare Google Meet scheduling, Chrome profiles, calendar access and reminders in Morrow’s private preview.",
    sections: [
      {
        heading: "When should you keep MeetingBar?",
        body: "If your meetings are already on your calendar and you just need a reminder and a quick way to join, keep MeetingBar. Both apps cover that job. Morrow has no public download yet.",
        comparison: [
          [
            "Availability",
            "Free on the Mac App Store. macOS 12 or later.",
            `Private preview. ${product.compatibility}.`,
          ],
          [
            "Calendars",
            "macOS Calendar or a direct Google Calendar connection.",
            "Calendars on your Mac or direct Google connections. Select calendars for each account.",
          ],
          [
            "Joining",
            "Google Meet, Zoom, Teams and other services. Choose a browser or app per service.",
            "Google Meet. Choose a browser or Chrome profile and save a rule for a particular Meet link.",
          ],
          [
            "Creating a call",
            "Start an ad hoc meeting with your preferred service.",
            "Create a standalone Meet link or schedule an event with guests on a Google calendar you own.",
          ],
          [
            "Reminders",
            "Menu bar countdown, macOS notifications and full-screen reminders.",
            "Menu bar countdown, configurable alerts, snooze and full-screen reminders.",
          ],
        ],
        links: [
          [
            "MeetingBar features and calendar sources",
            "https://github.com/leits/MeetingBar#features",
          ],
          [
            "MeetingBar on the US Mac App Store",
            "https://apps.apple.com/us/app/meetingbar/id1532419400?mt=12",
          ],
        ],
      },
      {
        heading: "One person, one Mac, one year",
        id: "price",
        body: `For joining existing Meet invitations, MeetingBar costs $0 USD for the year. Its optional in-app purchases aren’t required for this task. Morrow’s test checkout shows ${product.price} USD once for up to two active Macs, with no expiry. It collects no money and gives you no public license. A paid first-year cost for Morrow is still unconfirmed.`,
        links: [
          ["Morrow preview license and device limits", "/license#two-macs"],
        ],
      },
      {
        heading: "Try the same invitation in each app",
        body: "Use a single calendar event containing a Google Meet link. The test ends when the correct meeting opens under the intended Google account. You don’t need to join the call.",
        steps: [
          "In MeetingBar, connect the calendar that holds the event. Select a preferred browser for Google Meet. Open the event from the menu bar and check the account in the browser.",
          "In the Morrow preview, connect the same calendar. In Settings → Destinations, click Load browsers and Chrome profiles. Choose your profile and click Save destination. Open the event from Meetings and check the same email.",
          "If both work, keep your current setup. To test scheduling separately, create an event on your own calendar with Create a Google Meet link turned on and no guests. After saving, check the organizer and wait for the link to appear in Google Calendar.",
        ],
        links: [
          [
            "Set a Chrome profile for a single room",
            "/google-meet-wrong-account#one-room",
          ],
          ["Schedule a meeting with guests", "/morrow#invite-guests"],
          conflictExample,
        ],
      },
      {
        heading: "How to try a switch safely",
        body: "Leave the original calendar and app in place. Connect the same calendar separately and compare one upcoming event. Keep a private copy of your saved room links and recreate the shortcuts, browser choices and reminder settings you need. There’s no verified import for those preferences. Use alerts in one app at a time to avoid duplicates. To switch back, quit the new app and restore your original alerts.",
      },
      {
        heading: "How we compared the apps",
        body: "The Morrow team checked the US listing for MeetingBar 5.0.0 and its published documentation on December 20, 2026. We tested Morrow’s Mac browser routing with sample links and checked scheduling separately. We didn’t run a side-by-side live call or time either app. These examples describe documented workflows, and we’ll review them when pricing, access or features change.",
        links: [
          ["MeetingBar project website", "https://meetingbar.app/"],
          ["Try Morrow’s sample meetings", "/#main"],
        ],
      },
    ],
  },
} as const;

export const guides = {
  ...articles,
  support: {
    title: "Morrow support for Google Meet and Calendar on Mac",
    description:
      "Use Google Meet on Mac, set keyboard shortcuts, find missing calendar events and troubleshoot meeting reminders, automatic opening and license keys.",
    sections: [
      {
        heading: "Where can I download Morrow?",
        body: "The Mac app is in private testing. There’s no public download yet. The website demo uses sample meetings and works without connecting a calendar.",
        links: [["Try the sample meetings", "/#main"]],
      },
      {
        id: "missing-meet-link",
        heading:
          "Google saved my event without a Meet link. Should I create it again?",
        body: "Check the original event first. Google Calendar can save the event while the Meet link is still pending. In Morrow, check Calendar, Call and Invitations separately on the result screen.",
        steps: [
          "If you’re unsure whether the event was saved, choose Check original request and look for the event on the organizer’s calendar.",
          "If the event exists and the conference is pending, choose Check Meet link status.",
          "If Morrow confirms the link failed and offers Retry Meet link only, use it to repair the existing event. Reopen the event in Google Calendar to verify the link before sharing it.",
        ],
        links: [["Check a guest’s calendar entry", "/morrow#invitation-check"]],
      },
      {
        id: "meet-for-mac",
        heading: "Do I need to download Google Meet for Mac?",
        body: "You can open an invitation in a supported browser. For a separate window, visit meet.google.com in Chrome, click Install at the right of the address bar and confirm. Google’s Meet web app handles the call. Morrow opens meeting links from your menu bar.",
        links: [
          ["Open Google Meet", "https://meet.google.com/"],
          [
            "Install Google’s own Meet web app",
            "https://support.google.com/meet/answer/10708569?hl=en",
          ],
        ],
      },
      {
        id: "keyboard-shortcuts",
        heading: "What are the Google Meet keyboard shortcuts on Mac?",
        body: "While the Meet window is active, press Command-D to mute or unmute and Command-E to turn the camera on or off. To open your next meeting from another app, you can set a separate shortcut in Morrow’s private preview.",
        steps: [
          "Open Morrow → Settings → Shortcuts → From any app. Find Open next Google Meet and choose Set shortcut.",
          "Press Command or Control with another key, then choose Save shortcut.",
          "Leave Morrow running and try the shortcut from another app. Check the account in the browser before joining.",
        ],
        links: [
          [
            "Google Meet keyboard shortcuts for Mac",
            "https://support.google.com/a/users/answer/9896256?hl=en&co=GENIE.Platform%3DDesktop",
          ],
        ],
      },
      {
        heading: "Why does Google show an unverified app warning?",
        body: "Google has verified Morrow’s branding. The sensitive permissions Morrow requests for Calendar and Meet are still unverified. Review the permissions before deciding whether to connect. You can cancel and use calendars already on your Mac.",
      },
      {
        heading: "Why does Meet open my personal account?",
        body: "Your calendar connection and the Google account in the browser can differ. Check the profile in the window where the link opened, then check the signed-in account on Meet.",
        links: [accountGuide],
      },
      {
        heading: "Why is a meeting missing?",
        body: "Open Settings → Accounts, find the Google account that owns the event and choose Check. Expand Selected calendars and enable the calendar you need. If access has expired, choose Reconnect and select the same account in your browser.",
        links: [calendarSyncLink, calendarWidgetLink],
      },
      {
        heading: "Why can’t I create a Google Meet link?",
        body: "Creating an instant Meet link requires a separate permission from reading events. To schedule a call, choose a calendar you own and allow event changes for that account.",
        links: [
          ["Choose between an invitation and an instant link", "/morrow"],
        ],
      },
      {
        heading: "Why didn’t I get a reminder?",
        id: "meeting-reminders",
        body: "First check that the meeting appears in Morrow. Apple Reminders uses a separate permission from meeting alerts.",
        links: [reminderLink],
        steps: [
          "In Morrow → Settings → Reminders, turn on System meeting reminders and turn off Pause meeting alerts. Set Remind before to the start time or 2, 5, 10 or 15 minutes early.",
          "On your Mac, open System Settings → Notifications → Morrow. Allow notifications and check whether a Focus is silencing them.",
          "Keep Morrow running and check the next scheduled call. To make alerts more visible, try Full-screen reminder. You can still open the call manually from Meetings.",
        ],
      },
      {
        heading: "How do I hide meeting titles while sharing my screen?",
        id: "hidden-titles",
        body: "In Settings → Appearance, turn on Keep event titles private. This hides titles in compact lists, the menu bar and alerts. Check Settings → Reminders → Preview alerts → Hidden title before sharing. Opening meeting details still shows the full title.",
      },
      {
        heading: "Can Morrow open Meet at the scheduled start?",
        id: "automatic-opening",
        body: "Yes. Morrow can open a timed Google Meet link from a calendar with up-to-date events. You still control when to join in the browser. Pausing meeting alerts leaves automatic opening enabled.",
        steps: [
          "In Settings → Reminders → Automatic opening, choose Set up beside the calendar you want.",
          "Check the destination, choose whether to show a 10-second cancel countdown and confirm Enable for this calendar.",
          "To return to manual opening, choose Turn off beside that calendar.",
        ],
      },
      {
        heading: "Will refreshing my calendar open the same call twice?",
        body: "In a November 24, 2026 test, we scheduled one Google Meet with no guests in a development build of Morrow. We saw one Mac notification and one browser window open at the start. Two more calendar reads produced no duplicate alerts or openings.",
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
      "How Morrow for Mac uses, shares and protects Google user data, and how to remove it. Updated December 28, 2026.",
    sections: [
      {
        id: "google-access",
        heading: "What Morrow accesses from Google",
        body: "Connecting Google is optional. Morrow uses your Google account ID and verified email address to distinguish accounts. It reads your list of calendars so you can choose which to display. For selected calendars, it reads event titles, times, recurrence, locations, notes, organizers, guest addresses and meeting links to show your agenda, check conflicts, schedule reminders and open calls. Separate permissions let you create and manage events on calendars you own and create and manage Google Meet spaces made through Morrow.",
      },
      {
        id: "google-data-sharing",
        heading: "Who receives Google user data",
        body: "Morrow communicates directly with Google for sign-in, calendar sync and Meet requests. When you confirm an event change, Google Calendar receives the event details and any guest addresses. Google may send invitations, updates or cancellations to those guests. Guests and people with access to the calendar may see event details and meeting links according to the event and calendar sharing settings.",
      },
      {
        heading: "Sharing on your Mac",
        body: "When you open a meeting or enable automatic opening, Morrow passes the meeting URL to your chosen browser or browser profile. Copying a link places it on the macOS clipboard. If you enable notifications, macOS receives the reminder details needed to display them. Morrow does not upload your Google account or calendar data to our servers, share it with Dodo Payments, website analytics or advertising providers, or sell it.",
      },
      {
        id: "google-data-protection",
        heading: "How Morrow protects sensitive Google data",
        body: "Morrow uses HTTPS with TLS to encrypt data in transit to and from Google. It stores Google access and refresh tokens in the macOS Keychain in device-only entries that do not sync to other devices. Morrow restricts read and write access to its local calendar database files to your macOS user account. The app does not separately encrypt that database. Morrow’s diagnostic summaries exclude tokens, event titles, guest addresses and meeting links.",
      },
      {
        id: "google-limited-use",
        heading: "Google API data and AI",
        body: "Morrow uses Google API data only for the calendar and meeting features you choose. It does not send Google user data to AI providers, process it with AI models, or use raw, aggregated or derived Google data to train or improve AI or machine learning models. Morrow’s use and transfer of Google API data follow the Google API Services User Data Policy, including its Limited Use requirements.",
      },
      {
        heading: "On your Mac",
        body: "Morrow stores account details, calendar copies, hidden events, drafts and saved links locally. Preferences are kept in macOS settings. License details are stored separately in Keychain. There’s no Morrow account or cloud profile.",
      },
      {
        id: "google-data-retention",
        heading: "Retention and disconnecting Google",
        body: "In Settings → Accounts, choose Disconnect, then Disconnect from this Mac to remove the account’s credentials from Keychain. If prompted, choose Retry credential cleanup. To withdraw permission on other devices too, choose Revoke at Google and disconnect instead. Events remain in Google. Sync stops, but local account details, calendar copies, drafts and saved links stay on this Mac until you remove them.",
      },
      {
        heading: "Removing local copies",
        body: "Save any drafts and links you need, then disconnect your accounts. Choose Settings → Privacy → Show local data files and quit Morrow. Delete only the folder selected in Finder to clear that build’s local database. Under Application Support, release builds use Morrow and development builds use Clove/Morrow. Deactivate your license separately before retiring a Mac.",
      },
      {
        id: "website-analytics",
        heading: "Optional website analytics",
        body: "If you choose Allow, Google Analytics uses cookies to count visits, sample meeting joins and clicks to view license pricing. Google receives the public page address without query parameters or fragments, a cookie identifier and browser and device information. For a limited set of search engines, AI services, directories, publications and communities, we recognize the referring site or a source tag. We share only the source name and channel, without the referring page address. Advertising features are off. We send no Mac app, calendar, meeting or checkout details to Analytics. This browser stores your choice. To stop collection and clear the analytics cookies, open Analytics settings in the footer and choose Decline.",
      },
      {
        id: "demo-feedback",
        heading: "Optional demo feedback",
        body: "If you allow analytics and try a sample meeting, you can tell us how you first heard about Morrow. Your browser matches your words to a source category. If you send an answer, only the category goes to Google Analytics alongside the visit. We don’t save or transmit the words you enter. Skip the question to send no answer.",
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
        body: "The website offers a demo with sample meetings. The Mac download is private. Test checkout does not provide a download or a license for the public release.",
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
        body: "After test checkout, look for “Morrow — Sandbox License” from Meetpaw in your Dodo Payments email or customer portal. Only keys for this product unlock the preview. The checkout confirmation alone doesn’t unlock the app.",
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
        id: "two-macs",
        body: `On December 19, 2026, we activated a ${product.price} test key in a signed Mac test build and verified it again from Keychain. Using Dodo’s sandbox API with that key, we registered two simulated devices. Dodo rejected a third, then accepted a replacement after we freed a slot. We released the test activations afterward. No real payment was collected.`,
      },
      {
        heading: "Recover a slot",
        body: "If you’ve lost a Mac or a connection dropped during activation, choose Help recovering a key. Keep your order reference ready for support. Reinstalling the app won’t free a slot.",
      },
    ],
  },
} as const;
