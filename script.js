
// =====================================
// ECOSORT AI - COMPLETE JAVASCRIPT
// Camera + Upload + AI Prediction
// Waste Guide + Statistics + Detection History
// + CSV EXPORT
// =====================================

const video = document.getElementById("camera");
const startButton = document.getElementById("start-camera");
const stopButton = document.getElementById("stop-camera");
const captureButton = document.getElementById("capture-image");
const cameraStatus = document.getElementById("camera-status");

const imageUpload = document.getElementById("image-upload");
const imagePreview = document.getElementById("image-preview");
const uploadStatus = document.getElementById("upload-status");

const resultPanel = document.getElementById("result-panel");

const API_URL = "http://127.0.0.1:5000";

let cameraStream = null;
let previousImageURL = null;


// =====================================
// 1. START CAMERA
// =====================================

startButton.addEventListener("click", async function () {
    try {
        cameraStatus.textContent = "Starting camera...";

        cameraStream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false
        });

        video.srcObject = cameraStream;
        cameraStatus.textContent = "Camera is running!";
        startButton.disabled = true;

    } catch (error) {
        cameraStatus.textContent = "Camera access failed.";
        console.error(error);
    }
});


// =====================================
// 2. STOP CAMERA
// =====================================

stopButton.addEventListener("click", function () {
    if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());

        video.srcObject = null;
        cameraStream = null;

        cameraStatus.textContent = "Camera is currently off.";
        startButton.disabled = false;
    }
});


// =====================================
// 3. WASTE MANAGEMENT INFORMATION
// =====================================

const wasteInformation = {

    plastic: {
        bin: "Dry Waste / Plastic Collection Bin",
        instruction: "Empty the container and rinse it if needed. Keep it separate from wet waste.",
        journey: [
            "Collection: Plastic waste is taken to a material recovery facility.",
            "Sorting: Plastic is separated according to its type.",
            "Processing: Suitable plastic is cleaned, shredded and converted into flakes or pellets.",
            "Recycling: Recovered plastic can be used to manufacture new products."
        ]
    },

    paper: {
        bin: "Dry Waste / Paper Collection Bin",
        instruction: "Keep paper dry and separate from food waste. Avoid mixing it with oily or heavily contaminated paper.",
        journey: [
            "Collection: Paper waste is transported to a recycling facility.",
            "Sorting: Different types and qualities of paper are separated.",
            "Pulping: Suitable paper is mixed with water to form pulp.",
            "Recycling: The pulp can be used to manufacture recycled paper products."
        ]
    },

    metal: {
        bin: "Dry Waste / Metal Collection Bin",
        instruction: "Keep metal items separate. Empty containers and handle sharp or damaged objects carefully.",
        journey: [
            "Collection: Metal waste is transported to a recovery facility.",
            "Sorting: Metals such as aluminium and steel are separated.",
            "Processing: Suitable metal is cleaned and prepared for recycling.",
            "Recycling: Metal is melted and used to manufacture new metal products."
        ]
    },

    glass: {
        bin: "Dry Waste / Glass Collection Bin",
        instruction: "Keep glass separate from other waste. Do not handle broken glass directly; follow local safe collection instructions.",
        journey: [
            "Collection: Glass waste is taken to a suitable processing facility.",
            "Sorting: Glass is separated by colour and quality where possible.",
            "Processing: Suitable glass is cleaned and crushed into small pieces called cullet.",
            "Recycling: The cullet can be melted to manufacture new glass products."
        ]
    },

    organic: {
        bin: "Wet Waste / Organic Waste Bin",
        instruction: "Put food scraps and other accepted biodegradable waste in the wet waste bin. Keep plastic and other non-biodegradable materials out.",
        journey: [
            "Collection: Organic waste is collected separately.",
            "Preparation: Waste is checked and unsuitable materials are removed.",
            "Processing: It can be converted into compost or processed in a biogas plant.",
            "Reuse: Compost can improve soil, while biogas can be used as an energy source."
        ]
    }
};


// =====================================
// 4. DETECTION HISTORY
// =====================================

