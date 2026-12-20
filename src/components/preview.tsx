"use client";

import { useState, useRef, useEffect, useSyncExternalStore } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BatteryFull,
  Bell,
  Bookmark,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Coffee,
  ListVideo,
  MonitorPlay,
  Pin,
  Play,
  Search,
  SlidersHorizontal,
  Sun,
  Video,
  Wifi,
  X,
} from "lucide-react";
import { Bloom, Meet } from "./marks";
import { features } from "@/lib/product";
import { readChoice, reportDiscovery, subscribe, track } from "@/lib/analytics";

const meetings = [
  {
    name: "Design sync",
    start: "10:00 AM",
    end: "10:30 AM",
    people: ["Alex", "Sam", "Jo"],
    color: "#7456de",
  },
  {
    name: "Product review",
    start: "11:30 AM",
    end: "12:00 PM",
    people: ["Jo", "Alex"],
    color: "#4084ef",
  },
  {
    name: "Coffee with Jamie",
    start: "1:00 PM",
    end: "1:30 PM",
    people: ["Jamie"],
    color: "#ed964b",
  },
  {
    name: "Team check-in",
    start: "3:30 PM",
    end: "4:00 PM",
    people: ["Sam", "Jamie"],
    color: "#16a27c",
  },
];

const tabs = ["Meetings", "Calendar", "Saved links"];
const icons = [ListVideo, CalendarDays, Bookmark];

function People({ names }: { names: string[] }) {
  return (
    <div className="people" aria-label={names.join(", ")}>
      {names.map((name) => (
        <span key={name} aria-hidden="true">
          {name[0]}
        </span>
      ))}
      {names.length} {names.length === 1 ? "guest" : "guests"}
    </div>
  );
}

function Month({ open }: { open: (n: number) => void }) {
  const [month, setMonth] = useState(5);
  const [date, setDate] = useState(18);
  const start = new Date(Date.UTC(2025, month, 1));
  const count = new Date(Date.UTC(2025, month + 1, 0)).getUTCDate();
  const title = start.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  function change(delta: number) {
    setMonth(month + delta);
    setDate(1);
  }
  return (
    <>
      <div className="datebar">
        {title}
        <button aria-label="Previous month" onClick={() => change(-1)}>
          <ChevronLeft />
        </button>
        <button aria-label="Next month" onClick={() => change(1)}>
          <ChevronRight />
        </button>
      </div>
      <div className="month">
        {"SMTWTFS".split("").map((d, i) => (
          <b key={i}>{d}</b>
        ))}
        {Array.from({ length: count }, (_, i) => (
          <button
            aria-label={title + " day " + (i + 1)}
            key={i}
            style={{
              gridColumnStart: i === 0 ? start.getUTCDay() + 1 : undefined,
            }}
            aria-pressed={date === i + 1}
            onClick={() => setDate(i + 1)}
          >
            {i + 1}
          </button>
        ))}
      </div>
      {month === 5 && date === 18 ? (
        <Agenda index={0} onClick={() => open(0)} />
      ) : (
        <p className="empty">No meetings on this day</p>
      )}
    </>
  );
}

function Agenda({ index, onClick }: { index: number; onClick: () => void }) {
  const item = meetings[index];
  return (
    <button className="event" onClick={onClick}>
      <time>{item.start}</time>
      <span style={{ borderColor: item.color }}>{item.name}</span>
      {index === 2 ? <Coffee size={15} color="#af6c36" /> : <Meet size={15} />}
    </button>
  );
}

function DiscoveryQuestion({ close }: { close: (sent: boolean) => void }) {
  const [answer, setAnswer] = useState("");
  const field = useRef<HTMLInputElement>(null);
  function send() {
    if (reportDiscovery(answer)) close(true);
    else field.current?.focus();
  }
  return (
    <div className="discovery" role="group" aria-label="Optional feedback">
      <label>
        How did you first hear about us?
        <input
          ref={field}
          autoComplete="off"
          spellCheck={false}
          maxLength={160}
          value={answer}
          onChange={(event) => setAnswer(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing) send();
          }}
        />
      </label>
      <p>
        Optional. Only the source category is sent to Google Analytics. Your
        words stay here.
      </p>
      <div>
        <button onClick={() => close(false)}>Skip</button>
        <button
          className="smallAction"
          disabled={!answer.trim()}
          onClick={send}
        >
          Send answer
        </button>
      </div>
    </div>
  );
}

