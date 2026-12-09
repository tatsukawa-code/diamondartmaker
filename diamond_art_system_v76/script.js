const canvas = document.getElementById("designCanvas");

const ctx = canvas.getContext("2d");

const startScreen = document.getElementById("startScreen");

const editorScreen = document.getElementById("editorScreen");

const startButton = document.getElementById("startButton");

const canvasSizeSelect = document.getElementById("canvasSize");

const editorCanvasSizeSelect = document.getElementById("editorCanvasSize");

const backgroundColorInput = document.getElementById("backgroundColor");

const backgroundColorCode = document.getElementById("backgroundColorCode");


const objectColorInput = document.getElementById("objectColor");

const objectColorCode = document.getElementById("objectColorCode");

const selectedObjectColorInput = document.getElementById("selectedObjectColor");

const selectedObjectColorCode = document.getElementById("selectedObjectColorCode");

const motifScaleInput = document.getElementById("motifScale");

const motifRotationInput = document.getElementById("motifRotation");
const motifRotationTargetSelect = document.getElementById("motifRotationTarget");
const motifScaleTargetSelect = document.getElementById("motifScaleTarget");
const geometricRowsValue = document.getElementById("geometricRowsValue");
const geometricColsValue = document.getElementById("geometricColsValue");
const geometricSpacingInput = document.getElementById("geometricSpacing");
const selectedInfo = document.getElementById("selectedInfo");

// v24 幾何学配置コントロール
const geometricPatternSelect = document.getElementById("geometricPattern");
const geometricRowsInput = document.getElementById("geometricRows");
const geometricColsInput = document.getElementById("geometricCols");
const geometricMotifSelect = document.getElementById("geometricMotif");

let geometricLayout = null;

const helpButton = document.getElementById("helpButton");

const helpModal = document.getElementById("helpModal");

const closeHelpButton = document.getElementById("closeHelpButton");

const canvasConfirmModal = document.getElementById("canvasConfirmModal");

const closeConfirmButton = document.getElementById("closeConfirmButton");

const cancelCanvasChangeButton = document.getElementById("cancelCanvasChangeButton");

const applyCanvasChangeButton = document.getElementById("applyCanvasChangeButton");

// 1ビーズを編集画面上の30描画単位として扱い、モチーフが見やすい大きさを保つ。
const DESIGN_PIXELS_PER_BEAD = 30;
let canvasBeadCols = 50;
let canvasBeadRows = 50;
let canvasWidthMm = 125;
let canvasHeightMm = 125;
let canvasWidth = canvasBeadCols * DESIGN_PIXELS_PER_BEAD;
let canvasHeight = canvasBeadRows * DESIGN_PIXELS_PER_BEAD;

let backgroundColor = "#FFFFFF";


let selectedMotifType = "circle";

let selectedMotif = null;

let motifs = [];

//モチーフを識別する番号の次の値を保存
let nextMotifId = 1;

// 確認待ちのキャンバスサイズ

let pendingCanvasSize = null;

// -------------------------

// 初期設定から制作開始

// -------------------------

startButton.addEventListener("click", () => {

  applyCanvasSizeFromSelect();

  editorCanvasSizeSelect.value = `${canvasBeadCols}x${canvasBeadRows}`;

  startScreen.classList.add("hidden");

  editorScreen.classList.remove("hidden");

  motifs = [];

  selectedMotif = null;

  // v25では「制作を開始」した時点で、設定した格子・モチーフを
  // キャンバスへ自動反映する。
  geometricLayout = null;
  generateGeometricLayout();

  updateSelectedUI();

  drawCanvas();

});

// -------------------------

// キャンバス設定変更

// -------------------------

//

// セレクトボックスの値が変わっただけでは、

// まだ変更を適用しません。

// オブジェクトが存在する場合は確認画面を出します。

// -------------------------

editorCanvasSizeSelect.addEventListener("change", () => {

  const size = readCanvasSize(editorCanvasSizeSelect);

  if (
    size.beadCols === canvasBeadCols &&
    size.beadRows === canvasBeadRows &&
    size.widthMm === canvasWidthMm &&
    size.heightMm === canvasHeightMm
  ) {

    return;

  }

  if (motifs.length > 0) {

    pendingCanvasSize = size;

    // 確認が終わるまでは、表示上も現在のサイズに戻す

    editorCanvasSizeSelect.value = `${canvasBeadCols}x${canvasBeadRows}`;

    canvasConfirmModal.classList.remove("hidden");

  } else {

    applyCanvasSize(size);

  }

});

function applyCanvasSizeFromSelect() {

  applyCanvasSize(readCanvasSize(canvasSizeSelect));

}

function readCanvasSize(select) {
  const [beadCols, beadRows] = select.value.split("x").map(Number);
  const option = select.options[select.selectedIndex];
  return {
    beadCols,
    beadRows,
    widthMm: Number(option.dataset.widthMm),
    heightMm: Number(option.dataset.heightMm)
  };
}

function applyCanvasSize(size) {

  canvasBeadCols = size.beadCols;
  canvasBeadRows = size.beadRows;
  canvasWidthMm = size.widthMm;
  canvasHeightMm = size.heightMm;
  canvasWidth = canvasBeadCols * DESIGN_PIXELS_PER_BEAD;
  canvasHeight = canvasBeadRows * DESIGN_PIXELS_PER_BEAD;

  canvas.width = canvasWidth;

  canvas.height = canvasHeight;

  if (editorCanvasSizeSelect) {

    editorCanvasSizeSelect.value = `${canvasBeadCols}x${canvasBeadRows}`;

  }

  motifs = [];

  selectedMotif = null;

  updateSelectedUI();

  drawCanvas();

  // キャンバスサイズ変更後も、現在の幾何学配置設定を維持して再生成する。
  if (geometricPatternSelect) {
    generateGeometricLayout();
  }

}

// 「変更を適用」

applyCanvasChangeButton.addEventListener("click", () => {

  if (!pendingCanvasSize) return;

  applyCanvasSize(pendingCanvasSize);

  pendingCanvasSize = null;

  canvasConfirmModal.classList.add("hidden");

});

// 「キャンセル」

cancelCanvasChangeButton.addEventListener("click", cancelCanvasSizeChange);

closeConfirmButton.addEventListener("click", cancelCanvasSizeChange);

function cancelCanvasSizeChange() {

  pendingCanvasSize = null;

  // 実際のキャンバスサイズをセレクトボックスに戻す

  editorCanvasSizeSelect.value = `${canvasBeadCols}x${canvasBeadRows}`;

  canvasConfirmModal.classList.add("hidden");

}

// -------------------------
// 使い方（2枚切り替え）
// -------------------------

const helpImage1 = document.getElementById("helpImage1");
const helpImage2 = document.getElementById("helpImage2");
const helpPrevButton = document.getElementById("helpPrevButton");
const helpNextButton = document.getElementById("helpNextButton");
const helpPage1Button = document.getElementById("helpPage1Button");
const helpPage2Button = document.getElementById("helpPage2Button");
const helpPageCaption = document.getElementById("helpPageCaption");

let helpPage = 1;

function showHelpPage(page) {

  helpPage = page === 2 ? 2 : 1;

  const isFirst = helpPage === 1;

  helpImage1.classList.toggle("active", isFirst);
  helpImage2.classList.toggle("active", !isFirst);

  helpPage1Button.classList.toggle("active", isFirst);
  helpPage2Button.classList.toggle("active", !isFirst);

  helpPrevButton.disabled = isFirst;
  helpNextButton.disabled = !isFirst;

  helpPageCaption.textContent = isFirst
    ? "1 / 2　キャンバス画面のモチーフ配置"
    : "2 / 2　設計図出力画面の説明";

}

helpButton.addEventListener("click", () => {

  helpModal.classList.remove("hidden");
  showHelpPage(1);

});

closeHelpButton.addEventListener("click", () => {

  helpModal.classList.add("hidden");

});

helpPrevButton.addEventListener("click", () => {

  if (helpPage === 2) showHelpPage(1);

});

helpNextButton.addEventListener("click", () => {

  if (helpPage === 1) showHelpPage(2);

});

helpPage1Button.addEventListener("click", () => showHelpPage(1));
helpPage2Button.addEventListener("click", () => showHelpPage(2));

// モーダル外をクリックしたら閉じる
helpModal.addEventListener("click", (event) => {

  if (event.target === helpModal) {
    helpModal.classList.add("hidden");
  }

});

// 使い方画面では左右キーでも切り替え可能
document.addEventListener("keydown", (event) => {

  if (helpModal.classList.contains("hidden")) return;

  if (event.key === "ArrowLeft" && helpPage === 2) {
    showHelpPage(1);
  } else if (event.key === "ArrowRight" && helpPage === 1) {
    showHelpPage(2);
  } else if (event.key === "Escape") {
    helpModal.classList.add("hidden");
  }

});

canvasConfirmModal.addEventListener("click", (event) => {

  if (event.target === canvasConfirmModal) {

    cancelCanvasSizeChange();

  }

});

// -------------------------

// 背景

// -------------------------

backgroundColorInput.addEventListener("input", () => {

  backgroundColor = backgroundColorInput.value.toUpperCase();

  backgroundColorCode.textContent = backgroundColor;

  drawCanvas();

});

// -------------------------

// オブジェクト色

// -------------------------

objectColorInput.addEventListener("input", () => {
  const color = objectColorInput.value.toUpperCase();
  objectColorCode.textContent = color;

  // 幾何学配置の図形色は、配置済みの全モチーフへ即時反映する。
  motifs.forEach((motif) => { motif.color = color; });
  drawCanvas();
});

// -------------------------

// モチーフ選択

// -------------------------

document.querySelectorAll(".motif-button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".motif-button").forEach((b) => b.classList.remove("selected"));
    button.classList.add("selected");
    selectedMotifType = button.dataset.motif;
    const defaultColors = {
      leaf: "#D9821F",
      flower: "#E7A83E",
      circle: "#C97816",
      diamond: "#D6A64F"
    };
    if (defaultColors[selectedMotifType] && objectColorInput) {
      objectColorInput.value = defaultColors[selectedMotifType];
      if (objectColorCode) objectColorCode.textContent = defaultColors[selectedMotifType];
    }
  });
});

const initialMotifButton = document.querySelector('.motif-button[data-motif="leaf"]');
if (initialMotifButton) initialMotifButton.classList.add("selected");

// -------------------------

// モチーフ追加

// -------------------------

// -------------------------

// 選択中オブジェクトの色

// -------------------------

if (selectedObjectColorInput) selectedObjectColorInput.addEventListener("input", () => {

  if (!selectedMotif) return;

  const color = selectedObjectColorInput.value.toUpperCase();

  selectedMotif.color = color;

  if (selectedObjectColorCode) selectedObjectColorCode.textContent = color;

  // 「オブジェクト色」にも同期

  objectColorInput.value = color;

  objectColorCode.textContent = color;

  drawCanvas();

});

// -------------------------

// モチーフ削除

// -------------------------

// -------------------------

// 大きさ・回転

// -------------------------

if (motifScaleInput) motifScaleInput.addEventListener("input", () => {
  const value = Number(motifScaleInput.value);
  const target = motifScaleTargetSelect ? motifScaleTargetSelect.value : "selected";
  if (target === "all") {
    if (motifs.length === 0) return;
    motifs.forEach(motif => { motif.scale = value; });
  } else {
    if (!selectedMotif) return;
    selectedMotif.scale = value;
  }
  updateSelectedUI();
  drawCanvas();
});

if (motifScaleTargetSelect) motifScaleTargetSelect.addEventListener("change", () => {
  updateSelectedUI();
});

if (motifRotationInput) motifRotationInput.addEventListener("input", () => {
  const value = Number(motifRotationInput.value);
  const target = motifRotationTargetSelect ? motifRotationTargetSelect.value : "selected";
  if (target === "all") {
    if (motifs.length === 0) return;
    motifs.forEach(motif => { motif.rotation = value; });
  } else {
    if (!selectedMotif) return;
    selectedMotif.rotation = value;
  }
  updateSelectedUI();
  drawCanvas();
});

if (motifRotationTargetSelect) motifRotationTargetSelect.addEventListener("change", () => {
  updateSelectedUI();
});

// -------------------------

// Canvas上のマウス操作

// -------------------------

canvas.addEventListener("pointerdown", (event) => {

  const point = getCanvasPoint(event);

  for (let i = motifs.length - 1; i >= 0; i--) {

    const motif = motifs[i];

    if (isPointInsideMotif(point.x, point.y, motif)) {

      selectedMotif = motif;

      selectedMotif = motif;
      updateSelectedUI();
      drawCanvas();
      return;

    }

  }

  selectedMotif = null;

  updateSelectedUI();

  drawCanvas();

});

// -------------------------

// Canvas座標へ変換

// -------------------------

function getCanvasPoint(event) {

  const rect = canvas.getBoundingClientRect();

  return {

    x: (event.clientX - rect.left) * (canvas.width / rect.width),

    y: (event.clientY - rect.top) * (canvas.height / rect.height)

  };

}

// -------------------------

// オブジェクト判定

// -------------------------

function isPointInsideMotif(x, y, motif) {

  const radius = 55 * motif.scale;

  return (

    Math.abs(x - motif.x) <= radius &&

    Math.abs(y - motif.y) <= radius

  );

}

// -------------------------

// 描画

// -------------------------

function drawCanvas() {

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawBackground();

  // 選択した「斜め格子／円周格子」の基準線をキャンバス上に表示する。
  // モチーフの下に描画することで、格子とモチーフの対応関係を確認できる。
  drawGeometricGrid();

  motifs.forEach((motif) => {

    drawMotif(motif);

  });

}

// -------------------------

// 幾何学格子の基準線
// -------------------------
function drawGeometricGrid() {
  const settings = getGeometricSettings();
  if (!geometricLayout || !geometricLayout.positions || geometricLayout.positions.length === 0) return;

  const positions = geometricLayout.positions;
  const rows = settings.rows;
  const cols = settings.cols;

  ctx.save();
  ctx.strokeStyle = "rgba(61, 42, 32, 0.24)";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([7, 6]);

  // 2点を通る無限直線をキャンバスの四辺までクリップして描く。
  // これにより、格子線がモチーフ列の途中で止まらず、キャンバス端まで続く。
  function drawLineToCanvasEdge(a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const eps = 1e-8;
    if (Math.abs(dx) < eps && Math.abs(dy) < eps) return;

    const hits = [];
    if (Math.abs(dx) > eps) {
      const tLeft = (0 - a.x) / dx;
      const yLeft = a.y + tLeft * dy;
      if (yLeft >= 0 && yLeft <= canvasHeight) hits.push({x: 0, y: yLeft});
      const tRight = (canvasWidth - a.x) / dx;
      const yRight = a.y + tRight * dy;
      if (yRight >= 0 && yRight <= canvasHeight) hits.push({x: canvasWidth, y: yRight});
    }
    if (Math.abs(dy) > eps) {
      const tTop = (0 - a.y) / dy;
      const xTop = a.x + tTop * dx;
      if (xTop >= 0 && xTop <= canvasWidth) hits.push({x: xTop, y: 0});
      const tBottom = (canvasHeight - a.y) / dy;
      const xBottom = a.x + tBottom * dx;
      if (xBottom >= 0 && xBottom <= canvasWidth) hits.push({x: xBottom, y: canvasHeight});
    }
    const unique = hits.filter((p, i) => hits.findIndex(q => Math.hypot(q.x-p.x, q.y-p.y) < 0.5) === i);
    if (unique.length < 2) return;

    let p1 = unique[0], p2 = unique[1], maxD = 0;
    for (let i = 0; i < unique.length; i++) {
      for (let j = i + 1; j < unique.length; j++) {
        const d = Math.hypot(unique[i].x - unique[j].x, unique[i].y - unique[j].y);
        if (d > maxD) { maxD = d; p1 = unique[i]; p2 = unique[j]; }
      }
    }
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
  }

  if (settings.pattern === "diagonal") {
    // buildIdealPositions() と同じ2方向の基底を使う。
    // したがって、格子線は必ず実際に配置されたモチーフを通る。
    const angle = 35 * Math.PI / 180;
    const ux = Math.cos(angle), uy = Math.sin(angle);
    const vx = Math.cos(angle), vy = -Math.sin(angle);
    const span = Math.max(1, (settings.cols - 1) + (settings.rows - 1));
    const bounds = getMotifBounds(settings.motif);
    const marginX = Math.max(24, bounds.width * 0.5 + 8);
    const marginY = Math.max(24, bounds.height * 0.5 + 8);
    const usableW = Math.max(100, canvasWidth - marginX * 2);
    const usableH = Math.max(100, canvasHeight - marginY * 2);
    const spacing = Math.max(52, Math.min(
      usableW / (span * (ux + vx) / 2),
      usableH / (span * (uy - vy) / 2)
    )) * settings.spacingScale;

    // r固定：右肩下がり方向の線。c固定：右肩上がり方向の線。
    for (let r = 0; r < settings.rows; r++) {
      const rr = r - (settings.rows - 1) / 2;
      const p = {
        x: canvasWidth / 2 + rr * spacing * vx,
        y: canvasHeight / 2 + rr * spacing * vy
      };
      drawLineToCanvasEdge(
        { x: p.x - ux * Math.hypot(canvasWidth, canvasHeight), y: p.y - uy * Math.hypot(canvasWidth, canvasHeight) },
        { x: p.x + ux * Math.hypot(canvasWidth, canvasHeight), y: p.y + uy * Math.hypot(canvasWidth, canvasHeight) }
      );
    }
    for (let c = 0; c < settings.cols; c++) {
      const cc = c - (settings.cols - 1) / 2;
      const p = {
        x: canvasWidth / 2 + cc * spacing * ux,
        y: canvasHeight / 2 + cc * spacing * uy
      };
      drawLineToCanvasEdge(
        { x: p.x - vx * Math.hypot(canvasWidth, canvasHeight), y: p.y - vy * Math.hypot(canvasWidth, canvasHeight) },
        { x: p.x + vx * Math.hypot(canvasWidth, canvasHeight), y: p.y + vy * Math.hypot(canvasWidth, canvasHeight) }
      );
    }


  } else if (settings.pattern === "ring") {
    const cx = canvasWidth / 2;
    const cy = canvasHeight / 2;
    const radii = geometricLayout.radii || [];
    const angles = geometricLayout.angles || [];

    // 円周格子：中心を囲む全てのモチーフ円周と、一番外側の円周線をキャンバス端付近まで描く。
    radii.forEach((radius) => {
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
    });

    // 列に対応する放射線はキャンバス端まで延長する。
    angles.forEach((a) => {
      const dx = Math.cos(a), dy = Math.sin(a);
      const candidates = [];
      if (Math.abs(dx) > 1e-8) {
        let t = (0-cx)/dx; if (cy+t*dy>=0 && cy+t*dy<=canvasHeight) candidates.push({x:0,y:cy+t*dy});
        t = (canvasWidth-cx)/dx; if (cy+t*dy>=0 && cy+t*dy<=canvasHeight) candidates.push({x:canvasWidth,y:cy+t*dy});
      }
      if (Math.abs(dy) > 1e-8) {
        let t = (0-cy)/dy; if (cx+t*dx>=0 && cx+t*dx<=canvasWidth) candidates.push({x:cx+t*dx,y:0});
        t = (canvasHeight-cy)/dy; if (cx+t*dx>=0 && cx+t*dx<=canvasWidth) candidates.push({x:cx+t*dx,y:canvasHeight});
      }
      if (candidates.length >= 2) {
        ctx.beginPath();
        ctx.moveTo(candidates[0].x, candidates[0].y);
        ctx.lineTo(candidates[1].x, candidates[1].y);
        ctx.stroke();
      }
    });
  }
  ctx.restore();
}