const HISTORY_KEY = "ecosortDetectionHistory";

function getDetectionHistory() {
    try {
        const history = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
        return Array.isArray(history) ? history : [];
    } catch (error) {
        console.error("History loading error:", error);
        return [];
    }
}

function saveDetectionHistory(category, confidence) {
    try {
        const history = getDetectionHistory();

        history.unshift({
            category: category,
            confidence: confidence,
            date: new Date().toLocaleString()
        });

        localStorage.setItem(
            HISTORY_KEY,
            JSON.stringify(history.slice(0, 100))
        );

        renderDetectionHistory();

    } catch (error) {
        console.error("History saving error:", error);
    }
}

function renderDetectionHistory() {

    const history = getDetectionHistory();

    const list = document.getElementById("history-list");
    const total = document.getElementById("history-total");
    const counts = document.getElementById("history-counts");

    if (!list || !total || !counts) return;

    total.textContent = history.length;

    const categories = ["plastic", "paper", "metal", "glass", "organic"];

    counts.innerHTML = categories.map(category => {

        const count = history.filter(
            item => item.category === category
        ).length;

        return `
            <div class="history-count-card">
                <span>${category.toUpperCase()}</span>
                <strong>${count}</strong>
            </div>
        `;

    }).join("");

    if (history.length === 0) {

        list.innerHTML = `
            <div class="history-empty">
                <span>📋</span>
                <h3>No detections yet</h3>
                <p>Your successful AI classifications will appear here.</p>
            </div>
        `;

        return;
    }

    list.innerHTML = history.map(item => `
        <div class="history-item">
            <div class="history-item-icon">♻️</div>

            <div class="history-item-info">
                <h3>${item.category.toUpperCase()}</h3>
                <p>Confidence: ${item.confidence}</p>
                <small>${item.date}</small>
            </div>

            <span class="history-tag">Detected</span>
        </div>
    `).join("");
}


// =====================================
// 5. CLEAR DETECTION HISTORY
// =====================================

function clearDetectionHistory() {

    if (!confirm("Are you sure you want to clear all detection history?")) {
        return;
    }

    localStorage.removeItem(HISTORY_KEY);
    renderDetectionHistory();
}


// =====================================
// 6. EXPORT DETECTION HISTORY AS CSV
// =====================================

