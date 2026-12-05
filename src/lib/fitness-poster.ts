export type PosterExerciseItem = {
  exerciseId: string;
  name: string;
  bestLine: string;
  isPr?: boolean;
};

export type WorkoutPosterData = {
  date: string;
  dayName: string;
  completedSetCount: number;
  totalSetCount: number;
  durationMinutes: number;
  totalVolume: number;
  timeMinutes?: number;
  notes?: string;
  exercises: PosterExerciseItem[];
};

const FONT_STACK = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", sans-serif';

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Port of miniprogram/utils/poster.js drawWorkoutPoster (750 × 1080 vertical canvas).
 */
export function drawWorkoutPoster(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  data: WorkoutPosterData,
) {
  // 1. 深墨绿背景
  ctx.fillStyle = "#1f4a35";
  ctx.fillRect(0, 0, W, H);

  // 2. 顶部极细装饰网格线
  ctx.strokeStyle = "rgba(205, 235, 122, 0.08)";
  ctx.lineWidth = 1;
  for (let x = 60; x < W; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 340);
    ctx.stroke();
  }
  for (let y = 60; y <= 300; y += 60) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // 3. 顶部日期与徽标
  ctx.fillStyle = "#cdeb7a";
  ctx.font = `600 22px ${FONT_STACK}`;
  ctx.fillText(`WORKOUT LOG  ·  ${data.date || ""}`, 56, 86);

  // 4. 训练日主标题
  ctx.fillStyle = "#ffffff";
  ctx.font = `700 54px ${FONT_STACK}`;
  ctx.fillText(data.dayName, 56, 162);

  // 5. 核心三指标卡片（单位放在标题里，数字独立一行，杜绝重叠）
  const metrics = [
    { label: "完成组数 (组)", val: `${data.completedSetCount}/${data.totalSetCount}` },
    { label: "训练时长 (分钟)", val: String(data.durationMinutes || 1) },
    data.totalVolume > 0
      ? { label: "训练容量 (kg)", val: String(data.totalVolume) }
      : { label: "计时总长 (分钟)", val: String(data.timeMinutes || 1) },
  ];
  const cardW = (W - 112 - 32) / 3;
  metrics.forEach((mt, i) => {
    const cx = 56 + i * (cardW + 16);
    roundRect(ctx, cx, 206, cardW, 136, 20);
    ctx.fillStyle = "rgba(255, 255, 255, 0.09)";
    ctx.fill();
    ctx.fillStyle = "#c9dccd";
    ctx.font = `500 20px ${FONT_STACK}`;
    ctx.fillText(mt.label, cx + 20, 248);
    ctx.fillStyle = "#cdeb7a";
    const numSize = mt.val.length >= 6 ? 34 : 40;
    ctx.font = `600 ${numSize}px ${FONT_STACK}`;
    ctx.fillText(mt.val, cx + 20, 308);
  });

  // 6. 白色动作清单卡片
  roundRect(ctx, 56, 376, W - 112, 540, 28);
  ctx.fillStyle = "#f4f5f0";
  ctx.fill();

  ctx.fillStyle = "#7a8577";
  ctx.font = `600 22px ${FONT_STACK}`;
  ctx.fillText("本次完成动作", 92, 428);

  const list = data.exercises || [];
  list.forEach((ex, i) => {
    const y = 486 + i * 68;
    if (i > 0) {
      ctx.strokeStyle = "#e6e9e1";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(92, y - 40);
      ctx.lineTo(W - 92, y - 40);
      ctx.stroke();
    }
    ctx.fillStyle = "#1b2620";
    ctx.font = `600 28px ${FONT_STACK}`;
    const titleText = `${i + 1}. ${ex.name}`;
    ctx.fillText(titleText, 92, y);

    if (ex.isPr) {
      const badgeX = 92 + ctx.measureText(titleText).width + 14;
      roundRect(ctx, badgeX, y - 24, 62, 30, 15);
      ctx.fillStyle = "#f2b705";
      ctx.fill();
      ctx.fillStyle = "#2b2100";
      ctx.font = `800 18px ${FONT_STACK}`;
      ctx.fillText("PR", badgeX + 18, y - 3);
    }

    ctx.fillStyle = "#2d6347";
    ctx.font = `600 26px ${FONT_STACK}`;
    const wVal = ctx.measureText(ex.bestLine).width;
    ctx.fillText(ex.bestLine, W - 92 - wVal, y);
  });

  if (data.notes) {
    const noteY = 486 + Math.max(list.length, 1) * 68 + 16;
    if (noteY < 870) {
      ctx.fillStyle = "#7a8577";
      ctx.font = `400 22px ${FONT_STACK}`;
      const trimmed = data.notes.length > 26 ? `${data.notes.slice(0, 26)}…` : data.notes;
      ctx.fillText(`“${trimmed}”`, 92, noteY);
    }
  }

  // 7. 底部品牌栏
  ctx.fillStyle = "#c9dccd";
  ctx.font = `600 24px ${FONT_STACK}`;
  ctx.fillText("DOODIE 训练助手 · 0.4.0", 56, H - 64);
  ctx.fillStyle = "#cdeb7a";
  const tag = "ADAPTIVE TRAINING";
  ctx.fillText(tag, W - 56 - ctx.measureText(tag).width, H - 64);
}