// -------------------------

// 背景描画

// -------------------------

function drawBackground() {
  ctx.save();
  ctx.fillStyle = backgroundColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.restore();
}

// -------------------------

// モチーフ描画

// -------------------------

function drawMotif(motif) {

  ctx.save();

  ctx.translate(motif.x, motif.y);

  ctx.rotate((motif.rotation * Math.PI) / 180);

  ctx.scale(motif.scale, motif.scale);

  if (selectedMotif && selectedMotif.id === motif.id) {

    ctx.strokeStyle = "#9b733f";

    ctx.lineWidth = 2;

    ctx.setLineDash([6, 4]);

    ctx.strokeRect(-62, -62, 124, 124);

    ctx.setLineDash([]);

  }

  switch (motif.type) {

    case "leaf":

      drawLeaf(motif.color);

      break;

    case "flower":

      drawFlower(motif.color);

      break;

    case "circle":

      drawCircle(motif.color);

      break;

    case "diamond":

      drawDiamond(motif.color);

      break;

  }

  ctx.restore();

}

//　葉描画drawCircle(引数:色)

function drawLeaf(color) {

  ctx.fillStyle = color;

  ctx.strokeStyle = darkenColor(color, 0.35);

  ctx.lineWidth = 2;

  ctx.beginPath();

  ctx.moveTo(0, 55);

  ctx.quadraticCurveTo(-50, 15, 0, -50); //左曲線

  ctx.quadraticCurveTo(50, 15, 0, 55);　//右曲線

  ctx.closePath();

  ctx.fill();

  ctx.stroke();

}

//　花描画drawCircle(引数:色)

function drawFlower(color) {

  const petalCount = 5;

  const petalRadius = 24;

  ctx.fillStyle = color;

  ctx.strokeStyle = darkenColor(color, 0.35);

  ctx.lineWidth = 2;

  for (let i = 0; i < petalCount; i++) {

    //360度を花びら分で分けて配置する

    const angle = (Math.PI * 2 * i) / petalCount;

    ctx.beginPath();

    //花びらを描く

    ctx.ellipse(

      Math.cos(angle) * 25,　//中心のX座標

      Math.sin(angle) * 25,　//中心のY座標

      petalRadius,　//横半径

      16, //縦半径

      angle, //回転角度

      0, //開始角度

      Math.PI * 2　//終了角度

    );

    ctx.fill();

    ctx.stroke();

  }

  // 中心は少し暗めにする

  ctx.fillStyle = darkenColor(color, 0.18);

  ctx.beginPath();

  ctx.arc(0, 0, 18, 0, Math.PI * 2);

  ctx.fill();

  ctx.stroke();

}

//　円描画drawCircle(引数:色)

function drawCircle(color) {

  ctx.fillStyle = color;

  ctx.strokeStyle = darkenColor(color, 0.35);

  ctx.lineWidth = 2;

  ctx.beginPath();

  ctx.arc(0, 0, 48, 0, Math.PI * 2);

  ctx.fill();

  ctx.stroke();

}

//　菱形描画drawDiamond(引数:色)

function drawDiamond(color) {

  ctx.fillStyle = color;

  ctx.strokeStyle = darkenColor(color, 0.35);

  ctx.lineWidth = 2;

  ctx.beginPath();

  ctx.moveTo(0, -55);

  ctx.lineTo(50, 0);

  ctx.lineTo(0, 55);

  ctx.lineTo(-50, 0);

  ctx.closePath();

  ctx.fill();

  ctx.stroke();

}

// -------------------------

// 色を少し暗くする

// -------------------------

function darkenColor(hex, amount) {

  let r = parseInt(hex.slice(1, 3), 16);

  let g = parseInt(hex.slice(3, 5), 16);

  let b = parseInt(hex.slice(5, 7), 16);

  r = Math.max(0, Math.round(r * (1 - amount)));

  g = Math.max(0, Math.round(g * (1 - amount)));

  b = Math.max(0, Math.round(b * (1 - amount)));

  return `rgb(${r}, ${g}, ${b})`;

}

// -------------------------

// UI更新

// -------------------------

function updateSelectedUI() {
  const scaleValue = document.getElementById("motifScaleValue");
  const rotationValue = document.getElementById("motifRotationValue");

  if (!selectedMotif) {
    if (selectedInfo) selectedInfo.textContent = "オブジェクト未選択";
    if (selectedObjectColorInput) selectedObjectColorInput.disabled = true;
    if (selectedObjectColorCode) selectedObjectColorCode.textContent = "モチーフを選択してください";
    if (motifScaleInput) {
      const target = motifScaleTargetSelect ? motifScaleTargetSelect.value : "selected";
      motifScaleInput.value = target === "all" && motifs.length ? motifs[0].scale : 0.75;
    }
    if (motifRotationInput) {
      const target = motifRotationTargetSelect ? motifRotationTargetSelect.value : "selected";
      motifRotationInput.value = target === "all" && motifs.length ? motifs[0].rotation : 0;
    }
    if (scaleValue) scaleValue.textContent = `${Number(motifScaleInput?.value || 0.75).toFixed(1)}倍`;
    if (rotationValue) rotationValue.textContent = `${Math.round(Number(motifRotationInput?.value || 0))}°`;
    return;
  }

  if (selectedInfo) {
    selectedInfo.textContent = `選択中：${getMotifName(selectedMotif.type)} #${selectedMotif.id}`;
  }
  if (selectedObjectColorInput) {
    selectedObjectColorInput.disabled = false;
    selectedObjectColorInput.value = (selectedMotif.color || "#D9821F").toUpperCase();
  }
  if (selectedObjectColorCode) {
    selectedObjectColorCode.textContent = (selectedMotif.color || "#D9821F").toUpperCase();
  }
  if (motifScaleInput) {
    const target = motifScaleTargetSelect ? motifScaleTargetSelect.value : "selected";
    motifScaleInput.value = target === "all" && motifs.length ? motifs[0].scale : selectedMotif.scale;
  }
  if (motifRotationInput) {
    const target = motifRotationTargetSelect ? motifRotationTargetSelect.value : "selected";
    motifRotationInput.value = target === "all" && motifs.length ? motifs[0].rotation : selectedMotif.rotation;
  }
  if (scaleValue) scaleValue.textContent = `${Number(motifScaleInput?.value || selectedMotif.scale).toFixed(1)}倍`;
  if (rotationValue) rotationValue.textContent = `${Math.round(Number(motifRotationInput?.value || selectedMotif.rotation))}°`;
}

function getMotifName(type) {

  const names = {

    leaf: "葉",

    flower: "花",

    circle: "円",

    diamond: "菱形"

  };

  return names[type] || type;

}

// =====================================================
// v24 幾何学的配置エンジン
// 「理想的な幾何学配置」と「実際の制作時のズレ」を分離する。
// ズレはランダムな局所誤差＋少しずつ蓄積する移動誤差として表現する。
// =====================================================
function getGeometricSettings() {
  return {
    pattern: geometricPatternSelect ? geometricPatternSelect.value : "diagonal",
    rows: Math.max(1, Math.min(10, Number(geometricRowsInput?.value) || 3)),
    cols: Math.max(1, Math.min(10, Number(geometricColsInput?.value) || 4)),
    spacingScale: Math.max(0.5, Math.min(1, (Number(geometricSpacingInput?.value) || 100) / 100)),
    motif: geometricMotifSelect ? geometricMotifSelect.value : "leaf"
  };
}

function buildIdealPositions(settings) {
  const positions = [];
  const cx = canvasWidth / 2;
  const cy = canvasHeight / 2;
  const bounds = getMotifBounds(settings.motif);
  const marginX = Math.max(24, bounds.width * 0.5 + 8);
  const marginY = Math.max(24, bounds.height * 0.5 + 8);

  if (settings.pattern === "diagonal") {
    // 斜め格子は、右肩下がりと右肩上がりの2方向の線の交点に
    // モチーフを配置する。描画する格子線と「同じ2本の線」を
    // 使って座標を作ることで、線とモチーフの位置を完全に一致させる。
    const angle = 35 * Math.PI / 180;
    const ux = Math.cos(angle), uy = Math.sin(angle);   // 右肩下がり方向
    const vx = Math.cos(angle), vy = -Math.sin(angle);  // 右肩上がり方向

    const span = Math.max(1, (settings.cols - 1) + (settings.rows - 1));
    const usableW = Math.max(100, canvasWidth - marginX * 2);
    const usableH = Math.max(100, canvasHeight - marginY * 2);

    // 2方向の斜線の交点群がキャンバスいっぱいに広がるように、
    // 同一の格子間隔をX/Yの両方から決定する。
    const spacing = Math.max(52, Math.min(
      usableW / (span * (ux + vx) / 2),
      usableH / (span * (uy - vy) / 2)
    )) * settings.spacingScale;

    for (let r = 0; r < settings.rows; r++) {
      for (let c = 0; c < settings.cols; c++) {
        const cc = c - (settings.cols - 1) / 2;
        const rr = r - (settings.rows - 1) / 2;
        const x = cx + cc * spacing * ux + rr * spacing * vx;
        const y = cy + cc * spacing * uy + rr * spacing * vy;
        positions.push({ x, y });
      }
    }
    return positions;
  }

  // 円周格子：中心＋同心円状のモチーフ列。
  // 外側まで十分に広げ、各円周にも列数分のモチーフを均等配置する。
  const ringCount = settings.rows + 3;
  const pointCount = settings.cols;
  const maxRadius = Math.max(
    70,
    Math.min(canvasWidth * 0.49, canvasHeight * 0.49)
  ) * settings.spacingScale;

  positions.push({ x: cx, y: cy });

  for (let r = 1; r <= ringCount; r++) {
    const radius = maxRadius * (r / ringCount);
    for (let c = 0; c < pointCount; c++) {
      // 各円周で列数分を均等配置。円周ごとの位相を少し変え、
      // 横方向にもモチーフが偏らないようにする。
      const phase = (r % 2 === 0 && pointCount > 2) ? Math.PI / pointCount : 0;
      const a = (Math.PI * 2 * c / pointCount) - Math.PI / 2 + phase;
      positions.push({
        x: cx + Math.cos(a) * radius,
        y: cy + Math.sin(a) * radius
      });
    }
  }
  return positions;
}

function generateGeometricLayout({ preserveMotifProperties = false } = {}) {
  const previousMotifs = preserveMotifProperties ? motifs.slice() : [];
  const selectedMotifId = preserveMotifProperties ? selectedMotif?.id : null;
  const settings = getGeometricSettings();
  const positions = buildIdealPositions(settings);

  if (!positions.length) {
    motifs = [];
    geometricLayout = null;
    drawCanvas();
    return;
  }

  motifs = [];
  selectedMotif = null;
  selectedMotifType = settings.motif;

  const color = objectColorInput ? objectColorInput.value.toUpperCase() : "#D9821F";
  positions.forEach((p, index) => {
    const previous = previousMotifs[index];
    motifs.push({
      id: previous?.id ?? nextMotifId++,
      type: previous?.type ?? settings.motif,
      x: p.x,
      y: p.y,
      idealX: p.x,
      idealY: p.y,
      scale: previous?.scale ?? 0.75,
      rotation: previous?.rotation ?? 0,
      color: previous?.color ?? color
    });
  });
  if (selectedMotifId != null) {
    selectedMotif = motifs.find(motif => motif.id === selectedMotifId) || null;
  }

  // 円周格子の線を描くための情報も同じレイアウトに保存。
  if (settings.pattern === "ring") {
    const bounds = getMotifBounds(settings.motif);
    const margin = Math.max(55, Math.max(bounds.width, bounds.height) / 2 + 18);
    const maxRadius = Math.max(60, Math.min(canvasWidth / 2 - 18, canvasHeight / 2 - 18));
    geometricLayout = {
      settings,
      positions: positions.map(p => ({...p})),
      radii: Array.from({length: settings.rows + 3}, (_, i) => maxRadius * settings.spacingScale * ((i + 1) / (settings.rows + 3))),
      angles: Array.from({length: settings.cols}, (_, i) => Math.PI * 2 * i / settings.cols - Math.PI / 2)
    };
  } else {
    geometricLayout = { settings, positions: positions.map(p => ({...p})) };
  }

  updateSelectedUI();
  drawCanvas();
}

function updateGeometricLabels() {
  if (objectColorCode && objectColorInput) objectColorCode.textContent = objectColorInput.value.toUpperCase();
  if (geometricRowsValue && geometricRowsInput) geometricRowsValue.textContent = String(geometricRowsInput.value);
  if (geometricColsValue && geometricColsInput) geometricColsValue.textContent = String(geometricColsInput.value);
}

function applyCurrentGeometricSettings() {
  if (objectColorInput && objectColorCode) {
    objectColorCode.textContent = objectColorInput.value.toUpperCase();
  }
  generateGeometricLayout();
}

// 図形変更は「現在の配置位置を維持したまま type だけを更新」する。
// これにより、select変更がキャンバスへ確実に反映される。
function applyGeometricMotifChange() {
  if (!geometricMotifSelect) return;
  selectedMotifType = geometricMotifSelect.value;
  // 図形変更時は新しい形状の大きさを考慮して、格子全体をキャンバスいっぱいに再計算する。
  generateGeometricLayout();
}

function applyGeometricPatternChange() {
  generateGeometricLayout();
}

// 配置方式と図形は、それぞれ専用処理で確実にキャンバスへ反映する。
if (geometricPatternSelect) {
  geometricPatternSelect.addEventListener("change", applyGeometricPatternChange);
  geometricPatternSelect.addEventListener("input", applyGeometricPatternChange);
}
if (geometricMotifSelect) {
  geometricMotifSelect.addEventListener("change", applyGeometricMotifChange);
  geometricMotifSelect.addEventListener("input", applyGeometricMotifChange);
}

[geometricRowsInput, geometricColsInput].forEach(input => {
  if (!input) return;
  const applyGridSize = () => {
    updateGeometricLabels();
    // 行数・列数の変更では、既存モチーフの scale / rotation / color を
    // 同じ配置順のまま引き継ぎ、新しく増えたモチーフだけ初期値にする。
    generateGeometricLayout({ preserveMotifProperties: true });
  };
  input.addEventListener("change", applyGridSize);
  input.addEventListener("input", applyGridSize);
});

if (geometricSpacingInput) {
  const applySpacing = () => {
    updateGeometricLabels();
    generateGeometricLayout({ preserveMotifProperties: true });
  };
  geometricSpacingInput.addEventListener("change", applySpacing);
  geometricSpacingInput.addEventListener("input", applySpacing);
}

if (objectColorInput) {
  objectColorInput.addEventListener("change", applyCurrentGeometricSettings);
}
updateGeometricLabels();