function exportDetectionHistory() {

    const history = getDetectionHistory();

    if (history.length === 0) {
        alert("No detection history available to export.");
        return;
    }

    const rows = [
        ["Detection Number", "Waste Category", "AI Confidence", "Date and Time"]
    ];

    history.forEach((item, index) => {

        rows.push([
            index + 1,
            item.category.toUpperCase(),
            item.confidence,
            item.date
        ]);

    });

    const csvContent = rows.map(row =>
        row.map(value =>
            `"${String(value).replace(/"/g, '""')}"`
        ).join(",")
    ).join("\r\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "EcoSort_AI_Detection_History.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}


// =====================================
// 7. CREATE DETECTION HISTORY SECTION
// =====================================

function createDetectionHistorySection() {

    if (document.getElementById("detection-history")) return;

    const section = document.createElement("section");

    section.id = "detection-history";
    section.className = "detection-history";

    section.innerHTML = `
        <div class="section-heading">
            <span class="eyebrow">YOUR AI ACTIVITY</span>
            <h2>Your Detection History</h2>
            <p>Track your previous waste classifications and category-wise totals.</p>
        </div>

        <div class="history-summary">
            <div class="history-total-card">
                <span>Total Successful Detections</span>
                <strong id="history-total">0</strong>
            </div>
        </div>

        <div id="history-counts" class="history-counts"></div>

        <div class="history-list-heading">
            <h3>Recent Detections</h3>

            <div class="history-actions">

                <button id="export-history-button" type="button">
                    ↓ Export CSV
                </button>

                <button id="clear-history-button" type="button">
                    Clear History
                </button>

            </div>
        </div>

        <div id="history-list"></div>

        <p class="history-note">
            History is stored in this browser on this device.
            Clearing browser site data may erase it.
        </p>
    `;

    const style = document.createElement("style");

    style.textContent = `

        .detection-history {
            padding: 80px 8%;
            background: #f3f7f1;
        }

        .detection-history .section-heading {
            text-align: center;
            max-width: 750px;
            margin: 0 auto 40px;
        }

        .history-summary {
            max-width: 1200px;
            margin: 0 auto 22px;
        }

        .history-total-card {
            background: #244b32;
            color: white;
            padding: 28px;
            border-radius: 14px;
            display: flex;
            align-items: center;
            justify-content: space-between;
        }

        .history-total-card span {
            font-size: 15px;
        }

        .history-total-card strong {
            font-size: 38px;
        }

        .history-counts {
            max-width: 1200px;
            margin: 0 auto 35px;
            display: grid;
            grid-template-columns: repeat(5, 1fr);
            gap: 15px;
        }

        .history-count-card {
            background: white;
            padding: 22px 15px;
            border-radius: 12px;
            text-align: center;
            border: 1px solid #e1eadd;
        }

        .history-count-card span {
            display: block;
            color: #718075;
            font-size: 12px;
            font-weight: 700;
            margin-bottom: 10px;
        }

        .history-count-card strong {
            color: #24633d;
            font-size: 27px;
        }

        .history-list-heading {
            max-width: 1200px;
            margin: 0 auto 18px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 15px;
        }

        .history-list-heading h3 {
            color: #244b32;
        }

        .history-actions {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
        }

        #export-history-button,
        #clear-history-button {
            padding: 10px 16px;
            border-radius: 8px;
            cursor: pointer;
            font-weight: 600;
            transition: 0.2s ease;
        }

        #export-history-button {
            background: #24633d;
            color: white;
            border: 1px solid #24633d;
        }

        #export-history-button:hover {
            background: #183b2b;
        }

        #clear-history-button {
            background: #fff;
            color: #b33b3b;
            border: 1px solid #e4caca;
        }

        #clear-history-button:hover {
            background: #fff0f0;
        }

        #history-list {
            max-width: 1200px;
            margin: auto;
            display: grid;
            gap: 12px;
        }

        .history-item {
            display: flex;
            align-items: center;
            gap: 16px;
            background: white;
            border: 1px solid #e1eadd;
            border-radius: 12px;
            padding: 18px;
        }

        .history-item-icon {
            font-size: 27px;
            background: #eaf2e7;
            padding: 12px;
            border-radius: 10px;
        }

        .history-item-info {
            flex: 1;
            min-width: 0;
        }

        .history-item-info h3 {
            color: #244b32;
            font-size: 16px;
        }

        .history-item-info p,
        .history-item-info small {
            display: block;
            color: #718075;
            font-size: 12px;
            margin-top: 5px;
        }

        .history-tag {
            background: #eaf2e7;
            color: #24633d;
            padding: 7px 11px;
            border-radius: 20px;
            font-size: 11px;
            font-weight: 700;
        }

        .history-empty {
            background: white;
            border-radius: 12px;
            padding: 45px 20px;
            text-align: center;
            color: #718075;
        }

        .history-empty span {
            font-size: 35px;
        }

        .history-empty h3 {
            color: #244b32;
            margin: 12px 0;
        }

        .history-note {
            max-width: 1200px;
            margin: 22px auto 0;
            text-align: center;
            color: #718075;
            font-size: 12px;
        }

        @media (max-width: 850px) {
            .history-counts {
                grid-template-columns: repeat(3, 1fr);
            }
        }

        @media (max-width: 600px) {

            .detection-history {
                padding: 55px 6%;
            }

            .history-counts {
                grid-template-columns: repeat(2, 1fr);
                gap: 10px;
            }

            .history-total-card {
                padding: 20px;
            }

            .history-total-card strong {
                font-size: 30px;
            }

            .history-item {
                padding: 13px;
                gap: 10px;
            }

            .history-tag {
                display: none;
            }

            .history-actions {
                width: 100%;
            }

            .history-actions button {
                flex: 1;
            }
        }
    `;

    document.head.appendChild(style);

    const statisticsSection = document.getElementById("statistics");
    const aboutSection = document.getElementById("about");

    if (statisticsSection) {
        statisticsSection.insertAdjacentElement("afterend", section);
    } else if (aboutSection) {
        aboutSection.insertAdjacentElement("beforebegin", section);
    } else {
        document.body.appendChild(section);
    }

    document.getElementById("clear-history-button")
        .addEventListener("click", clearDetectionHistory);

    document.getElementById("export-history-button")
        .addEventListener("click", exportDetectionHistory);

    renderDetectionHistory();
}


// =====================================
// 8. DISPLAY AI RESPONSE
// =====================================

function displayPrediction(data) {

    let output = document.getElementById("prediction-output");

    if (!output) {
        output = document.createElement("div");
        output.id = "prediction-output";
        resultPanel.appendChild(output);
    }

    const results = [];

    function findPredictions(obj) {

        if (!obj || typeof obj !== "object") return;

        if (Array.isArray(obj)) {
            obj.forEach(findPredictions);
            return;
        }

        if (typeof obj.class === "string") {
            results.push(obj);
        }

        Object.values(obj).forEach(findPredictions);
    }

    findPredictions(data);

    if (results.length === 0) {
        output.textContent = "No waste detected. Try another image.";
        return;
    }

    const best = results.reduce((a, b) =>
        (a.confidence || 0) > (b.confidence || 0) ? a : b
    );

    const detectedClass = best.class.trim().toLowerCase();

    const category = Object.keys(wasteInformation).find(key =>
        detectedClass === key || detectedClass.includes(key)
    );

    if (!category) {
        output.textContent =
            "Waste detected, but its category is not supported yet. Please check manually.";
        return;
    }

    const info = wasteInformation[category];

    const confidence = Number(best.confidence);

    const confidenceText = Number.isFinite(confidence)
        ? (confidence * 100).toFixed(2) + "%"
        : "Not available";

    saveDetectionHistory(category, confidenceText);

    output.innerHTML = `
        <div class="prediction-card">

            <h2>AI Prediction</h2>

            <h1>${category.toUpperCase()}</h1>

            <p>Confidence: ${confidenceText}</p>

            <div class="waste-bin-info">
                <h3>Recommended Bin</h3>
                <p>${info.bin}</p>
            </div>

            <div class="disposal-instructions">
                <h3>What Should You Do?</h3>
                <p>${info.instruction}</p>
            </div>

            <div class="waste-journey">
                <h2>What Happens Next?</h2>
                <p class="journey-intro">
                    Follow the journey of your waste after collection.
                </p>

                <ol>
                    ${info.journey.map(step => `<li>${step}</li>`).join("")}
                </ol>
            </div>

        </div>
    `;

    output.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });
}


