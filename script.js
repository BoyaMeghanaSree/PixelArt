
const canvas = document.getElementById("pixelCanvas");
const ctx = canvas.getContext("2d");

const columnsInput = document.getElementById("columns");
const rowsInput = document.getElementById("rows");
const colorPicker = document.getElementById("colorPicker");
const canvasInfo = document.getElementById("canvasInfo");

const topNumbers = document.getElementById("topNumbers");
const sideNumbers = document.getElementById("sideNumbers");

const CELL_SIZE = 32;
const PHYSICAL_CELL_SIZE = 0.5;

const MAX_HISTORY = 50;

let columns = 20;
let rows = 20;
let pixels = [];

let currentTool = "pencil";
let isDrawing = false;
let history = [];

// --------------------------------------------------
// PIXEL ART TEMPLATE DESIGNS
// # means the shape is present, . means empty
// --------------------------------------------------

const templates = {

    heart: [
        "................",
        "...###....###...",
        "..#####..#####..",
        ".##############.",
        ".##############.",
        ".##############.",
        "..############..",
        "...##########...",
        "....########....",
        ".....######.....",
        "......####......",
        ".......##.......",
        ".................",
        "................",
        "................",
        "................"
    ],

    flower: [
        ".......##.......",
        "......####......",
        ".....######.....",
        "......####......",
        "...##..##..##....",
        "..####.##.####...",
        ".##############..",
        "..############...",
        "...##########....",
        "......####.......",
        ".......##........",
        ".......##........",
        "......####.......",
        ".....######......",
        "................",
        "................"
    ],

    butterfly: [
        "................",
        "...###....###...",
        "..#####..#####..",
        ".######..######.",
        ".######..######.",
        "..#####..#####..",
        "...###....###...",
        ".......##.......",
        "......####......",
        "...###.##.###....",
        "..#####..#####...",
        "...####..####....",
        ".....##..##.......",
        "................",
        "................",
        "................"
    ],

    house: [
        ".......##.......",
        "......####......",
        ".....######.....",
        "....########....",
        "...##########...",
        "..############..",
        ".##############.",
        "......####......",
        "...##########...",
        "...##......##....",
        "...##......##....",
        "...##......##....",
        "...##......##....",
        "...##########....",
        "................",
        "................"
    ],

    smiley: [
        "......####......",
        "...##########...",
        "..############..",
        ".##############.",
        ".##############.",
        "################",
        "####.######.####",
        "####.######.####",
        "################",
        "################",
        "####........####",
        ".####......####.",
        ".##############.",
        "..############..",
        "...##########...",
        "......####......"
    ],

    mushroom: [
        "................",
        "......####......",
        "....########....",
        "...##########...",
        "..############..",
        ".##############.",
        "################",
        "###..######..###",
        ".......##.......",
        ".......##.......",
        ".......##.......",
        "......####......",
        "......####......",
        "......####......",
        "................",
        "................"
    ],

    fish: [
        "................",
        ".......##.......",
        ".....######.....",
        "...##########...",
        ".##############..",
        "################",
        "################",
        ".##############..",
        "...##########...",
        ".....######.....",
        ".......##.......",
        "................",
        "................",
        "................",
        "................",
        "................"
    ],

    tree: [
        ".......##.......",
        "......####......",
        ".....######.....",
        "....########....",
        "...##########...",
        "..############..",
        ".##############.",
        "...##########...",
        ".....######.....",
        "......####......",
        ".......##.......",
        ".......##.......",
        ".......##.......",
        "......####......",
        "......####......",
        "................"
    ]
};

// --------------------------------------------------
// INITIALIZE CANVAS
// --------------------------------------------------

function createCanvas() {
    const newColumns = Number(columnsInput.value);
    const newRows = Number(rowsInput.value);

    if (
        !Number.isInteger(newColumns) ||
        !Number.isInteger(newRows) ||
        newColumns < 1 ||
        newRows < 1 ||
        newColumns > 100 ||
        newRows > 100
    ) {
        alert("Please enter rows and columns between 1 and 100.");
        return;
    }

    columns = newColumns;
    rows = newRows;

    pixels = Array.from(
        { length: rows },
        () => Array(columns).fill("#ffffff")
    );

    history = [];

    setupCanvas();
    updateCanvasInfo();
    createGridNumbers();
    drawCanvas();

    document.querySelectorAll(".template-btn").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.template === "blank"
        );
    });
}

// --------------------------------------------------
// SET CANVAS SIZE
// --------------------------------------------------

function setupCanvas() {
    canvas.width = columns * CELL_SIZE;
    canvas.height = rows * CELL_SIZE;

    // Physical size of each cell in CSS centimetres
    canvas.style.width = `${columns * PHYSICAL_CELL_SIZE}cm`;
    canvas.style.height = `${rows * PHYSICAL_CELL_SIZE}cm`;
}