function drawMotifMaskShape(ctx2, motif) {
  // 設計図の重なり判定専用。選択枠・線幅・番号などは含めず、
  // 実際に塗られるモチーフ形状だけを白で描画する。
  ctx2.fillStyle = "#ffffff";
  ctx2.strokeStyle = "#ffffff";
  ctx2.lineWidth = 0;

  switch (motif.type) {
    case "leaf":
      ctx2.beginPath();
      ctx2.moveTo(0, 55);
      ctx2.quadraticCurveTo(-50, 15, 0, -50);
      ctx2.quadraticCurveTo(50, 15, 0, 55);
      ctx2.closePath();
      ctx2.fill();
      break;
    case "flower": {
      const petalCount = 5;
      const petalRadius = 24;
      for (let i = 0; i < petalCount; i++) {
        const angle = (Math.PI * 2 * i) / petalCount;
        ctx2.beginPath();
        ctx2.ellipse(
          Math.cos(angle) * 25,
          Math.sin(angle) * 25,
          petalRadius,
          16,
          angle,
          0,
          Math.PI * 2
        );
        ctx2.fill();
      }
      ctx2.beginPath();
      ctx2.arc(0, 0, 18, 0, Math.PI * 2);
      ctx2.fill();
      break;
    }
    case "circle":
      ctx2.beginPath();
      ctx2.arc(0, 0, 48, 0, Math.PI * 2);
      ctx2.fill();
      break;
    case "diamond":
      ctx2.beginPath();
      ctx2.moveTo(0, -55);
      ctx2.lineTo(50, 0);
      ctx2.lineTo(0, 55);
      ctx2.lineTo(-50, 0);
      ctx2.closePath();
      ctx2.fill();
      break;
  }
}

function motifsActuallyOverlap(a, b) {
  // 外接矩形は「候補領域」を作るためだけに使い、最終判定には使わない。
  // 実際のモチーフ形状をマスクとして同じ座標系に描き、共有ピクセルを調べる。
  const ba = getRotatedMotifBounds(a);
  const bb = getRotatedMotifBounds(b);
  const left = Math.floor(Math.max(0, Math.min(ba.left, bb.left) - 2));
  const top = Math.floor(Math.max(0, Math.min(ba.top, bb.top) - 2));
  const right = Math.ceil(Math.min(canvasWidth, Math.max(ba.right, bb.right) + 2));
  const bottom = Math.ceil(Math.min(canvasHeight, Math.max(ba.bottom, bb.bottom) + 2));
  if (right <= left || bottom <= top) return false;

  // 2倍解像度でマスクを作り、細い重なりも拾いやすくする。
  const scale = 2;
  const w = Math.max(1, Math.ceil((right - left) * scale));
  const h = Math.max(1, Math.ceil((bottom - top) * scale));
  const maskA = document.createElement("canvas");
  const maskB = document.createElement("canvas");
  maskA.width = maskB.width = w;
  maskA.height = maskB.height = h;
  const ca = maskA.getContext("2d", { willReadFrequently: true });
  const cb = maskB.getContext("2d", { willReadFrequently: true });

  function paintMask(c, motif) {
    c.save();
    c.translate((motif.x - left) * scale, (motif.y - top) * scale);
    c.rotate((motif.rotation || 0) * Math.PI / 180);
    c.scale((motif.scale || 1) * scale, (motif.scale || 1) * scale);
    drawMotifMaskShape(c, motif);
    c.restore();
  }

  paintMask(ca, a);
  paintMask(cb, b);
  const da = ca.getImageData(0, 0, w, h).data;
  const db = cb.getImageData(0, 0, w, h).data;
  for (let i = 3; i < da.length; i += 4) {
    if (da[i] > 0 && db[i] > 0) return true;
  }
  return false;
}

function hasOverlappingMotifs() {
  for (let i = 0; i < motifs.length; i++) {
    for (let j = i + 1; j < motifs.length; j++) {
      if (motifsActuallyOverlap(motifs[i], motifs[j])) return true;
    }
  }
  return false;
}