// =====================================
// 9. SEND IMAGE TO PYTHON BACKEND
// =====================================

async function predictImage(file) {

    uploadStatus.textContent = "AI is analysing your image...";

    const formData = new FormData();
    formData.append("image", file);

    try {

        const response = await fetch(`${API_URL}/predict`, {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(JSON.stringify(data));
        }

        console.log("Roboflow prediction:", data);

        uploadStatus.textContent = "AI prediction received!";
        displayPrediction(data);

    } catch (error) {

        uploadStatus.textContent =
            "Prediction failed. Check the backend and API settings.";

        console.error("Prediction Error:", error);
    }
}


// =====================================
// 10. CAPTURE CAMERA IMAGE AND CLASSIFY
// =====================================

captureButton.addEventListener("click", function () {

    if (!cameraStream || !video.videoWidth) {
        cameraStatus.textContent = "Please start the camera first.";
        return;
    }

    const canvas = document.createElement("canvas");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");

    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(async function (blob) {

        if (!blob) {
            cameraStatus.textContent = "Could not capture image.";
            return;
        }

        const file = new File(
            [blob],
            "camera-image.jpg",
            { type: "image/jpeg" }
        );

        if (previousImageURL) {
            URL.revokeObjectURL(previousImageURL);
        }

        previousImageURL = URL.createObjectURL(blob);

        imagePreview.src = previousImageURL;
        imagePreview.style.display = "block";

        cameraStatus.textContent = "Photo captured!";

        await predictImage(file);

    }, "image/jpeg", 0.9);

});


// =====================================
// 11. IMAGE UPLOAD AND PREDICTION
// =====================================

imageUpload.addEventListener("change", async function (event) {

    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        uploadStatus.textContent = "Please select a valid image.";
        return;
    }

    if (previousImageURL) {
        URL.revokeObjectURL(previousImageURL);
    }

    previousImageURL = URL.createObjectURL(file);

    imagePreview.src = previousImageURL;
    imagePreview.style.display = "block";

    await predictImage(file);
});