// --------------------------------------------------
// DISPLAY CANVAS DIMENSIONS
// --------------------------------------------------

function updateCanvasInfo() {
    const width = (columns * PHYSICAL_CELL_SIZE).toFixed(1);
    const height = (rows * PHYSICAL_CELL_SIZE).toFixed(1);

    canvasInfo.textContent =
        `Canvas: ${width} cm × ${height} cm (${columns} columns × ${rows} rows)`;
}

// --------------------------------------------------
// CREATE ROW AND COLUMN NUMBERS
// --------------------------------------------------

function createGridNumbers() {
    topNumbers.innerHTML = "";
    sideNumbers.innerHTML = "";

    for (let col = 1; col <= columns; col++) {
        const number = document.createElement("span");
        number.textContent = col;
        topNumbers.appendChild(number);
    }

    for (let row = 1; row <= rows; row++) {
        const number = document.createElement("span");
        number.textContent = row;
        sideNumbers.appendChild(number);
    }
}

// --------------------------------------------------
// DRAW PIXELS AND GRID
// --------------------------------------------------

function drawCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw coloured squares
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < columns; col++) {
            ctx.fillStyle = pixels[row][col];

            ctx.fillRect(
                col * CELL_SIZE,
                row * CELL_SIZE,
                CELL_SIZE,
                CELL_SIZE
            );
        }
    }

    // Draw grid lines
    ctx.beginPath();
    ctx.strokeStyle = "#b8b8b8";
    ctx.lineWidth = 1;

    for (let col = 0; col <= columns; col++) {
        const x = col * CELL_SIZE + 0.5;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
    }

    for (let row = 0; row <= rows; row++) {
        const y = row * CELL_SIZE + 0.5;
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
    }

    ctx.stroke();
}

// --------------------------------------------------
// UNDO HISTORY
// --------------------------------------------------

function saveHistory() {
    history.push(pixels.map(row => [...row]));

    if (history.length > MAX_HISTORY) {
        history.shift();
    }
}

// --------------------------------------------------
// FIND SELECTED GRID SQUARE
// --------------------------------------------------

function getCellPosition(event) {
    const rect = canvas.getBoundingClientRect();

    const x = (event.clientX - rect.left) *
        (canvas.width / rect.width);

    const y = (event.clientY - rect.top) *
        (canvas.height / rect.height);

    const col = Math.floor(x / CELL_SIZE);
    const row = Math.floor(y / CELL_SIZE);

    if (
        row < 0 || row >= rows ||
        col < 0 || col >= columns
    ) {
        return null;
    }

    return { row, col };
}

// --------------------------------------------------
// PAINT SELECTED SQUARE
// --------------------------------------------------

function paintCell(row, col) {
    if (currentTool === "pencil") {
        pixels[row][col] = colorPicker.value;
    }

    if (currentTool === "eraser") {
        pixels[row][col] = "#ffffff";
    }

    drawCanvas();
}

// --------------------------------------------------
// FILL CONNECTED AREA
// --------------------------------------------------

function bucketFill(startRow, startCol) {
    const targetColor = pixels[startRow][startCol];
    const replacementColor = colorPicker.value;

    if (targetColor === replacementColor) return;

    const queue = [[startRow, startCol]];
    let index = 0;

    pixels[startRow][startCol] = replacementColor;

    while (index < queue.length) {
        const [row, col] = queue[index++];

        const neighbors = [
            [row - 1, col],
            [row + 1, col],
            [row, col - 1],
            [row, col + 1]
        ];

        for (const [nextRow, nextCol] of neighbors) {
            if (
                nextRow >= 0 &&
                nextRow < rows &&
                nextCol >= 0 &&
                nextCol < columns &&
                pixels[nextRow][nextCol] === targetColor
            ) {
                pixels[nextRow][nextCol] = replacementColor;
                queue.push([nextRow, nextCol]);
            }
        }
    }

    drawCanvas();
}

// --------------------------------------------------
// MOUSE AND TOUCH DRAWING
// --------------------------------------------------

canvas.addEventListener("pointerdown", event => {
    const position = getCellPosition(event);

    if (!position) return;

    event.preventDefault();

    if (currentTool === "fill") {
        saveHistory();
        bucketFill(position.row, position.col);
        return;
    }

    saveHistory();
    isDrawing = true;

    canvas.setPointerCapture(event.pointerId);

    paintCell(position.row, position.col);
});

canvas.addEventListener("pointermove", event => {
    if (!isDrawing) return;

    const position = getCellPosition(event);

    if (!position) return;

    paintCell(position.row, position.col);
});

function stopDrawing() {
    isDrawing = false;
}

canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);
canvas.addEventListener("lostpointercapture", stopDrawing);

// --------------------------------------------------
// SELECT DRAWING TOOLS
// --------------------------------------------------

