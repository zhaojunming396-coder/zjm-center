"use client";

import { useState } from "react";
import styles from "./training-blueprint.module.css";

type BlockInfo = {
  id: string;
  weeks: string;
  name: string;
  notes: string;
  isDeload?: boolean;
};

type DayExercise = {
  name: string;
  sets: number;
  reps: string;
  rir: string;
  rest: string;
};

type ScheduleDay = {
  day: string;
  shortLabel: string;
  title: string;
  duration?: string;
  warmup?: string[];
  exercises?: DayExercise[];
  restNote?: string;
};

const BLOCKS: BlockInfo[] = [
  {
    id: "acc",
    weeks: "W1–W4",
    name: "训练量累积期",
    notes: "逐步稳定动作质量与容量，优先把目标次数区间做满。",
  },
  {
    id: "deload",
    weeks: "W5",
    name: "减量恢复周",
    notes: "总组数下调 30%–40%、复合动作减 1–2 组、RIR 提高至 3–4，不做力竭组。",
    isDeload: true,
  },
  {
    id: "int",
    weeks: "W6–W8",
    name: "强度提升期",
    notes: "在动作质量稳定前提下突破重量上限或完成更高质量的目标次数。",
  },
];

const SCHEDULE: ScheduleDay[] = [
  {
    day: "D1",
    shortLabel: "上肢 A",
    title: "上肢 A：胸背主导",
    duration: "约 75 分钟 · 7 个动作",
    warmup: ["5 分钟轻度划船机或椭圆机", "肩胛后收下沉激活 2 组", "卧推与下拉递增热身 2–3 组"],
    exercises: [
      { name: "哑铃卧推", sets: 4, reps: "8-12", rir: "RIR 2", rest: "90s" },
      { name: "高位下拉", sets: 4, reps: "8-12", rir: "RIR 2", rest: "90s" },
      { name: "上斜哑铃卧推", sets: 3, reps: "8-12", rir: "RIR 2", rest: "90s" },
      { name: "坐姿绳索划船", sets: 3, reps: "8-12", rir: "RIR 2", rest: "90s" },
      { name: "哑铃侧平举", sets: 4, reps: "12-20", rir: "RIR 1-2", rest: "60s" },
      { name: "绳索下压 / 弯举", sets: 3, reps: "10-15", rir: "RIR 1-2", rest: "60s" },
    ],
  },
  {
    day: "D2",
    shortLabel: "下肢 A",
    title: "下肢 A：股四头主导",
    duration: "约 75 分钟 · 6 个动作",
    warmup: ["5 分钟固定自行车", "髋、踝、膝动态活动", "杠铃深蹲递增热身 3 组"],
    exercises: [
      { name: "杠铃深蹲", sets: 4, reps: "6-10", rir: "RIR 2", rest: "120s" },
      { name: "腿举", sets: 3, reps: "10-12", rir: "RIR 2", rest: "90s" },
      { name: "腿屈伸", sets: 3, reps: "12-15", rir: "RIR 1-2", rest: "60s" },
      { name: "俯卧腿弯举", sets: 3, reps: "10-15", rir: "RIR 1-2", rest: "60s" },
      { name: "行走弓步", sets: 3, reps: "10-12/侧", rir: "RIR 2", rest: "90s" },
      { name: "站姿提踵", sets: 4, reps: "12-20", rir: "RIR 1-2", rest: "60s" },
    ],
  },
  {
    day: "D3",
    shortLabel: "休息",
    title: "Day 3 · 休息 / 低强度活动",
    restNote: "安排轻度步行与肩髋活动度恢复，保持每日蛋白质达标与 7.5 小时睡眠，为后半周上肢 B 蓄力。",
  },
  {
    day: "D4",
    shortLabel: "上肢 B",
    title: "上肢 B：肩背手臂主导",
    duration: "约 75 分钟 · 7 个动作",
    warmup: ["5 分钟轻度有氧", "肩袖外旋与肩胛上旋激活", "肩推动作递增热身 2–3 组"],
    exercises: [
      { name: "坐姿哑铃推肩", sets: 4, reps: "6-10", rir: "RIR 2", rest: "120s" },
      { name: "胸托划船", sets: 4, reps: "8-12", rir: "RIR 2", rest: "90s" },
      { name: "器械推胸", sets: 3, reps: "10-12", rir: "RIR 2", rest: "90s" },
      { name: "直臂下拉", sets: 3, reps: "12-15", rir: "RIR 1-2", rest: "60s" },
      { name: "面拉", sets: 3, reps: "12-20", rir: "RIR 1-2", rest: "60s" },
      { name: "上斜弯举 / 臂屈伸", sets: 3, reps: "10-15", rir: "RIR 1-2", rest: "60s" },
    ],
  },
  {
    day: "D5",
    shortLabel: "下肢 B",
    title: "下肢 B：臀腿后侧主导",
    duration: "约 80 分钟 · 7 个动作",
    warmup: ["5 分钟固定自行车", "髋铰链模式激活", "罗马尼亚硬拉递增热身 3 组"],
    exercises: [
      { name: "罗马尼亚硬拉", sets: 4, reps: "6-10", rir: "RIR 2", rest: "120s" },
      { name: "臀推", sets: 4, reps: "8-12", rir: "RIR 2", rest: "90s" },
      { name: "俯卧腿弯举", sets: 3, reps: "10-15", rir: "RIR 1-2", rest: "60s" },
      { name: "保加利亚分腿蹲", sets: 3, reps: "8-12/侧", rir: "RIR 2", rest: "90s" },
      { name: "站姿提踵", sets: 4, reps: "12-20", rir: "RIR 1-2", rest: "60s" },
      { name: "绳索卷腹", sets: 3, reps: "10-15", rir: "RIR 1-2", rest: "60s" },
    ],
  },
  {
    day: "D6",
    shortLabel: "有氧核心",
    title: "有氧 + 核心 · 恢复导向",
    duration: "约 50 分钟 · 5 个动作",
    warmup: ["轻松步行或自行车 5 分钟", "动态拉伸 3 分钟"],
    exercises: [
      { name: "二区有氧", sets: 1, reps: "20-30分钟", rir: "低-中强", rest: "0s" },
      { name: "平板支撑", sets: 3, reps: "30-60秒", rir: "中立位", rest: "60s" },
      { name: "死虫", sets: 3, reps: "10-12/侧", rir: "RIR 2", rest: "45s" },
      { name: "反向卷腹", sets: 3, reps: "12-15", rir: "RIR 1-2", rest: "45s" },
      { name: "活动度组合", sets: 1, reps: "8-10分钟", rir: "舒展", rest: "0s" },
    ],
  },
  {
    day: "D7",
    shortLabel: "休息",
    title: "Day 7 · 完全休息日",
    restNote: "睡够并检查本周训练容量与体重趋势，系统将在周一自动开启新一轮「上肢 A：胸背主导」。",
  },
];

