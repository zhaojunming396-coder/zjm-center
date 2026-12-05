"use client";

import { useEffect, useRef, useState } from "react";
import {
  buildWarmupSets,
  calculateEpley1RM,
  EXERCISE_MAP,
  type FitnessExercise,
} from "@/data/fitness-exercises";
import { drawWorkoutPoster, type WorkoutPosterData } from "@/lib/fitness-poster";
import styles from "./fitness-sandbox.module.css";

type DayPlan = {
  id: string;
  nameZh: string;
  durationMin: number;
  exerciseIds: string[];
};

const PLANS: DayPlan[] = [
  {
    id: "day_1_upper_a",
    nameZh: "上肢 A：胸背主导",
    durationMin: 75,
    exerciseIds: ["db_bench_press", "lat_pulldown", "seated_cable_row"],
  },
  {
    id: "day_2_lower_a",
    nameZh: "下肢 A：股四头主导",
    durationMin: 75,
    exerciseIds: ["back_squat", "leg_press", "leg_extension"],
  },
];

type SetEntry = {
  setIndex: number;
  weight: string;
  reps: string;
  rir: string;
  completed: boolean;
  isPr: boolean;
};

type ExerciseLog = {
  exerciseId: string;
  sets: SetEntry[];
};

function createInitialLogs(plan: DayPlan): ExerciseLog[] {
  return plan.exerciseIds.map((id) => {
    const ex = EXERCISE_MAP.get(id)!;
    return {
      exerciseId: id,
      sets: [
        {
          setIndex: 1,
          weight: String(ex.defaultWeight),
          reps: String(ex.defaultReps),
          rir: "2",
          completed: true,
          isPr: false,
        },
        {
          setIndex: 2,
          weight: String(Number((ex.defaultWeight + ex.weightStep).toFixed(1))),
          reps: String(ex.defaultReps),
          rir: "1",
          completed: false,
          isPr: false,
        },
        {
          setIndex: 3,
          weight: "",
          reps: "",
          rir: "",
          completed: false,
          isPr: false,
        },
      ],
    };
  });
}

function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = String(Math.floor(s / 60)).padStart(2, "0");
  const rem = String(s % 60).padStart(2, "0");
  return `${m}:${rem}`;
}

const WEIGHT_TREND = [
  { date: "11/24", weight: "65.8", pct: 86 },
  { date: "11/27", weight: "65.6", pct: 76 },
  { date: "11/30", weight: "65.5", pct: 68 },
  { date: "12/02", weight: "65.4", pct: 58 },
  { date: "12/03", weight: "65.3", pct: 48 },
  { date: "12/05", weight: "65.2", pct: 40 },
];

type SandboxView = "today" | "record" | "done" | "analytics" | "me";