document.querySelectorAll(".tool").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".tool").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");
        currentTool = button.dataset.tool;
    });
});

// --------------------------------------------------
// SELECT COLOUR FROM PALETTE
// --------------------------------------------------

document.querySelectorAll(".swatch").forEach(button => {
    button.addEventListener("click", () => {
        colorPicker.value = button.dataset.color;
        currentTool = "pencil";

        document.querySelectorAll(".tool").forEach(item => {
            item.classList.toggle(
                "active",
                item.dataset.tool === "pencil"
            );
        });
    });
});

// --------------------------------------------------
// LOAD PIXEL ART TEMPLATE WITH BLACK OUTLINE
// --------------------------------------------------

function loadTemplate(templateName) {
    if (templateName === "blank") {
        rowsInput.value = 20;
        columnsInput.value = 20;

        rows = 20;
        columns = 20;

        pixels = Array.from(
            { length: rows },
            () => Array(columns).fill("#ffffff")
        );
    } else {
        const pattern = templates[templateName];

        if (!pattern) return;

        rows = pattern.length;
        columns = pattern[0].length;

        rowsInput.value = rows;
        columnsInput.value = columns;

        const mask = pattern.map(line =>
            Array.from(line, character => character === "#")
        );

        pixels = Array.from(
            { length: rows },
            () => Array(columns).fill("#ffffff")
        );

        // Draw a black outline around each shape
        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < columns; col++) {
                if (!mask[row][col]) continue;

                const isBoundary =
                    row === 0 ||
                    row === rows - 1 ||
                    col === 0 ||
                    col === columns - 1 ||
                    !mask[row - 1][col] ||
                    !mask[row + 1][col] ||
                    !mask[row][col - 1] ||
                    !mask[row][col + 1];

                if (isBoundary) {
                    pixels[row][col] = "#000000";
                }
            }
        }
    }

    history = [];

    setupCanvas();
    updateCanvasInfo();
    createGridNumbers();
    drawCanvas();
}

// --------------------------------------------------
// TEMPLATE BUTTONS
// --------------------------------------------------

document.querySelectorAll(".template-btn").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".template-btn").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        loadTemplate(button.dataset.template);
    });
});

// --------------------------------------------------
// CREATE CUSTOM CANVAS
// --------------------------------------------------

document.getElementById("createCanvas").addEventListener("click", () => {
    if (!confirm("Creating a new canvas will erase your current drawing. Continue?")) {
        return;
    }

    createCanvas();
});

// --------------------------------------------------
// UNDO
// --------------------------------------------------

document.getElementById("undoBtn").addEventListener("click", () => {
    if (history.length === 0) return;

    pixels = history.pop();
    drawCanvas();
});

// --------------------------------------------------
// CLEAR CANVAS
// --------------------------------------------------

document.getElementById("clearBtn").addEventListener("click", () => {
    if (!confirm("Do you want to clear your drawing?")) return;

    saveHistory();

    pixels = Array.from(
        { length: rows },
        () => Array(columns).fill("#ffffff")
    );

    drawCanvas();
});

// --------------------------------------------------
// DOWNLOAD PIXEL ART AS PNG
// --------------------------------------------------

document.getElementById("downloadBtn").addEventListener("click", () => {
    const downloadCanvas = document.createElement("canvas");

    downloadCanvas.width = canvas.width;
    downloadCanvas.height = canvas.height;

    const downloadCtx = downloadCanvas.getContext("2d");

    // White background
    downloadCtx.fillStyle = "#ffffff";
    downloadCtx.fillRect(
        0,
        0,
        downloadCanvas.width,
        downloadCanvas.height
    );

    // Draw coloured pixels
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < columns; col++) {
            downloadCtx.fillStyle = pixels[row][col];

            downloadCtx.fillRect(
                col * CELL_SIZE,
                row * CELL_SIZE,
                CELL_SIZE,
                CELL_SIZE
            );
        }
    }

    // Draw grid lines on downloaded image
    downloadCtx.beginPath();
    downloadCtx.strokeStyle = "#b8b8b8";
    downloadCtx.lineWidth = 1;

    for (let col = 0; col <= columns; col++) {
        const x = col * CELL_SIZE + 0.5;
        downloadCtx.moveTo(x, 0);
        downloadCtx.lineTo(x, downloadCanvas.height);
    }

    for (let row = 0; row <= rows; row++) {
        const y = row * CELL_SIZE + 0.5;
        downloadCtx.moveTo(0, y);
        downloadCtx.lineTo(downloadCanvas.width, y);
    }

    downloadCtx.stroke();

    const link = document.createElement("a");
    link.download = "my-pixel-art.png";
    link.href = downloadCanvas.toDataURL("image/png");

    link.click();
});

// --------------------------------------------------
// INITIAL WEBSITE LOAD
// --------------------------------------------------

createCanvas();
