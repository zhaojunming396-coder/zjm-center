"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { drawWorkoutPoster, type WorkoutPosterData } from "@/lib/fitness-poster";
import { FitnessReelAudio } from "@/lib/fitness-reel-audio";
import { usePlayer } from "@/lib/player-store";
import styles from "./fitness-showcase.module.css";

type SceneIndex = 0 | 1 | 2 | 3 | 4;

type SceneMeta = {
  id: SceneIndex;
  label: string;
  navTitle: string;
  showBack?: boolean;
  durationMs: number;
};

const SCENES: readonly SceneMeta[] = [
  { id: 0, label: "01 / 05 · 今日训练", navTitle: "今日训练", durationMs: 4400 },
  { id: 1, label: "02 / 05 · 3D 动作指导", navTitle: "训练记录", showBack: true, durationMs: 5200 },
  { id: 2, label: "03 / 05 · PR & 组间休息", navTitle: "训练记录", showBack: true, durationMs: 4600 },
  { id: 3, label: "04 / 05 · 训练战报", navTitle: "训练记录", showBack: true, durationMs: 5000 },
  { id: 4, label: "05 / 05 · 数据分析", navTitle: "数据分析", durationMs: 4400 },
];

const POSTER_DATA: WorkoutPosterData = {
  date: "2026-12-04",
  dayName: "上肢 A：胸背主导",
  completedSetCount: 24,
  totalSetCount: 24,
  durationMinutes: 68,
  totalVolume: 5420,
  notes: "沉肩先启动，高位下拉第 2 组达成 PR",
  exercises: [
    { exerciseId: "db_bench_press", name: "哑铃卧推", bestLine: "22 kg · 4 组" },
    { exerciseId: "lat_pulldown", name: "高位下拉", bestLine: "47.5 kg · 4 组", isPr: true },
    { exerciseId: "incline_db_bench_press", name: "上斜哑铃卧推", bestLine: "18 kg · 3 组" },
    { exerciseId: "seated_cable_row", name: "坐姿划船", bestLine: "40 kg · 3 组" },
  ],
};

const WEIGHT_BARS = [
  { weight: "65.8", date: "11/24", pct: 86 },
  { weight: "65.6", date: "11/27", pct: 76 },
  { weight: "65.5", date: "11/30", pct: 68 },
  { weight: "65.4", date: "12/02", pct: 58 },
  { weight: "65.3", date: "12/03", pct: 48 },
  { weight: "65.2", date: "12/04", pct: 40 },
];