function Popover({
  initial = 0,
  step,
}: {
  initial?: number;
  step?: (n: number) => void;
}) {
  const [visible, setVisible] = useState(true);
  const [tab, setTab] = useState(initial);
  const [meeting, setMeeting] = useState<number | null>(null);
  const [settings, setSettings] = useState(false);
  const [pinned, setPinned] = useState(false);
  const desktop = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = desktop.current;
    if (pinned || !visible || !node) return;
    const dismiss = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !node.closest("dialog")) {
        setVisible(false);
        node.querySelector<HTMLButtonElement>(".statusitem")?.focus();
      }
    };
    node.addEventListener("keydown", dismiss);
    return () => node.removeEventListener("keydown", dismiss);
  }, [pinned, visible]);
  const [alerts, setAlerts] = useState(true);
  const [privateMode, setPrivateMode] = useState(false);
  const [joined, setJoined] = useState(false);
  const [feedback, setFeedback] = useState<
    "idle" | "open" | "skipped" | "sent"
  >("idle");
  const consent = useSyncExternalStore(subscribe, readChoice, () => null);
  const asking = joined && feedback === "open" && consent === "allowed";
  const current = meetings[meeting ?? 0];
  function select(n: number) {
    setTab(n);
    setSettings(false);
    setMeeting(null);
    setJoined(false);
    if (step && initial !== n) step(n);
  }
  function detail(n: number) {
    setJoined(false);
    setMeeting(n);
  }
  function join() {
    setMeeting(meeting ?? 0);
    setJoined(true);
    if (!step && track("demo_complete") && feedback === "idle")
      setFeedback("open");
  }
  return (
    <div
      className="desktop"
      ref={desktop}
      role="group"
      aria-label="Interactive Morrow preview with sample meetings"
    >
      <div className="macbar">
        <div className="system">
          <Sun />
          <span />
          <BatteryFull />
          <Wifi />
        </div>
        <button
          className="statusitem"
          aria-label={
            (privateMode ? "Meeting" : "Design sync") +
            " in 8m, toggle Morrow preview"
          }
          aria-expanded={visible}
          onClick={() => setVisible(!visible)}
        >
          <Bloom size={17} />
          {privateMode ? "Meeting" : "Design sync"} <span>in 8m</span>
        </button>
        <div className="system right">
          <Search />
          <SlidersHorizontal />
          <b>Wed 9:52 AM</b>
        </div>
      </div>
      {visible ? (
        <div className="panel">
          <div className="tools">
            <strong>
              <Bloom size={20} />
              Morrow
            </strong>
            <button
              title="Pin to keep open when you press Escape"
              aria-label={pinned ? "Unpin preview" : "Pin preview"}
              aria-pressed={pinned}
              onClick={() => setPinned(!pinned)}
            >
              <Pin />
            </button>
            <button
              aria-label="Preview preferences"
              aria-pressed={settings}
              onClick={() => {
                setSettings(!settings);
                setMeeting(null);
              }}
            >
              <SlidersHorizontal />
            </button>
            <button
              aria-label="Close preview"
              onClick={() => setVisible(false)}
            >
              <X />
            </button>
          </div>
          <div className="tabs">
            {tabs.map((name, i) => {
              const Icon = icons[i];
              return (
                <button
                  key={name}
                  aria-pressed={!settings && tab === i}
                  onClick={() => select(i)}
                >
                  <Icon />
                  {name}
                </button>
              );
            })}
          </div>
          <div
            key={
              settings
                ? "settings"
                : meeting !== null
                  ? "meeting" + meeting
                  : tab
            }
            className="previewContent"
          >
            {settings ? (
              <>
                <div className="datebar">Preferences</div>
                <button
                  className="pref"
                  onClick={() => setPrivateMode(!privateMode)}
                  aria-pressed={privateMode}
                >
                  <MonitorPlay /> Hide menu bar title{" "}
                  <span>{privateMode ? "On" : "Off"}</span>
                </button>
                <button
                  className="pref"
                  onClick={() => setAlerts(!alerts)}
                  aria-pressed={alerts}
                >
                  <Bell /> Meeting reminders{" "}
                  <span>{alerts ? "On" : "Off"}</span>
                </button>
                <p className="hint">
                  Only this preview changes. Morrow won’t request access to your
                  Mac here.
                </p>
                <button className="smallAction" onClick={() => select(tab)}>
                  Done
                </button>
              </>
            ) : meeting !== null ? (
              <>
                <button className="back" onClick={() => select(tab)}>
                  <ArrowLeft size={15} /> Back to {tabs[tab].toLowerCase()}
                </button>
                <div className={asking ? "next detail compact" : "next detail"}>
                  <div className="eyeline">
                    <Meet /> Google Meet
                  </div>
                  <h3>{current.name}</h3>
                  <p>
                    {current.start} – {current.end}
                  </p>
                  {!asking && <People names={current.people} />}
                  <button
                    className="smallAction"
                    onClick={join}
                    disabled={joined}
                  >
                    {joined ? (
                      <>
                        <Check /> Preview complete
                      </>
                    ) : (
                      <>
                        <Video /> Join meeting
                      </>
                    )}
                  </button>
                </div>
                {asking ? (
                  <DiscoveryQuestion
                    close={(sent) => setFeedback(sent ? "sent" : "skipped")}
                  />
                ) : (
                  <p className="hint" role="status">
                    {joined && feedback === "sent" && consent === "allowed"
                      ? "Thanks for your feedback."
                      : joined
                        ? "In Morrow, your chosen browser would now open Google Meet. This sample stays on the page."
                        : "Sample meeting. No call will be placed."}
                  </p>
                )}
              </>
            ) : tab === 1 ? (
              <Month open={detail} />
            ) : tab === 2 ? (
              <>
                <div className="datebar">Saved links</div>
                {[3, 0, 1].map((i) => (
                  <button className="room" key={i} onClick={() => detail(i)}>
                    <Meet size={20} />
                    {meetings[i].name}
                    <ArrowUpRight />
                  </button>
                ))}
                <p className="hint">
                  Open a saved room even when it’s off your calendar.
                </p>
              </>
            ) : (
              <>
                <div className="datebar">
                  Wednesday, June 18 <span>Today</span>
                </div>
                <div className="next">
                  <div className="eyeline">
                    <i /> UP NEXT{" "}
                    <span>
                      <Clock3 size={13} /> In 8 minutes
                    </span>
                  </div>
                  <h3>Design sync</h3>
                  <p>
                    10:00 – 10:30 AM <span>·</span> <Meet size={15} /> Google
                    Meet
                  </p>
                  <People names={current.people} />
                  <div className="actionRow">
                    <button className="smallAction" onClick={join}>
                      <ArrowUpRight /> Join meeting
                    </button>
                    <button onClick={() => detail(0)}>Details</button>
                  </div>
                </div>
                <div className="later">Later today</div>
                {[1, 2, 3].map((i) => (
                  <Agenda key={i} index={i} onClick={() => detail(i)} />
                ))}
              </>
            )}
          </div>
        </div>
      ) : (
        <button className="reopen" onClick={() => setVisible(true)}>
          <Bloom size={19} /> Open Morrow
        </button>
      )}
    </div>
  );
}