type SuppKey = "proteinPowder" | "creatine" | "fishOil" | "curcumin";

const SUPPLEMENTS: { key: SuppKey; name: string; sub: string }[] = [
  { key: "proteinPowder", name: "蛋白粉", sub: "含 +24 g 优质蛋白（联动上方进度条）" },
  { key: "creatine", name: "肌酸", sub: "常规 5 g 维持水合与爆发表现" },
  { key: "fishOil", name: "鱼油", sub: "EPA / DHA 关节与炎症恢复" },
  { key: "curcumin", name: "姜黄素", sub: "训练后抗氧化支持" },
];

const PROTEIN_TARGET = 140;

export function TrainingBlueprint() {
  const [blockIndex, setBlockIndex] = useState<number>(0);
  const [dayIndex, setDayIndex] = useState<number>(0);

  const [dietProtein, setDietProtein] = useState<number>(106);
  const [supps, setSupps] = useState<Record<SuppKey, boolean>>({
    proteinPowder: false,
    creatine: true,
    fishOil: false,
    curcumin: false,
  });

  const activeBlock = BLOCKS[blockIndex];
  const activeDay = SCHEDULE[dayIndex];

  const powderProtein = supps.proteinPowder ? 24 : 0;
  const totalProtein = dietProtein + powderProtein;
  const proteinPct = Math.min(100, Math.round((totalProtein / PROTEIN_TARGET) * 100));
  const proteinRemaining = Math.max(0, PROTEIN_TARGET - totalProtein);
  const suppCount = Object.values(supps).filter(Boolean).length;

  const toggleSupp = (key: SuppKey) => {
    setSupps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className={styles.blueprint}>
      {/* Left: 8-Week Periodization & Day 1-7 Schedule */}
      <div className={styles.left}>
        <p className={styles.eyebrow}>BODY RECOMPOSITION · 8-WEEK PERIODIZATION</p>
        <h3 className={styles.heading}>一周 4 练身体重组蓝图</h3>

        <div className={styles.blocks} role="tablist" aria-label="8 周训练阶段">
          {BLOCKS.map((b, idx) => (
            <button
              key={b.id}
              type="button"
              role="tab"
              aria-selected={idx === blockIndex}
              className={`${styles.blockBtn} ${idx === blockIndex ? styles.blockBtnActive : ""}`}
              onClick={() => setBlockIndex(idx)}
            >
              <span className={styles.blockWeeks}>{b.weeks}</span>
              <span className={styles.blockName}>{b.name}</span>
            </button>
          ))}
        </div>

        <div className={styles.blockRule}>
          <span>{activeBlock.notes}</span>
          {activeBlock.isDeload ? <span className={styles.deloadTag}>DELOAD · RIR 3–4</span> : null}
        </div>

        <div className={styles.daysGrid} role="tablist" aria-label="每周排期">
          {SCHEDULE.map((d, idx) => (
            <button
              key={d.day}
              type="button"
              role="tab"
              aria-selected={idx === dayIndex}
              className={`${styles.dayBtn} ${idx === dayIndex ? styles.dayBtnActive : ""}`}
              onClick={() => setDayIndex(idx)}
            >
              <span className={styles.dayNo}>{d.day}</span>
              <span className={styles.dayShort}>{d.shortLabel}</span>
            </button>
          ))}
        </div>

        {activeDay.exercises ? (
          <div className={styles.dayCard}>
            <div className={styles.dayHeader}>
              <h4 className={styles.dayTitle}>{activeDay.title}</h4>
              <span className={styles.dayMeta}>{activeDay.duration}</span>
            </div>
            {activeDay.warmup ? (
              <div className={styles.warmupBox}>
                <strong>热身：</strong>
                {activeDay.warmup.join(" · ")}
              </div>
            ) : null}
            <ul className={styles.exList}>
              {activeDay.exercises.map((ex) => {
                const sets = activeBlock.isDeload && ex.sets >= 3 ? ex.sets - 1 : ex.sets;
                const rir = activeBlock.isDeload && ex.rir.startsWith("RIR") ? "RIR 3-4" : ex.rir;
                return (
                  <li key={ex.name} className={styles.exRow}>
                    <span className={styles.exName}>{ex.name}</span>
                    <span className={styles.exSpec}>
                      {sets} 组 × {ex.reps} · {rir}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : (
          <div className={styles.restCard}>
            <h4 className={styles.restTitle}>{activeDay.title}</h4>
            <p className={styles.restBody}>{activeDay.restNote}</p>
          </div>
        )}
      </div>

      {/* Right: Interactive Daily Recovery & Nutrition Card */}
      <div className={styles.right}>
        <div className={styles.nutritionCard}>
          <p className={styles.eyebrow}>PAGES/NUTRITION · RECOVERY LOOP</p>
          <div className={styles.nutHead} style={{ marginTop: 6 }}>
            <h3 className={styles.nutTitle}>今日蛋白质与补剂</h3>
            <span className={`${styles.pctPill} ${proteinPct >= 100 ? styles.pctPillDone : ""}`}>
              {proteinPct}%
            </span>
          </div>

          <div className={styles.barTrack}>
            <div className={styles.barFill} style={{ width: `${proteinPct}%` }} />
          </div>

          <div className={styles.proteinNums}>
            <span>{proteinRemaining > 0 ? `还差 ${proteinRemaining} g 达标` : "今日蛋白质目标已达成"}</span>
            <span className={styles.proteinVal}>
              {totalProtein} <span>/ {PROTEIN_TARGET} g</span>
            </span>
          </div>

          <div className={styles.quickRow}>
            <button
              type="button"
              className={styles.quickBtn}
              onClick={() => setDietProtein((v) => v + 10)}
            >
              +10g
            </button>
            <button
              type="button"
              className={styles.quickBtn}
              onClick={() => setDietProtein((v) => v + 20)}
            >
              +20g
            </button>
            <button
              type="button"
              className={styles.quickBtn}
              onClick={() => setDietProtein((v) => v + 30)}
            >
              +30g
            </button>
            <button
              type="button"
              className={styles.quickReset}
              onClick={() => {
                setDietProtein(106);
                setSupps({ proteinPowder: false, creatine: true, fishOil: false, curcumin: false });
              }}
            >
              重置 ↺
            </button>
          </div>

          <div className={styles.suppSection}>
            <div className={styles.suppHead}>
              <span className={styles.suppTitle}>日常补剂打卡</span>
              <span className={styles.suppCount}>已完成 {suppCount} / 4 项</span>
            </div>

            {SUPPLEMENTS.map((item) => {
              const on = supps[item.key];
              return (
                <div key={item.key} className={styles.suppRow}>
                  <div>
                    <span className={styles.suppName}>{item.name}</span>
                    <span className={styles.suppSub}>{item.sub}</span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={on}
                    aria-label={`${item.name}打卡开关`}
                    className={`${styles.switchBtn} ${on ? styles.switchBtnOn : ""}`}
                    onClick={() => toggleSupp(item.key)}
                  >
                    <span className={styles.switchKnob} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