// DMC palette data bundled from https://github.com/seanockert/rgb-to-dmc/blob/master/rgb-dmc.json
// Upstream repository has no declared license; this file contains palette data only.
const DMC_PALETTE = [{"floss":"3713","description":"Salmon Very Light","r":255,"g":226,"b":226},{"floss":"761","description":"Salmon Light","r":255,"g":201,"b":201},{"floss":"760","description":"Salmon","r":245,"g":173,"b":173},{"floss":"3712","description":"Salmon Medium","r":241,"g":135,"b":135},{"floss":"3328","description":"Salmon Dark","r":227,"g":109,"b":109},{"floss":"347","description":"Salmon Very Dark","r":191,"g":45,"b":45},{"floss":"353","description":"Peach","r":254,"g":215,"b":204},{"floss":"352","description":"Coral Light","r":253,"g":156,"b":151},{"floss":"351","description":"Coral","r":233,"g":106,"b":103},{"floss":"350","description":"Coral Medium","r":224,"g":72,"b":72},{"floss":"349","description":"Coral Dark","r":210,"g":16,"b":53},{"floss":"817","description":"Coral Red Very Dark","r":187,"g":5,"b":31},{"floss":"3708","description":"Melon Light","r":255,"g":203,"b":213},{"floss":"3706","description":"Melon Medium","r":255,"g":173,"b":188},{"floss":"3705","description":"Melon Dark","r":255,"g":121,"b":146},{"floss":"3801","description":"Melon Very Dark","r":231,"g":73,"b":103},{"floss":"666","description":"Bright Red","r":227,"g":29,"b":66},{"floss":"321","description":"Red","r":199,"g":43,"b":59},{"floss":"304","description":"Red Medium","r":183,"g":31,"b":51},{"floss":"498","description":"Red Dark","r":167,"g":19,"b":43},{"floss":"816","description":"Garnet","r":151,"g":11,"b":35},{"floss":"815","description":"Garnet Medium","r":135,"g":7,"b":31},{"floss":"814","description":"Garnet Dark","r":123,"g":0,"b":27},{"floss":"894","description":"Carnation Very Light","r":255,"g":178,"b":187},{"floss":"893","description":"Carnation Light","r":252,"g":144,"b":162},{"floss":"892","description":"Carnation Medium","r":255,"g":121,"b":140},{"floss":"891","description":"Carnation Dark","r":255,"g":87,"b":115},{"floss":"818","description":"Baby Pink","r":255,"g":223,"b":217},{"floss":"957","description":"Geranium Pale","r":253,"g":181,"b":181},{"floss":"956","description":"Geranium","r":255,"g":145,"b":145},{"floss":"309","description":"Rose Dark","r":86,"g":74,"b":74},{"floss":"963","description":"Dusty Rose Ult Vy Lt","r":255,"g":215,"b":215},{"floss":"3716","description":"Dusty Rose Med Vy Lt","r":255,"g":189,"b":189},{"floss":"962","description":"Dusty Rose Medium","r":230,"g":138,"b":138},{"floss":"961","description":"Dusty Rose Dark","r":207,"g":115,"b":115},{"floss":"3833","description":"Raspberry Light","r":234,"g":134,"b":153},{"floss":"3832","description":"Raspberry Medium","r":219,"g":85,"b":110},{"floss":"3831","description":"Raspberry Dark","r":179,"g":47,"b":72},{"floss":"777","description":"Raspberry Very Dark","r":145,"g":53,"b":70},{"floss":"819","description":"Baby Pink Light","r":255,"g":238,"b":235},{"floss":"3326","description":"Rose Light","r":251,"g":173,"b":180},{"floss":"776","description":"Pink Medium","r":252,"g":176,"b":185},{"floss":"899","description":"Rose Medium","r":242,"g":118,"b":136},{"floss":"335","description":"Rose","r":238,"g":84,"b":110},{"floss":"326","description":"Rose Very Dark","r":179,"g":59,"b":75},{"floss":"151","description":"Dusty Rose Vry Lt","r":240,"g":206,"b":212},{"floss":"3354","description":"Dusty Rose Light","r":228,"g":166,"b":172},{"floss":"3733","description":"Dusty Rose","r":232,"g":135,"b":155},{"floss":"3731","description":"Dusty Rose Very Dark","r":218,"g":103,"b":131},{"floss":"3350","description":"Dusty Rose Ultra Dark","r":188,"g":67,"b":101},{"floss":"150","description":"Dusty Rose Ult Vy Dk","r":171,"g":2,"b":73},{"floss":"3689","description":"Mauve Light","r":251,"g":191,"b":194},{"floss":"3688","description":"Mauve Medium","r":231,"g":169,"b":172},{"floss":"3687","description":"Mauve","r":201,"g":107,"b":112},{"floss":"3803","description":"Mauve Dark","r":171,"g":51,"b":87},{"floss":"3685","description":"Mauve Very Dark","r":136,"g":21,"b":49},{"floss":"605","description":"Cranberry Very Light","r":255,"g":192,"b":205},{"floss":"604","description":"Cranberry Light","r":255,"g":176,"b":190},{"floss":"603","description":"Cranberry","r":255,"g":164,"b":190},{"floss":"602","description":"Cranberry Medium","r":226,"g":72,"b":116},{"floss":"601","description":"Cranberry Dark","r":209,"g":40,"b":106},{"floss":"600","description":"Cranberry Very Dark","r":205,"g":47,"b":99},{"floss":"3806","description":"Cyclamen Pink Light","r":255,"g":140,"b":174},{"floss":"3805","description":"Cyclamen Pink","r":243,"g":71,"b":139},{"floss":"3804","description":"Cyclamen Pink Dark","r":224,"g":40,"b":118},{"floss":"3609","description":"Plum Ultra Light","r":244,"g":174,"b":213},{"floss":"3608","description":"Plum Very Light","r":234,"g":156,"b":196},{"floss":"3607","description":"Plum Light","r":197,"g":73,"b":137},{"floss":"718","description":"Plum","r":156,"g":36,"b":98},{"floss":"917","description":"Plum Medium","r":155,"g":19,"b":89},{"floss":"915","description":"Plum Dark","r":130,"g":0,"b":67},{"floss":"225","description":"Shell Pink Ult Vy Lt","r":255,"g":223,"b":213},{"floss":"224","description":"Shell Pink Very Light","r":235,"g":183,"b":175},{"floss":"152","description":"Shell Pink Med Light","r":226,"g":160,"b":153},{"floss":"223","description":"Shell Pink Light","r":204,"g":132,"b":124},{"floss":"3722","description":"Shell Pink Med","r":188,"g":108,"b":100},{"floss":"3721","description":"Shell Pink Dark","r":161,"g":75,"b":81},{"floss":"221","description":"Shell Pink Vy Dk","r":136,"g":62,"b":67},{"floss":"778","description":"Antique Mauve Vy Lt","r":223,"g":179,"b":187},{"floss":"3727","description":"Antique Mauve Light","r":219,"g":169,"b":178},{"floss":"316","description":"Antique Mauve Med","r":183,"g":115,"b":127},{"floss":"3726","description":"Antique Mauve Dark","r":155,"g":91,"b":102},{"floss":"315","description":"Antique Mauve Md Dk","r":129,"g":73,"b":82},{"floss":"3802","description":"Antique Mauve Vy Dk","r":113,"g":65,"b":73},{"floss":"902","description":"Garnet Very Dark","r":130,"g":38,"b":55},{"floss":"3743","description":"Antique Violet Vy Lt","r":215,"g":203,"b":211},{"floss":"3042","description":"Antique Violet Light","r":183,"g":157,"b":167},{"floss":"3041","description":"Antique Violet Medium","r":149,"g":111,"b":124},{"floss":"3740","description":"Antique Violet Dark","r":120,"g":87,"b":98},{"floss":"3836","description":"Grape Light","r":186,"g":145,"b":170},{"floss":"3835","description":"Grape Medium","r":148,"g":96,"b":131},{"floss":"3834","description":"Grape Dark","r":114,"g":55,"b":93},{"floss":"154","description":"Grape Very Dark","r":87,"g":36,"b":51},{"floss":"211","description":"Lavender Light","r":227,"g":203,"b":227},{"floss":"210","description":"Lavender Medium","r":195,"g":159,"b":195},{"floss":"209","description":"Lavender Dark","r":163,"g":123,"b":167},{"floss":"208","description":"Lavender Very Dark","r":131,"g":91,"b":139},{"floss":"3837","description":"Lavender Ultra Dark","r":108,"g":58,"b":110},{"floss":"327","description":"Violet Dark","r":99,"g":54,"b":102},{"floss":"153","description":"Violet Very Light","r":230,"g":204,"b":217},{"floss":"554","description":"Violet Light","r":219,"g":179,"b":203},{"floss":"553","description":"Violet","r":163,"g":99,"b":139},{"floss":"552","description":"Violet  Medium","r":128,"g":58,"b":107},{"floss":"550","description":"Violet Very Dark","r":92,"g":24,"b":78},{"floss":"3747","description":"Blue Violet Vy Lt","r":211,"g":215,"b":237},{"floss":"341","description":"Blue Violet Light","r":183,"g":191,"b":221},{"floss":"156","description":"Blue Violet Med Lt","r":163,"g":174,"b":209},{"floss":"340","description":"Blue Violet Medium","r":173,"g":167,"b":199},{"floss":"155","description":"Blue Violet Med Dark","r":152,"g":145,"b":182},{"floss":"3746","description":"Blue Violet Dark","r":119,"g":107,"b":152},{"floss":"333","description":"Blue Violet Very Dark","r":92,"g":84,"b":120},{"floss":"157","description":"Cornflower Blue Vy Lt","r":187,"g":195,"b":217},{"floss":"794","description":"Cornflower Blue Light","r":143,"g":156,"b":193},{"floss":"793","description":"Cornflower Blue Med","r":112,"g":125,"b":162},{"floss":"3807","description":"Cornflower Blue","r":96,"g":103,"b":140},{"floss":"792","description":"Cornflower Blue Dark","r":85,"g":91,"b":123},{"floss":"158","description":"Cornflower Blu M V D","r":76,"g":82,"b":110},{"floss":"791","description":"Cornflower Blue V D","r":70,"g":69,"b":99},{"floss":"3840","description":"Lavender Blue Light","r":176,"g":192,"b":218},{"floss":"3839","description":"Lavender Blue Med","r":123,"g":142,"b":171},{"floss":"3838","description":"Lavender Blue Dark","r":92,"g":114,"b":148},{"floss":"800","description":"Delft Blue Pale","r":192,"g":204,"b":222},{"floss":"809","description":"Delft Blue","r":148,"g":168,"b":198},{"floss":"799","description":"Delft Blue Medium","r":116,"g":142,"b":182},{"floss":"798","description":"Delft Blue Dark","r":70,"g":106,"b":142},{"floss":"797","description":"Royal Blue","r":19,"g":71,"b":125},{"floss":"796","description":"Royal Blue Dark","r":17,"g":65,"b":109},{"floss":"820","description":"Royal Blue Very Dark","r":14,"g":54,"b":92},{"floss":"162","description":"Blue Ultra Very Light","r":219,"g":236,"b":245},{"floss":"827","description":"Blue Very Light","r":189,"g":221,"b":237},{"floss":"813","description":"Blue Light","r":161,"g":194,"b":215},{"floss":"826","description":"Blue Medium","r":107,"g":158,"b":191},{"floss":"825","description":"Blue Dark","r":71,"g":129,"b":165},{"floss":"824","description":"Blue Very Dark","r":57,"g":105,"b":135},{"floss":"996","description":"Electric Blue Medium","r":48,"g":194,"b":236},{"floss":"3843","description":"Electric Blue","r":20,"g":170,"b":208},{"floss":"995","description":"Electric Blue Dark","r":38,"g":150,"b":182},{"floss":"3846","description":"Turquoise Bright Light","r":6,"g":227,"b":230},{"floss":"3845","description":"Turquoise Bright Med","r":4,"g":196,"b":202},{"floss":"3844","description":"Turquoise Bright Dark","r":18,"g":174,"b":186},{"floss":"159","description":"Blue Gray Light","r":199,"g":202,"b":215},{"floss":"160","description":"Blue Gray Medium","r":153,"g":159,"b":183},{"floss":"161","description":"Blue Gray","r":120,"g":128,"b":164},{"floss":"3756","description":"Baby Blue Ult Vy Lt","r":238,"g":252,"b":252},{"floss":"775","description":"Baby Blue Very Light","r":217,"g":235,"b":241},{"floss":"3841","description":"Baby Blue Pale","r":205,"g":223,"b":237},{"floss":"3325","description":"Baby Blue Light","r":184,"g":210,"b":230},{"floss":"3755","description":"Baby Blue","r":147,"g":180,"b":206},{"floss":"334","description":"Baby Blue Medium","r":115,"g":159,"b":193},{"floss":"322","description":"Baby Blue Dark","r":90,"g":143,"b":184},{"floss":"312","description":"Baby Blue Very Dark","r":53,"g":102,"b":139},{"floss":"803","description":"Baby Blue Ult Vy Dk","r":44,"g":89,"b":124},{"floss":"336","description":"Navy Blue","r":37,"g":59,"b":115},{"floss":"823","description":"Navy Blue Dark","r":33,"g":48,"b":99},{"floss":"939","description":"Navy Blue Very Dark","r":27,"g":40,"b":83},{"floss":"3753","description":"Antique Blue Ult Vy Lt","r":219,"g":226,"b":233},{"floss":"3752","description":"Antique Blue Very Lt","r":199,"g":209,"b":219},{"floss":"932","description":"Antique Blue Light","r":162,"g":181,"b":198},{"floss":"931","description":"Antique Blue Medium","r":106,"g":133,"b":158},{"floss":"930","description":"Antique Blue Dark","r":69,"g":92,"b":113},{"floss":"3750","description":"Antique Blue Very Dk","r":56,"g":76,"b":94},{"floss":"828","description":"Sky Blue Vy Lt","r":197,"g":232,"b":237},{"floss":"3761","description":"Sky Blue Light","r":172,"g":216,"b":226},{"floss":"519","description":"Sky Blue","r":126,"g":177,"b":200},{"floss":"518","description":"Wedgewood Light","r":79,"g":147,"b":167},{"floss":"3760","description":"Wedgewood Med","r":62,"g":133,"b":162},{"floss":"517","description":"Wedgewood Dark","r":59,"g":118,"b":143},{"floss":"3842","description":"Wedgewood Vry Dk","r":50,"g":102,"b":124},{"floss":"311","description":"Wedgewood Ult VyDk","r":28,"g":80,"b":102},{"floss":"747","description":"Peacock Blue Vy Lt","r":229,"g":252,"b":253},{"floss":"3766","description":"Peacock Blue Light","r":153,"g":207,"b":217},{"floss":"807","description":"Peacock Blue","r":100,"g":171,"b":186},{"floss":"806","description":"Peacock Blue Dark","r":61,"g":149,"b":165},{"floss":"3765","description":"Peacock Blue Vy Dk","r":52,"g":127,"b":140},{"floss":"3811","description":"Turquoise Very Light","r":188,"g":227,"b":230},{"floss":"598","description":"Turquoise Light","r":144,"g":195,"b":204},{"floss":"597","description":"Turquoise","r":91,"g":163,"b":179},{"floss":"3810","description":"Turquoise Dark","r":72,"g":142,"b":154},{"floss":"3809","description":"Turquoise Vy Dark","r":63,"g":124,"b":133},{"floss":"3808","description":"Turquoise Ult Vy Dk","r":54,"g":105,"b":112},{"floss":"928","description":"Gray Green Vy Lt","r":221,"g":227,"b":227},{"floss":"927","description":"Gray Green Light","r":189,"g":203,"b":203},{"floss":"926","description":"Gray Green Med","r":152,"g":174,"b":174},{"floss":"3768","description":"Gray Green Dark","r":101,"g":127,"b":127},{"floss":"924","description":"Gray Green Vy Dark","r":86,"g":106,"b":106},{"floss":"3849","description":"Teal Green Light","r":82,"g":179,"b":164},{"floss":"3848","description":"Teal Green Med","r":85,"g":147,"b":146},{"floss":"3847","description":"Teal Green Dark","r":52,"g":125,"b":117},{"floss":"964","description":"Sea Green Light","r":169,"g":226,"b":216},{"floss":"959","description":"Sea Green Med","r":89,"g":199,"b":180},{"floss":"958","description":"Sea Green Dark","r":62,"g":182,"b":161},{"floss":"3812","description":"Sea Green Vy Dk","r":47,"g":140,"b":132},{"floss":"3851","description":"Green Bright Lt","r":73,"g":179,"b":161},{"floss":"943","description":"Green Bright Md","r":61,"g":147,"b":132},{"floss":"3850","description":"Green Bright Dk","r":55,"g":132,"b":119},{"floss":"993","description":"Aquamarine Vy Lt","r":144,"g":192,"b":180},{"floss":"992","description":"Aquamarine Lt","r":111,"g":174,"b":159},{"floss":"3814","description":"Aquamarine","r":80,"g":139,"b":125},{"floss":"991","description":"Aquamarine Dk","r":71,"g":123,"b":110},{"floss":"966","description":"Jade Ultra Vy Lt","r":185,"g":215,"b":192},{"floss":"564","description":"Jade Very Light","r":167,"g":205,"b":175},{"floss":"563","description":"Jade Light","r":143,"g":192,"b":152},{"floss":"562","description":"Jade Medium","r":83,"g":151,"b":106},{"floss":"505","description":"Jade Green","r":51,"g":131,"b":98},{"floss":"3817","description":"Celadon Green Lt","r":153,"g":195,"b":170},{"floss":"3816","description":"Celadon Green","r":101,"g":165,"b":125},{"floss":"163","description":"Celadon Green Md","r":77,"g":131,"b":97},{"floss":"3815","description":"Celadon Green Dk","r":71,"g":119,"b":89},{"floss":"561","description":"Celadon Green VD","r":44,"g":106,"b":69},{"floss":"504","description":"Blue Green Vy Lt","r":196,"g":222,"b":204},{"floss":"3813","description":"Blue Green Lt","r":178,"g":212,"b":189},{"floss":"503","description":"Blue Green Med","r":123,"g":172,"b":148},{"floss":"502","description":"Blue Green","r":91,"g":144,"b":113},{"floss":"501","description":"Blue Green Dark","r":57,"g":111,"b":82},{"floss":"500","description":"Blue Green Vy Dk","r":4,"g":77,"b":51},{"floss":"955","description":"Nile Green Light","r":162,"g":214,"b":173},{"floss":"954","description":"Nile Green","r":136,"g":186,"b":145},{"floss":"913","description":"Nile Green Med","r":109,"g":171,"b":119},{"floss":"912","description":"Emerald Green Lt","r":27,"g":157,"b":107},{"floss":"911","description":"Emerald Green Med","r":24,"g":144,"b":101},{"floss":"910","description":"Emerald Green Dark","r":24,"g":126,"b":86},{"floss":"909","description":"Emerald Green Vy Dk","r":21,"g":111,"b":73},{"floss":"3818","description":"Emerald Grn Ult V Dk","r":17,"g":90,"b":59},{"floss":"369","description":"Pistachio Green Vy Lt","r":215,"g":237,"b":204},{"floss":"368","description":"Pistachio Green Lt","r":166,"g":194,"b":152},{"floss":"320","description":"Pistachio Green Med","r":105,"g":136,"b":90},{"floss":"367","description":"Pistachio Green Dk","r":97,"g":122,"b":82},{"floss":"319","description":"Pistachio Grn Vy Dk","r":32,"g":95,"b":46},{"floss":"890","description":"Pistachio Grn Ult V D","r":23,"g":73,"b":35},{"floss":"164","description":"Forest Green Lt","r":200,"g":216,"b":184},{"floss":"989","description":"Forest Green ","r":141,"g":166,"b":117},{"floss":"988","description":"Forest Green Med","r":115,"g":139,"b":91},{"floss":"987","description":"Forest Green Dk","r":88,"g":113,"b":65},{"floss":"986","description":"Forest Green Vy Dk","r":64,"g":82,"b":48},{"floss":"772","description":"Yellow Green Vy Lt","r":228,"g":236,"b":212},{"floss":"3348","description":"Yellow Green Lt","r":204,"g":217,"b":177},{"floss":"3347","description":"Yellow Green Med","r":113,"g":147,"b":92},{"floss":"3346","description":"Hunter Green","r":64,"g":106,"b":58},{"floss":"3345","description":"Hunter Green Dk","r":27,"g":89,"b":21},{"floss":"895","description":"Hunter Green Vy Dk","r":27,"g":83,"b":0},{"floss":"704","description":"Chartreuse Bright","r":158,"g":207,"b":52},{"floss":"703","description":"Chartreuse","r":123,"g":181,"b":71},{"floss":"702","description":"Kelly Green","r":71,"g":167,"b":47},{"floss":"701","description":"Green Light","r":63,"g":143,"b":41},{"floss":"700","description":"Green Bright","r":7,"g":115,"b":27},{"floss":"699","description":"Green","r":5,"g":101,"b":23},{"floss":"907","description":"Parrot Green Lt","r":199,"g":230,"b":102},{"floss":"906","description":"Parrot Green Md","r":127,"g":179,"b":53},{"floss":"905","description":"Parrot Green Dk","r":98,"g":138,"b":40},{"floss":"904","description":"Parrot Green V Dk","r":85,"g":120,"b":34},{"floss":"472","description":"Avocado Grn U Lt","r":216,"g":228,"b":152},{"floss":"471","description":"Avocado Grn V Lt","r":174,"g":191,"b":121},{"floss":"470","description":"Avocado Grn Lt","r":148,"g":171,"b":79},{"floss":"469","description":"Avocado Green","r":114,"g":132,"b":60},{"floss":"937","description":"Avocado Green Md","r":98,"g":113,"b":51},{"floss":"936","description":"Avocado Grn V Dk","r":76,"g":88,"b":38},{"floss":"935","description":"Avocado Green Dk","r":66,"g":77,"b":33},{"floss":"934","description":"Avocado Grn Black","r":49,"g":57,"b":25},{"floss":"523","description":"Fern Green Lt","r":171,"g":177,"b":151},{"floss":"3053","description":"Green Gray","r":156,"g":164,"b":130},{"floss":"3052","description":"Green Gray Md","r":136,"g":146,"b":104},{"floss":"3051","description":"Green Gray Dk","r":95,"g":102,"b":72},{"floss":"524","description":"Fern Green Vy Lt","r":196,"g":205,"b":172},{"floss":"522","description":"Fern Green","r":150,"g":158,"b":126},{"floss":"520","description":"Fern Green Dark","r":102,"g":109,"b":79},{"floss":"3364","description":"Pine Green","r":131,"g":151,"b":95},{"floss":"3363","description":"Pine Green Md","r":114,"g":130,"b":86},{"floss":"3362","description":"Pine Green Dk","r":94,"g":107,"b":71},{"floss":"165","description":"Moss Green Vy Lt","r":239,"g":244,"b":164},{"floss":"3819","description":"Moss Green Lt","r":224,"g":232,"b":104},{"floss":"166","description":"Moss Green Md Lt","r":192,"g":200,"b":64},{"floss":"581","description":"Moss Green","r":167,"g":174,"b":56},{"floss":"580","description":"Moss Green Dk","r":136,"g":141,"b":51},{"floss":"734","description":"Olive Green Lt","r":199,"g":192,"b":119},{"floss":"733","description":"Olive Green Md","r":188,"g":179,"b":76},{"floss":"732","description":"Olive Green","r":148,"g":140,"b":54},{"floss":"731","description":"Olive Green Dk","r":147,"g":139,"b":55},{"floss":"730","description":"Olive Green V Dk","r":130,"g":123,"b":48},{"floss":"3013","description":"Khaki Green Lt","r":185,"g":185,"b":130},{"floss":"3012","description":"Khaki Green Md","r":166,"g":167,"b":93},{"floss":"3011","description":"Khaki Green Dk","r":137,"g":138,"b":88},{"floss":"372","description":"Mustard Lt","r":204,"g":183,"b":132},{"floss":"371","description":"Mustard","r":191,"g":166,"b":113},{"floss":"370","description":"Mustard Medium","r":184,"g":157,"b":100},{"floss":"834","description":"Golden Olive Vy Lt","r":219,"g":190,"b":127},{"floss":"833","description":"Golden Olive Lt","r":200,"g":171,"b":108},{"floss":"832","description":"Golden Olive","r":189,"g":155,"b":81},{"floss":"831","description":"Golden Olive Md","r":170,"g":143,"b":86},{"floss":"830","description":"Golden Olive Dk","r":141,"g":120,"b":75},{"floss":"829","description":"Golden Olive Vy Dk","r":126,"g":107,"b":66},{"floss":"613","description":"Drab Brown V Lt","r":220,"g":196,"b":170},{"floss":"612","description":"Drab Brown Lt","r":188,"g":154,"b":120},{"floss":"611","description":"Drab Brown","r":150,"g":118,"b":86},{"floss":"610","description":"Drab Brown Dk","r":121,"g":96,"b":71},{"floss":"3047","description":"Yellow Beige Lt","r":231,"g":214,"b":193},{"floss":"3046","description":"Yellow Beige Md","r":216,"g":188,"b":154},{"floss":"3045","description":"Yellow Beige Dk","r":188,"g":150,"b":106},{"floss":"167","description":"Yellow Beige V Dk","r":167,"g":124,"b":73},{"floss":"746","description":"Off White","r":252,"g":252,"b":238},{"floss":"677","description":"Old Gold Vy Lt","r":245,"g":236,"b":203},{"floss":"422","description":"Hazelnut Brown Lt","r":198,"g":159,"b":123},{"floss":"3828","description":"Hazelnut Brown","r":183,"g":139,"b":97},{"floss":"420","description":"Hazelnut Brown Dk","r":160,"g":112,"b":66},{"floss":"869","description":"Hazelnut Brown V Dk","r":131,"g":94,"b":57},{"floss":"728","description":"Topaz","r":228,"g":180,"b":104},{"floss":"783","description":"Topaz Medium","r":206,"g":145,"b":36},{"floss":"782","description":"Topaz Dark","r":174,"g":119,"b":32},{"floss":"781","description":"Topaz Very Dark","r":162,"g":109,"b":32},{"floss":"780","description":"Topaz Ultra Vy Dk","r":148,"g":99,"b":26},{"floss":"676","description":"Old Gold Lt","r":229,"g":206,"b":151},{"floss":"729","description":"Old Gold Medium","r":208,"g":165,"b":62},{"floss":"680","description":"Old Gold Dark","r":188,"g":141,"b":14},{"floss":"3829","description":"Old Gold Vy Dark","r":169,"g":130,"b":4},{"floss":"3822","description":"Straw Light","r":246,"g":220,"b":152},{"floss":"3821","description":"Straw","r":243,"g":206,"b":117},{"floss":"3820","description":"Straw Dark","r":223,"g":182,"b":95},{"floss":"3852","description":"Straw Very Dark","r":205,"g":157,"b":55},{"floss":"445","description":"Lemon Light","r":255,"g":251,"b":139},{"floss":"307","description":"Lemon","r":253,"g":237,"b":84},{"floss":"973","description":"Canary Bright","r":255,"g":227,"b":0},{"floss":"444","description":"Lemon Dark","r":255,"g":214,"b":0},{"floss":"3078","description":"Golden Yellow Vy Lt","r":253,"g":249,"b":205},{"floss":"727","description":"Topaz Vy Lt","r":255,"g":241,"b":175},{"floss":"726","description":"Topaz Light","r":253,"g":215,"b":85},{"floss":"725","description":"Topaz Med Lt","r":255,"g":200,"b":64},{"floss":"972","description":"Canary Deep","r":255,"g":181,"b":21},{"floss":"745","description":"Yellow Pale Light","r":255,"g":233,"b":173},{"floss":"744","description":"Yellow Pale","r":255,"g":231,"b":147},{"floss":"743","description":"Yellow Med","r":254,"g":211,"b":118},{"floss":"742","description":"Tangerine Light","r":255,"g":191,"b":87},{"floss":"741","description":"Tangerine Med","r":255,"g":163,"b":43},{"floss":"740","description":"Tangerine","r":255,"g":139,"b":0},{"floss":"970","description":"Pumpkin Light","r":247,"g":139,"b":19},{"floss":"971","description":"Pumpkin","r":246,"g":127,"b":0},{"floss":"947","description":"Burnt Orange","r":255,"g":123,"b":77},{"floss":"946","description":"Burnt Orange Med","r":235,"g":99,"b":7},{"floss":"900","description":"Burnt Orange Dark","r":209,"g":88,"b":7},{"floss":"967","description":"Apricot Very Light","r":255,"g":222,"b":213},{"floss":"3824","description":"Apricot Light","r":254,"g":205,"b":194},{"floss":"3341","description":"Apricot","r":252,"g":171,"b":152},{"floss":"3340","description":"Apricot Med","r":255,"g":131,"b":111},{"floss":"608","description":"Burnt Orange Bright","r":253,"g":93,"b":53},{"floss":"606","description":"Orange?Red Bright","r":250,"g":50,"b":3},{"floss":"951","description":"Tawny Light","r":255,"g":226,"b":207},{"floss":"3856","description":"Mahogany Ult Vy Lt","r":255,"g":211,"b":181},{"floss":"722","description":"Orange Spice Light","r":247,"g":151,"b":111},{"floss":"721","description":"Orange Spice Med","r":242,"g":120,"b":66},{"floss":"720","description":"Orange Spice Dark","r":229,"g":92,"b":31},{"floss":"3825","description":"Pumpkin Pale","r":253,"g":189,"b":150},{"floss":"922","description":"Copper Light","r":226,"g":115,"b":35},{"floss":"921","description":"Copper","r":198,"g":98,"b":24},{"floss":"920","description":"Copper Med","r":172,"g":84,"b":20},{"floss":"919","description":"Red?Copper","r":166,"g":69,"b":16},{"floss":"918","description":"Red?Copper Dark","r":130,"g":52,"b":10},{"floss":"3770","description":"Tawny Vy Light","r":255,"g":238,"b":227},{"floss":"945","description":"Tawny","r":251,"g":213,"b":187},{"floss":"402","description":"Mahogany Vy Lt","r":247,"g":167,"b":119},{"floss":"3776","description":"Mahogany Light","r":207,"g":121,"b":57},{"floss":"301","description":"Mahogany Med","r":179,"g":95,"b":43},{"floss":"400","description":"Mahogany Dark","r":143,"g":67,"b":15},{"floss":"300","description":"Mahogany Vy Dk","r":111,"g":47,"b":0},{"floss":"3823","description":"Yellow Ultra Pale","r":255,"g":253,"b":227},{"floss":"3855","description":"Autumn Gold Lt","r":250,"g":211,"b":150},{"floss":"3854","description":"Autumn Gold Med","r":242,"g":175,"b":104},{"floss":"3853","description":"Autumn Gold Dk","r":242,"g":151,"b":70},{"floss":"3827","description":"Golden Brown Pale","r":247,"g":187,"b":119},{"floss":"977","description":"Golden Brown Light","r":220,"g":156,"b":86},{"floss":"976","description":"Golden Brown Med","r":194,"g":129,"b":66},{"floss":"3826","description":"Golden Brown","r":173,"g":114,"b":57},{"floss":"975","description":"Golden Brown Dk","r":145,"g":79,"b":18},{"floss":"948","description":"Peach Very Light","r":254,"g":231,"b":218},{"floss":"754","description":"Peach Light","r":247,"g":203,"b":191},{"floss":"3771","description":"Terra Cotta Ult Vy Lt","r":244,"g":187,"b":169},{"floss":"758","description":"Terra Cotta Vy Lt","r":238,"g":170,"b":155},{"floss":"3778","description":"Terra Cotta Light","r":217,"g":137,"b":120},{"floss":"356","description":"Terra Cotta Med","r":197,"g":106,"b":91},{"floss":"3830","description":"Terra Cotta","r":185,"g":85,"b":68},{"floss":"355","description":"Terra Cotta Dark","r":152,"g":68,"b":54},{"floss":"3777","description":"Terra Cotta Vy Dk","r":134,"g":48,"b":34},{"floss":"3779","description":"Rosewood Ult Vy Lt","r":248,"g":202,"b":200},{"floss":"3859","description":"Rosewood Light","r":186,"g":139,"b":124},{"floss":"3858","description":"Rosewood Med","r":150,"g":74,"b":63},{"floss":"3857","description":"Rosewood Dark","r":104,"g":37,"b":26},{"floss":"3774","description":"Desert Sand Vy Lt","r":243,"g":225,"b":215},{"floss":"950","description":"Desert Sand Light","r":238,"g":211,"b":196},{"floss":"3064","description":"Desert Sand","r":196,"g":142,"b":112},{"floss":"407","description":"Desert Sand Med","r":187,"g":129,"b":97},{"floss":"3773","description":"Desert Sand Dark","r":182,"g":117,"b":82},{"floss":"3772","description":"Desert Sand Vy Dk","r":160,"g":108,"b":80},{"floss":"632","description":"Desert Sand Ult Vy Dk","r":135,"g":85,"b":57},{"floss":"453","description":"Shell Gray Light","r":215,"g":206,"b":203},{"floss":"452","description":"Shell Gray Med","r":192,"g":179,"b":174},{"floss":"451","description":"Shell Gray Dark","r":145,"g":123,"b":115},{"floss":"3861","description":"Cocoa Light","r":166,"g":136,"b":129},{"floss":"3860","description":"Cocoa","r":125,"g":93,"b":87},{"floss":"779","description":"Cocoa Dark","r":98,"g":75,"b":69},{"floss":"712","description":"Cream","r":255,"g":251,"b":239},{"floss":"739","description":"Tan Ult Vy Lt","r":248,"g":228,"b":200},{"floss":"738","description":"Tan Very Light","r":236,"g":204,"b":158},{"floss":"437","description":"Tan Light","r":228,"g":187,"b":142},{"floss":"436","description":"Tan","r":203,"g":144,"b":81},{"floss":"435","description":"Brown Very Light","r":184,"g":119,"b":72},{"floss":"434","description":"Brown Light","r":152,"g":94,"b":51},{"floss":"433","description":"Brown Med","r":122,"g":69,"b":31},{"floss":"801","description":"Coffee Brown Dk","r":101,"g":57,"b":25},{"floss":"898","description":"Coffee Brown Vy Dk","r":73,"g":42,"b":19},{"floss":"938","description":"Coffee Brown Ult Dk","r":54,"g":31,"b":14},{"floss":"3371","description":"Black Brown","r":30,"g":17,"b":8},{"floss":"543","description":"Beige Brown Ult Vy Lt","r":242,"g":227,"b":206},{"floss":"3864","description":"Mocha Beige Light","r":203,"g":182,"b":156},{"floss":"3863","description":"Mocha Beige Med","r":164,"g":131,"b":92},{"floss":"3862","description":"Mocha Beige Dark","r":138,"g":110,"b":78},{"floss":"3031","description":"Mocha Brown Vy Dk","r":75,"g":60,"b":42},{"floss":"B5200","description":"Snow White","r":255,"g":255,"b":255},{"floss":"White","description":"White","r":252,"g":251,"b":248},{"floss":"3865","description":"Winter White","r":249,"g":247,"b":241},{"floss":"Ecru","description":"Ecru","r":240,"g":234,"b":218},{"floss":"822","description":"Beige Gray Light","r":231,"g":226,"b":211},{"floss":"644","description":"Beige Gray Med","r":221,"g":216,"b":203},{"floss":"642","description":"Beige Gray Dark","r":164,"g":152,"b":120},{"floss":"640","description":"Beige Gray Vy Dk","r":133,"g":123,"b":97},{"floss":"3787","description":"Brown Gray Dark","r":98,"g":93,"b":80},{"floss":"3021","description":"Brown Gray Vy Dk","r":79,"g":75,"b":65},{"floss":"3024","description":"Brown Gray Vy Lt","r":235,"g":234,"b":231},{"floss":"3023","description":"Brown Gray Light","r":177,"g":170,"b":151},{"floss":"3022","description":"Brown Gray Med","r":142,"g":144,"b":120},{"floss":"535","description":"Ash Gray Vy Lt","r":99,"g":100,"b":88},{"floss":"3033","description":"Mocha Brown Vy Lt","r":227,"g":216,"b":204},{"floss":"3782","description":"Mocha Brown Lt","r":210,"g":188,"b":166},{"floss":"3032","description":"Mocha Brown Med","r":179,"g":159,"b":139},{"floss":"3790","description":"Beige Gray Ult Dk","r":127,"g":106,"b":85},{"floss":"3781","description":"Mocha Brown Dk","r":107,"g":87,"b":67},{"floss":"3866","description":"Mocha Brn Ult Vy Lt","r":250,"g":246,"b":240},{"floss":"842","description":"Beige Brown Vy Lt","r":209,"g":186,"b":161},{"floss":"841","description":"Beige Brown Lt","r":182,"g":155,"b":126},{"floss":"840","description":"Beige Brown Med","r":154,"g":124,"b":92},{"floss":"839","description":"Beige Brown Dk","r":103,"g":85,"b":65},{"floss":"838","description":"Beige Brown Vy Dk","r":89,"g":73,"b":55},{"floss":"3072","description":"Beaver Gray Vy Lt","r":230,"g":232,"b":232},{"floss":"648","description":"Beaver Gray Lt","r":188,"g":180,"b":172},{"floss":"647","description":"Beaver Gray Med","r":176,"g":166,"b":156},{"floss":"646","description":"Beaver Gray Dk","r":135,"g":125,"b":115},{"floss":"645","description":"Beaver Gray Vy Dk","r":110,"g":101,"b":92},{"floss":"844","description":"Beaver Gray Ult Dk","r":72,"g":72,"b":72},{"floss":"762","description":"Pearl Gray Vy Lt","r":236,"g":236,"b":236},{"floss":"415","description":"Pearl Gray","r":211,"g":211,"b":214},{"floss":"318","description":"Steel Gray Lt","r":171,"g":171,"b":171},{"floss":"414","description":"Steel Gray Dk","r":140,"g":140,"b":140},{"floss":"168","description":"Pewter Very Light","r":209,"g":209,"b":209},{"floss":"169","description":"Pewter Light","r":132,"g":132,"b":132},{"floss":"317","description":"Pewter Gray","r":108,"g":108,"b":108},{"floss":"413","description":"Pewter Gray Dark","r":86,"g":86,"b":86},{"floss":"3799","description":"Pewter Gray Vy Dk","r":66,"g":66,"b":66},{"floss":"310","description":"Black","r":0,"g":0,"b":0}];