function subscribeReducedMotion(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

function WeChatTabBar({ active }: { active: "today" | "analytics" }) {
  return (
    <nav className={styles.tabBar} aria-hidden="true">
      <div className={`${styles.tabItem} ${active === "today" ? styles.tabItemActive : ""}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={styles.tabIcon}
          src={
            active === "today"
              ? "/images/fitness-reel/tab/today-active.png"
              : "/images/fitness-reel/tab/today.png"
          }
          alt=""
        />
        <span>今日</span>
      </div>
      <div className={styles.tabItem}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.tabIcon} src="/images/fitness-reel/tab/history.png" alt="" />
        <span>记录</span>
      </div>
      <div className={`${styles.tabItem} ${active === "analytics" ? styles.tabItemActive : ""}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={styles.tabIcon}
          src={
            active === "analytics"
              ? "/images/fitness-reel/tab/analytics-active.png"
              : "/images/fitness-reel/tab/analytics.png"
          }
          alt=""
        />
        <span>分析</span>
      </div>
      <div className={styles.tabItem}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.tabIcon} src="/images/fitness-reel/tab/me.png" alt="" />
        <span>我的</span>
      </div>
    </nav>
  );
}

function TapIndicator({ active, pressed }: { active: boolean; pressed: boolean }) {
  if (!active) return null;
  return (
    <span className={styles.tapAnchor} aria-hidden="true">
      <span className={`${styles.cursorDot} ${pressed ? styles.cursorPressed : ""}`} />
      {pressed ? <span className={styles.tapRipple} /> : null}
    </span>
  );
}

export function FitnessShowcase({
  variant = "compact",
}: {
  variant?: "compact" | "stage";
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const posterCanvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<FitnessReelAudio | null>(null);
  const player = usePlayer();

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );

  const [scene, setScene] = useState<SceneIndex>(0);
  const [beat, setBeat] = useState<number>(0);
  const [paused, setPaused] = useState<boolean>(false);
  const [soundOn, setSoundOn] = useState<boolean>(true);
  const [inView, setInView] = useState<boolean>(true);
  const [cycleKey, setCycleKey] = useState<number>(0);
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);

  const activeScene: SceneIndex = reducedMotion && !hasInteracted ? 1 : scene;
  const activeBeat: number =
    reducedMotion && !hasInteracted
      ? 3
      : reducedMotion
        ? activeScene === 0
          ? 0
          : 3
        : beat;

  const isPlaying = inView && !paused && !reducedMotion;
  const audioActive = soundOn && isPlaying && !player.playing;

  // Render the exact Canvas 2D poster ported from miniprogram/utils/poster.js
  useEffect(() => {
    const canvas = posterCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    drawWorkoutPoster(ctx, 750, 1080, POSTER_DATA);
  }, []);

  useEffect(() => {
    if (!audioActive) {
      audioRef.current?.stop();
      return;
    }

    const startAudio = () => {
      if (!audioRef.current) audioRef.current = new FitnessReelAudio();
      audioRef.current.start();
    };

    const userActivation = (
      navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }
    ).userActivation;

    // Start immediately if browser permits autoplay or user already interacted;
    // otherwise arm instant unlock on the visitor's first gesture without console warnings.
    if (!userActivation || userActivation.hasBeenActive) {
      startAudio();
    }

    if (userActivation?.hasBeenActive === false || audioRef.current?.isSuspended()) {
      const unlock = () => startAudio();
      window.addEventListener("pointerdown", unlock, { once: true, passive: true });
      window.addEventListener("keydown", unlock, { once: true, passive: true });
      window.addEventListener("touchstart", unlock, { once: true, passive: true });
      return () => {
        window.removeEventListener("pointerdown", unlock);
        window.removeEventListener("keydown", unlock);
        window.removeEventListener("touchstart", unlock);
      };
    }
  }, [audioActive]);

  useEffect(() => {
    return () => {
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const currentMeta = SCENES[scene];
    const timers: number[] = [];

    if (scene === 0) {
      timers.push(window.setTimeout(() => setBeat(1), 2400));
      timers.push(
        window.setTimeout(() => {
          setBeat(2);
          audioRef.current?.playTap();
        }, 2820),
      );
    } else if (scene === 1) {
      timers.push(window.setTimeout(() => setBeat(1), 850));
      timers.push(
        window.setTimeout(() => {
          setBeat(2);
          audioRef.current?.playTap();
        }, 1220),
      );
      timers.push(window.setTimeout(() => setBeat(3), 1340));
    } else if (scene === 2) {
      timers.push(window.setTimeout(() => setBeat(1), 620));
      timers.push(
        window.setTimeout(() => {
          setBeat(2);
          audioRef.current?.playTap();
        }, 980),
      );
      timers.push(window.setTimeout(() => setBeat(3), 2000));
      timers.push(window.setTimeout(() => setBeat(4), 3000));
      timers.push(window.setTimeout(() => setBeat(5), 3700));
      timers.push(
        window.setTimeout(() => {
          setBeat(6);
          audioRef.current?.playTap();
        }, 4060),
      );
    } else if (scene === 3) {
      timers.push(window.setTimeout(() => setBeat(1), 950));
      timers.push(
        window.setTimeout(() => {
          setBeat(2);
          audioRef.current?.playTap();
        }, 1340),
      );
      timers.push(window.setTimeout(() => setBeat(3), 1620));
    } else if (scene === 4) {
      timers.push(window.setTimeout(() => setBeat(1), 500));
    }

    timers.push(
      window.setTimeout(() => {
        setBeat(0);
        setScene(((scene + 1) % SCENES.length) as SceneIndex);
        setCycleKey((k) => k + 1);
      }, currentMeta.durationMs),
    );

    return () => {
      for (const id of timers) window.clearTimeout(id);
    };
  }, [isPlaying, scene, cycleKey]);

  const handleSelectScene = (target: SceneIndex) => {
    setHasInteracted(true);
    setScene(target);
    setBeat(reducedMotion ? (target === 0 ? 0 : 3) : 0);
    setCycleKey((k) => k + 1);
  };

  const handleTogglePlay = () => {
    setHasInteracted(true);
    setPaused((prev) => !prev);
  };

  const handleToggleSound = () => {
    setHasInteracted(true);
    const next = !soundOn;
    setSoundOn(next);
    if (next) {
      if (!audioRef.current) audioRef.current = new FitnessReelAudio();
      if (isPlaying && !player.playing) {
        audioRef.current.start();
      }
    } else {
      audioRef.current?.stop();
    }
  };

  const currentMeta = SCENES[activeScene];

  // Derived UI choreography flags
  const todayBtnActive = isPlaying && activeScene === 0 && activeBeat >= 1;
  const todayBtnPressed = isPlaying && activeScene === 0 && activeBeat >= 2;
  const guideChipActive = isPlaying && activeScene === 1 && activeBeat >= 1 && activeBeat <= 2;
  const guideChipPressed = isPlaying && activeScene === 1 && activeBeat === 2;
  const guideDrawerOpen = activeScene === 1 && activeBeat >= 3;
  const setTwoCheckActive = isPlaying && activeScene === 2 && activeBeat >= 1 && activeBeat <= 2;
  const setTwoCheckPressed = isPlaying && activeScene === 2 && activeBeat === 2;
  const setTwoDone = activeScene > 2 || (activeScene === 2 && activeBeat >= 2);
  const restDockOpen = activeScene === 2 && activeBeat >= 2;
  const restTimes = ["01:30", "01:30", "01:30", "01:29", "01:28", "01:28", "01:28"] as const;
  const restTimeLabel = restTimes[Math.min(activeBeat, restTimes.length - 1)];
  const restScale = activeScene === 2 ? Math.max(0.6, 0.94 - Math.max(0, activeBeat - 2) * 0.1) : 0.94;
  const saveDockActive = isPlaying && activeScene === 2 && activeBeat >= 5;
  const saveDockPressed = isPlaying && activeScene === 2 && activeBeat >= 6;
  const posterBtnActive = isPlaying && activeScene === 3 && activeBeat >= 1 && activeBeat <= 2;
  const posterBtnPressed = isPlaying && activeScene === 3 && activeBeat >= 2;
  const posterSheetOpen = activeScene === 3 && activeBeat >= 3;
  const analyticsBarsReady = activeScene === 4 && (activeBeat >= 1 || reducedMotion);

  return (
    <div
      ref={rootRef}
      className={`${styles.root} ${variant === "stage" ? styles.stage : styles.compact}`}
      aria-label="Fitness AI v0.4.0 微信小程序真实成品交互演示"
    >
      <div className={styles.phone}>
        <div className={styles.bezel}>
          <div className={styles.screen}>
            <div className={styles.canvas375}>
              {/* Authentic WeChat Top Chrome */}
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
                    <svg width="13" height="10" viewBox="0 0 13 10" fill="none">
                      <path d="M1.2 3.4C4.2 0.9 8.8 0.9 11.8 3.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                      <path d="M3.2 5.7C5.1 4.1 7.9 4.1 9.8 5.7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                      <circle cx="6.5" cy="8.2" r="1.2" fill="currentColor" />
                    </svg>
                    <svg width="21" height="10" viewBox="0 0 21 10" fill="none">
                      <rect x="0.6" y="0.6" width="17.5" height="8.8" rx="2.2" stroke="currentColor" strokeOpacity="0.45" />
                      <rect x="2.2" y="2.2" width="14.3" height="5.6" rx="1" fill="currentColor" />
                      <path d="M19.3 3.2v3.6a1.2 1.2 0 0 0 1.2-1.2V4.4a1.2 1.2 0 0 0-1.2-1.2z" fill="currentColor" fillOpacity="0.45" />
                    </svg>
                  </div>
                </div>
                <div className={styles.navBar}>
                  <div className={styles.navLeft}>
                    {currentMeta.showBack ? (
                      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                        <path
                          d="M12.5 4.5L7 10l5.5 5.5"
                          stroke="#111111"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : null}
                  </div>
                  <span className={styles.navTitle}>{currentMeta.navTitle}</span>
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

              {/* Viewport containing all 5 pages */}
              <div className={styles.viewport}>
                {/* SCENE 0: pages/today/index */}
                <div
                  className={`${styles.scene} ${
                    activeScene === 0 ? styles.sceneActive : styles.scenePast
                  }`}
                  aria-hidden={activeScene !== 0}
                >
                  <div className={styles.page}>
                    <div className={styles.eyebrow}>12月4日 周五</div>
                    <div className={styles.title}>今天练什么</div>

                    <div className={`${styles.card} ${styles.hero}`}>
                      <div className={styles.row}>
                        <span className={`${styles.pill} ${styles.pillHero}`}>按计划推荐</span>
                        <span className={styles.switch}>切换 ▾</span>
                      </div>
                      <div className={styles.heroName}>上肢 A：胸背主导</div>
                      <div className={`${styles.heroMuted} ${styles.num}`}>约 75 分钟 · 7 个动作</div>
                      <div
                        className={`${styles.btn} ${styles.btnPrimary} ${
                          todayBtnPressed ? styles.tapHover : ""
                        } ${todayBtnActive ? styles.tapTargetActive : ""}`}
                        style={{ marginTop: 17 }}
                      >
                        开始训练
                        <TapIndicator active={todayBtnActive} pressed={todayBtnPressed} />
                      </div>
                      <div className={`${styles.btn} ${styles.btnHeroSecondary}`}>
                        动作、热身与调整
                      </div>
                    </div>

                    <div className={`${styles.grid} ${styles.gap}`}>
                      <div className={styles.statCard}>
                        <div className={styles.muted}>本周训练</div>
                        <div className={`${styles.stat} ${styles.num}`}>
                          3<span className={styles.statUnit}>次</span>
                        </div>
                      </div>
                      <div className={styles.statCard}>
                        <div className={styles.muted}>累计完成</div>
                        <div className={`${styles.stat} ${styles.num}`}>
                          54<span className={styles.statUnit}>组</span>
                        </div>
                      </div>
                    </div>

                    <div className={styles.sectionTitle}>本次重点动作</div>
                    <div className={styles.card}>
                      <div className={styles.line}>
                        <div className={styles.row}>
                          <span className={styles.h3}>哑铃卧推</span>
                          <span className={`${styles.pill} ${styles.num}`}>20 kg × 8-12</span>
                        </div>
                        <div className={styles.recReason}>上次 20 kg 达标 · 建议保持稳定并冲刺 12 次</div>
                      </div>
                      <div className={styles.line}>
                        <div className={styles.row}>
                          <span className={styles.h3}>高位下拉</span>
                          <span className={`${styles.pill} ${styles.num}`}>45 kg × 8-12</span>
                        </div>
                        <div className={styles.recReason}>上次全组 12 次达标 · 建议尝试 47.5 kg</div>
                      </div>
                    </div>
                  </div>
                  <WeChatTabBar active="today" />
                </div>

                {/* SCENE 1: pages/record/index + Real 3D Guide Drawer */}
                <div
                  className={`${styles.scene} ${
                    activeScene === 1
                      ? styles.sceneActive
                      : activeScene > 1
                        ? styles.scenePast
                        : ""
                  }`}
                  aria-hidden={activeScene !== 1}
                >
                  <div className={`${styles.page} ${styles.pageHasDock}`}>
                    <div className={`${styles.row} ${styles.topHead}`}>
                      <div className={styles.h2}>上肢 A：胸背主导</div>
                      <div className={styles.rowStart}>
                        <span className={`${styles.elapsedChip} ${styles.num}`}>⏱ 18:42</span>
                        <span className={`${styles.muted} ${styles.num}`}>5/24 组</span>
                      </div>
                    </div>
                    <div className={styles.barTrack}>
                      <div className={styles.bar} style={{ transform: "scaleX(0.21)" }} />
                    </div>

                    <div className={styles.exTabs}>
                      <div className={`${styles.exTab} ${styles.exTabDone}`}>
                        <span className={styles.exTabNo}>✓</span>
                        <span>哑铃卧推</span>
                      </div>
                      <div className={`${styles.exTab} ${styles.exTabActive}`}>
                        <span className={styles.exTabNo}>2</span>
                        <span>高位下拉</span>
                      </div>
                      <div className={styles.exTab}>
                        <span className={styles.exTabNo}>3</span>
                        <span>上斜哑铃卧推</span>
                      </div>
                    </div>

                    <div className={`${styles.card} ${styles.exerciseFocus}`}>
                      <div className={styles.row}>
                        <div className={styles.exTitle}>高位下拉</div>
                        <span className={`${styles.pill} ${styles.pillGhost} ${styles.num}`}>1/4</span>
                      </div>
                      <div className={styles.metaRow}>
                        <span className={styles.metaLine}>目标 8-12 次 · RIR 2</span>
                        <div className={styles.rowStart}>
                          <span
                            className={`${styles.guideChip} ${
                              guideChipPressed ? styles.tapHover : ""
                            } ${guideChipActive ? styles.tapTargetActive : ""}`}
                          >
                            ▶ 演示与要点
                            <TapIndicator active={guideChipActive} pressed={guideChipPressed} />
                          </span>
                          <span className={`${styles.restChip} ${styles.num}`}>休息 90s ▾</span>
                        </div>
                      </div>

                      <div className={styles.hint}>
                        <div>
                          <span className={styles.hintK}>上次</span>45 kg × 12 · RIR 2
                        </div>
                        <div>
                          <span className={styles.hintK}>建议</span>47.5 kg × 8-12
                          <span className={styles.hintReason}> · 上次全组达标，尝试加重量</span>
                        </div>
                        <div className={`${styles.warmupLine} ${styles.num}`}>
                          <span className={styles.hintK}>热身</span>22.5kg × 8 → 35kg × 5
                        </div>
                      </div>

                      <div className={styles.fill}>
                        <span>第 2 组填入 47.5 kg · 12 次 · RIR 2</span>
                        <span className={styles.fillCta}>填入</span>
                      </div>

                      <div className={styles.stepper}>
                        <span className={`${styles.muted} ${styles.num}`}>第 2 组重量微调</span>
                        <div className={styles.rowStart}>
                          <span className={`${styles.btn} ${styles.btnSmall} ${styles.btnGhost} ${styles.num}`}>−2.5kg</span>
                          <span className={`${styles.btn} ${styles.btnSmall} ${styles.btnGhost} ${styles.num}`}>+2.5kg</span>
                        </div>
                      </div>

                      <div className={`${styles.setRow} ${styles.setHead}`}>
                        <span>组</span>
                        <span>重量 kg</span>
                        <span>次数</span>
                        <span>RIR</span>
                        <span className={styles.setCenter}>完成</span>
                      </div>
                      <div className={`${styles.setRow} ${styles.setRowIsDone}`}>
                        <span className={`${styles.setNo} ${styles.num}`}>1</span>
                        <span className={`${styles.cell} ${styles.num}`}>45</span>
                        <span className={`${styles.cell} ${styles.num}`}>12</span>
                        <span className={`${styles.cell} ${styles.num}`}>2</span>
                        <span className={`${styles.check} ${styles.checkOn}`}>✓</span>
                      </div>
                      <div className={`${styles.setRow} ${styles.setRowIsNext}`}>
                        <span className={`${styles.setNo} ${styles.num}`}>2</span>
                        <span className={`${styles.cell} ${styles.num}`}>47.5</span>
                        <span className={`${styles.cell} ${styles.num}`}>12</span>
                        <span className={`${styles.cell} ${styles.num}`}>1</span>
                        <span className={styles.check} />
                      </div>
                    </div>
                  </div>

                  <div className={styles.dock}>
                    <div className={styles.dockNav}>
                      <span className={`${styles.btn} ${styles.btnGhost} ${styles.dockBtn}`}>‹ 上一个</span>
                      <span className={`${styles.btn} ${styles.btnGhost} ${styles.dockBtn}`}>下一个 ›</span>
                      <span className={`${styles.btn} ${styles.btnDark} ${styles.dockSave}`}>结束保存</span>
                    </div>
                  </div>

                  {/* Real 3D Exercise Guide Bottom Sheet with real lat_pulldown.gif */}
                  <div className={`${styles.sheetMask} ${guideDrawerOpen ? styles.sheetMaskOpen : ""}`}>
                    <div className={styles.sheet}>
                      <div className={`${styles.row} ${styles.sheetHead}`}>
                        <div>
                          <div className={styles.h2}>高位下拉</div>
                          <div className={`${styles.muted} ${styles.sheetSub}`}>
                            主练：背阔肌 · 辅助：肱二头肌、斜方肌中下束、菱形肌
                          </div>
                        </div>
                        <span className={styles.sheetClose}>✕</span>
                      </div>
                      <div className={styles.sheetBody}>
                        <div className={styles.videoStageLight}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            className={styles.guideGif}
                            src="/images/fitness-reel/lat_pulldown.gif"
                            alt="高位下拉 3D 动作演示"
                          />
                        </div>
                        <div className={styles.attrLine}>© Gym visual — https://gymvisual.com/</div>

                        <div className={styles.guideSec}>
                          <div className={styles.guideLabel}>怎么发力</div>
                          <div className={styles.forceBox}>
                            先沉肩启动，想象用双肘向身体两侧裤袋方向下拉，把注意力放在腋下外侧的背阔肌收缩，而不是用手掌硬拽。
                          </div>
                        </div>

                        <div className={styles.guideSec}>
                          <div className={styles.guideLabel}>怎么做更好</div>
                          <div className={styles.gStep}>
                            <span className={`${styles.gNo} ${styles.num}`}>1</span>
                            <span>调整坐垫和腿垫，让身体稳定。</span>
                          </div>
                          <div className={styles.gStep}>
                            <span className={`${styles.gNo} ${styles.num}`}>2</span>
                            <span>先让肩胛下沉，再把横杆拉向上胸，底部短暂停顿。</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* SCENE 2: pages/record/index (PR Check + Floating Rest Timer Dock) */}
                <div
                  className={`${styles.scene} ${
                    activeScene === 2
                      ? styles.sceneActive
                      : activeScene > 2
                        ? styles.scenePast
                        : ""
                  }`}
                  aria-hidden={activeScene !== 2}
                >
                  <div className={`${styles.page} ${styles.pageHasDock}`}>
                    <div className={`${styles.row} ${styles.topHead}`}>
                      <div className={styles.h2}>上肢 A：胸背主导</div>
                      <div className={styles.rowStart}>
                        <span className={`${styles.elapsedChip} ${styles.num}`}>⏱ 24:15</span>
                        <span className={`${styles.muted} ${styles.num}`}>
                          {setTwoDone ? "6/24 组" : "5/24 组"}
                        </span>
                      </div>
                    </div>
                    <div className={styles.barTrack}>
                      <div
                        className={styles.bar}
                        style={{ transform: `scaleX(${setTwoDone ? 0.25 : 0.21})` }}
                      />
                    </div>

                    <div className={styles.exTabs}>
                      <div className={`${styles.exTab} ${styles.exTabDone}`}>
                        <span className={styles.exTabNo}>✓</span>
                        <span>哑铃卧推</span>
                      </div>
                      <div className={`${styles.exTab} ${styles.exTabActive}`}>
                        <span className={styles.exTabNo}>2</span>
                        <span>高位下拉</span>
                      </div>
                      <div className={styles.exTab}>
                        <span className={styles.exTabNo}>3</span>
                        <span>上斜哑铃卧推</span>
                      </div>
                    </div>

                    <div className={`${styles.card} ${styles.exerciseFocus}`}>
                      <div className={styles.row}>
                        <div className={styles.exTitle}>高位下拉</div>
                        <span className={`${styles.pill} ${styles.pillGhost} ${styles.num}`}>
                          {setTwoDone ? "2/4" : "1/4"}
                        </span>
                      </div>
                      <div className={styles.metaRow}>
                        <span className={styles.metaLine}>目标 8-12 次 · RIR 2</span>
                        <div className={styles.rowStart}>
                          <span className={styles.guideChip}>▶ 演示与要点</span>
                          <span className={`${styles.restChip} ${styles.num}`}>休息 90s ▾</span>
                        </div>
                      </div>

                      <div className={styles.hint}>
                        <div>
                          <span className={styles.hintK}>上次</span>45 kg × 12 · RIR 2
                        </div>
                        <div>
                          <span className={styles.hintK}>建议</span>47.5 kg × 8-12
                          <span className={styles.hintReason}> · 渐进超负荷</span>
                        </div>
                      </div>

                      <div className={styles.stepper}>
                        <span className={`${styles.muted} ${styles.num}`}>第 3 组重量微调</span>
                        <div className={styles.rowStart}>
                          <span className={`${styles.btn} ${styles.btnSmall} ${styles.btnGhost} ${styles.num}`}>−2.5kg</span>
                          <span className={`${styles.btn} ${styles.btnSmall} ${styles.btnGhost} ${styles.num}`}>+2.5kg</span>
                        </div>
                      </div>

                      <div className={`${styles.setRow} ${styles.setHead}`}>
                        <span>组</span>
                        <span>重量 kg</span>
                        <span>次数</span>
                        <span>RIR</span>
                        <span className={styles.setCenter}>完成</span>
                      </div>
                      <div className={`${styles.setRow} ${styles.setRowIsDone}`}>
                        <span className={`${styles.setNo} ${styles.num}`}>1</span>
                        <span className={`${styles.cell} ${styles.num}`}>45</span>
                        <span className={`${styles.cell} ${styles.num}`}>12</span>
                        <span className={`${styles.cell} ${styles.num}`}>2</span>
                        <span className={`${styles.check} ${styles.checkOn}`}>✓</span>
                      </div>
                      <div
                        className={`${styles.setRow} ${
                          setTwoDone ? styles.setRowIsDone : styles.setRowIsNext
                        }`}
                      >
                        <span
                          className={`${styles.setNo} ${styles.num} ${
                            setTwoDone ? styles.setNoPr : ""
                          }`}
                        >
                          {setTwoDone ? "PR" : "2"}
                        </span>
                        <span className={`${styles.cell} ${styles.num}`}>47.5</span>
                        <span className={`${styles.cell} ${styles.num}`}>12</span>
                        <span className={`${styles.cell} ${styles.num}`}>1</span>
                        <span
                          className={`${styles.check} ${setTwoDone ? styles.checkOn : ""} ${
                            setTwoCheckActive ? styles.tapTargetActive : ""
                          }`}
                        >
                          {setTwoDone ? "✓" : ""}
                          <TapIndicator active={setTwoCheckActive} pressed={setTwoCheckPressed} />
                        </span>
                      </div>
                      <div className={`${styles.setRow} ${setTwoDone ? styles.setRowIsNext : ""}`}>
                        <span className={`${styles.setNo} ${styles.num}`}>3</span>
                        <span className={`${styles.cell} ${styles.num}`}>47.5</span>
                        <span className={`${styles.cell} ${styles.num}`}>12</span>
                        <span className={`${styles.cell} ${styles.num}`}>2</span>
                        <span className={styles.check} />
                      </div>
                    </div>
                  </div>

                  <div className={styles.dock}>
                    {restDockOpen ? (
                      <div className={styles.rest}>
                        <div
                          className={styles.restFill}
                          style={{ transform: `scaleX(${restScale})` }}
                        />
                        <div className={styles.restBody}>
                          <div>
                            <div className={styles.restLabel}>组间休息</div>
                            <div className={`${styles.restTime} ${styles.num}`}>{restTimeLabel}</div>
                          </div>
                          <div className={styles.rowStart}>
                            <span className={`${styles.btn} ${styles.btnSmall} ${styles.restBtn}`}>+30 秒</span>
                            <span className={`${styles.btn} ${styles.btnSmall} ${styles.restBtn}`}>跳过</span>
                          </div>
                        </div>
                      </div>
                    ) : null}
                    <div className={styles.dockNav}>
                      <span className={`${styles.btn} ${styles.btnGhost} ${styles.dockBtn}`}>‹ 上一个</span>
                      <span className={`${styles.btn} ${styles.btnGhost} ${styles.dockBtn}`}>下一个 ›</span>
                      <span
                        className={`${styles.btn} ${styles.btnDark} ${styles.dockSave} ${
                          saveDockPressed ? styles.tapHover : ""
                        } ${saveDockActive ? styles.tapTargetActive : ""}`}
                      >
                        结束保存
                        <TapIndicator active={saveDockActive} pressed={saveDockPressed} />
                      </span>
                    </div>
                  </div>
                </div>

                {/* SCENE 3: pages/record/index (Completion) -> Real Canvas Workout Poster Sheet */}
                <div
                  className={`${styles.scene} ${
                    activeScene === 3
                      ? styles.sceneActive
                      : activeScene > 3
                        ? styles.scenePast
                        : ""
                  }`}
                  aria-hidden={activeScene !== 3}
                >
                  <div className={styles.page}>
                    <div className={styles.eyebrow}>训练完成</div>
                    <div className={styles.title}>又向前了一步。</div>

                    <div className={`${styles.card} ${styles.hero}`}>
                      <div className={styles.heroMuted}>上肢 A：胸背主导</div>
                      <div className={styles.summaryGrid}>
                        <div>
                          <div className={`${styles.summaryNum} ${styles.num}`}>
                            24<span className={styles.summaryUnit}>/24 组</span>
                          </div>
                          <div className={styles.heroMuted}>完成组数</div>
                        </div>
                        <div>
                          <div className={`${styles.summaryNum} ${styles.num}`}>
                            68<span className={styles.summaryUnit}>分钟</span>
                          </div>
                          <div className={styles.heroMuted}>训练时长</div>
                        </div>
                        <div>
                          <div className={`${styles.summaryNum} ${styles.num}`}>
                            5420<span className={styles.summaryUnit}>kg</span>
                          </div>
                          <div className={styles.heroMuted}>训练容量</div>
                        </div>
                      </div>
                    </div>

                    <div className={styles.sectionTitle}>下次训练参考</div>
                    <div className={styles.card}>
                      <div className={styles.row}>
                        <span className={styles.h3}>高位下拉</span>
                        <span className={styles.pill}>50 kg × 8-12</span>
                      </div>
                      <div className={`${styles.note} ${styles.gap}`}>
                        本次 47.5 kg 达成 PR，下次可尝试挑战 50 kg。
                      </div>
                    </div>

                    <div
                      className={`${styles.btn} ${styles.btnPrimary} ${styles.gapLg} ${
                        posterBtnPressed ? styles.tapHover : ""
                      } ${posterBtnActive ? styles.tapTargetActive : ""}`}
                    >
                      生成极简训练战报图
                      <TapIndicator active={posterBtnActive} pressed={posterBtnPressed} />
                    </div>
                    <div className={`${styles.btn} ${styles.btnDark}`}>返回今日</div>
                  </div>

                  {/* Authentic Canvas 2D Poster Sheet */}
                  <div className={`${styles.sheetMask} ${posterSheetOpen ? styles.sheetMaskOpen : ""}`}>
                    <div className={styles.sheet}>
                      <div className={`${styles.row} ${styles.sheetHead}`}>
                        <div className={styles.h2}>本次训练战报</div>
                        <span className={styles.sheetClose}>✕</span>
                      </div>
                      <div className={styles.posterWrap}>
                        <canvas
                          ref={posterCanvasRef}
                          width={750}
                          height={1080}
                          className={styles.posterCanvasEl}
                          aria-label="极简训练战报图 Canvas 预览"
                        />
                        <div className={`${styles.btn} ${styles.btnPrimary}`} style={{ marginTop: 10 }}>
                          保存到相册
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* SCENE 4: pages/analytics/index */}
                <div
                  className={`${styles.scene} ${activeScene === 4 ? styles.sceneActive : ""}`}
                  aria-hidden={activeScene !== 4}
                >
                  <div className={styles.page}>
                    <div className={styles.title}>数据分析</div>
                    <div className={styles.subtitle}>基于已保存的本地训练记录</div>

                    <div className={styles.card}>
                      <div className={styles.row}>
                        <span className={styles.h3}>本周训练节奏</span>
                        <span className={`${styles.pill} ${styles.num}`}>3 / 4 次</span>
                      </div>
                      <div className={styles.barTrack}>
                        <div
                          className={styles.bar}
                          style={{ transform: `scaleX(${analyticsBarsReady ? 0.75 : 0.25})` }}
                        />
                      </div>
                      <div className={styles.muted} style={{ marginTop: 7, fontSize: 11 }}>
                        按内置一周四练计划估算
                      </div>
                    </div>

                    <div className={`${styles.grid} ${styles.gap}`}>
                      <div className={styles.statCard}>
                        <div className={styles.muted}>本月训练</div>
                        <div className={`${styles.stat} ${styles.num}`}>
                          12<span className={styles.statUnit}>次</span>
                        </div>
                      </div>
                      <div className={styles.statCard}>
                        <div className={styles.muted}>总训练次数</div>
                        <div className={`${styles.stat} ${styles.num}`}>
                          48<span className={styles.statUnit}>次</span>
                        </div>
                      </div>
                      <div className={styles.statCard}>
                        <div className={styles.muted}>累计完成</div>
                        <div className={`${styles.stat} ${styles.num}`}>
                          864<span className={styles.statUnit}>组</span>
                        </div>
                      </div>
                      <div className={styles.statCard}>
                        <div className={styles.muted}>累计容量</div>
                        <div className={`${styles.stat} ${styles.num}`}>
                          186420<span className={styles.statUnit}>kg</span>
                        </div>
                      </div>
                    </div>

                    <div className={styles.sectionTitle}>体重变化趋势（近 14 次）</div>
                    <div className={styles.card}>
                      <div className={styles.row}>
                        <div className={`${styles.stat} ${styles.num}`} style={{ marginTop: 0 }}>
                          65.2<span className={styles.statUnit}>kg</span>
                        </div>
                        <span className={`${styles.pill} ${styles.num}`}>区间 −0.6 kg</span>
                      </div>
                      <div className={styles.wtBars}>
                        {WEIGHT_BARS.map((item) => (
                          <div key={item.date} className={styles.wtCol}>
                            <span className={`${styles.wtVal} ${styles.num}`}>{item.weight}</span>
                            <div className={styles.wtTrack}>
                              <div
                                className={styles.wtBar}
                                style={{
                                  height: `${item.pct}%`,
                                  transform: `scaleY(${analyticsBarsReady ? 1 : 0.15})`,
                                }}
                              />
                            </div>
                            <span className={`${styles.wtDate} ${styles.num}`}>{item.date}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <WeChatTabBar active="analytics" />
                </div>

                {/* Scene 4 ends */}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Editorial 5-Chapter Reel Controls */}
      <div className={styles.controls}>
        <div className={styles.progressGrid} role="tablist" aria-label="Showcase chapters">
          {SCENES.map((item) => {
            const isDone = item.id < activeScene;
            const isCurrent = item.id === activeScene;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={item.label}
                className={`${styles.segBtn} ${isDone ? styles.segDone : ""} ${
                  isCurrent ? styles.segActive : ""
                } ${isCurrent && !isPlaying ? styles.segPaused : ""}`}
                onClick={() => handleSelectScene(item.id)}
              >
                <span className={styles.segTrack}>
                  <span
                    key={isCurrent ? `fill-${item.id}-${cycleKey}` : `fill-${item.id}`}
                    className={styles.segFill}
                    style={{ ["--seg-duration" as string]: `${item.durationMs}ms` }}
                  />
                </span>
              </button>
            );
          })}
        </div>
        <div className={styles.captionRow}>
          <span className={styles.chapterLabel}>{SCENES[activeScene].label}</span>
          <div className={styles.controlActions}>
            <button
              type="button"
              className={`${styles.soundBtn} ${soundOn ? styles.soundBtnOn : ""}`}
              aria-pressed={soundOn}
              aria-label={soundOn ? "Mute workout background music" : "Play workout background music"}
              onClick={handleToggleSound}
            >
              <svg width="10" height="10" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path
                  d="M2 4.6h2.2l2.8-2.2v7.2L4.2 7.4H2V4.6z"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
                {soundOn ? (
                  <path
                    d="M8.8 3.9a3.1 3.1 0 0 1 0 4.2"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                ) : (
                  <path
                    d="M8.5 4.4l2.2 3.2M10.7 4.4L8.5 7.6"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                )}
              </svg>
              <span>{soundOn ? "BGM ON" : "BGM OFF"}</span>
            </button>
            <button
              type="button"
              className={styles.playBtn}
              aria-label={paused ? "Play preview" : "Pause preview"}
              onClick={handleTogglePlay}
            >
              {paused || !isPlaying ? (
                <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true">
                  <polygon points="2,1 9,5 2,9" />
                </svg>
              ) : (
                <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true">
                  <rect x="2" y="1.5" width="2" height="7" rx="0.5" />
                  <rect x="6" y="1.5" width="2" height="7" rx="0.5" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