// =====================================
// 12. INTERACTIVE WASTE GUIDE
// =====================================

const wasteCategories = {

    plastic: {
        title: "Plastic Waste",
        description: "Plastic waste includes discarded plastic materials that can often be recycled.",
        examples: "Plastic bottles, containers, packaging and food wrappers.",
        bin: "Dry Waste / Plastic Collection Bin",
        preparation: "Empty containers, rinse them if needed and keep them dry.",
        process: "Plastic is sorted by type, cleaned, shredded and processed into reusable material.",
        products: "New bottles, containers, plastic furniture and other products."
    },

    paper: {
        title: "Paper Waste",
        description: "Paper waste includes used paper products that can be recycled.",
        examples: "Newspapers, notebooks, cardboard and office paper.",
        bin: "Dry Waste / Paper Collection Bin",
        preparation: "Keep paper clean and dry. Remove plastic covers and other materials.",
        process: "Paper is sorted, mixed with water to form pulp, cleaned and processed into new paper.",
        products: "Recycled notebooks, cardboard boxes and packaging."
    },

    metal: {
        title: "Metal Waste",
        description: "Metal waste includes discarded metal objects that can be recovered and reused.",
        examples: "Aluminium cans, metal containers and scrap metal.",
        bin: "Dry Waste / Metal Collection Bin",
        preparation: "Separate metal items from other waste and follow local collection rules.",
        process: "Metal is sorted, cleaned, melted and formed into new materials.",
        products: "Metal cans, tools, vehicle parts and construction materials."
    },

    glass: {
        title: "Glass Waste",
        description: "Glass can be recycled repeatedly without losing much of its quality.",
        examples: "Glass bottles, jars and glass containers.",
        bin: "Dry Waste / Glass Collection Bin",
        preparation: "Keep glass separate. Do not handle broken glass directly.",
        process: "Glass is sorted by type and colour, crushed into small pieces and melted.",
        products: "New glass bottles, jars and other glass products."
    },

    organic: {
        title: "Organic Waste",
        description: "Organic waste is biodegradable material that can decompose naturally.",
        examples: "Fruit peels, vegetable scraps, leftover food and garden waste.",
        bin: "Wet Waste / Organic Waste Bin",
        preparation: "Keep organic waste separate from plastic, glass and other non-biodegradable materials.",
        process: "Organic waste can be decomposed through composting or processed in suitable biogas systems.",
        products: "Compost and biogas."
    }
};

const categoryDetails = document.getElementById("category-details");

function showCategoryDetails(category) {

    const data = wasteCategories[category];

    if (!data || !categoryDetails) return;

    document.getElementById("detail-title").textContent = data.title;
    document.getElementById("detail-description").textContent = data.description;
    document.getElementById("detail-examples").textContent = data.examples;
    document.getElementById("detail-bin").textContent = data.bin;
    document.getElementById("detail-preparation").textContent = data.preparation;
    document.getElementById("detail-process").textContent = data.process;
    document.getElementById("detail-products").textContent = data.products;

    categoryDetails.hidden = false;

    categoryDetails.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

document.querySelectorAll("[data-waste-category]").forEach(card => {

    card.addEventListener("click", () => {
        showCategoryDetails(card.dataset.wasteCategory);
    });

    card.addEventListener("keydown", event => {

        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            showCategoryDetails(card.dataset.wasteCategory);
        }

    });

});

