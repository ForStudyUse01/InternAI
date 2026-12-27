"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ExternalLink } from "@/components/ui/external-link";
import {
  fetchJobScoutVault,
  saveJobScoutProfile,
  sendJobScoutMessage,
  selectJobScoutProfile,
  type JobScoutChoices,
  type JobScoutListing,
  type JobScoutProfile,
  type JobScoutVault
} from "@/lib/job-scout";

type StepKey = keyof JobScoutChoices;
type Option = { label: string; value: string };
type Step = { key: StepKey; question: string; multi: boolean; options: Option[]; hint: string };

type Message = { id: number; from: "bot" | "you"; text: string; jobs?: JobScoutListing[]; postsUrl?: string };

const same = (values: string[]): Option[] => values.map((value) => ({ label: value, value }));

const STEPS: Step[] = [
  {
    key: "skills",
    question: "What are your skills? Pick all that fit, or type your own.",
    multi: true,
    options: same(["JavaScript", "Python", "Java", "React", "Node.js", "SQL", "HTML/CSS", "C++", "Excel", "Figma", "Machine Learning", "AWS"]),
    hint: "Type skills, separated by commas"
  },
  {
    key: "roles",
    question: "Which roles do you want? Pick up to five, or skip.",
    multi: true,
    options: same(["Software Engineer", "Frontend Developer", "Backend Developer", "Full Stack Developer", "Data Analyst", "Machine Learning Engineer", "UI/UX Designer", "DevOps Engineer", "QA Tester", "Digital Marketing"]),
    hint: "Type a role, or pick above"
  },
  {
    key: "jobType",
    question: "What kind of job?",
    multi: false,
    options: [
      { label: "Internship", value: "internship" },
      { label: "Full-time", value: "full-time" },
      { label: "Part-time", value: "part-time" },
      { label: "Any", value: "any" }
    ],
    hint: "Pick one above"
  },
  {
    key: "workMode",
    question: "Where do you want to work from?",
    multi: false,
    options: [
      { label: "Remote", value: "remote" },
      { label: "Hybrid", value: "hybrid" },
      { label: "On-site", value: "onsite" },
      { label: "Any", value: "any" }
    ],
    hint: "Pick one above"
  },
  {
    key: "location",
    question: "Which location? Pick one or type a city.",
    multi: false,
    options: [{ label: "Anywhere in India", value: "India" }, ...same(["Bengaluru", "Hyderabad", "Pune", "Mumbai", "Delhi NCR", "Chennai", "Worldwide"])],
    hint: "Type a city or country"
  }
];

const EMPTY: JobScoutChoices = { roles: [], skills: [], jobType: "any", workMode: "any", location: "" };

// While answering setup questions, these still mean "show me the jobs" when a saved search exists.
const WANTS_JOBS = /\b(recent|latest|fresh)\b.*\b(jobs?|openings?|internships?)\b|^\s*cancel\s*$/i;

function summary(profile: JobScoutProfile) {
  const what = profile.roles.length ? profile.roles.join(", ") : profile.skills.join(", ");
  const extra = [profile.jobType, profile.workMode].filter((value) => value !== "any");
  return { what, detail: [...extra, profile.location].filter(Boolean).join(" · ") };
}

// So a resume's "Node" or "ReactJS" does not sit beside the built-in "Node.js" / "React" chip.
const skillKey = (skill: string) => skill.toLowerCase().replace(/\.?js$/, "");

function splitTyped(text: string) {
  return text
    .replace(/^\s*(i (know|have|want( to be)?|am)|my skills are)\s+/i, "")
    .split(/[,;\n]|\band\b/i)
    .map((part) => part.trim())
    .filter(Boolean);
}