// =====================================================
// 設計図出力
// 研究で推定した制作過程を反映したルート生成
// =====================================================

const blueprintButton = document.getElementById("blueprintButton");
const blueprintLoading = document.getElementById("blueprintLoading");
let isBlueprintGenerating = false;

let blueprintModal = null;
let blueprintCanvas = null;
let blueprintCtx = null;
let blueprintRoute = [];
let blueprintMotifRoutes = [];
let blueprintBackgroundRoute = [];
let blueprintBlocks = [];
// 設計図は論理サイズの2倍の内部解像度で描画。
// 画面上の表示サイズは変えず、PNG/Canvasの線や数字を
// 高解像度で保持する。
const BLUEPRINT_RENDER_SCALE = 2;
const MAX_VISIBLE_MOTIF_PROCESS_STEP = 9;


function createBlueprintModal() {
  if (blueprintModal) return;

  blueprintModal = document.createElement("div");
  blueprintModal.id = "blueprintModal";
  blueprintModal.className = "modal hidden";

  blueprintModal.innerHTML = `
    <div class="blueprint-content">
      <div class="modal-header">
        <div>
          <h2>ダイヤモンドアート設計図</h2>
          <p class="blueprint-subtitle">
            モチーフは外側から内側へ、背景は左から右へ横方向に配置する順序を表示しています。
          </p>
        </div>
        <button class="close-button" id="closeBlueprintButton" aria-label="閉じる">×</button>
      </div>

      <div class="blueprint-toolbar">
        <div class="blueprint-legend">
          <span>数字：その矢印から開始</span>
          <span>矢印：ビーズを置く方向</span>
        </div>
        <div class="blueprint-toolbar-actions">
          <button class="secondary-button" id="redrawBlueprintButton">設計図を更新</button>
          <button class="primary-button" id="downloadBlueprintButton">1枚目を実寸PNG保存</button>
          <button class="secondary-button" id="downloadMotifPositionsButton">モチーフ配置図をPNG保存（設置順なし）</button>
          <button class="primary-button" id="downloadDmcButton">2枚目（DMC表）をPNG保存</button>
        </div>
      </div>

      <div class="blueprint-canvas-wrapper">
        <canvas id="blueprintCanvas"></canvas>
      </div>

      <div class="blueprint-canvas-wrapper dmc-summary-wrapper">
        <canvas id="dmcSummaryCanvas"></canvas>
      </div>

      <p class="blueprint-note">
        番号は制作工程のブロック番号です。奇数はモチーフ、偶数は「そのモチーフから次のモチーフまでの背景」を示します。
        モチーフは参照回数が増えるほど、形状と位置の情報を簡略化して表示します。背景矢印は表示しません。
      </p>
      <p class="blueprint-note">
        1枚目のPNGは選択サイズに合わせたA4またはA3・300dpiで保存し、キャンバス部分を実寸で配置します。F3はA3横ページの中央に、100mm×70mmは画像自体をその寸法で保存します。印刷時は対応する用紙サイズ・倍率100%（実際のサイズ）を選んでください。用紙全面への印刷には、プリンターのフチなし設定が必要な場合があります。
      </p>
      <p class="blueprint-note">
        モチーフ配置図は、選択した背景色の上にモチーフの形と位置だけを表示し、設置順の番号や矢印を含めずに保存します。
      </p>
    </div>
  `;

  document.body.appendChild(blueprintModal);

  blueprintCanvas = document.getElementById("blueprintCanvas");
  blueprintCtx = blueprintCanvas.getContext("2d");
  dmcSummaryCanvas = document.getElementById("dmcSummaryCanvas");
  dmcSummaryCtx = dmcSummaryCanvas.getContext("2d");

  document.getElementById("closeBlueprintButton").addEventListener("click", closeBlueprint);
  document.getElementById("redrawBlueprintButton").addEventListener("click", runBlueprintGeneration);
  document.getElementById("downloadBlueprintButton").addEventListener("click", downloadBlueprintPNG);
  document.getElementById("downloadMotifPositionsButton").addEventListener("click", downloadMotifPositionsPNG);
  document.getElementById("downloadDmcButton").addEventListener("click", downloadDmcSummaryPNG);

  blueprintModal.addEventListener("click", (event) => {
    if (event.target === blueprintModal) closeBlueprint();
  });
}


function loadDmcPalette() {
  // パレットはこのファイルに含まれており、ネットワーク接続なしで使える。
  return DMC_PALETTE;
}

function rgbDistanceSq(a, b) {
  const dr = a.r - b.r;
  const dg = a.g - b.g;
  const db = a.b - b.b;
  return dr * dr + dg * dg + db * db;
}

function nearestDmcColor(r, g, b, palette) {
  const target = { r, g, b };
  let best = palette[0];
  let bestDistance = Infinity;

  for (const color of palette) {
    const distance = rgbDistanceSq(target, color);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = color;
    }
  }
  return best;
}

// 編集用キャンバスを、選択された実際のビーズ数（1ビーズ=2.5mm）に量子化する。
// 各ビーズはセル中央の位置を判定し、背景色またはモチーフ色のどちらか
// 一方を割り当てる。平均色は使用しないため、境界部分から中間色が
// 新しく発生することはない。
function renderBeadColorGrid() {
  const beadCols = canvasBeadCols;
  const beadRows = canvasBeadRows;
  const cellWidth = canvas.width / beadCols;
  const cellHeight = canvas.height / beadRows;
  const cells = [];

  // ビーズ中心が実際のモチーフ形状内にあるかを判定する。
  // 描画時の塗りつぶし領域と同じ形状を使うため、境界の平均色は発生しない。

  // 上に描かれているモチーフを優先するため、motifsを後ろから判定する。
  // 通常はモチーフ同士の重なりは禁止されているため、ほとんどの場合は1つだけ該当する。
  for (let row = 0; row < beadRows; row++) {
    for (let col = 0; col < beadCols; col++) {
      const centerX = Math.min(
        canvas.width - 1,
        Math.floor((col + 0.5) * cellWidth)
      );
      const centerY = Math.min(
        canvas.height - 1,
        Math.floor((row + 0.5) * cellHeight)
      );
      let color = backgroundColor;
      for (let i = motifs.length - 1; i >= 0; i--) {
        const motif = motifs[i];
        if (pointInMotifShape(centerX, centerY, motif)) {
          color = motif.color || backgroundColor;
          break;
        }
      }

      const rgb = hexToRgb(color);
      cells.push({
        row,
        col,
        r: rgb.r,
        g: rgb.g,
        b: rgb.b,
        sourceColor: color.toUpperCase()
      });
    }
  }

  return { beadCols, beadRows, cells };
}

function pointInMotifShape(x, y, motif) {
  const scale = motif.scale || 1;
  const rad = ((motif.rotation || 0) * Math.PI) / 180;
  const dx = x - motif.x;
  const dy = y - motif.y;

  // 描画時と逆回転して、モチーフのローカル座標へ戻す。
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const localX = (dx * cos + dy * sin) / scale;
  const localY = (-dx * sin + dy * cos) / scale;

  if (motif.type === "circle") {
    return localX * localX + localY * localY <= 48 * 48;
  }

  if (motif.type === "diamond") {
    return Math.abs(localX) / 50 + Math.abs(localY) / 55 <= 1;
  }

  if (motif.type === "leaf") {
    // 葉の描画領域を十分正確に判定するため、同じパスをCanvasで判定する。
    const testCanvas = pointInMotifShape._canvas || (pointInMotifShape._canvas = document.createElement("canvas"));
    testCanvas.width = 120;
    testCanvas.height = 120;
    const testCtx = testCanvas.getContext("2d");
    testCtx.clearRect(0, 0, 120, 120);
    testCtx.beginPath();
    testCtx.moveTo(60, 115);
    testCtx.quadraticCurveTo(10, 75, 60, 10);
    testCtx.quadraticCurveTo(110, 75, 60, 115);
    testCtx.closePath();
    return testCtx.isPointInPath(localX + 60, localY + 60);
  }

  if (motif.type === "flower") {
    const petalCount = 5;
    for (let i = 0; i < petalCount; i++) {
      const angle = (Math.PI * 2 * i) / petalCount;
      const px = Math.cos(angle) * 25;
      const py = Math.sin(angle) * 25;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const rx = localX - px;
      const ry = localY - py;
      const u = rx * cosA + ry * sinA;
      const v = -rx * sinA + ry * cosA;
      if ((u * u) / (24 * 24) + (v * v) / (16 * 16) <= 1) return true;
    }
    return localX * localX + localY * localY <= 18 * 18;
  }

  return false;
}

function hexToRgb(hex) {
  const normalized = String(hex || "#FFFFFF").replace("#", "");
  const value = normalized.length === 3
    ? normalized.split("").map(ch => ch + ch).join("")
    : normalized;
  return {
    r: parseInt(value.slice(0, 2), 16) || 0,
    g: parseInt(value.slice(2, 4), 16) || 0,
    b: parseInt(value.slice(4, 6), 16) || 0
  };
}

function drawLeafOnContext(targetCtx, color) {
  targetCtx.fillStyle = color;
  targetCtx.beginPath();
  targetCtx.moveTo(0, 55);
  targetCtx.quadraticCurveTo(-50, 15, 0, -50);
  targetCtx.quadraticCurveTo(50, 15, 0, 55);
  targetCtx.closePath();
  targetCtx.fill();
}

function drawFlowerOnContext(targetCtx, color) {
  const petalCount = 5;
  const petalRadius = 24;
  targetCtx.fillStyle = color;
  for (let i = 0; i < petalCount; i++) {
    const angle = (Math.PI * 2 * i) / petalCount;
    targetCtx.beginPath();
    targetCtx.ellipse(
      Math.cos(angle) * 25,
      Math.sin(angle) * 25,
      petalRadius,
      16,
      angle,
      0,
      Math.PI * 2
    );
    targetCtx.fill();
  }
  targetCtx.fillStyle = darkenColor(color, 0.18);
  targetCtx.beginPath();
  targetCtx.arc(0, 0, 18, 0, Math.PI * 2);
  targetCtx.fill();
}

function drawCircleOnContext(targetCtx, color) {
  targetCtx.fillStyle = color;
  targetCtx.beginPath();
  targetCtx.arc(0, 0, 48, 0, Math.PI * 2);
  targetCtx.fill();
}

function drawDiamondOnContext(targetCtx, color) {
  targetCtx.fillStyle = color;
  targetCtx.beginPath();
  targetCtx.moveTo(0, -55);
  targetCtx.lineTo(50, 0);
  targetCtx.lineTo(0, 55);
  targetCtx.lineTo(-50, 0);
  targetCtx.closePath();
  targetCtx.fill();
}