document.getElementById("close-category-details")
    ?.addEventListener("click", () => {

        if (categoryDetails) categoryDetails.hidden = true;

    });


// =====================================
// 13. INTERACTIVE STATISTICS
// =====================================

const wasteStatistics = {

    plastic: {
        title: "Plastic Waste",
        description: "Plastic waste includes bottles, packaging, wrappers and containers made from plastic.",
        impact: "Plastic can remain in the environment for a long time. Improper disposal can pollute land and water and harm wildlife.",
        recycling: "Plastic is sorted by type, cleaned, shredded and processed into raw material for making new products.",
        disposal: "Empty plastic containers, clean them when necessary and place recyclable plastic in the appropriate dry waste collection bin.",
        role: "EcoSort AI identifies plastic waste from an image and helps users understand its correct segregation."
    },

    paper: {
        title: "Paper Waste",
        description: "Paper waste includes newspapers, notebooks, cardboard boxes and used office paper.",
        impact: "Excessive paper waste increases demand for raw materials and can contribute to unnecessary resource consumption.",
        recycling: "Paper is sorted, mixed with water to form pulp, cleaned and processed into new paper products.",
        disposal: "Keep paper clean and dry. Separate it from food waste and other materials before recycling.",
        role: "EcoSort AI recognises paper waste and guides users towards responsible paper collection and recycling."
    },

    metal: {
        title: "Metal Waste",
        description: "Metal waste includes aluminium cans, steel containers and discarded metal objects.",
        impact: "Improperly discarded metal occupies landfill space and wastes valuable materials that could be recovered.",
        recycling: "Metals are collected, sorted, cleaned and processed for reuse in manufacturing.",
        disposal: "Separate metal objects from wet waste and send recyclable metal to an appropriate collection facility.",
        role: "EcoSort AI helps identify metal waste so that recoverable materials can be separated."
    },

    glass: {
        title: "Glass Waste",
        description: "Glass waste includes bottles, jars and other discarded glass containers.",
        impact: "Discarded glass can occupy landfill space. Broken glass may also create safety risks during handling.",
        recycling: "Glass is sorted by type and colour, crushed into small pieces and melted to manufacture new glass products.",
        disposal: "Keep glass separate from other waste. Do not handle broken glass directly. Follow local collection guidelines.",
        role: "EcoSort AI identifies glass materials and helps users choose appropriate waste segregation."
    },

    organic: {
        title: "Organic Waste",
        description: "Organic waste includes fruit peels, vegetable scraps, leftover food and garden waste.",
        impact: "When organic waste decomposes without proper management in landfills, it can release methane, a greenhouse gas.",
        recycling: "Organic waste can be converted into useful compost through controlled composting or processed in suitable biogas systems.",
        disposal: "Keep food scraps separate from plastic, glass and other dry waste. Use a designated wet waste collection bin.",
        role: "EcoSort AI recognises organic waste and encourages composting and responsible wet waste management."
    }
};

function showWasteStatistics(category) {

    const data = wasteStatistics[category];

    if (!data) return;

    document.getElementById("statistics-title").textContent = data.title;
    document.getElementById("statistics-description").textContent = data.description;
    document.getElementById("statistics-impact").textContent = data.impact;
    document.getElementById("statistics-recycling").textContent = data.recycling;
    document.getElementById("statistics-disposal").textContent = data.disposal;
    document.getElementById("statistics-role").textContent = data.role;

    const panel = document.getElementById("statistics-details");

    panel.hidden = false;

    panel.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

function closeWasteStatistics() {
    document.getElementById("statistics-details").hidden = true;
}


// =====================================
// 14. INITIALIZE DETECTION HISTORY
// =====================================

createDetectionHistorySection();


// =====================================
// 15. WEBSITE READY
// =====================================

console.log("EcoSort AI is ready!");
