"use client";

import { useState } from "react";
import {
  buildWarmupSets,
  calculateEpley1RM,
  EXERCISE_FILTER_GROUPS,
  FITNESS_EXERCISES,
  recommendNextSession,
  type ExerciseFilterGroup,
  type FitnessExercise,
} from "@/data/fitness-exercises";
import styles from "./exercise-atlas.module.css";

export function ExerciseAtlas() {
  const [filter, setFilter] = useState<"all" | ExerciseFilterGroup>("all");
  const [selectedId, setSelectedId] = useState<string>("lat_pulldown");

  const [weight, setWeight] = useState<number>(45);
  const [reps, setReps] = useState<number>(12);
  const [rir, setRir] = useState<number>(2);

  const visibleExercises =
    filter === "all"
      ? FITNESS_EXERCISES
      : FITNESS_EXERCISES.filter((ex) => ex.bodyPart === filter);

  const selected: FitnessExercise =
    FITNESS_EXERCISES.find((ex) => ex.id === selectedId) ?? FITNESS_EXERCISES[0];

  const handleSelectExercise = (ex: FitnessExercise) => {
    setSelectedId(ex.id);
    setWeight(ex.defaultWeight);
    setReps(ex.defaultReps);
    setRir(ex.targetRir ?? 2);
  };

  const e1rm = calculateEpley1RM(weight, reps, rir);
  const warmups = buildWarmupSets(weight, selected.weightStep);
  const advice = recommendNextSession({
    weight,
    reps,
    rir,
    targetMinReps: selected.targetMinReps,
    targetMaxReps: selected.targetMaxReps,
    step: selected.weightStep,
  });

  return (
    <div className={styles.atlas}>
      <div className={styles.sidebar}>
        <div className={styles.filterRow} role="tablist" aria-label="按肌群筛选动作">
          {EXERCISE_FILTER_GROUPS.map((grp) => (
            <button
              key={grp.key}
              type="button"
              role="tab"
              aria-selected={filter === grp.key}
              className={`${styles.filterBtn} ${filter === grp.key ? styles.filterBtnActive : ""}`}
              onClick={() => {
                setFilter(grp.key);
                const nextList =
                  grp.key === "all"
                    ? FITNESS_EXERCISES
                    : FITNESS_EXERCISES.filter((e) => e.bodyPart === grp.key);
                if (nextList.length > 0 && !nextList.some((e) => e.id === selectedId)) {
                  handleSelectExercise(nextList[0]);
                }
              }}
            >
              {grp.label}
            </button>
          ))}
        </div>

        <div className={styles.list} role="listbox" aria-label="内置 29 个动作列表">
          {visibleExercises.map((ex) => {
            const active = ex.id === selected.id;
            return (
              <button
                key={ex.id}
                type="button"
                role="option"
                aria-selected={active}
                className={`${styles.listItem} ${active ? styles.listItemActive : ""}`}
                onClick={() => handleSelectExercise(ex)}
              >
                <span>
                  <span className={styles.itemZh}>{ex.nameZh}</span>
                  <span className={styles.itemSub}>{ex.primaryMuscles}</span>
                </span>
                <span className={styles.itemPart}>{ex.partLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className={styles.detail}>
        <div className={styles.detailTop}>
          <div>
            <div className={styles.gifStage}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={selected.gifSrc} alt={`${selected.nameZh} 3D 动作演示`} />
            </div>
            <p className={styles.attr}>© Gym visual — https://gymvisual.com/</p>
          </div>

          <div>
            <div className={styles.exTitleRow}>
              <h3 className={styles.exName}>{selected.nameZh}</h3>
              <span className={styles.exEn}>{selected.nameEn}</span>
            </div>
            <div className={styles.metaPills}>
              <span className={styles.metaPill}>主练：{selected.primaryMuscles}</span>
              <span className={styles.metaPill}>目标：{selected.targetReps}</span>
              {selected.tempo ? <span className={styles.metaPill}>节奏 {selected.tempo}</span> : null}
            </div>

            <div className={styles.forceBox}>
              <strong>怎么发力：</strong>
              {selected.forceCue}
            </div>

            <ol className={styles.stepsList}>
              {selected.steps.slice(0, 3).map((step, i) => (
                <li key={step}>
                  <span className={styles.stepNo}>{i + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Rule-Based Progression & Warmup Lab */}
        <div className={styles.lab}>
          <div className={styles.labHead}>
            <p className={styles.labEyebrow}>PROGRESSION &amp; WARM-UP SIMULATOR · PURE RULE ENGINE</p>
            <span className={styles.labSub}>调一组刚才的表现，实时推算下次配重与热身组</span>
          </div>

          {selected.trackingType === "weight_reps" ? (
            <>
              <div className={styles.labGrid}>
                <div className={styles.ctrlBox}>
                  <span className={styles.ctrlLabel}>上次重量</span>
                  <div className={styles.ctrlRow}>
                    <button
                      type="button"
                      className={styles.stepBtn}
                      aria-label="减少重量"
                      onClick={() =>
                        setWeight((w) => Math.max(selected.weightStep, Number((w - selected.weightStep).toFixed(1))))
                      }
                    >
                      −
                    </button>
                    <span className={styles.ctrlVal}>{weight} kg</span>
                    <button
                      type="button"
                      className={styles.stepBtn}
                      aria-label="增加重量"
                      onClick={() =>
                        setWeight((w) => Number((w + selected.weightStep).toFixed(1)))
                      }
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className={styles.ctrlBox}>
                  <span className={styles.ctrlLabel}>完成次数</span>
                  <div className={styles.ctrlRow}>
                    <button
                      type="button"
                      className={styles.stepBtn}
                      aria-label="减少次数"
                      onClick={() => setReps((r) => Math.max(1, r - 1))}
                    >
                      −
                    </button>
                    <span className={styles.ctrlVal}>{reps} 次</span>
                    <button
                      type="button"
                      className={styles.stepBtn}
                      aria-label="增加次数"
                      onClick={() => setReps((r) => Math.min(30, r + 1))}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className={styles.ctrlBox}>
                  <span className={styles.ctrlLabel}>余力 RIR</span>
                  <div className={styles.ctrlRow}>
                    <button
                      type="button"
                      className={styles.stepBtn}
                      aria-label="减少 RIR"
                      onClick={() => setRir((v) => Math.max(0, v - 1))}
                    >
                      −
                    </button>
                    <span className={styles.ctrlVal}>RIR {rir}</span>
                    <button
                      type="button"
                      className={styles.stepBtn}
                      aria-label="增加 RIR"
                      onClick={() => setRir((v) => Math.min(5, v + 1))}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              <div className={styles.outputGrid}>
                <div className={styles.outCard}>
                  <span className={styles.outLabel}>估算 1RM（Epley）</span>
                  <span className={styles.outVal}>{e1rm ? `${e1rm} kg` : "—"}</span>
                </div>
                <div className={styles.outCard}>
                  <span className={styles.outLabel}>热身递进（50%×8 · 75%×5）</span>
                  <span className={styles.outVal}>
                    {warmups.length ? warmups.map((w) => `${w.weight}×${w.reps}`).join(" · ") : "轻重量免热身"}
                  </span>
                </div>
                <div className={`${styles.outCard} ${styles.outCardHighlight}`}>
                  <span className={styles.outLabel}>下次系统建议</span>
                  <span className={styles.outVal}>
                    {advice.suggestedWeight ? `${advice.suggestedWeight} kg` : "维持节奏"}
                  </span>
                </div>
              </div>
              <p className={styles.adviceReason}>
                <strong>{advice.headline}：</strong>
                {advice.reason}
              </p>
            </>
          ) : (
            <p className={styles.adviceReason}>
              <strong>自重 / 计时类动作：</strong>
              {advice.reason} 建议目标：{selected.targetReps}，组间休息 {selected.restSeconds}s。
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
