import { inline } from "@/components/content/text";
import dailySchedule from "@/content/pages/daily-schedule";
import { pageContent } from "@/lib/server/page-content";

interface ScheduleEntry {
  heading: string;
  /**
   * Optional: the school has not published start, finish or lesson times, and a
   * time printed here would read as a promise. Once the timetable is confirmed,
   * give the blocks a time (a `time` part in src/content/pages/daily-schedule.ts)
   * and the bold line renders itself again.
   */
  time?: string;
  note: string;
}

/**
 * #32e8e02 — the schedule blocks.
 *
 * The saved list was another school's timetable, down to its snack brands and
 * its allergy policy. None of that is true here, and we have not been told how
 * this school arranges its own day, so the blocks now describe nothing and send
 * the question to the school office instead. Their words are editable in the
 * portal (src/content/pages/daily-schedule.ts, section `schedule`).
 */
export default function DailyScheduleList() {
  const { schedule } = pageContent(dailySchedule);
  const entries: ScheduleEntry[] = schedule.entries;
  return (
    <div className="daily__list">
      {entries.map((entry, index) => (
        <div className="daily__item" key={`${entry.heading}-${index}`}>
          <h2>{entry.heading}</h2>
          {entry.time ? (
            <p className="daily__time">
              <strong>{entry.time}</strong>
            </p>
          ) : null}
          <p className="daily__note">{inline(entry.note)}</p>
        </div>
      ))}
    </div>
  );
}