async function calculateDmcBeadSummary() {
  const palette = await loadDmcPalette();
  const { beadCols, beadRows, cells } = renderBeadColorGrid();
  const counts = new Map();

  // 使用した色そのものをDMCへ1回だけ変換する。
  // これにより、同じ色のビーズが境界の描画状態によって
  // 複数のDMC色へ分散することを防ぐ。
  const sourceToDmc = new Map();

  for (const cell of cells) {
    const sourceKey = cell.sourceColor;
    let dmc = sourceToDmc.get(sourceKey);
    if (!dmc) {
      dmc = nearestDmcColor(cell.r, cell.g, cell.b, palette);
      sourceToDmc.set(sourceKey, dmc);
    }

    const key = dmc.floss;
    if (!counts.has(key)) {
      counts.set(key, {
        floss: dmc.floss,
        description: dmc.description,
        r: dmc.r,
        g: dmc.g,
        b: dmc.b,
        count: 0
      });
    }
    counts.get(key).count++;
  }

  const rows = [...counts.values()].sort((a, b) =>
    String(a.floss).localeCompare(String(b.floss), undefined, { numeric: true })
  );

  return {
    canvasWidthCm: canvasWidthMm / 10,
    canvasHeightCm: canvasHeightMm / 10,
    beadWidthMm: canvasWidthMm / beadCols,
    beadHeightMm: canvasHeightMm / beadRows,
    beadCols,
    beadRows,
    total: beadCols * beadRows,
    rows
  };
}

function drawDmcSummary(summary) {
  if (!dmcSummaryCanvas || !dmcSummaryCtx) return;

  const rowHeight = 54;
  const headerHeight = 170;
  const footerHeight = 70;
  const width = 1200;
  const height = headerHeight + rowHeight * Math.max(summary.rows.length, 1) + footerHeight;

  dmcSummaryCanvas.width = width;
  dmcSummaryCanvas.height = height;
  dmcSummaryCtx.setTransform(1, 0, 0, 1, 0, 0);
  dmcSummaryCtx.clearRect(0, 0, width, height);
  dmcSummaryCtx.fillStyle = "#fffdf8";
  dmcSummaryCtx.fillRect(0, 0, width, height);

  const c = dmcSummaryCtx;
  c.fillStyle = "#3d2a20";
  c.font = "bold 32px sans-serif";
  c.fillText("ダイヤモンドアート ビーズ必要数", 50, 52);

  c.font = "18px sans-serif";
  c.fillStyle = "#604738";
  c.fillText(
    `キャンバス：${summary.canvasWidthCm.toFixed(1)}cm × ${summary.canvasHeightCm.toFixed(1)}cm`,
    50, 88
  );
  c.fillText(
    `1セル＝1個として計算（${summary.beadCols} × ${summary.beadRows} = ${summary.total}個）　セル間隔：約${summary.beadWidthMm.toFixed(3)} × ${summary.beadHeightMm.toFixed(3)}mm`,
    50, 118
  );

  const x = { swatch: 50, dmc: 120, name: 250, count: 1030 };
  let y = headerHeight;

  c.fillStyle = "#eadbc5";
  c.fillRect(40, y - 38, width - 80, 42);
  c.fillStyle = "#3d2a20";
  c.font = "bold 18px sans-serif";
  c.fillText("色", x.swatch, y - 10);
  c.fillText("DMC番号", x.dmc, y - 10);
  c.fillText("色名", x.name, y - 10);
  c.fillText("必要個数", x.count, y - 10);

  c.font = "17px sans-serif";
  for (const row of summary.rows) {
    c.strokeStyle = "#d8c8ae";
    c.beginPath();
    c.moveTo(40, y + 16);
    c.lineTo(width - 40, y + 16);
    c.stroke();

    c.fillStyle = `rgb(${row.r}, ${row.g}, ${row.b})`;
    c.fillRect(50, y + 2, 46, 30);
    c.strokeStyle = "#9e9183";
    c.strokeRect(50, y + 2, 46, 30);

    c.fillStyle = "#3d2a20";
    c.fillText(String(row.floss), x.dmc, y + 24);
    c.fillText(row.description || "—", x.name, y + 24);
    c.textAlign = "right";
    c.fillText(`${row.count}個`, x.count + 80, y + 24);
    c.textAlign = "left";

    y += rowHeight;
  }

  c.fillStyle = "#604738";
  c.font = "16px sans-serif";
}

async function updateDmcSummary() {
  if (!dmcSummaryCanvas) return;
  try {
    const summary = await calculateDmcBeadSummary();
    drawDmcSummary(summary);
    return summary;
  } catch (error) {
    console.error("DMC集計に失敗しました:", error);
    window.alert("DMC色の変換・集計に失敗しました。");
    return null;
  }
}

async function downloadDmcSummaryPNG() {
  const summary = await updateDmcSummary();
  if (!summary || !dmcSummaryCanvas) return;

  const link = document.createElement("a");
  link.download = "diamond_art_dmc_bead_count.png";
  link.href = dmcSummaryCanvas.toDataURL("image/png");
  link.click();
}

const PRINT_DPI = 300;
const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const A3_SHORT_MM = 297;
const A3_LONG_MM = 420;

function crc32(bytes, start, length) {
  let crc = 0xFFFFFFFF;
  for (let i = start; i < start + length; i++) {
    crc ^= bytes[i];
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc >>> 1) ^ ((crc & 1) ? 0xEDB88320 : 0);
    }
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

function writeUint32BE(bytes, offset, value) {
  bytes[offset] = (value >>> 24) & 0xFF;
  bytes[offset + 1] = (value >>> 16) & 0xFF;
  bytes[offset + 2] = (value >>> 8) & 0xFF;
  bytes[offset + 3] = value & 0xFF;
}

async function canvasToPngWithDpi(sourceCanvas, dpi) {
  const sourceBlob = await new Promise((resolve, reject) => {
    sourceCanvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("PNG画像を作成できませんでした"));
    }, "image/png");
  });
  const source = new Uint8Array(await sourceBlob.arrayBuffer());

  // PNGのIHDR直後にpHYsチャンクを追加し、300dpiの印刷サイズを記録する。
  const ihdrLength = (source[8] << 24) | (source[9] << 16) | (source[10] << 8) | source[11];
  const ihdrEnd = 8 + 12 + ihdrLength;
  const chunk = new Uint8Array(21);
  writeUint32BE(chunk, 0, 9);
  chunk.set([0x70, 0x48, 0x59, 0x73], 4); // pHYs
  const pixelsPerMeter = Math.round(dpi / 0.0254);
  writeUint32BE(chunk, 8, pixelsPerMeter);
  writeUint32BE(chunk, 12, pixelsPerMeter);
  chunk[16] = 1; // 単位はメートル
  writeUint32BE(chunk, 17, crc32(chunk, 4, 13));

  const output = new Uint8Array(source.length + chunk.length);
  output.set(source.subarray(0, ihdrEnd), 0);
  output.set(chunk, ihdrEnd);
  output.set(source.subarray(ihdrEnd), ihdrEnd + chunk.length);
  return new Blob([output], { type: "image/png" });
}

function createActualSizePrintPage(sourceCanvas) {
  const page = document.createElement("canvas");
  const isF3 = canvasWidthMm === 273 && canvasHeightMm === 220;
  const isCustom100x70 = canvasWidthMm === 100 && canvasHeightMm === 70;
  const landscape = canvasWidthMm > canvasHeightMm;
  const pageWidthMm = isCustom100x70
    ? canvasWidthMm
    : isF3 ? A3_LONG_MM : (landscape ? A4_HEIGHT_MM : A4_WIDTH_MM);
  const pageHeightMm = isCustom100x70
    ? canvasHeightMm
    : isF3 ? A3_SHORT_MM : (landscape ? A4_WIDTH_MM : A4_HEIGHT_MM);
  page.width = Math.round((pageWidthMm / 25.4) * PRINT_DPI);
  page.height = Math.round((pageHeightMm / 25.4) * PRINT_DPI);
  const pageCtx = page.getContext("2d");
  pageCtx.fillStyle = "#FFFFFF";
  pageCtx.fillRect(0, 0, page.width, page.height);

  const printWidth = (canvasWidthMm / 25.4) * PRINT_DPI;
  const printHeight = (canvasHeightMm / 25.4) * PRINT_DPI;
  const printX = (page.width - printWidth) / 2;
  const printY = (page.height - printHeight) / 2;
  pageCtx.drawImage(sourceCanvas, printX, printY, printWidth, printHeight);
  return page;
}

function createMotifPositionsCanvas() {
  const positionsCanvas = document.createElement("canvas");
  positionsCanvas.width = canvasWidth;
  positionsCanvas.height = canvasHeight;
  const positionsCtx = positionsCanvas.getContext("2d");
  positionsCtx.fillStyle = backgroundColor;
  positionsCtx.fillRect(0, 0, canvasWidth, canvasHeight);

  motifs.forEach((motif) => {
    positionsCtx.save();
    positionsCtx.translate(motif.x, motif.y);
    positionsCtx.rotate(((motif.rotation || 0) * Math.PI) / 180);
    positionsCtx.scale(motif.scale || 1, motif.scale || 1);

    switch (motif.type) {
      case "leaf":
        drawLeafOnContext(positionsCtx, motif.color || "#D9821F");
        break;
      case "flower":
        drawFlowerOnContext(positionsCtx, motif.color || "#D9821F");
        break;
      case "circle":
        drawCircleOnContext(positionsCtx, motif.color || "#D9821F");
        break;
      case "diamond":
        drawDiamondOnContext(positionsCtx, motif.color || "#D9821F");
        break;
    }

    positionsCtx.restore();
  });

  return positionsCanvas;
}

async function downloadPngAtActualSize(sourceCanvas, filename) {
  try {
    const page = createActualSizePrintPage(sourceCanvas);
    const pngBlob = await canvasToPngWithDpi(page, PRINT_DPI);
    const url = URL.createObjectURL(pngBlob);
    const link = document.createElement("a");
    link.download = filename;
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    console.error("実寸PNGの作成に失敗しました:", error);
    window.alert("実寸PNGの作成に失敗しました");
  }
}

async function downloadBlueprintPNG() {
  if (!blueprintCanvas) return;
  const isF3 = canvasWidthMm === 273 && canvasHeightMm === 220;
  const landscape = canvasWidthMm > canvasHeightMm;
  const isCustom100x70 = canvasWidthMm === 100 && canvasHeightMm === 70;
  const filename = isF3
    ? "diamond_art_blueprint_F3_on_A3_actual_size_300dpi.png"
    : isCustom100x70
      ? "diamond_art_blueprint_100x70mm_actual_size_300dpi.png"
      : landscape
        ? "diamond_art_blueprint_A4_landscape_actual_size_300dpi.png"
        : "diamond_art_blueprint_A4_portrait_actual_size_300dpi.png";
  await downloadPngAtActualSize(blueprintCanvas, filename);
}

async function downloadMotifPositionsPNG() {
  if (motifs.length === 0) return;
  const isF3 = canvasWidthMm === 273 && canvasHeightMm === 220;
  const isCustom100x70 = canvasWidthMm === 100 && canvasHeightMm === 70;
  const filename = isF3
    ? "diamond_art_motif_positions_F3_on_A3_300dpi.png"
    : isCustom100x70
      ? "diamond_art_motif_positions_100x70mm_300dpi.png"
      : canvasWidthMm > canvasHeightMm
        ? "diamond_art_motif_positions_A4_landscape_300dpi.png"
        : "diamond_art_motif_positions_A4_portrait_300dpi.png";
  const positionsCanvas = createMotifPositionsCanvas();
  await downloadPngAtActualSize(positionsCanvas, filename);
}

if (blueprintButton) blueprintButton.addEventListener("click", () => {
  try {
    if (motifs.length === 0) {
      generateGeometricLayout();
    }

    if (motifs.length === 0) {
      return;
    }

    // 設計図生成前に、回転・拡大縮小後の外接矩形で重なりを確認する。
    if (hasOverlappingMotifs()) {
      window.alert("モチーフが重なっているため設計図にできません");
      return;
    }

    createBlueprintModal();
    blueprintModal.classList.remove("hidden");
    runBlueprintGeneration();
  } catch (error) {
    console.error("設計図の作成に失敗しました:", error);
    window.alert("設計図の作成中にエラーが発生しました");
  }
});

async function runBlueprintGeneration() {
  if (isBlueprintGenerating) return;
  isBlueprintGenerating = true;

  const redrawButton = blueprintModal?.querySelector("#redrawBlueprintButton");
  if (blueprintButton) blueprintButton.disabled = true;
  if (redrawButton) redrawButton.disabled = true;
  blueprintLoading.classList.remove("hidden");
  document.body.setAttribute("aria-busy", "true");

  // 2フレーム待ち、ブラウザが待機画面を描画してから重い計算を始める。
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));

  try {
    await generateBlueprint();
  } catch (error) {
    console.error("設計図の作成に失敗しました:", error);
    window.alert("設計図の作成中にエラーが発生しました");
  } finally {
    blueprintLoading.classList.add("hidden");
    document.body.removeAttribute("aria-busy");
    if (blueprintButton) blueprintButton.disabled = false;
    if (redrawButton) redrawButton.disabled = false;
    isBlueprintGenerating = false;
  }
}

function closeBlueprint() {
  if (blueprintModal) {
    blueprintModal.classList.add("hidden");
  }
}

// -----------------------------------------------------
// 設計図のビーズ配置
// -----------------------------------------------------

async function generateBlueprint() {
  if (!blueprintCanvas || !blueprintCtx) return;

  const scale = BLUEPRINT_RENDER_SCALE;
  blueprintCanvas.width = canvasWidth * scale;
  blueprintCanvas.height = canvasHeight * scale;
  blueprintCtx.setTransform(scale, 0, 0, scale, 0, 0);
  blueprintCtx.imageSmoothingEnabled = true;

  blueprintMotifRoutes = [];
  blueprintBackgroundRoute = [];
  blueprintRoute = [];
  blueprintBlocks = [];

  // ---------------------------------------------------
  // ブロック式の制作工程
  // 「モチーフ → 次のモチーフまでの背景 → 次のモチーフ」
  // を1つずつの工程ブロックとして扱う。
  // 番号は歴史的な制作順を断定するものではなく、
  // 本システム上の仮定した配置順を示す。
  // ---------------------------------------------------
  const settings = getGeometricSettings();
  const sortedMotifs = settings.pattern === "ring"
    ? sortMotifsCenterOut(motifs)
    : sortMotifsTopDown(motifs);
  let startNumber = 1;

  sortedMotifs.forEach((motif, motifIndex) => {
    const routes = createMotifRoutes(motif);

    routes.forEach((route) => {
      if (route.length > 0) {
        route[0].startNumber = startNumber++;
        route[0].endpoint = "start";
        route._routeMeta = { motif, motifIndex };
        blueprintMotifRoutes.push({
          motif,
          motifIndex,
          routeIndex: blueprintMotifRoutes.length,
          points: route
        });
      }
    });
  });

  // 背景は「現在のモチーフから次のモチーフまで」を1ブロックとして扱う。
  // 設計図では各ブロック自身が3本の矢印を描くため、
  // 大量の背景テッセラ点を生成する必要はない。
  // これにより大きいキャンバスでも安定して設計図を生成できる。
  blueprintBackgroundRoute = [];
  blueprintBlocks = createProcessBlocks(sortedMotifs, blueprintBackgroundRoute);

  blueprintRoute = [
    ...blueprintMotifRoutes.flatMap((g) => g.points),
    ...blueprintBackgroundRoute.flatMap((segment) => segment)
  ];

  drawBlueprint();
  // 2枚目のDMC必要数表も同時に更新する。集計が終わるまで待機画面を維持する。
  await updateDmcSummary();
}

// -----------------------------------------------------
// モチーフ＋背景を交互の工程ブロックにする
// Block 1 = モチーフ1
// Block 2 = モチーフ1からモチーフ2までの背景
// Block 3 = モチーフ2
// ...
// -----------------------------------------------------
function createProcessBlocks(processMotifs, backgroundSegments) {
  const blocks = [];
  let number = 1;
  const settings = getGeometricSettings();

  // v36: 配置方式ごとに「次に置くモチーフ」を決める。
  // 斜め格子：上から下へ。各モチーフから、下側にある最も近い
  // 左下・右下のモチーフを参照先にする。
  // 円周格子：中心→第1円周→第2円周…の順に外側へ進む。
  const ordered = settings.pattern === "ring"
    ? sortMotifsCenterOut(processMotifs)
    : sortMotifsTopDown(processMotifs);

  ordered.forEach((motif, index) => {
    blocks.push({
      number: number++,
      type: "motif",
      motif,
      motifIndex: index
    });

    if (index >= ordered.length - 1) return;

    let targets = [];
    if (settings.pattern === "ring") {
      targets = findNextRingMotifs(motif, ordered);
    } else {
      targets = findNextDiagonalMotifs(motif, ordered);
    }

    if (targets.length === 0) {
      // 円周格子では、最外周から同じ円周のモチーフへ
      // 補助的な矢印を引かない。
      // 「中心 → 第1円周 → 第2円周 → …」という
      // 外向きの工程だけを設計図に残す。
      if (settings.pattern === "ring") return;

      // 斜め格子は工程順の次のモチーフを保険として使用。
      targets = [ordered[index + 1]];
    }

    blocks.push({
      number: number++,
      type: "background",
      motif,
      nextMotif: targets[0],
      nextMotifs: targets,
      motifIndex: index,
      background: []
    });
  });

  return blocks;
}

function sortMotifsTopDown(motifsToSort) {
  return [...motifsToSort].sort((a, b) => {
    if (Math.abs(a.y - b.y) > 1) return a.y - b.y;
    return a.x - b.x;
  });
}

