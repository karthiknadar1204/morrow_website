import { product } from "./product";

export const reminderLink = [
  "Set up full-screen meeting reminders on Mac",
  "/mac-meeting-reminders",
] as const;

export const reminderGuide = {
  title: "How to set up meeting reminders on Mac",
  description:
    "Use Apple Calendar for a standard alert. If you miss banners, try a full-screen reminder, a menu bar countdown or opening the Google Meet link at start time.",
  sections: [
    {
      id: "calendar-alert",
      heading: "Start with the alert built into your Mac",
      body: "For a single appointment, open the event in Apple Calendar, click the time and choose Alert. Pick how early you want the reminder. If the alert never appears, check System Settings → Notifications → Calendar and your active Focus.",
      links: [
        [
          "Apple’s guide to event alerts",
          "https://support.apple.com/guide/calendar/set-alerts-for-an-event-icl1012/mac",
        ],
        [
          "Show Google events in Apple Calendar",
          "/google-calendar-apple-calendar-mac",
        ],
      ],
    },
    {
      id: "full-screen",
      heading: "What if I keep missing banners?",
      body: "A full-screen reminder stays visible while you finish what you’re doing. Heads Up offers full-screen reminders for Mac. Morrow for Mac also supports them for Google Meet in its private preview. Here’s how to test one in Morrow without calling anyone.",
      steps: [
        "Open Settings → Reminders → Preview alerts and choose Full screen. Check the layout and press Escape to dismiss the sample.",
        "Turn on Full-screen reminder. Set Remind before to the start time or 2, 5, 10 or 15 minutes early. Choose a default snooze of 1, 2 or 5 minutes.",
        "On a real reminder, press Return to open the meeting link or Escape to dismiss the alert. The browser handles admission to the call.",
      ],
      links: [
        [
          "Heads Up’s reminder options",
          "https://headsup.benvenutisoftware.com/mac-meeting-reminder",
        ],
        ["Troubleshoot Morrow notifications", "/support#meeting-reminders"],
      ],
    },
    {
      id: "private-countdown",
      heading: "Show a countdown without sharing a client’s name",
      body: "In Morrow → Settings → Appearance, set Menu bar to Countdown only. For a presentation, also turn on Keep event titles private. This hides names in reminders and compact views. Opening the event details can still reveal the title.",
      steps: [
        "Go to Settings → Reminders → Preview alerts and choose Hidden title before you share your screen.",
        "If you want a quieter meeting, turn off Full-screen reminder and keep the countdown. Check automatic opening separately if a browser window would interrupt your presentation.",
      ],
    },
    {
      id: "automatic-opening",
      heading: "Can my Mac open a Google Meet link at the start?",
      body: "Yes. In Morrow, automatic opening is off by default. Enable it for an individual calendar in Settings → Reminders → Automatic opening. A timed call needs a current calendar entry and a valid Meet link. Google may still ask you to sign in or click Join.",
      steps: [
        "For a 10 AM call, choose a five-minute reminder. At 9:55 AM you can open the call yourself or dismiss the reminder.",
        "If you want Morrow to open the link at 10 AM, enable automatic opening for that calendar. Choose the optional ten-second countdown if you want a chance to cancel.",
        "If you open the meeting early from Morrow, it records that action so it won’t open the same occurrence again. Pausing alerts alone leaves automatic opening enabled.",
      ],
      links: [
        [
          "Choose the correct Chrome profile for the call",
          "/google-meet-wrong-account#default-profile",
        ],
        ["Turn automatic opening on or off", "/support#automatic-opening"],
      ],
    },
    {
      id: "test",
      heading: "What we tested on a Mac",
      body: "On November 24, 2026, we scheduled one Google Meet with no guests in a development build of Morrow. We observed one system notification and one browser handoff at the start. Two calendar refreshes produced no duplicate alerts or openings. In a separate full-screen preview we verified that private mode hid event and calendar names and Escape closed the alert.",
      links: [["Schedule a test meeting", "/morrow#google-calendar"]],
    },
    {
      id: "availability",
      heading: "Do I need a subscription?",
      body: `You can use the built-in Calendar alert without buying an app. Morrow’s planned price is ${product.price} USD once for two active Macs, with no subscription. It requires ${product.compatibility}. The Mac app is in private preview. The checkout is for testing only. The website demo shows sample meetings and cannot trigger a Mac notification.`,
      links: [
        ["Try Morrow with sample meetings", "/#main"],
        ["Compare Morrow and MeetingBar", "/morrow-vs-meetingbar"],
      ],
    },
  ],
} as const;