function SandboxTabBar({
  active,
  onSelect,
}: {
  active: "today" | "record" | "analytics" | "me";
  onSelect: (tab: "today" | "record" | "analytics" | "me") => void;
}) {
  return (
    <nav className={styles.tabBar} aria-label="小程序底部导航">
      <button
        type="button"
        className={`${styles.tabBtn} ${active === "today" ? styles.tabBtnActive : ""}`}
        aria-current={active === "today" ? "page" : undefined}
        onClick={() => onSelect("today")}
      >
        <svg className={styles.tabIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <line x1="7" y1="12" x2="17" y2="12" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
          <rect x="5" y="7.5" width="2.5" height="9" rx="1" fill="currentColor" />
          <rect x="16.5" y="7.5" width="2.5" height="9" rx="1" fill="currentColor" />
          <rect x="2.5" y="9.5" width="1.8" height="5" rx="0.8" fill="currentColor" />
          <rect x="19.7" y="9.5" width="1.8" height="5" rx="0.8" fill="currentColor" />
        </svg>
        <span>今日</span>
      </button>
      <button
        type="button"
        className={`${styles.tabBtn} ${active === "record" ? styles.tabBtnActive : ""}`}
        aria-current={active === "record" ? "page" : undefined}
        onClick={() => onSelect("record")}
      >
        <svg className={styles.tabIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="5" y="4" width="14" height="16" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
          <line x1="8.5" y1="8.5" x2="15.5" y2="8.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <line x1="8.5" y1="12" x2="15.5" y2="12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <line x1="8.5" y1="15.5" x2="13.5" y2="15.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
        <span>记录</span>
      </button>
      <button
        type="button"
        className={`${styles.tabBtn} ${active === "analytics" ? styles.tabBtnActive : ""}`}
        aria-current={active === "analytics" ? "page" : undefined}
        onClick={() => onSelect("analytics")}
      >
        <svg className={styles.tabIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="5.5" y="13.5" width="3.2" height="5.5" rx="1" fill="currentColor" />
          <rect x="10.4" y="9.5" width="3.2" height="9.5" rx="1" fill="currentColor" />
          <rect x="15.3" y="5.5" width="3.2" height="13.5" rx="1" fill="currentColor" />
        </svg>
        <span>分析</span>
      </button>
      <button
        type="button"
        className={`${styles.tabBtn} ${active === "me" ? styles.tabBtnActive : ""}`}
        aria-current={active === "me" ? "page" : undefined}
        onClick={() => onSelect("me")}
      >
        <svg className={styles.tabIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="8.5" r="3.4" stroke="currentColor" strokeWidth="1.8" />
          <path d="M5.5 19.5c.8-3.2 3.3-4.8 6.5-4.8s5.7 1.6 6.5 4.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        <span>我的</span>
      </button>
    </nav>
  );
}

export function FitnessSandbox() {
  const [planIndex, setPlanIndex] = useState<number>(0);
  const [view, setView] = useState<SandboxView>("today");
  const [themeDark, setThemeDark] = useState<boolean>(false);
  const [logs, setLogs] = useState<ExerciseLog[]>(() => createInitialLogs(PLANS[0]));
  const [activeExIdx, setActiveExIdx] = useState<number>(1);
  const [guideExerciseId, setGuideExerciseId] = useState<string | null>(null);
  const [posterOpen, setPosterOpen] = useState<boolean>(false);

  const [elapsedSeconds, setElapsedSeconds] = useState<number>(1122); // 18:42
  const [restRemaining, setRestRemaining] = useState<number>(0);
  const [restTotal, setRestTotal] = useState<number>(90);
  const [prFlash, setPrFlash] = useState<string | null>(null);

  // Guided interaction progress milestones
  const [didStart, setDidStart] = useState<boolean>(false);
  const [didGuide, setDidGuide] = useState<boolean>(false);
  const [didLogPr, setDidLogPr] = useState<boolean>(false);
  const [didPoster, setDidPoster] = useState<boolean>(false);

  const posterCanvasRef = useRef<HTMLCanvasElement>(null);

  const currentPlan = PLANS[planIndex];
  const currentLog = logs[activeExIdx] ?? logs[0];
  const currentEx: FitnessExercise = EXERCISE_MAP.get(currentLog.exerciseId)!;
  const guideEx = guideExerciseId ? EXERCISE_MAP.get(guideExerciseId) ?? null : null;

  // Live session elapsed clock & rest countdown
  useEffect(() => {
    if (view !== "record") return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
      setRestRemaining((r) => (r > 0 ? r - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [view]);

  // Compute summary stats from completed sets
  let completedSetCount = 0;
  let totalSetCount = 0;
  let totalVolume = 0;
  let bestE1rm = 0;
  const prIds: string[] = [];

  for (const log of logs) {
    let hasPr = false;
    for (const s of log.sets) {
      totalSetCount += 1;
      if (s.completed) {
        completedSetCount += 1;
        const w = Number(s.weight) || 0;
        const r = Number(s.reps) || 0;
        const rirVal = Number(s.rir || "1") || 0;
        totalVolume += w * r;
        const est = calculateEpley1RM(w, r, rirVal) ?? 0;
        if (est > bestE1rm) bestE1rm = est;
        if (s.isPr) hasPr = true;
      }
    }
    if (hasPr) prIds.push(log.exerciseId);
  }

  const posterData: WorkoutPosterData = {
    date: "2026-12-05",
    dayName: currentPlan.nameZh,
    completedSetCount,
    totalSetCount,
    durationMinutes: Math.max(1, Math.round(elapsedSeconds / 60)),
    totalVolume: Math.round(totalVolume),
    notes: "网页交互沙盒实时生成的训练战报",
    exercises: logs
      .map((log) => {
        const doneSets = log.sets.filter((s) => s.completed);
        if (!doneSets.length) return null;
        const maxW = doneSets.reduce((m, s) => Math.max(m, Number(s.weight) || 0), 0);
        const ex = EXERCISE_MAP.get(log.exerciseId)!;
        return {
          exerciseId: log.exerciseId,
          name: ex.nameZh,
          bestLine: `${maxW} kg · ${doneSets.length} 组`,
          isPr: doneSets.some((s) => s.isPr),
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null),
  };

  useEffect(() => {
    if (!posterOpen) return;
    const canvas = posterCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    drawWorkoutPoster(ctx, 750, 1080, posterData);
  });

  const handlePlanChange = (nextIdx: number) => {
    setPlanIndex(nextIdx);
    setLogs(createInitialLogs(PLANS[nextIdx]));
    setActiveExIdx(0);
    setRestRemaining(0);
    setPrFlash(null);
  };

  const handleStart = () => {
    setDidStart(true);
    setView("record");
  };

  const handleSelectTab = (tab: "today" | "record" | "analytics" | "me") => {
    if (tab === "record") {
      setDidStart(true);
    }
    setView(tab);
  };

  const handleReset = () => {
    setLogs(createInitialLogs(PLANS[planIndex]));
    setActiveExIdx(1);
    setGuideExerciseId(null);
    setPosterOpen(false);
    setRestRemaining(0);
    setPrFlash(null);
    setElapsedSeconds(1122);
    setView("today");
    setDidStart(false);
    setDidGuide(false);
    setDidLogPr(false);
    setDidPoster(false);
  };

  const handleOpenGuide = (exerciseId: string) => {
    setDidGuide(true);
    setGuideExerciseId(exerciseId);
  };

  const updateSetField = (setIndex: number, field: "weight" | "reps" | "rir", val: string) => {
    setLogs((prev) =>
      prev.map((log, idx) =>
        idx !== activeExIdx
          ? log
          : {
              ...log,
              sets: log.sets.map((s) => (s.setIndex === setIndex ? { ...s, [field]: val } : s)),
            },
      ),
    );
  };

  const handlePrefillNext = (setIndex: number, w: number, r: number) => {
    setLogs((prev) =>
      prev.map((log, idx) =>
        idx !== activeExIdx
          ? log
          : {
              ...log,
              sets: log.sets.map((s) =>
                s.setIndex === setIndex
                  ? { ...s, weight: String(w), reps: String(r), rir: s.rir || "2" }
                  : s,
              ),
            },
      ),
    );
  };

  const handleStepWeight = (setIndex: number, delta: number) => {
    setLogs((prev) =>
      prev.map((log, idx) => {
        if (idx !== activeExIdx) return log;
        return {
          ...log,
          sets: log.sets.map((s) => {
            if (s.setIndex !== setIndex) return s;
            const cur = Number(s.weight) || currentEx.defaultWeight;
            const next = Math.max(2.5, Number((cur + delta).toFixed(1)));
            return { ...s, weight: String(next) };
          }),
        };
      }),
    );
  };

  const handleToggleSet = (setIndex: number) => {
    const targetLog = logs[activeExIdx];
    const existingSet = targetLog?.sets.find((s) => s.setIndex === setIndex);
    if (!existingSet) return;

    const willComplete = !existingSet.completed;
    let nextWeight = Number(existingSet.weight);
    if (!Number.isFinite(nextWeight) || nextWeight <= 0) {
      nextWeight = currentEx.defaultWeight;
    }
    let nextReps = Number(existingSet.reps);
    if (!Number.isFinite(nextReps) || nextReps <= 0) {
      nextReps = currentEx.defaultReps;
    }
    const nextRir = existingSet.rir !== "" ? Number(existingSet.rir) : 1;
    const safeRir = Number.isFinite(nextRir) ? nextRir : 1;
    const e1rm = calculateEpley1RM(nextWeight, nextReps, safeRir) ?? 0;
    const isPr =
      willComplete &&
      (nextWeight > currentEx.benchmarkWeight || e1rm > currentEx.benchmarkE1rm);

    setLogs((prev) =>
      prev.map((log, idx) =>
        idx !== activeExIdx
          ? log
          : {
              ...log,
              sets: log.sets.map((s) =>
                s.setIndex !== setIndex
                  ? s
                  : willComplete
                    ? {
                        ...s,
                        weight: String(nextWeight),
                        reps: String(nextReps),
                        rir: s.rir !== "" ? s.rir : String(safeRir),
                        completed: true,
                        isPr,
                      }
                    : { ...s, completed: false, isPr: false },
              ),
            },
      ),
    );

    if (willComplete) {
      setDidLogPr(true);
      setRestTotal(currentEx.restSeconds);
      setRestRemaining(currentEx.restSeconds);
      if (isPr) {
        setPrFlash(`${currentEx.nameZh} ${nextWeight} kg × ${nextReps} · 估算 1RM ${e1rm} kg`);
      }
    }
  };

  const handleAddSet = () => {
    setLogs((prev) =>
      prev.map((log, idx) => {
        if (idx !== activeExIdx) return log;
        const last = log.sets[log.sets.length - 1];
        return {
          ...log,
          sets: [
            ...log.sets,
            {
              setIndex: log.sets.length + 1,
              weight: last?.weight || String(currentEx.defaultWeight),
              reps: last?.reps || String(currentEx.defaultReps),
              rir: last?.rir || "2",
              completed: false,
              isPr: false,
            },
          ],
        };
      }),
    );
  };

  const handleOpenPoster = () => {
    setDidPoster(true);
    setPosterOpen(true);
  };

  const handleDownloadPoster = () => {
    const canvas = posterCanvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = `fitness-ai-poster-${currentPlan.id}.png`;
    link.href = url;
    link.click();
  };

  // Next uncompleted set helper
  const nextPendingSet = currentLog.sets.find((s) => !s.completed) ?? null;
  const activeWorkingWeight = Number(currentLog.sets[1]?.weight || currentLog.sets[0]?.weight) || currentEx.defaultWeight;
  const warmups = buildWarmupSets(activeWorkingWeight, currentEx.weightStep);
  const currentExDoneCount = currentLog.sets.filter((s) => s.completed).length;

  return (
    <div className={styles.sandbox}>
      <div className={styles.left}>
        <p className={styles.eyebrow}>INTERACTIVE SANDBOX · LIVE LOGIC</p>
        <h3 className={styles.heading}>Try a real workout set</h3>
        <p className={styles.lead}>
          Not a static mockup — this live sandbox runs Fitness AI&apos;s real Epley 1RM detection,
          warm-up weight calculator, rest timer and Canvas 2D poster generator right inside the browser.
        </p>

        <ol className={styles.checklist}>
          <li className={`${styles.checkItem} ${didStart ? styles.checkItemDone : ""}`}>
            <span className={styles.checkIndex}>{didStart ? "✓" : "01"}</span>
            <div>
              <strong>Start a session</strong>
              <span className={styles.checkMeta}>Tap「开始训练」on the Today card</span>
            </div>
          </li>
          <li className={`${styles.checkItem} ${didGuide ? styles.checkItemDone : ""}`}>
            <span className={styles.checkIndex}>{didGuide ? "✓" : "02"}</span>
            <div>
              <strong>Inspect a 3D form guide</strong>
              <span className={styles.checkMeta}>Tap「▶ 演示与要点」to open exercise GIF &amp; cues</span>
            </div>
          </li>
          <li className={`${styles.checkItem} ${didLogPr ? styles.checkItemDone : ""}`}>
            <span className={styles.checkIndex}>{didLogPr ? "✓" : "03"}</span>
            <div>
              <strong>Log a set &amp; trigger NEW PR</strong>
              <span className={styles.checkMeta}>Adjust weight and check「✓」to trigger PR + rest timer</span>
            </div>
          </li>
          <li className={`${styles.checkItem} ${didPoster ? styles.checkItemDone : ""}`}>
            <span className={styles.checkIndex}>{didPoster ? "✓" : "04"}</span>
            <div>
              <strong>Generate Canvas poster</strong>
              <span className={styles.checkMeta}>Save workout and export a real PNG training card</span>
            </div>
          </li>
        </ol>

        <div className={styles.toolbar}>
          <div className={styles.themeSwitch} role="group" aria-label="Mini Program theme">
            <button
              type="button"
              className={`${styles.themeOpt} ${!themeDark ? styles.themeOptActive : ""}`}
              aria-pressed={!themeDark}
              onClick={() => setThemeDark(false)}
            >
              浅色日常
            </button>
            <button
              type="button"
              className={`${styles.themeOpt} ${themeDark ? styles.themeOptActive : ""}`}
              aria-pressed={themeDark}
              onClick={() => setThemeDark(true)}
            >
              墨绿暗夜
            </button>
          </div>
          <button type="button" className={styles.resetBtn} onClick={handleReset}>
            重置试玩 ↺
          </button>
        </div>
      </div>

      <div className={styles.phoneWrap}>
        <div className={styles.phone}>
          <div className={styles.bezel}>
            <div className={styles.screen}>
              <div className={`${styles.canvas375} ${themeDark ? styles.themeDark : ""}`}>
                {/* Authentic Top Chrome */}
                <header className={styles.wxChrome}>
                  <div className={styles.statusBar}>
                    <span className={styles.num}>14:57</span>
                    <span className={styles.dynamicIsland} aria-hidden="true" />
                    <div className={styles.statusIcons} aria-hidden="true">
                      <svg width="15" height="10" viewBox="0 0 15 10" fill="currentColor">
                        <rect x="0" y="6" width="2.4" height="4" rx="0.6" />
                        <rect x="4" y="4.2" width="2.4" height="5.8" rx="0.6" />
                        <rect x="8" y="2.2" width="2.4" height="7.8" rx="0.6" />
                        <rect x="12" y="0" width="2.4" height="10" rx="0.6" />
                      </svg>
                      <svg width="21" height="10" viewBox="0 0 21 10" fill="none">
                        <rect x="0.6" y="0.6" width="17.5" height="8.8" rx="2.2" stroke="currentColor" strokeOpacity="0.45" />
                        <rect x="2.2" y="2.2" width="14.3" height="5.6" rx="1" fill="currentColor" />
                      </svg>
                    </div>
                  </div>
                  <div className={styles.navBar}>
                    <div>
                      {view !== "today" ? (
                        <button
                          type="button"
                          className={styles.navBackBtn}
                          aria-label="返回今日训练"
                          onClick={() => setView("today")}
                        >
                          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                            <path
                              d="M12.5 4.5L7 10l5.5 5.5"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </button>
                      ) : null}
                    </div>
                    <span className={styles.navTitle}>
                      {view === "today"
                        ? "今日训练"
                        : view === "analytics"
                          ? "数据分析"
                          : view === "me"
                            ? "我的"
                            : "训练记录"}
                    </span>
                    <div className={styles.wxCapsule} aria-hidden="true">
                      <svg width="18" height="6" viewBox="0 0 18 6" fill="currentColor">
                        <circle cx="2.5" cy="3" r="1.4" />
                        <circle cx="9" cy="3" r="2" />
                        <circle cx="15.5" cy="3" r="1.4" />
                      </svg>
                      <span className={styles.wxDivider} />
                      <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                        <circle cx="7.5" cy="7.5" r="5.6" stroke="currentColor" strokeWidth="1.4" />
                        <circle cx="7.5" cy="7.5" r="2.2" fill="currentColor" />
                      </svg>
                    </div>
                  </div>
                </header>

                {/* VIEW 1: TODAY */}
                {view === "today" ? (
                  <>
                    <div className={styles.page}>
                      <div className={styles.eyebrowMini}>12月5日 周六 · LIVE SANDBOX</div>
                      <div className={styles.titleMini}>今天练什么</div>

                      <div className={`${styles.card} ${styles.hero}`}>
                        <div className={styles.row}>
                          <span className={`${styles.pill} ${styles.pillHero}`}>按计划推荐</span>
                          <select
                            className={styles.daySelect}
                            aria-label="切换训练日"
                            value={planIndex}
                            onChange={(e) => handlePlanChange(Number(e.target.value))}
                          >
                            {PLANS.map((p, idx) => (
                              <option key={p.id} value={idx} style={{ color: "#111" }}>
                                切换：{p.nameZh}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className={styles.heroName}>{currentPlan.nameZh}</div>
                        <div className={`${styles.heroMuted} ${styles.num}`}>
                          约 {currentPlan.durationMin} 分钟 · {currentPlan.exerciseIds.length} 个主要动作
                        </div>
                        <button
                          type="button"
                          className={`${styles.btn} ${styles.btnPrimary}`}
                          style={{ marginTop: 17 }}
                          onClick={handleStart}
                        >
                          开始训练
                        </button>
                      </div>

                      <div className={`${styles.grid} ${styles.gap}`}>
                        <div className={styles.statCard}>
                          <div className={styles.muted}>本次已完成</div>
                          <div className={`${styles.stat} ${styles.num}`}>
                            {completedSetCount}
                            <span className={styles.statUnit}>/{totalSetCount} 组</span>
                          </div>
                        </div>
                        <div className={styles.statCard}>
                          <div className={styles.muted}>实时总容量</div>
                          <div className={`${styles.stat} ${styles.num}`}>
                            {Math.round(totalVolume)}
                            <span className={styles.statUnit}>kg</span>
                          </div>
                        </div>
                      </div>

                      <div className={styles.sectionTitle}>本次包含动作（点击开始体验）</div>
                      <div className={styles.card}>
                        {currentPlan.exerciseIds.map((id) => {
                          const ex = EXERCISE_MAP.get(id)!;
                          return (
                            <div key={id} className={styles.line}>
                              <div className={styles.row}>
                                <span className={styles.h3}>{ex.nameZh}</span>
                                <span className={`${styles.pill} ${styles.num}`}>
                                  {ex.defaultWeight} kg × {ex.targetReps}
                                </span>
                              </div>
                              <div className={styles.recReason}>{ex.primaryMuscles} · {ex.tempo} 节奏</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    <SandboxTabBar active="today" onSelect={handleSelectTab} />
                  </>
                ) : null}

                {/* VIEW 2: ACTIVE RECORD */}
                {view === "record" ? (
                  <>
                    <div className={`${styles.page} ${styles.pageHasDock}`}>
                      <div className={styles.row}>
                        <div className={styles.h2}>{currentPlan.nameZh}</div>
                        <div className={styles.rowStart}>
                          <span className={`${styles.elapsedChip} ${styles.num}`}>
                            ⏱ {formatClock(elapsedSeconds)}
                          </span>
                          <span className={`${styles.muted} ${styles.num}`}>
                            {completedSetCount}/{totalSetCount} 组
                          </span>
                        </div>
                      </div>
                      <div className={styles.barTrack}>
                        <div
                          className={styles.bar}
                          style={{
                            width: `${totalSetCount ? Math.round((completedSetCount / totalSetCount) * 100) : 0}%`,
                          }}
                        />
                      </div>

                      <div className={styles.exTabs}>
                        {logs.map((item, idx) => {
                          const ex = EXERCISE_MAP.get(item.exerciseId)!;
                          const allDone = item.sets.every((s) => s.completed);
                          return (
                            <button
                              key={item.exerciseId}
                              type="button"
                              className={`${styles.exTab} ${idx === activeExIdx ? styles.exTabActive : ""} ${
                                allDone ? styles.exTabDone : ""
                              }`}
                              onClick={() => setActiveExIdx(idx)}
                            >
                              <span className={`${styles.exTabNo} ${styles.num}`}>
                                {allDone ? "✓" : idx + 1}
                              </span>
                              <span>{ex.nameZh}</span>
                            </button>
                          );
                        })}
                      </div>

                      {prFlash ? (
                        <div className={styles.prBanner}>
                          <span>NEW PR · {prFlash}</span>
                          <span>✓</span>
                        </div>
                      ) : null}

                      <div className={`${styles.card} ${styles.exerciseFocus}`}>
                        <div className={styles.row}>
                          <div className={styles.exTitle}>{currentEx.nameZh}</div>
                          <span className={`${styles.pill} ${styles.pillGhost} ${styles.num}`}>
                            {currentExDoneCount}/{currentLog.sets.length}
                          </span>
                        </div>
                        <div className={styles.metaRow}>
                          <span className={styles.metaLine}>
                            目标 {currentEx.targetReps} · RIR {currentEx.targetRir ?? "—"}
                          </span>
                          <button
                            type="button"
                            className={styles.guideChip}
                            onClick={() => handleOpenGuide(currentEx.id)}
                          >
                            ▶ 演示与要点
                          </button>
                        </div>

                        <div className={styles.hint}>
                          <div>
                            <span className={styles.hintK}>基准</span>
                            {currentEx.benchmarkWeight} kg · 估算 1RM {currentEx.benchmarkE1rm} kg
                          </div>
                          {warmups.length > 0 ? (
                            <div className={`${styles.warmupLine} ${styles.num}`}>
                              <span className={styles.hintK}>热身</span>
                              {warmups.map((w) => `${w.weight}kg×${w.reps}`).join(" · ")}
                            </div>
                          ) : null}
                        </div>

                        {nextPendingSet ? (
                          <>
                            <button
                              type="button"
                              className={styles.fill}
                              onClick={() =>
                                handlePrefillNext(
                                  nextPendingSet.setIndex,
                                  Number((currentEx.defaultWeight + currentEx.weightStep).toFixed(1)),
                                  currentEx.defaultReps,
                                )
                              }
                            >
                              <span>
                                第 {nextPendingSet.setIndex} 组填入{" "}
                                {Number((currentEx.defaultWeight + currentEx.weightStep).toFixed(1))} kg ·{" "}
                                {currentEx.defaultReps} 次
                              </span>
                              <span className={styles.fillCta}>填入</span>
                            </button>

                            <div className={styles.stepper}>
                              <span className={`${styles.muted} ${styles.num}`}>
                                第 {nextPendingSet.setIndex} 组重量微调
                              </span>
                              <div className={styles.rowStart}>
                                <button
                                  type="button"
                                  className={`${styles.btn} ${styles.btnSmall} ${styles.btnGhost} ${styles.num}`}
                                  onClick={() =>
                                    handleStepWeight(nextPendingSet.setIndex, -currentEx.weightStep)
                                  }
                                >
                                  −{currentEx.weightStep}kg
                                </button>
                                <button
                                  type="button"
                                  className={`${styles.btn} ${styles.btnSmall} ${styles.btnGhost} ${styles.num}`}
                                  onClick={() =>
                                    handleStepWeight(nextPendingSet.setIndex, currentEx.weightStep)
                                  }
                                >
                                  +{currentEx.weightStep}kg
                                </button>
                              </div>
                            </div>
                          </>
                        ) : null}

                        <div className={`${styles.setRow} ${styles.setHead}`}>
                          <span>组</span>
                          <span>重量 kg</span>
                          <span>次数</span>
                          <span>RIR</span>
                          <span style={{ textAlign: "center" }}>完成</span>
                        </div>

                        {currentLog.sets.map((s) => {
                          const isNext = nextPendingSet?.setIndex === s.setIndex;
                          return (
                            <div
                              key={s.setIndex}
                              className={`${styles.setRow} ${s.completed ? styles.setRowDone : ""} ${
                                isNext ? styles.setRowNext : ""
                              }`}
                            >
                              <span
                                className={`${styles.setNo} ${styles.num} ${s.isPr ? styles.setNoPr : ""}`}
                              >
                                {s.isPr ? "PR" : s.setIndex}
                              </span>
                              <input
                                type="number"
                                className={`${styles.cellInput} ${styles.num}`}
                                aria-label={`第 ${s.setIndex} 组重量 kg`}
                                placeholder="—"
                                value={s.weight}
                                disabled={s.completed}
                                onChange={(e) => updateSetField(s.setIndex, "weight", e.target.value)}
                              />
                              <input
                                type="number"
                                className={`${styles.cellInput} ${styles.num}`}
                                aria-label={`第 ${s.setIndex} 组次数`}
                                placeholder="—"
                                value={s.reps}
                                disabled={s.completed}
                                onChange={(e) => updateSetField(s.setIndex, "reps", e.target.value)}
                              />
                              <input
                                type="number"
                                className={`${styles.cellInput} ${styles.num}`}
                                aria-label={`第 ${s.setIndex} 组 RIR`}
                                placeholder="—"
                                value={s.rir}
                                disabled={s.completed}
                                onChange={(e) => updateSetField(s.setIndex, "rir", e.target.value)}
                              />
                              <button
                                type="button"
                                className={`${styles.checkBtn} ${s.completed ? styles.checkBtnOn : ""}`}
                                aria-label={`标记第 ${s.setIndex} 组${s.completed ? "未完成" : "已完成"}`}
                                onClick={() => handleToggleSet(s.setIndex)}
                              >
                                {s.completed ? "✓" : ""}
                              </button>
                            </div>
                          );
                        })}

                        <div className={`${styles.row} ${styles.setFoot}`}>
                          <button
                            type="button"
                            className={`${styles.btn} ${styles.btnSmall} ${styles.btnGhost}`}
                            onClick={handleAddSet}
                          >
                            ＋ 加一组
                          </button>
                          <span className={styles.muted} style={{ fontSize: 11 }}>
                            点 ✓ 可撤销
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className={styles.dock}>
                      {restRemaining > 0 ? (
                        <div className={styles.rest}>
                          <div
                            className={styles.restFill}
                            style={{ transform: `scaleX(${Math.min(1, restRemaining / restTotal)})` }}
                          />
                          <div className={styles.restBody}>
                            <div>
                              <div className={styles.restLabel}>组间休息</div>
                              <div className={`${styles.restTime} ${styles.num}`}>
                                {formatClock(restRemaining)}
                              </div>
                            </div>
                            <div className={styles.rowStart}>
                              <button
                                type="button"
                                className={styles.restBtn}
                                onClick={() => {
                                  setRestRemaining((r) => r + 30);
                                  setRestTotal((t) => Math.max(t, restRemaining + 30));
                                }}
                              >
                                +30 秒
                              </button>
                              <button
                                type="button"
                                className={styles.restBtn}
                                onClick={() => setRestRemaining(0)}
                              >
                                跳过
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : null}
                      <div className={styles.dockNav}>
                        <button
                          type="button"
                          className={`${styles.btn} ${styles.btnGhost} ${styles.dockBtn}`}
                          disabled={activeExIdx <= 0}
                          onClick={() => setActiveExIdx((i) => Math.max(0, i - 1))}
                        >
                          ‹ 上一个
                        </button>
                        <button
                          type="button"
                          className={`${styles.btn} ${styles.btnGhost} ${styles.dockBtn}`}
                          disabled={activeExIdx >= logs.length - 1}
                          onClick={() => setActiveExIdx((i) => Math.min(logs.length - 1, i + 1))}
                        >
                          下一个 ›
                        </button>
                        <button
                          type="button"
                          className={`${styles.btn} ${styles.btnDark} ${styles.dockSave}`}
                          onClick={() => setView("done")}
                        >
                          结束保存
                        </button>
                      </div>
                    </div>
                  </>
                ) : null}

                {/* VIEW 3: COMPLETION + REAL CANVAS POSTER */}
                {view === "done" ? (
                  <div className={styles.page}>
                    <div className={styles.eyebrowMini}>训练完成</div>
                    <div className={styles.titleMini}>又向前了一步。</div>

                    <div className={`${styles.card} ${styles.hero}`}>
                      <div className={styles.heroMuted}>{currentPlan.nameZh}</div>
                      <div className={styles.summaryGrid}>
                        <div>
                          <div className={`${styles.summaryNum} ${styles.num}`}>
                            {completedSetCount}
                            <span className={styles.summaryUnit}>/{totalSetCount} 组</span>
                          </div>
                          <div className={styles.heroMuted}>完成组数</div>
                        </div>
                        <div>
                          <div className={`${styles.summaryNum} ${styles.num}`}>
                            {Math.max(1, Math.round(elapsedSeconds / 60))}
                            <span className={styles.summaryUnit}>分钟</span>
                          </div>
                          <div className={styles.heroMuted}>训练时长</div>
                        </div>
                        <div>
                          <div className={`${styles.summaryNum} ${styles.num}`}>
                            {Math.round(totalVolume)}
                            <span className={styles.summaryUnit}>kg</span>
                          </div>
                          <div className={styles.heroMuted}>训练容量</div>
                        </div>
                        <div>
                          <div className={`${styles.summaryNum} ${styles.num}`}>
                            {prIds.length}
                            <span className={styles.summaryUnit}>项</span>
                          </div>
                          <div className={styles.heroMuted}>本次突破 PR</div>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      className={`${styles.btn} ${styles.btnPrimary}`}
                      style={{ marginTop: 18 }}
                      onClick={handleOpenPoster}
                    >
                      生成极简训练战报图
                    </button>
                    <button
                      type="button"
                      className={`${styles.btn} ${styles.btnDark}`}
                      onClick={() => setView("today")}
                    >
                      返回今日
                    </button>
                    <button
                      type="button"
                      className={`${styles.btn} ${styles.btnGhost}`}
                      onClick={() => setView("record")}
                    >
                      继续编辑组数
                    </button>
                  </div>
                ) : null}

                {/* VIEW 4: LIVE ANALYTICS TAB */}
                {view === "analytics" ? (
                  <>
                    <div className={styles.page}>
                      <div className={styles.titleMini}>数据分析</div>
                      <div className={styles.muted}>实时同步你在沙盒中完成的训练表现</div>

                      <div className={styles.card}>
                        <div className={styles.row}>
                          <span className={styles.h3}>当前训练完成度</span>
                          <span className={`${styles.pill} ${styles.num}`}>
                            {completedSetCount} / {totalSetCount} 组
                          </span>
                        </div>
                        <div className={styles.barTrack}>
                          <div
                            className={styles.bar}
                            style={{
                              width: `${totalSetCount ? Math.round((completedSetCount / totalSetCount) * 100) : 0}%`,
                            }}
                          />
                        </div>
                      </div>

                      <div className={`${styles.grid} ${styles.gap}`}>
                        <div className={styles.statCard}>
                          <div className={styles.muted}>实时总容量</div>
                          <div className={`${styles.stat} ${styles.num}`}>
                            {Math.round(totalVolume)}
                            <span className={styles.statUnit}>kg</span>
                          </div>
                        </div>
                        <div className={styles.statCard}>
                          <div className={styles.muted}>峰值估算 1RM</div>
                          <div className={`${styles.stat} ${styles.num}`}>
                            {bestE1rm > 0 ? bestE1rm : "—"}
                            <span className={styles.statUnit}>{bestE1rm > 0 ? "kg" : ""}</span>
                          </div>
                        </div>
                      </div>

                      <div className={styles.sectionTitle}>分动作完成容量</div>
                      <div className={styles.card}>
                        {logs.map((item) => {
                          const ex = EXERCISE_MAP.get(item.exerciseId)!;
                          const vol = item.sets
                            .filter((s) => s.completed)
                            .reduce((sum, s) => sum + (Number(s.weight) || 0) * (Number(s.reps) || 0), 0);
                          const pct = totalVolume > 0 ? Math.max(8, Math.round((vol / totalVolume) * 100)) : 0;
                          return (
                            <div key={item.exerciseId} className={styles.line}>
                              <div className={styles.row}>
                                <span className={styles.h3}>{ex.nameZh}</span>
                                <span className={`${styles.muted} ${styles.num}`}>{Math.round(vol)} kg</span>
                              </div>
                              <div className={styles.barTrack}>
                                <div className={styles.bar} style={{ width: `${pct}%` }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className={styles.sectionTitle}>体重变化趋势（近 14 次）</div>
                      <div className={styles.card}>
                        <div className={styles.row}>
                          <span className={`${styles.stat} ${styles.num}`} style={{ marginTop: 0 }}>
                            65.2<span className={styles.statUnit}>kg</span>
                          </span>
                          <span className={`${styles.pill} ${styles.num}`}>区间 −0.6 kg</span>
                        </div>
                        <div className={styles.wtBars}>
                          {WEIGHT_TREND.map((item) => (
                            <div key={item.date} className={styles.wtCol}>
                              <span className={`${styles.wtVal} ${styles.num}`}>{item.weight}</span>
                              <div className={styles.wtTrack}>
                                <div className={styles.wtBar} style={{ height: `${item.pct}%` }} />
                              </div>
                              <span className={`${styles.wtDate} ${styles.num}`}>{item.date}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    <SandboxTabBar active="analytics" onSelect={handleSelectTab} />
                  </>
                ) : null}

                {/* VIEW 5: PROFILE & SETTINGS TAB */}
                {view === "me" ? (
                  <>
                    <div className={styles.page}>
                      <div className={styles.titleMini}>我的训练档案</div>
                      <div className={styles.muted}>本地微信存储 · 零外部服务器依赖</div>

                      <div className={`${styles.card} ${styles.hero}`}>
                        <div className={styles.heroMuted}>训练计划方案</div>
                        <div className={styles.heroName}>一周 4 练身体重组</div>
                        <div className={styles.heroMuted}>目标体脂控制 · 渐进超负荷规则</div>
                      </div>

                      <div className={styles.card}>
                        <div className={styles.line}>
                          <div className={styles.row}>
                            <div>
                              <div className={styles.h3}>墨绿暗夜模式</div>
                              <div className={styles.muted} style={{ fontSize: 11.5 }}>
                                专为健身房偏暗灯光环境调校
                              </div>
                            </div>
                            <button
                              type="button"
                              className={`${styles.switchPill} ${themeDark ? styles.switchPillOn : ""}`}
                              aria-pressed={themeDark}
                              onClick={() => setThemeDark((d) => !d)}
                            >
                              {themeDark ? "已开启" : "已关闭"}
                            </button>
                          </div>
                        </div>
                        <div className={styles.line}>
                          <div className={styles.row}>
                            <span className={styles.h3}>当前体重基准</span>
                            <span className={`${styles.pill} ${styles.num}`}>65.2 kg</span>
                          </div>
                        </div>
                        <div className={styles.line}>
                          <div className={styles.row}>
                            <span className={styles.h3}>沙盒交互重置</span>
                            <button
                              type="button"
                              className={`${styles.btn} ${styles.btnSmall} ${styles.btnGhost}`}
                              onClick={handleReset}
                            >
                              重置全部组数
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                    <SandboxTabBar active="me" onSelect={handleSelectTab} />
                  </>
                ) : null}

                {/* Real 3D Guide Drawer */}
                {guideEx ? (
                  <div className={styles.sheetMask} onClick={() => setGuideExerciseId(null)}>
                    <div className={styles.sheet} onClick={(e) => e.stopPropagation()}>
                      <div className={`${styles.row} ${styles.sheetHead}`}>
                        <div>
                          <div className={styles.h2}>{guideEx.nameZh}</div>
                          <div className={styles.muted} style={{ fontSize: 11.5 }}>
                            主练：{guideEx.primaryMuscles} · 辅助：{guideEx.secondaryMuscles}
                          </div>
                        </div>
                        <button
                          type="button"
                          className={styles.sheetClose}
                          aria-label="关闭动作指导"
                          onClick={() => setGuideExerciseId(null)}
                        >
                          ✕
                        </button>
                      </div>
                      <div className={styles.sheetBody}>
                        <div className={styles.videoStageLight}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img className={styles.guideGif} src={guideEx.gifSrc} alt={`${guideEx.nameZh} 3D 动作演示`} />
                        </div>
                        <div className={styles.attrLine}>© Gym visual — https://gymvisual.com/</div>
                        <div className={styles.guideSec}>
                          <div className={styles.guideLabel}>怎么发力</div>
                          <div className={styles.forceBox}>{guideEx.forceCue}</div>
                        </div>
                        <div className={styles.guideSec}>
                          <div className={styles.guideLabel}>怎么做更好</div>
                          {guideEx.steps.slice(0, 3).map((step, i) => (
                            <div key={step} className={styles.gStep}>
                              <span className={`${styles.gNo} ${styles.num}`}>{i + 1}</span>
                              <span>{step}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : null}

                {/* Real Downloadable Canvas Poster Sheet */}
                {posterOpen ? (
                  <div className={styles.sheetMask} onClick={() => setPosterOpen(false)}>
                    <div className={styles.sheet} onClick={(e) => e.stopPropagation()}>
                      <div className={`${styles.row} ${styles.sheetHead}`}>
                        <div className={styles.h2}>本次训练战报</div>
                        <button
                          type="button"
                          className={styles.sheetClose}
                          aria-label="关闭战报预览"
                          onClick={() => setPosterOpen(false)}
                        >
                          ✕
                        </button>
                      </div>
                      <div className={styles.sheetBody}>
                        <canvas
                          ref={posterCanvasRef}
                          width={750}
                          height={1080}
                          className={styles.posterCanvasEl}
                          aria-label="实时生成的 Canvas 训练战报图"
                        />
                        <button
                          type="button"
                          className={`${styles.btn} ${styles.btnPrimary}`}
                          style={{ marginTop: 12 }}
                          onClick={handleDownloadPoster}
                        >
                          下载战报图 PNG
                        </button>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
        <p className={styles.phoneHint}>INTERACTIVE SANDBOX · CLICKABLE MINI PROGRAM UI</p>
      </div>
    </div>
  );
}