export default function LinkedInScraperPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [vault, setVault] = useState<JobScoutVault>({ profiles: [], activeProfileId: null });
  const [resumeSkills, setResumeSkills] = useState<string[]>([]);
  const [stepIndex, setStepIndex] = useState<number | null>(null);
  const [draft, setDraft] = useState<JobScoutChoices>(EMPTY);
  const [picked, setPicked] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState("Opening your memory vault...");
  const nextId = useRef(0);
  const logRef = useRef<HTMLDivElement>(null);

  const step = stepIndex === null ? null : STEPS[stepIndex];
  const active = vault.profiles.find((profile) => profile._id === vault.activeProfileId);

  function say(from: Message["from"], text: string, extra: Partial<Message> = {}) {
    nextId.current += 1;
    const message = { id: nextId.current, from, text, ...extra };
    setMessages((current) => [...current, message]);
  }

  function ask(index: number) {
    setStepIndex(index);
    setPicked([]);
    say("bot", STEPS[index].question);
  }

  function startSetup() {
    setDraft(EMPTY);
    ask(0);
  }

  async function run(label: string, task: () => Promise<void>) {
    setBusy(label);
    try {
      await task();
    } catch (error) {
      say("bot", error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      setBusy("");
    }
  }

  async function send(text: string) {
    await run("Searching LinkedIn...", async () => {
      const reply = await sendJobScoutMessage(text);
      if (reply.intent === "new") {
        startSetup();
        return;
      }
      if (reply.intent === "help") {
        say("bot", reply.reply);
        return;
      }
      const count = reply.jobs.length;
      say(
        "bot",
        count
          ? `${count} job${count === 1 ? "" : "s"} from the last 7 days, closest to your skills first.`
          : 'Nothing posted in the last 7 days for this search. Say "new" to widen it.',
        { jobs: reply.jobs, postsUrl: reply.postsUrl }
      );
    });
  }

  useEffect(() => {
    let cancelled = false;
    fetchJobScoutVault()
      .then(({ resumeSkills: skills, ...saved }) => {
        if (cancelled) return;
        setVault(saved);
        setResumeSkills(skills);
        setBusy("");
        const current = saved.profiles.find((profile) => profile._id === saved.activeProfileId);
        if (current) {
          say("bot", `Welcome back. I still have your search for ${summary(current).what}. Say "recent jobs" or "new".`);
        } else {
          say("bot", "Hi. I find LinkedIn jobs that match your skills. First, a few quick questions.");
          startSetup();
        }
      })
      .catch((error: Error) => {
        if (cancelled) return;
        setBusy("");
        say("bot", error.message);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Follow the chat, except for a job list: show its start, where the closest matches are.
  useEffect(() => {
    const log = logRef.current;
    if (!log) return;
    const latest = !busy && messages[messages.length - 1]?.jobs?.length ? log.lastElementChild : null;
    log.scrollTop = latest ? log.scrollTop + latest.getBoundingClientRect().top - log.getBoundingClientRect().top : log.scrollHeight;
  }, [messages, busy, stepIndex]);

  async function answer(values: string[]) {
    if (stepIndex === null) return;
    const current = STEPS[stepIndex];
    const labels = values.map((value) => current.options.find((option) => option.value === value)?.label || value);
    say("you", labels.join(", ") || "Skip");

    const next: JobScoutChoices = { ...draft, [current.key]: current.multi ? values : values[0] };
    setDraft(next);

    if (stepIndex + 1 < STEPS.length) {
      ask(stepIndex + 1);
      return;
    }

    setStepIndex(null);
    await run("Saving to your memory vault...", async () => {
      setVault(await saveJobScoutProfile(next));
      say("bot", "Saved to your memory vault. Looking for jobs now.");
      await send("recent jobs");
    });
  }

  function submitStep() {
    if (!step) return;
    if (step.key === "skills" && !picked.length) return;
    void answer(picked);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    setInput("");

    if (!step) {
      say("you", text);
      void send(text);
      return;
    }
    if (active && WANTS_JOBS.test(text)) {
      say("you", text);
      setStepIndex(null);
      if (!/^\s*cancel/i.test(text)) void send(text);
      else say("bot", 'Setup cancelled. Your saved search is unchanged. Say "recent jobs".');
      return;
    }
    if (step.multi) {
      void answer([...new Set([...picked, ...splitTyped(text)])]);
      return;
    }
    const match = step.options.find((option) => option.label.toLowerCase() === text.toLowerCase());
    if (match) void answer([match.value]);
    else if (step.key === "location") void answer([text]);
    else say("bot", `Please pick one: ${step.options.map((option) => option.label).join(", ")}.`);
  }

  async function activate(profile: JobScoutProfile) {
    setStepIndex(null);
    await run("Switching...", async () => {
      setVault(await selectJobScoutProfile(profile._id));
      say("bot", `Now using your search for ${summary(profile).what}. Say "recent jobs".`);
    });
  }

  // Skills already on the intern's resume come first, then the common ones not already listed.
  const options =
    step?.key === "skills"
      ? [...same(resumeSkills), ...step.options.filter((option) => !resumeSkills.some((skill) => skillKey(skill) === skillKey(option.value)))]
      : step?.options || [];

  return (
    <div className="dashboard-stack">
      <DashboardPageHeader
        eyebrow="AI assistance"
        title="LinkedIn Scraper"
        subtitle="Tell the bot your skills once. Ask for recent jobs any time."
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <Card interactive={false}>
          <div ref={logRef} role="log" aria-live="polite" aria-label="Chat with the job bot" tabIndex={0} className="max-h-[55vh] min-h-[18rem] space-y-3 overflow-y-auto pr-1">
            {messages.map((message) => (
              <div key={message.id} className={message.from === "you" ? "flex justify-end" : ""}>
                <div
                  className={
                    message.from === "you"
                      ? "max-w-[85%] rounded-lg bg-[var(--ds-primary)] px-3 py-2 text-sm text-[var(--ds-on-primary)]"
                      : "max-w-full text-sm text-[var(--ds-text)]"
                  }
                >
                  <p className="break-words">{message.text}</p>
                  {message.jobs?.length ? (
                    <ul className="mt-2">
                      {message.jobs.map((job) => (
                        <li key={job.id} className="border-t border-[var(--ds-border)] py-2.5">
                          <ExternalLink href={job.url} className="font-medium">
                            {job.title}
                          </ExternalLink>
                          <p className="ds-caption mt-0.5">{[job.company, job.location, job.postedAt].filter(Boolean).join(" · ")}</p>
                          {job.matched.length ? <p className="ds-caption mt-0.5">Matches: {job.matched.join(", ")}</p> : null}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {message.postsUrl ? (
                    <p className="mt-2">
                      <ExternalLink href={message.postsUrl}>See recruiters&apos; hiring posts on LinkedIn</ExternalLink>
                    </p>
                  ) : null}
                </div>
              </div>
            ))}
            {busy ? <p className="ds-caption">{busy}</p> : null}
          </div>

          <div className="mt-4 border-t border-[var(--ds-border)] pt-4">
            {step && !busy ? (
              <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label={step.question}>
                {options.map((option) => {
                  const on = picked.includes(option.value);
                  return (
                    <Button
                      key={option.value}
                      type="button"
                      size="sm"
                      variant={on ? "primary" : "secondary"}
                      aria-pressed={step.multi ? on : undefined}
                      onClick={() => {
                        if (!step.multi) void answer([option.value]);
                        else setPicked(on ? picked.filter((value) => value !== option.value) : [...picked, option.value]);
                      }}
                    >
                      {option.label}
                    </Button>
                  );
                })}
                {step.multi ? (
                  <Button type="button" size="sm" variant="ghost" onClick={submitStep} disabled={step.key === "skills" && !picked.length}>
                    {step.key === "roles" && !picked.length ? "Skip" : "Next"}
                  </Button>
                ) : null}
              </div>
            ) : null}
            {!step && !busy ? (
              <div className="mb-3 flex flex-wrap gap-2">
                <Button type="button" size="sm" variant="secondary" onClick={() => { say("you", "Recent jobs"); void send("recent jobs"); }}>
                  Recent jobs
                </Button>
                <Button type="button" size="sm" variant="secondary" onClick={() => { say("you", "New search"); startSetup(); }}>
                  New search
                </Button>
              </div>
            ) : null}
            <form onSubmit={onSubmit} className="flex gap-2">
              <label htmlFor="job-scout-input" className="sr-only">
                Message the job bot
              </label>
              <input
                id="job-scout-input"
                className="ds-input min-w-0 flex-1"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder={step ? step.hint : 'Try "recent jobs"'}
                maxLength={300}
                autoComplete="off"
              />
              <Button type="submit" disabled={Boolean(busy) || !input.trim()}>
                Send
              </Button>
            </form>
          </div>
        </Card>

        <Card title="Memory vault" subtitle="Every search you set up is kept." interactive={false}>
          {vault.profiles.length ? (
            <ul>
              {vault.profiles.map((profile) => {
                const { what, detail } = summary(profile);
                const current = profile._id === vault.activeProfileId;
                return (
                  <li key={profile._id} className="border-t border-[var(--ds-border)] py-3">
                    <p className="break-words text-sm font-medium text-[var(--ds-text)]">{what}</p>
                    {detail ? <p className="ds-caption mt-0.5">{detail}</p> : null}
                    {current ? (
                      <p className="ds-caption mt-1 text-[var(--ds-accent)]">In use</p>
                    ) : (
                      <Button type="button" size="sm" variant="ghost" className="mt-1 -ml-3" disabled={Boolean(busy)} onClick={() => void activate(profile)}>
                        Use this
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="ds-caption">Nothing saved yet. Answer the bot&apos;s questions to add your first search.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