function sortMotifsCenterOut(motifsToSort) {
  const cx = canvasWidth / 2;
  const cy = canvasHeight / 2;
  return [...motifsToSort].sort((a, b) => {
    const ra = Math.hypot(a.x - cx, a.y - cy);
    const rb = Math.hypot(b.x - cx, b.y - cy);
    if (Math.abs(ra - rb) > 2) return ra - rb;
    const aa = Math.atan2(a.y - cy, a.x - cx);
    const ab = Math.atan2(b.y - cy, b.x - cx);
    return aa - ab;
  });
}

function findNextDiagonalMotifs(motif, ordered) {
  const candidates = ordered.filter((m) => m !== motif && m.y > motif.y + 4);
  if (!candidates.length) return [];

  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  // 斜め格子では「直下の次の段」にある左右のモチーフを優先する。
  // 各方向で最も近いものを1つずつ選ぶことで、遠いモチーフを飛び越えて
  // 矢印を結ばないようにする。
  const leftCandidates = candidates
    .filter(m => m.x < motif.x - 3)
    .sort((a, b) => distance(motif, a) - distance(motif, b));
  const rightCandidates = candidates
    .filter(m => m.x > motif.x + 3)
    .sort((a, b) => distance(motif, a) - distance(motif, b));

  const left = leftCandidates[0] || null;
  const right = rightCandidates[0] || null;
  const result = [];
  if (left) result.push(left);
  if (right) result.push(right);

  if (!result.length) {
    const nearest = [...candidates].sort((a, b) => distance(motif, a) - distance(motif, b))[0];
    if (nearest) result.push(nearest);
  }
  return result;
}

function getRingGroups(motifsToGroup) {
  const cx = canvasWidth / 2;
  const cy = canvasHeight / 2;
  const groups = [];

  motifsToGroup.forEach((m) => {
    const radius = Math.hypot(m.x - cx, m.y - cy);
    if (radius < 12) return;

    // 同じ生成円周上の半径差は小さいので、少し余裕を持って同一リングにまとめる。
    let group = groups.find(g => Math.abs(g.radius - radius) < 12);
    if (!group) {
      group = { radius, motifs: [] };
      groups.push(group);
    }
    group.motifs.push(m);
  });

  groups.sort((a, b) => a.radius - b.radius);
  groups.forEach(g => {
    g.motifs.sort((a, b) =>
      Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx)
    );
  });
  return groups;
}

function findNextRingMotifs(motif, ordered) {
  const cx = canvasWidth / 2;
  const cy = canvasHeight / 2;
  const currentRadius = Math.hypot(motif.x - cx, motif.y - cy);
  const ringGroups = getRingGroups(ordered);

  // 中心モチーフ → 第1円周。中心から外へ放射状に進める。
  if (currentRadius < 12) {
    return ringGroups.length ? [...ringGroups[0].motifs] : [];
  }

  // 必ず「現在の円周の1つ外側」だけを参照する。
  const currentGroupIndex = ringGroups.findIndex(g =>
    g.motifs.includes(motif)
  );
  if (currentGroupIndex < 0 || currentGroupIndex >= ringGroups.length - 1) return [];

  const nextGroup = ringGroups[currentGroupIndex + 1];
  const angleOf = (m) => Math.atan2(m.y - cy, m.x - cx);
  const angleDiff = (a, b) => {
    let d = Math.abs(a - b) % (Math.PI * 2);
    return d > Math.PI ? Math.PI * 2 - d : d;
  };
  const currentAngle = angleOf(motif);

  // 次の円周上で、現在位置から最も近いモチーフだけを基本的に接続する。
  // 2つがほぼ同じ距離・角度にある場合だけ2本目を追加する。
  const candidates = nextGroup.motifs
    .map(m => ({
      motif: m,
      distance: Math.hypot(m.x - motif.x, m.y - motif.y),
      angle: angleDiff(angleOf(m), currentAngle)
    }))
    .sort((a, b) => a.distance - b.distance || a.angle - b.angle);

  if (!candidates.length) return [];

  const first = candidates[0];
  const result = [first.motif];
  if (candidates.length > 1) {
    const second = candidates[1];
    const angularStep = Math.PI * 2 / Math.max(1, nextGroup.motifs.length);
    const similarlyClose = second.distance <= first.distance * 1.18;
    const locallyAdjacent = second.angle <= Math.max(angularStep * 1.15, 0.45);
    if (similarlyClose && locallyAdjacent) result.push(second.motif);
  }
  return result;
}

function getRotatedMotifBounds(motif) {
  const b = getMotifBounds(motif.type);
  const scale = motif.scale || 1;
  const w = b.width * scale;
  const h = b.height * scale;
  const a = (motif.rotation || 0) * Math.PI / 180;
  const halfW = Math.abs(Math.cos(a) * w / 2) + Math.abs(Math.sin(a) * h / 2);
  const halfH = Math.abs(Math.sin(a) * w / 2) + Math.abs(Math.cos(a) * h / 2);
  return {
    left: motif.x - halfW,
    right: motif.x + halfW,
    top: motif.y - halfH,
    bottom: motif.y + halfH
  };
}

// モチーフ間の背景を「3本の矢印」で表示する。
// 現在のモチーフ中心から次のモチーフ中心までを結び、
// その2点を結ぶ方向（傾き）を3本とも共有する。
// 枠・ハッチング・距離確認線などの補助線は表示しない。
// 直前までに描画した矢印の線分と交差するかを判定する。
// 共有する端点（モチーフの外側で接続する部分）は交差とはみなさない。
function arrowSegmentsCross(a, b) {
  const eps = 0.5;
  const orient = (p, q, r) =>
    (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  const onSegment = (p, q, r) =>
    Math.abs(orient(p, q, r)) <= eps &&
    r.x >= Math.min(p.x, q.x) - eps && r.x <= Math.max(p.x, q.x) + eps &&
    r.y >= Math.min(p.y, q.y) - eps && r.y <= Math.max(p.y, q.y) + eps;

  const o1 = orient(a.start, a.end, b.start);
  const o2 = orient(a.start, a.end, b.end);
  const o3 = orient(b.start, b.end, a.start);
  const o4 = orient(b.start, b.end, a.end);

  // 一般的な交差（線分の内部同士）。
  if (((o1 > eps && o2 < -eps) || (o1 < -eps && o2 > eps)) &&
      ((o3 > eps && o4 < -eps) || (o3 < -eps && o4 > eps))) {
    return true;
  }

  // 完全に重なる線分も後発側を無効にする。
  if (Math.abs(o1) <= eps && onSegment(a.start, a.end, b.start)) return true;
  if (Math.abs(o2) <= eps && onSegment(a.start, a.end, b.end)) return true;
  if (Math.abs(o3) <= eps && onSegment(b.start, b.end, a.start)) return true;
  if (Math.abs(o4) <= eps && onSegment(b.start, b.end, a.end)) return true;
  return false;
}

function drawBackgroundBlock(ctx2, block) {
  if (!block || !block.motif) return;
  const targets = block.nextMotifs && block.nextMotifs.length
    ? block.nextMotifs
    : (block.nextMotif ? [block.nextMotif] : []);
  if (!targets.length) return;

  const current = block.motif;

  // 背景色と同じ色の矢印になると設計図上で見えなくなるため、
  // 背景色の明るさに応じて十分なコントラストを持つ色を選ぶ。
  // 白背景では従来どおりグレー、それ以外も必ず視認できる色にする。
  function getBlueprintArrowColor(color) {
    const hex = String(color || "#FFFFFF").replace("#", "");
    if (!/^[0-9a-fA-F]{6}$/.test(hex)) return "#666666";
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

    if (luminance > 0.72) return "#666666";
    if (luminance < 0.28) return "#E6E6E6";
    return luminance > 0.5 ? "#555555" : "#D0D0D0";
  }

  const arrowColor = getBlueprintArrowColor(backgroundColor);

  // すべての背景矢印で同じ線幅・先端サイズを使用する。
  const LINE_WIDTH = 2;
  const HEAD_LENGTH = 9;
  const HEAD_WIDTH = 4.5;
  const GAP = 8;

  // 同じ設計図内では、先に描かれた矢印を優先する。
  // 後発の矢印が既存の矢印線と交差する場合、その矢印全体を描画しない。
  if (!drawBackgroundBlock.acceptedSegments) drawBackgroundBlock.acceptedSegments = [];
  const acceptedSegments = drawBackgroundBlock.acceptedSegments;

  ctx2.save();
  ctx2.strokeStyle = arrowColor;
  ctx2.fillStyle = arrowColor;
  ctx2.lineWidth = LINE_WIDTH;
  ctx2.lineCap = "round";
  ctx2.lineJoin = "round";
  ctx2.setLineDash([]);

  function rayToBounds(motif, ux, uy) {
    const b = getRotatedMotifBounds(motif);
    const ts = [];

    if (Math.abs(ux) > 1e-7) {
      const tx = ux > 0 ? (b.right - motif.x) / ux : (b.left - motif.x) / ux;
      const y = motif.y + uy * tx;
      if (tx >= 0 && y >= b.top - 0.5 && y <= b.bottom + 0.5) ts.push(tx);
    }
    if (Math.abs(uy) > 1e-7) {
      const ty = uy > 0 ? (b.bottom - motif.y) / uy : (b.top - motif.y) / uy;
      const x = motif.x + ux * ty;
      if (ty >= 0 && x >= b.left - 0.5 && x <= b.right + 0.5) ts.push(ty);
    }

    const t = ts.length ? Math.min(...ts) : 0;
    return {
      x: motif.x + ux * (t + GAP),
      y: motif.y + uy * (t + GAP)
    };
  }

  targets.forEach((next, targetIndex) => {
    if (!next || next === current) return;

    const dx = next.x - current.x;
    const dy = next.y - current.y;
    const len = Math.hypot(dx, dy);
    if (len < 2) return;

    const ux = dx / len;
    const uy = dy / len;
    const start = rayToBounds(current, ux, uy);
    const end = rayToBounds(next, -ux, -uy);

    // 2本の場合も線を同じ幅で描く。必要なら微小な法線方向オフセットだけを付ける。
    const nx = -uy;
    const ny = ux;
    const offset = targets.length > 1 ? (targetIndex === 0 ? -3 : 3) : 0;
    start.x += nx * offset;
    start.y += ny * offset;
    end.x += nx * offset;
    end.y += ny * offset;

    const candidateSegment = { start, end };
    const crossesExisting = acceptedSegments.some((existing) =>
      arrowSegmentsCross(existing, candidateSegment)
    );

    if (crossesExisting) return;

    acceptedSegments.push(candidateSegment);

    ctx2.strokeStyle = arrowColor;
    ctx2.fillStyle = arrowColor;
    ctx2.lineWidth = LINE_WIDTH;

    ctx2.beginPath();
    ctx2.moveTo(start.x, start.y);
    ctx2.lineTo(end.x, end.y);
    ctx2.stroke();

    // 線と同じ色・一定サイズの矢印先端。
    const bx = end.x - ux * HEAD_LENGTH;
    const by = end.y - uy * HEAD_LENGTH;
    ctx2.beginPath();
    ctx2.moveTo(end.x, end.y);
    ctx2.lineTo(bx + nx * HEAD_WIDTH, by + ny * HEAD_WIDTH);
    ctx2.lineTo(bx - nx * HEAD_WIDTH, by - ny * HEAD_WIDTH);
    ctx2.closePath();
    ctx2.fill();

    // 背景工程番号は、隣り合うモチーフのうち小さい方に合わせて縮小する。
    const midX = (start.x + end.x) / 2;
    const midY = (start.y + end.y) / 2;
    const adjacentScale = Math.min(block.motif.scale || 1, block.nextMotif.scale || 1);
    const numberStyle = getProcessNumberStyle(adjacentScale);
    const numberY = midY - numberStyle.fontSize;
    ctx2.font = `bold ${numberStyle.fontSize}px sans-serif`;
    ctx2.textAlign = "center";
    ctx2.textBaseline = "middle";
    ctx2.lineWidth = numberStyle.outlineWidth;
    ctx2.strokeStyle = "rgba(255,255,255,0.95)";
    ctx2.strokeText(String(block.number), midX, numberY);
    ctx2.fillStyle = "#3d2a20";
    ctx2.fillText(String(block.number), midX, numberY);
  });

  ctx2.restore();
}

// -----------------------------------------------------
// モチーフの配置順
// 「重なっているものは後から置いたものを先にする」を優先する。
// motifs配列の後ろにあるものほど、後から配置されたものとみなす。
// -----------------------------------------------------

// -----------------------------------------------------
// モチーフの経路
// 「外周を置いてから中を塗る」を表現する。
// -----------------------------------------------------

function createMotifRoutes(motif) {
  switch (motif.type) {
    case "leaf":
      return createLeafRoutes(motif);

    case "circle":
      return createCircleRoutes(motif);

    case "diamond":
      return createDiamondRoutes(motif);

    case "flower":
      return createFlowerRoutes(motif);

    default:
      return [];
  }
}

// -----------------------------------------------------
// 葉
// 実際の葉の輪郭を基準に、
// 「外周を1本」→「内側を1本」の2本に分ける。
// 一筆書きにはしない。
// -----------------------------------------------------

function createLeafRoutes(motif) {
  const outer = [];
  const inner = [];

  // drawLeafOnContext() と同じベジェ曲線を使う。
  const samplesPerCurve = 28;

  function quadraticBezier(p0, p1, p2, t) {
    const u = 1 - t;
    return {
      x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
      y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y
    };
  }

  const p0 = { x: 0, y: 55 };
  const p1 = { x: -50, y: 15 };
  const p2 = { x: 0, y: -50 };
  const p3 = { x: 50, y: 15 };

  // 左側を下→上、右側を上→下へつなぎ、葉の外周を一周。
  for (let i = 0; i <= samplesPerCurve; i++) {
    const p = quadraticBezier(p0, p1, p2, i / samplesPerCurve);
    outer.push(transformMotifLocalPoint(motif, p.x, p.y));
  }

  for (let i = 1; i <= samplesPerCurve; i++) {
    const p = quadraticBezier(p2, p3, p0, i / samplesPerCurve);
    outer.push(transformMotifLocalPoint(motif, p.x, p.y));
  }

  // 葉の形を保ったまま内側へ縮小した輪郭。
  // 外周と別ルートなので、ここから新しい矢印として始める。
  const innerScale = 0.62;

  const innerLocal = [];
  for (let i = 0; i <= samplesPerCurve; i++) {
    const p = quadraticBezier(p0, p1, p2, i / samplesPerCurve);
    innerLocal.push({
      x: p.x * innerScale,
      y: p.y * innerScale
    });
  }

  for (let i = 1; i <= samplesPerCurve; i++) {
    const p = quadraticBezier(p2, p3, p0, i / samplesPerCurve);
    innerLocal.push({
      x: p.x * innerScale,
      y: p.y * innerScale
    });
  }

  innerLocal.forEach((p) => {
    inner.push(transformMotifLocalPoint(motif, p.x, p.y));
  });

  return [outer, inner];
}

// -----------------------------------------------------
// 円
// 外周を1本、その後に内部を渦巻き状の1本として出力。
// -----------------------------------------------------

function createCircleRoutes(motif) {
  const outer = [];
  const spiral = [];

  const radius = 48;
  const outerSteps = 72;

  for (let i = 0; i <= outerSteps; i++) {
    const angle = -Math.PI / 2 + (Math.PI * 2 * i) / outerSteps;
    outer.push(
      transformMotifLocalPoint(
        motif,
        Math.cos(angle) * radius,
        Math.sin(angle) * radius
      )
    );
  }

  const turns = 3.2;
  const steps = 110;
  const innerRadius = 4;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = -Math.PI / 2 + turns * Math.PI * 2 * t;
    const r = radius * (1 - t) + innerRadius * t;

    spiral.push(
      transformMotifLocalPoint(
        motif,
        Math.cos(angle) * r,
        Math.sin(angle) * r
      )
    );
  }

  return [outer, spiral];
}

// -----------------------------------------------------
// 菱形
// 外側→内側の独立した輪郭。
// -----------------------------------------------------

function createDiamondRoutes(motif) {
  const routes = [];
  const scales = [1, 0.72, 0.44];

  scales.forEach((s) => {
    const local = [
      { x: 0, y: -55 * s },
      { x: 50 * s, y: 0 },
      { x: 0, y: 55 * s },
      { x: -50 * s, y: 0 },
      { x: 0, y: -55 * s }
    ];

    routes.push(
      local.map((p) => transformMotifLocalPoint(motif, p.x, p.y))
    );
  });

  return routes;
}

// -----------------------------------------------------
// 花
// 花の外形をなぞった1本＋中心へ向かう内部ルート。
// 現在のdrawFlowerOnContext()の形状を基準にする。
// -----------------------------------------------------

function createFlowerRoutes(motif) {
  const outer = [];
  const inner = [];

  const petalCount = 5;
  const petalRadius = 24;
  const petalCenter = 25;
  const petalRy = 16;

  // 各花弁の楕円外周を連続してなぞる。
  // これは花全体の輪郭を「形状参照」で作るための経路。
  const petalSteps = 18;

  for (let p = 0; p < petalCount; p++) {
    const angle = (Math.PI * 2 * p) / petalCount;
    const cx = Math.cos(angle) * petalCenter;
    const cy = Math.sin(angle) * petalCenter;

    for (let i = 0; i <= petalSteps; i++) {
      const a = (Math.PI * 2 * i) / petalSteps;
      const x = cx + Math.cos(a) * petalRadius;
      const y = cy + Math.sin(a) * petalRy;

      // drawFlowerOnContext()では楕円自体がangle回転している。
      const localX =
        cx + Math.cos(a) * petalRadius * Math.cos(angle)
        - Math.sin(a) * petalRy * Math.sin(angle);
      const localY =
        cy + Math.cos(a) * petalRadius * Math.sin(angle)
        + Math.sin(a) * petalRy * Math.cos(angle);

      outer.push(transformMotifLocalPoint(motif, localX, localY));
    }
  }

  // 中心円は独立した内部ルート。
  const centerSteps = 40;
  for (let i = 0; i <= centerSteps; i++) {
    const a = -Math.PI / 2 + (Math.PI * 2 * i) / centerSteps;
    inner.push(
      transformMotifLocalPoint(
        motif,
        Math.cos(a) * 18,
        Math.sin(a) * 18
      )
    );
  }

  return [outer, inner];
}

