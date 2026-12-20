const googleSync = [
  "Google’s sync instructions and shared calendar settings",
  "https://support.google.com/calendar/answer/99358?co=GENIE.Platform%3DDesktop&hl=en",
] as const;

export const calendarSyncLink = [
  "Sync Google Calendar with Apple Calendar on Mac",
  "/google-calendar-apple-calendar-mac",
] as const;

export const calendarWidgetLink = [
  "Show Google Calendar in a Mac widget",
  "/google-calendar-mac-widget",
] as const;

export const calendarGuides = {
  "google-calendar-apple-calendar-mac": {
    title: "How to sync Google Calendar with Apple Calendar on Mac",
    description:
      "In Apple Calendar, choose Calendar → Add Account → Google. Sign in and enable Calendars. Check the sidebar to see which Google calendars are visible.",
    sections: [
      {
        id: "connect",
        heading: "Add your Google account once",
        body: "Apple Calendar can show your Google and iCloud events side by side. Each event stays on its original calendar. You can do this with the apps that came with your Mac.",
        steps: [
          "Open Calendar on your Mac. Choose Calendar → Settings → Accounts. If your Google account is listed, select it and check that it’s enabled.",
          "For a new account, click the plus button, choose Google, then Continue. In the browser, select the address that received your invitations. When macOS asks which apps to sync, select Calendars.",
          "Return to Calendar. Choose View → Show Calendar List and select the calendars you want under the Google account. Repeat for another account if you use separate work and personal addresses.",
          "In Calendar → Settings → Accounts, choose the account and check Refresh Calendars to see how often Calendar looks for changes.",
        ],
        links: [
          [
            "Apple’s guide to calendar accounts",
            "https://support.apple.com/guide/calendar/add-calendars-and-calendar-accounts-icl4308d6701/mac",
          ],
          googleSync,
        ],
      },
      {
        id: "check-sync",
        heading: "Check both directions with one event",
        body: "Use a calendar you own and leave the guest list empty. This check separates a sync problem from a calendar selection problem.",
        steps: [
          "In Google Calendar on the web, create a short event called Sync check for tomorrow. Note the account, calendar and start time.",
          "In Apple Calendar, choose View → Refresh Calendars. Find Sync check and confirm the calendar name matches.",
          "Move the event forward five minutes in Apple Calendar. After it refreshes, check the new time in Google Calendar on the web. Delete the test event when you’re done.",
        ],
        links: [
          ["Open Google Calendar", "https://calendar.google.com/"],
          [
            "Refresh calendars on a Mac",
            "https://support.apple.com/guide/calendar/refresh-calendars-icl1024/mac",
          ],
        ],
      },
      {
        id: "mac-app",
        heading: "Is there a Google Calendar app for Mac?",
        body: "Google offers Calendar in the browser, with no standalone Mac download. To keep Google’s interface in its own window on macOS Sonoma 14 or later, open calendar.google.com in Safari, choose File → Add to Dock and click Add. This gives you a Dock icon. To see those events alongside iCloud events or in Apple’s Calendar widget, connect the account in Apple Calendar.",
        links: [
          [
            "Google Calendar on a computer",
            "https://support.google.com/calendar/answer/2465776?hl=en",
          ],
          [
            "Save a website as a Mac app in Safari",
            "https://support.apple.com/104996",
          ],
          calendarWidgetLink,
        ],
      },
      {
        id: "missing",
        heading: "Why is a shared Google calendar missing?",
        body: "If your own events appear but a team calendar is missing, open Google’s Calendar sync page from the instructions below. Sign in with the address that has access, select the shared calendar and save. Refresh Apple Calendar and check its sidebar again.",
        links: [googleSync],
      },
      {
        id: "wrong-calendar",
        heading: "Why can’t I see my Mac event in Google Calendar?",
        body: "Open the event on your Mac and check its calendar. An event saved to iCloud or On My Mac stays there when you connect Google. For a new event that should appear on the web, choose a writable Google calendar before saving. A read-only shared calendar can display an event without letting you edit it.",
      },
      {
        id: "import",
        heading: "Should I sign in, subscribe or import an .ics file?",
        body: "Sign in with Google if you want to edit events from both apps. A calendar subscription keeps a read-only view up to date. Importing an .ics file copies events once. If you already imported them, check one event before importing again to avoid duplicates.",
        links: [
          [
            "Google account sync and read-only iCal feeds",
            "https://support.google.com/calendar/answer/37648?hl=en",
          ],
          [
            "Apple’s guide to importing calendar files",
            "https://support.apple.com/guide/calendar/import-or-export-calendars-icl1023/mac",
          ],
        ],
      },
      {
        id: "duplicates",
        heading: "Why does a meeting appear twice in Morrow?",
        body: "Morrow’s private preview can read the same Google calendar through Apple Calendar and a direct Google connection. Check the account and calendar names before linking copies. Two meetings with the same title can be separate events.",
        steps: [
          "In Morrow, open Settings → Calendars → Calendar copies. Choose Link duplicate Apple and Google calendars.",
          "Choose the Apple Calendar copy and the matching direct Google copy. Confirm These are the same calendar, then choose Link calendar copies.",
          "Check one occurrence of a recurring meeting. Morrow matches the event identifier and original start. Unlink reverses this local setting. Both source calendars stay intact.",
        ],
        links: [
          ["Schedule a Google Meet with guests", "/morrow#invite-guests"],
          [
            "Check which Google account will join",
            "/google-meet-wrong-account",
          ],
        ],
      },
    ],
  },
  "google-calendar-mac-widget": {
    title: "How to add a Google Calendar widget on Mac",
    description:
      "Sync Google Calendar with Apple Calendar, then add Apple’s Calendar widget to your desktop or Notification Center. Choose List or Up Next to see events.",
    sections: [
      {
        id: "choose",
        heading: "Where do you want your next meeting to appear?",
        body: "For an agenda beside your windows, use a desktop widget. For a quick look behind the clock, add a widget to Notification Center. For a dedicated button beside the clock, use a Mac menu bar calendar app.",
        links: [calendarSyncLink],
      },
      {
        id: "desktop",
        heading: "Put upcoming events on the desktop",
        body: "On macOS Sonoma 14 or later, first make sure an upcoming Google event is visible in Apple Calendar. The widget reads Apple Calendar’s events.",
        steps: [
          "Control-click an empty part of your desktop wallpaper and choose Edit Widgets.",
          "Search for Calendar. Choose Apple’s Calendar widget. Use Up Next for the next appointment or List for several upcoming events. Month shows a date grid.",
          "Drag the widget to the desktop and click Done. Click an event to open its details in Calendar.",
        ],
        links: [
          [
            "Apple’s Calendar widget layouts",
            "https://support.apple.com/guide/calendar/use-calendar-widgets-icl0c43c9ee0/15.0/mac/15.0",
          ],
          [
            "Add and customize widgets on Mac",
            "https://support.apple.com/guide/mac-help/add-and-customize-widgets-mchl52be5da5/mac",
          ],
        ],
      },
      {
        id: "clock",
        heading: "Open the agenda from the menu bar clock",
        body: "Notification Center keeps the agenda off your desktop until you click the date and time. This is useful if you share your screen.",
        steps: [
          "Click the date and time at the top right of your Mac screen. Scroll to the bottom of Notification Center and choose Edit Widgets.",
          "Find Calendar, click an event layout and choose Done. Click the clock again to close the panel.",
          "Reopen the panel and compare the next event with Apple Calendar. Check the start time and the account it belongs to.",
        ],
        links: [
          [
            "Use Notification Center on Mac",
            "https://support.apple.com/guide/mac-help/get-notifications-mchl2fb1258f/mac",
          ],
        ],
      },
      {
        id: "missing",
        heading: "The widget shows dates but no meetings",
        body: "If the same event is missing in Apple Calendar, check sync first. If it appears in Calendar, check that you chose an event layout. Control-click the widget and look for an Edit option. Where calendar selection is available, include your work calendar. Try List if your current widget has no calendar controls.",
        links: [
          [
            "Check a missing shared calendar",
            "/google-calendar-apple-calendar-mac#missing",
          ],
        ],
      },
      {
        id: "menu-bar",
        heading: "When is a menu bar calendar more useful?",
        body: "A widget is enough if you just want to read your schedule. If you need to open a Google Meet link in a specific work profile, Morrow’s private preview lets you save a browser choice per meeting. Its menu bar button opens your agenda. The public demo uses sample events.",
        links: [
          ["Try the menu bar demo", "/#main"],
          [
            "Open a recurring call in a work profile",
            "/google-meet-wrong-account#one-room",
          ],
          ["Compare Morrow with MeetingBar", "/morrow-vs-meetingbar"],
        ],
      },
    ],
  },
} as const;