export function Demo() {
  return <Popover />;
}

export function Walkthrough() {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      if (step === 2) setPlaying(false);
      else setStep(step + 1);
    }, 5200);
    return () => clearTimeout(timer);
  }, [step, playing]);
  function pick(n: number) {
    setPlaying(false);
    setStep(n);
  }
  return (
    <>
      <button
        className="button watch"
        onClick={() => {
          setOpen(true);
          setStep(0);
          ref.current?.showModal();
          setPlaying(
            !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          );
        }}
      >
        <span>
          <Play size={12} fill="currentColor" />
        </span>
        See it in action
      </button>
      <dialog
        className="tour"
        ref={ref}
        onClose={() => {
          setOpen(false);
          setPlaying(false);
        }}
        aria-label="See Morrow in action"
      >
        <button
          className="dismiss"
          aria-label="Close tour"
          onClick={() => ref.current?.close()}
        >
          <X />
        </button>
        <div className="tourText">
          <div className="kicker">Morrow for Mac · {step + 1} / 3</div>
          <h2>{features[step].title}</h2>
          <p>{features[step].text}</p>
          <div className="tourNav">
            <button
              aria-label="Previous step"
              onClick={() => pick((step + 2) % 3)}
            >
              <ArrowLeft />
            </button>
            <button
              onClick={() => {
                if (!playing && step === 2) setStep(0);
                setPlaying(!playing);
              }}
            >
              {playing ? "Pause" : step === 2 ? "Replay" : "Play"}
            </button>
            <button aria-label="Next step" onClick={() => pick((step + 1) % 3)}>
              <ArrowRight />
            </button>
          </div>
        </div>
        <div
          className="tourPreview"
          onPointerDown={() => setPlaying(false)}
          onFocus={() => setPlaying(false)}
        >
          {open && <Popover key={step} initial={step} step={pick} />}
        </div>
      </dialog>
    </>
  );
}