function transformMotifLocalPoint(motif, localX, localY) {
  const scale = motif.scale || 1;
  const angle = (motif.rotation || 0) * Math.PI / 180;

  const sx = localX * scale;
  const sy = localY * scale;

  return {
    x: motif.x + sx * Math.cos(angle) - sy * Math.sin(angle),
    y: motif.y + sx * Math.sin(angle) + sy * Math.cos(angle),
    kind: "motif"
  };
}

// -----------------------------------------------------
// 背景経路
// 左→右へ横一直線に進む。
// モチーフがある部分だけ中断し、モチーフの右側から再開する。
// -----------------------------------------------------

// -----------------------------------------------------
// 設計図描画
// -----------------------------------------------------

function drawBlueprint() {
  const ctx2 = blueprintCtx;

  ctx2.clearRect(0, 0, blueprintCanvas.width, blueprintCanvas.height);
  ctx2.fillStyle = backgroundColor;
  ctx2.fillRect(0, 0, blueprintCanvas.width, blueprintCanvas.height);

  const settings = getGeometricSettings();
  const processMotifs = settings.pattern === "ring"
    ? sortMotifsCenterOut(motifs)
    : sortMotifsTopDown(motifs);

  // 工程番号1・3・5・7・9に当たる最初の5モチーフだけ形状を表示する。
  // それ以降も工程番号や背景の矢印は表示する。
  processMotifs.forEach((motif, index) => {
    const motifProcessStep = index * 2 + 1;
    if (motifProcessStep > MAX_VISIBLE_MOTIF_PROCESS_STEP) return;
    const stage = getMotifReferenceStage(index);
    drawMotifReferenceGuide(ctx2, motif, stage, index, processMotifs);
  });

  // モチーフのテッセラ配置経路は、最初の2段階だけ表示する。
  // モチーフ外周の工程線は表示するが、外周上の番号や補助線は表示しない。
  blueprintMotifRoutes.forEach((group) => {
    const stage = getMotifReferenceStage(group.motifIndex);
    const motifProcessStep = group.motifIndex * 2 + 1;
    if (motifProcessStep <= MAX_VISIBLE_MOTIF_PROCESS_STEP && stage <= 1) {
      const firstRouteOfMotif = blueprintMotifRoutes.find(
        (g) => g.motif === group.motif && g.motifIndex === group.motifIndex
      );
      if (group === firstRouteOfMotif) {
        // 花は設計図上では常に点線シルエットのみとし、
        // 実線の外周ルートを重ねない。
        if (group.motif.type === "flower") return;

        // 1個目のモチーフだけ工程用の実線外周を表示する。
        // 2個目以降は上で描いた点線シルエットだけを残し、
        // 実線ルートを重ねない。
        if (group.motifIndex === 0) {
          drawMotifOuterRouteOnly(ctx2, group, false);
        }
      }
    }
  });

  // 背景ブロックは、現在のモチーフ中心から次のモチーフ中心までの
  // 矢印として表示する。先に描いた矢印を優先し、後発で交差する
  // 矢印は drawBackgroundBlock 側で無効にする。
  drawBackgroundBlock.acceptedSegments = [];
  blueprintBlocks.forEach((block) => {
    if (block.type === "background") drawBackgroundBlock(ctx2, block);
  });

  // ブロック番号を表示する。
  blueprintBlocks.forEach((block) => {
    drawProcessBlockNumber(ctx2, block);
  });
}

function getProcessNumberStyle(motifScale) {
  const fontSize = Math.max(6, Math.min(14, 14 * (motifScale || 1)));
  return {
    fontSize,
    outlineWidth: Math.max(1.5, fontSize * 0.28)
  };
}

// 工程ブロック番号。
// 1,3,5... はモチーフ、2,4,6... は「次のモチーフまでの背景」。
function drawProcessBlockNumber(ctx2, block) {
  if (!block || block.type !== "motif") return;

  const motif = block.motif;
  const bounds = getRotatedMotifBounds(motif);
  const numberStyle = getProcessNumberStyle(motif.scale || 1);
  const x = motif.x;
  // モチーフの外に番号を置き、小さいモチーフほど番号と縁取りも小さくする。
  const y = bounds.top - numberStyle.fontSize * 0.7 - 2;

  ctx2.save();
  ctx2.font = `bold ${numberStyle.fontSize}px sans-serif`;
  ctx2.textAlign = "center";
  ctx2.textBaseline = "middle";
  ctx2.lineWidth = numberStyle.outlineWidth;
  ctx2.strokeStyle = "rgba(255,255,255,0.95)";
  ctx2.strokeText(String(block.number), x, y);
  ctx2.fillStyle = "#3d2a20";
  ctx2.fillText(String(block.number), x, y);
  ctx2.restore();
}

// 参照段階を制作順から決める。
// 1個目は基準モチーフとして実線。
// 2個目以降は、参照回数が増えても点線の枠組みを継続する。
function getMotifReferenceStage(index) {
  if (index === 0) return 0;
  if (index === 1) return 1;
  return 2;
}

// -----------------------------------------------------
// 参照段階に応じたモチーフ表示
// -----------------------------------------------------
function drawMotifReferenceGuide(ctx2, motif, stage, index, processMotifs) {
  ctx2.save();

  // 花は参照回数にかかわらず、内部の詳細を省いた
  // 「おおよそのシルエット」を点線で表示する。
  // 1個目も実線にはせず、花弁や中心円の内部線も描かない。
  if (motif.type === "flower") {
    const vagueLevel = Math.min(0.24, Math.max(0, index - 1) * 0.025);
    ctx2.globalAlpha = 0.82 - vagueLevel;
    drawMotifShapeOutline(ctx2, motif, 1.0, true, true);
  } else if (stage === 0) {
    // 花以外の1個目の基準モチーフは、正確な形状を実線で表示する。
    ctx2.globalAlpha = 0.9;
    drawMotifShapeOutline(ctx2, motif, 1.0, false);
  } else {
    // 2個目以降は、参照回数が増えても「点線の枠組み」を継続する。
    const vagueLevel = Math.min(0.24, Math.max(0, index - 1) * 0.025);
    ctx2.globalAlpha = 0.82 - vagueLevel;
    drawMotifShapeOutline(ctx2, motif, 1.0, true);
  }

  ctx2.restore();
}

function drawMotifShapeOutline(ctx2, motif, scaleFactor, dashed, silhouetteOnly = false) {
  ctx2.save();
  ctx2.translate(motif.x, motif.y);
  ctx2.rotate((motif.rotation || 0) * Math.PI / 180);
  ctx2.scale((motif.scale || 1) * scaleFactor, (motif.scale || 1) * scaleFactor);

  // 1個目の花は、内部の花弁や中心円を描かず、外側のシルエットだけを表示する。
  ctx2.fillStyle = "rgba(255,255,255,0)";
  ctx2.strokeStyle = motifRouteColor(motif.color);
  ctx2.lineWidth = 2.2 / Math.max(motif.scale || 1, 0.1);
  ctx2.setLineDash(dashed ? [6, 5] : []);

  if (motif.type === "flower" && silhouetteOnly) {
    drawFlowerSilhouettePath(ctx2);
  } else {
    drawMotifPathOnly(ctx2, motif.type, true);
  }
  ctx2.restore();
}

// 花の外側だけを表すシルエット。
// 実際の花形状（5枚の花弁）を保ちつつ、内部の花弁線・中心円は描かない。
function drawFlowerSilhouettePath(ctx2) {
  const points = 160;
  const baseRadius = 37;
  const petalDepth = 13;

  ctx2.beginPath();
  for (let i = 0; i <= points; i++) {
    const angle = (Math.PI * 2 * i) / points;
    const radius = baseRadius + petalDepth * Math.cos(5 * angle);
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;

    if (i === 0) ctx2.moveTo(x, y);
    else ctx2.lineTo(x, y);
  }
  ctx2.closePath();
  ctx2.stroke();
}

function drawMotifPathOnly(ctx2, type, closePath) {
  switch (type) {
    case "leaf":
      ctx2.beginPath();
      ctx2.moveTo(0, 55);
      ctx2.quadraticCurveTo(-50, 15, 0, -50);
      ctx2.quadraticCurveTo(50, 15, 0, 55);
      if (closePath) ctx2.closePath();
      ctx2.stroke();
      break;
    case "flower": {
      const petalCount = 5;
      for (let i = 0; i < petalCount; i++) {
        const angle = (Math.PI * 2 * i) / petalCount;
        ctx2.beginPath();
        ctx2.ellipse(
          Math.cos(angle) * 25,
          Math.sin(angle) * 25,
          24,
          16,
          angle,
          0,
          Math.PI * 2
        );
        ctx2.stroke();
      }
      ctx2.beginPath();
      ctx2.arc(0, 0, 18, 0, Math.PI * 2);
      ctx2.stroke();
      break;
    }
    case "circle":
      ctx2.beginPath();
      ctx2.arc(0, 0, 48, 0, Math.PI * 2);
      ctx2.stroke();
      break;
    case "diamond":
      ctx2.beginPath();
      ctx2.moveTo(0, -55);
      ctx2.lineTo(50, 0);
      ctx2.lineTo(0, 55);
      ctx2.lineTo(-50, 0);
      if (closePath) ctx2.closePath();
      ctx2.stroke();
      break;
  }
}

// -----------------------------------------------------
// 後半のモチーフ用「識別情報」
// 色＝モチーフの色、簡略形＝種類、直線＝傾き、枠＝大きさ、中心点＝位置。
// 傾きは度数ではなく、モチーフの中心を通る直線で示す。
// -----------------------------------------------------
function getMotifBounds(type) {
  switch (type) {
    case "leaf": return { width: 100, height: 110 };
    case "flower": return { width: 110, height: 110 };
    case "circle": return { width: 96, height: 96 };
    case "diamond": return { width: 100, height: 110 };
    default: return { width: 100, height: 100 };
  }
}

// モチーフの外周ルートを表示する。
function drawRoute(ctx2, points, lineColor) {
  if (!points || points.length === 0) return;

  ctx2.save();
  ctx2.strokeStyle = lineColor;
  ctx2.fillStyle = lineColor;
  ctx2.lineWidth = 2;
  ctx2.setLineDash([]);

  // 閉じたルートは始点と同じ終点を取り除き、始点の手前で線を終える。
  // 終点を後ろ向きに移動させると最後の線分が逆向きになり、矢印が始点側を向くため、
  // 終点を配列上で手前へ移して進行方向を保つ。
  const drawPoints = points.slice();
  if (drawPoints.length >= 3) {
    const first = drawPoints[0];
    const last = drawPoints[drawPoints.length - 1];
    if (Math.hypot(first.x - last.x, first.y - last.y) < 0.5) {
      drawPoints.pop();
      const endGap = 24;
      let endIndex = drawPoints.length - 1;
      while (
        endIndex > 1 &&
        Math.hypot(drawPoints[endIndex].x - first.x, drawPoints[endIndex].y - first.y) < endGap
      ) {
        endIndex--;
      }
      drawPoints.length = endIndex + 1;
    }
  }

  // 途中に矢印は置かず、各ルートの終点に1つだけ表示する。
  for (let i = 0; i < drawPoints.length - 1; i++) {
    const a = drawPoints[i];
    const b = drawPoints[i + 1];

    ctx2.beginPath();
    ctx2.moveTo(a.x, a.y);
    ctx2.lineTo(b.x, b.y);
    ctx2.stroke();
  }

  // 矢印は線の途中には置かず、各ルートの終点に1つだけ表示する。
  if (drawPoints.length >= 2) {
    const a = drawPoints[drawPoints.length - 2];
    const b = drawPoints[drawPoints.length - 1];
    drawArrowHead(ctx2, a.x, a.y, b.x, b.y);
  }

  // 番号は各経路の開始地点だけに表示する。
  // モチーフ経路では外側へ、背景経路では線から離す方向へ配置する。
  const start = points[0];
  if (start.startNumber != null) {
    const routeMeta = points._routeMeta || null;
    drawStartNumber(ctx2, start.x, start.y, start.startNumber, routeMeta, points);
  }

  ctx2.restore();
}


function drawMotifOuterRouteOnly(ctx2, group, dashed = false) {
  if (!group || !group.points || group.points.length === 0) return;

  ctx2.save();
  ctx2.setLineDash(dashed ? [6, 5] : []);
  drawRoute(ctx2, group.points, motifRouteColor(group.motif.color));
  ctx2.restore();
}

function drawLeafOnContext(ctx2, color) {
  ctx2.fillStyle = color;
  ctx2.strokeStyle = darkenColor(color, 0.35);
  ctx2.lineWidth = 2;

  ctx2.beginPath();
  ctx2.moveTo(0, 55);
  ctx2.quadraticCurveTo(-50, 15, 0, -50);
  ctx2.quadraticCurveTo(50, 15, 0, 55);
  ctx2.closePath();
  ctx2.fill();
  ctx2.stroke();
}

function drawFlowerOnContext(ctx2, color) {
  const petalCount = 5;
  const petalRadius = 24;

  ctx2.fillStyle = color;
  ctx2.strokeStyle = darkenColor(color, 0.35);
  ctx2.lineWidth = 2;

  for (let i = 0; i < petalCount; i++) {
    const angle = (Math.PI * 2 * i) / petalCount;

    ctx2.beginPath();
    ctx2.ellipse(
      Math.cos(angle) * 25,
      Math.sin(angle) * 25,
      petalRadius,
      16,
      angle,
      0,
      Math.PI * 2
    );
    ctx2.fill();
    ctx2.stroke();
  }

  ctx2.fillStyle = darkenColor(color, 0.18);
  ctx2.beginPath();
  ctx2.arc(0, 0, 18, 0, Math.PI * 2);
  ctx2.fill();
  ctx2.stroke();
}

function drawCircleOnContext(ctx2, color) {
  ctx2.fillStyle = color;
  ctx2.strokeStyle = darkenColor(color, 0.35);
  ctx2.lineWidth = 2;
  ctx2.beginPath();
  ctx2.arc(0, 0, 48, 0, Math.PI * 2);
  ctx2.fill();
  ctx2.stroke();
}

function drawDiamondOnContext(ctx2, color) {
  ctx2.fillStyle = color;
  ctx2.strokeStyle = darkenColor(color, 0.35);
  ctx2.lineWidth = 2;

  ctx2.beginPath();
  ctx2.moveTo(0, -55);
  ctx2.lineTo(50, 0);
  ctx2.lineTo(0, 55);
  ctx2.lineTo(-50, 0);
  ctx2.closePath();
  ctx2.fill();
  ctx2.stroke();
}

function motifRouteColor(color) {
  return color || "#6e4c2d";
}

// -----------------------------------------------------
// 矢印と番号
// -----------------------------------------------------

// モチーフ内部の経路は線・矢印を表示せず、開始番号だけを表示する。
function drawArrowHead(ctx2, x1, y1, x2, y2) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const size = 7;

  ctx2.beginPath();
  ctx2.moveTo(x2, y2);
  ctx2.lineTo(
    x2 - Math.cos(angle - Math.PI / 6) * size,
    y2 - Math.sin(angle - Math.PI / 6) * size
  );
  ctx2.lineTo(
    x2 - Math.cos(angle + Math.PI / 6) * size,
    y2 - Math.sin(angle + Math.PI / 6) * size
  );
  ctx2.closePath();
  ctx2.fill();
}

// 円で囲まず、できるだけ小さな数字だけを表示する。
function drawStartNumber(ctx2, x, y, number, routeMeta, points) {
  ctx2.save();

  let nx = x;
  let ny = y - 11;

  // 数字を線の上からずらす。モチーフ経路ではモチーフ中心から外へ、
  // 背景経路では線の上側へ逃がすことで、オブジェクトとの重なりを抑える。
  if (routeMeta && routeMeta.motif) {
    const motif = routeMeta.motif;
    const dx = x - motif.x;
    const dy = y - motif.y;
    const len = Math.hypot(dx, dy) || 1;
    nx = x + (dx / len) * 12;
    ny = y + (dy / len) * 12;
  } else if (points && points.length >= 2) {
    const next = points[1];
    const dx = next.x - x;
    const dy = next.y - y;
    const len = Math.hypot(dx, dy) || 1;
    // 進行方向に対して左側へ12px。水平背景線なら上側になる。
    nx = x - (dy / len) * 12;
    ny = y + (dx / len) * 12;
  }

  ctx2.font = "bold 8px sans-serif";
  ctx2.textAlign = "center";
  ctx2.textBaseline = "middle";

  // 白い縁取りだけを付け、円や枠は使わず数字の視認性を上げる。
  ctx2.lineJoin = "round";
  ctx2.lineWidth = 3;
  ctx2.strokeStyle = "rgba(255,255,255,0.95)";
  ctx2.strokeText(number, nx, ny);
  ctx2.fillStyle = "#3d2a20";
  ctx2.fillText(number, nx, ny);

  ctx2.restore();
}
