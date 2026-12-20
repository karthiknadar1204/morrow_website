"use client";

import { useState } from "react";
import { CircleCheck, Clock3, TriangleAlert } from "lucide-react";
import styles from "./conflict-example.module.css";

const dates = [
  { label: "Jan 15", start: "2027-01-15T09:00:00-05:00" },
  { label: "Jul 15", start: "2027-07-15T09:00:00-04:00" },
];
const slots = [0, 45, 60, 75];
const newYork = clock("America/New_York");
const kolkata = clock("Asia/Kolkata");

function clock(timeZone: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
}

export function ConflictExample() {
  const [day, setDay] = useState(dates[0]);
  const [offset, setOffset] = useState(0);
  const at = (minutes: number) => Date.parse(day.start) + minutes * 60_000;
  const range = (format: Intl.DateTimeFormat) =>
    format.format(at(offset)) + "–" + format.format(at(offset + 30));
  const conflict = offset === 0;
  return (
    <figure className={styles.example} aria-label="Sample calendar conflict">
      <div className={styles.header}>
        <div>
          <span className={styles.eyebrow}>Sample calendars · 2027</span>
          <strong>Design review</strong>
        </div>
        <div className={styles.dates} role="group" aria-label="Example date">
          {dates.map((option) => (
            <button
              key={option.start}
              aria-pressed={day === option}
              onClick={() => setDay(option)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.timeline} aria-hidden="true">
        <div className={styles.scale}>
          <span>09:00</span>
          <span>10:00</span>
          <span>11:00</span>
        </div>
        <div className={styles.track}>
          Work
          <div className={styles.ticks}>
            <span
              className={styles.work}
              style={{ left: (offset / 120) * 100 + "%" }}
            />
          </div>
        </div>
        <div className={styles.track}>
          Personal
          <div className={styles.ticks}>
            <span className={styles.busy} />
          </div>
        </div>
      </div>
      <div className={styles.caption}>
        Choose a New York start time · 30 min
      </div>
      <div
        className={styles.times}
        role="group"
        aria-label="New York start time"
      >
        {slots.map((slot) => (
          <button
            key={slot}
            aria-pressed={slot === offset}
            onClick={() => setOffset(slot)}
          >
            {newYork.format(at(slot))}
          </button>
        ))}
      </div>
      <div role="status" aria-atomic="true">
        <div className={styles.zones}>
          <span>
            New York <b>{range(newYork)}</b>
          </span>
          <Clock3 size={16} aria-hidden="true" />
          <span>
            Kolkata <b>{range(kolkata)}</b>
          </span>
        </div>
        <div className={conflict ? styles.warning : styles.clear}>
          {conflict ? (
            <TriangleAlert size={17} aria-hidden="true" />
          ) : (
            <CircleCheck size={17} aria-hidden="true" />
          )}
          {conflict
            ? "15 min overlap with Personal · 09:15–09:45"
            : "No overlap on Work or Personal. Guest availability unknown."}
        </div>
      </div>
      <figcaption>
        Illustration only. No calendar access or invitations.
      </figcaption>
    </figure>
  );
}
