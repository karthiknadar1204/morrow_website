export const product = {
  name: "Morrow",
  title: "Morrow for Mac — Google Meet and Calendar in your menu bar",
  headline: "Your meetings, one click away.",
  description:
    "Morrow is a Mac menu bar app for Google Calendar and Google Meet. Schedule calls, invite guests and get full-screen reminders. Mac app in private preview.",
  price: "$9.00",
  checkout:
    "https://test.checkout.dodopayments.com/buy/pdt_0NuPAitW0XquweQCvvAcV?quantity=1",
  license: "Test checkout only. No public download.",
  benefits: [
    "Two active Macs per license",
    "No expiry or subscription",
    "Up to 30 days offline after verification",
  ],
  compatibility: "macOS 14 Sonoma or later",
  availability:
    "Morrow is in testing. Checkout uses test cards only. No real charges or public downloads yet.",
};

export const googleWarning =
  "Google may show an unverified app warning when you connect.";

export const googleAccess = {
  heading: "How Morrow uses Google",
  body: `Connect Google to see events and check for conflicts on selected calendars. Your email identifies the connected account. You can separately allow Morrow to create Meet links and manage events on calendars you own. ${googleWarning}`,
};

export const googlePolicy =
  "https://developers.google.com/terms/api-services-user-data-policy";

export const features = [
  {
    title: "Join from your menu bar",
    text: "See your next Google Meet and how long you have before it starts. Choose a browser or Chrome profile for work or home, then check your account before joining.",
  },
  {
    title: "Find a time that works",
    text: "Check for conflicts across your calendars, compare time zones and send a Google Calendar invitation with a Meet link, all from the menu bar.",
  },
  {
    title: "Keep your regular rooms close",
    text: "Save a meeting link once, give it a name and reopen it whenever you need it. Saved links stay on your Mac.",
  },
];

export const questions = [
  [
    "Which Morrow is this?",
    "This is Morrow for Mac, the Google Meet and Google Calendar menu bar app at meetmorrow.space. It opens calls in your browser. It doesn’t record or transcribe meetings. The public demo uses sample data and the Mac app is in private preview.",
    "morrow-for-mac",
  ],
  [
    "Can I schedule a Google Meet and invite guests from the menu bar?",
    "Yes. In the Mac preview, connect Google directly, choose a calendar you own and turn on Create a Google Meet link. Add guests, confirm invitations and review the event. Google Calendar sends the invitation with the link. You don’t need to copy it.",
    "schedule-from-menu-bar",
  ],
  [
    "Does Morrow work with my calendars?",
    "Yes. Choose calendars from the Calendar app on your Mac or connect Google Calendar directly. You can use multiple Google accounts and choose which calendars appear.",
    "calendars",
  ],
  [
    "Can I create a link without scheduling an event?",
    "Yes. Choose Meetings → Start a call, select the host account and create a Google Meet link. You can share it yourself. This version supports Google Meet only.",
    "video-calls",
  ],
  [
    "Do I need a Morrow account?",
    "No. Your license key unlocks Morrow. Connect Google separately when you want to use Google Calendar or create Meet links.",
    "account",
  ],
  [
    "Can I use my license on two Macs?",
    "Yes. Activate the same key on two Macs at once. To switch computers, open Settings → License on the old Mac and deactivate it before entering your key on the new one.",
    "two-macs",
  ],
  [
    "Will Morrow work offline?",
    "After a successful license check you can use local features for up to 30 days offline. Joining a call, syncing calendars and updating Google events require a connection.",
    "offline",
  ],
  [
    "Can I download Morrow today?",
    product.availability +
      " The interactive preview above uses sample meetings and works without calendar access.",
    "availability",
  ],
];

const publicBuild =
  !process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production";
export const siteOrigin =
  publicBuild && process.env.SITE_URL
    ? new URL(process.env.SITE_URL).origin
    : "";
export const supportEmail = process.env.SUPPORT_EMAIL?.trim() || "";
export const previewSupport =
  "For private testing, reply to your invitation so the team can follow up with you directly.";
