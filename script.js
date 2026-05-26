let tripData = [];
let editingId = null;
let travelList = [];
let collapsedDays = {};
let addingDate = null;
let addingLinkTripId = null;
let buyItems = [];

let tripSetting = {
    tripName: "",
    startDate: "",
    endDate: ""
};
// 網頁打開時執行
document.addEventListener("DOMContentLoaded", function () {
    // 首頁
    if (document.getElementById("travelList")) {
        initHomePage();
    }

    // 行程頁
    if (document.getElementById("tripList")) {
        initPlannerPage();
    }

    // 必買清單頁
    if (document.getElementById("buyList")) {
        initBuyPage();
    }
});

// 初始化首頁
function initHomePage() {
    loadTravelList();
    showTravelList();
}

// 初始化行程頁
function initPlannerPage() {
    loadCurrentTravelSetting();
    loadTrips();
    showPlannerTitle();
    showTrips();
}
// 新增行程
function addTrip(date) {
    const time = document.getElementById("addTime_" + date).value;
    const title = document.getElementById("addTitle_" + date).value.trim();
    const category = document.getElementById("addCategory_" + date).value;
    const place = document.getElementById("addPlace_" + date).value.trim();
    const mapUrl = document.getElementById("addMapUrl_" + date).value.trim();
    const note = document.getElementById("addNote_" + date).value.trim();

    if (title === "") {
        alert("請輸入行程名稱");
        return;
    }

    const trip = {
        id: Date.now(),
        date: date,
        time: time,
        title: title,
        category: category,
        place: place,
        mapUrl: mapUrl,
        note: note,
        links: []
    };

    tripData.push(trip);
    addingDate = null;

    saveTrips();
    showTrips();
}
// 顯示行程
function showTrips() {
    const tripList = document.getElementById("tripList");

    if (tripSetting.startDate === "" || tripSetting.endDate === "") {
        tripList.innerHTML = `<div class="empty">請先從首頁選擇旅行</div>`;
        return;
    }

    const dates = getTripDateList();
    let html = "";

    dates.forEach(function (date) {
        const dayTrips = tripData
            .filter(function (item) {
                return item.date === date;
            })
            .sort(function (a, b) {
                if (a.time === "" && b.time !== "") {
                    return 1;
                }

                if (a.time !== "" && b.time === "") {
                    return -1;
                }

                return a.time.localeCompare(b.time);
            });

        const isCollapsed = collapsedDays[date] === true;
        const arrow = isCollapsed ? "▶" : "▼";

        html += `
            <div class="day-block">
                <button class="day-toggle" onclick="toggleDay('${date}')">
                    ${arrow} ${getDayNumber(date)}｜${date}
                </button>
        `;

        if (!isCollapsed) {
            html += `
        <button class="show-add-form-btn" onclick="showAddTripForm('${date}')">
            ＋ 新增 ${getDayNumber(date)} 行程
        </button>
    `;

            if (addingDate === date) {
                html += createDayAddForm(date);
            }

            if (dayTrips.length === 0) {
                html += `<div class="no-data">這天還沒有行程</div>`;
            } else {
                dayTrips.forEach(function (item) {
                    html += createTripHtml(item);
                });
            }
        }

        html += `</div>`;
    });

    tripList.innerHTML = html;
}
function showAddTripForm(date) {
    if (addingDate === date) {
        addingDate = null;
    } else {
        addingDate = date;
    }

    showTrips();
}

function cancelAddTrip() {
    addingDate = null;
    showTrips();
}


function getTripDateList() {
    const dates = [];

    const start = new Date(tripSetting.startDate);
    const end = new Date(tripSetting.endDate);

    let current = new Date(start);

    while (current <= end) {
        dates.push(formatDate(current));
        current.setDate(current.getDate() + 1);
    }

    return dates;
}

function createDayAddForm(date) {
    return `
        <div class="day-add-form">
            <h4>新增 ${getDayNumber(date)} 行程</h4>

            <div class="day-form-grid">
                <div class="form-row">
                    <label>時間</label>
                    <input type="time" id="addTime_${date}">
                </div>

                <div class="form-row">
                    <label>分類</label>
                    <select id="addCategory_${date}">
                        <option value="景點">景點</option>
                        <option value="餐廳">餐廳</option>
                        <option value="交通">交通</option>
                        <option value="住宿">住宿</option>
                        <option value="購物">購物</option>
                        <option value="備用">備用</option>
                        <option value="其他">其他</option>
                    </select>
                </div>
            </div>

            <div class="form-row">
                <label>行程名稱 <span>*</span></label>
                <input type="text" id="addTitle_${date}" placeholder="例如：明洞、景福宮、飯店 Check in">
            </div>

            <div class="form-row">
                <label>地點名稱</label>
                <input type="text" id="addPlace_${date}" placeholder="例如：明洞商圈">
            </div>

            <div class="form-row">
                <label>Google Map 連結</label>
                <input type="text" id="addMapUrl_${date}" placeholder="主要地點連結">
            </div>

            <div class="form-row">
                <label>備註</label>
                <textarea id="addNote_${date}" placeholder="例如：這天主要在明洞附近逛"></textarea>
            </div>

            <div class="day-add-button-row">
    <button class="main-btn" onclick="addTrip('${date}')">新增到 ${getDayNumber(date)}</button>
    <button class="cancel-btn" onclick="cancelAddTrip()">取消</button>
</div>
        </div>
    `;
}

function toggleDay(date) {
    collapsedDays[date] = !collapsedDays[date];
    showTrips();
}


// 產生單筆行程 HTML
function createTripHtml(item) {
    let mapButton = "";

    if (item.mapUrl !== "") {
        mapButton = `
            <a class="map-link" href="${item.mapUrl}" target="_blank">
                查看地圖
            </a>
        `;
    }

    const category = item.category || "其他";
    const linksHtml = createLinksHtml(item.links || [], item.id);
    let editArea = "";

    if (editingId === item.id) {
        editArea = `
            <div class="edit-area">
                <div class="edit-day-text">
                    ${getDayNumber(item.date)}｜${item.date}
                </div>

                <div class="form-row">
                    <label>時間</label>
                    <input type="time" id="editTime_${item.id}" value="${item.time}">
                </div>

                <div class="form-row">
                    <label>行程名稱</label>
                    <input type="text" id="editTitle_${item.id}" value="${item.title}">
                </div>

                <div class="form-row">
                    <label>分類</label>
                    <select id="editCategory_${item.id}">
                        ${createCategoryOptions(category)}
                    </select>
                </div>

                <div class="form-row">
                    <label>地點名稱</label>
                    <input type="text" id="editPlace_${item.id}" value="${item.place}">
                </div>

                <div class="form-row">
                    <label>Google Map 連結</label>
                    <input type="text" id="editMapUrl_${item.id}" value="${item.mapUrl}">
                </div>

                <div class="form-row">
                    <label>備註</label>
                    <textarea id="editNote_${item.id}">${item.note}</textarea>
                </div>

                <div class="edit-button-row">
                    <button class="save-edit-btn" onclick="saveEditTrip(${item.id})">儲存修改</button>
                    <button class="cancel-btn" onclick="cancelEdit()">取消</button>
                </div>
            </div>
        `;
    }

    return `
        <div class="trip-item">
            <div class="trip-main-row">
                <div class="trip-main-content">
                    <div class="trip-time">
                        ${item.time !== "" ? item.time : "未排時間"}
                    </div>

                    <div class="trip-title">
                        <span class="category-tag">${category}</span>
                        ${item.title}
                    </div>

                    ${item.place !== "" ? `<div class="trip-place">地點：${item.place}</div>` : ""}
                    ${item.note !== "" ? `<div class="trip-note">備註：${formatNoteText(item.note)}</div>` : ""}
                </div>

                <div class="trip-actions">
                    ${mapButton}

                    <button type="button" class="show-quick-link-btn" onclick="showQuickLinkForm(${item.id})">
                        加連結
                    </button>

                    <button class="edit-btn" onclick="editTrip(${item.id})">編輯</button>
                    <button class="delete-btn" onclick="deleteTrip(${item.id})">刪除</button>
                </div>
            </div>

            ${linksHtml}

            ${addingLinkTripId === item.id ? `
                <div class="quick-link-form">
                    <input type="text" id="quickLinkName_${item.id}" placeholder="項目，例如：醬蟹">
                    <input type="text" id="quickLinkUrl_${item.id}" placeholder="連結，例如：https://maps.app.goo.gl/xxx">
                    <button type="button" onclick="addQuickLink(${item.id})">新增連結</button>
                    <button type="button" class="small-cancel-btn" onclick="cancelQuickLink()">取消</button>
                </div>
            ` : ""}

            ${editArea}
        </div>
    `;
}
// 依日期分組

function showQuickLinkForm(id) {
    if (addingLinkTripId === id) {
        addingLinkTripId = null;
    } else {
        addingLinkTripId = id;
    }

    showTrips();
}

function cancelQuickLink() {
    addingLinkTripId = null;
    showTrips();
}

// 刪除單筆行程
function deleteTrip(id) {
    const result = confirm("確定要刪除這筆行程嗎？");

    if (result === false) {
        return;
    }

    tripData = tripData.filter(function (item) {
        return item.id !== id;
    });

    addingDate = null;

    saveTrips();
    showTrips();
}

// 清空全部行程
function clearAllTrips() {
    if (tripData.length === 0) {
        alert("目前沒有行程可以清空");
        return;
    }

    const result = confirm("確定要清空全部行程嗎？");

    if (result === false) {
        return;
    }

    tripData = [];
    saveTrips();
    showTrips();
}


// 儲存到瀏覽器
function saveTrips() {
    localStorage.setItem(getTripStorageKey(), JSON.stringify(tripData));
}

// 從瀏覽器讀取
function loadTrips() {
    const data = localStorage.getItem(getTripStorageKey());

    if (data !== null) {
        tripData = JSON.parse(data);
    } else {
        tripData = [];
    }
}
// 編輯行程
// 編輯行程
function editTrip(id) {
    editingId = id;
    showTrips();
}

// 取消編輯
function cancelEdit() {
    editingId = null;
    showTrips();
}
// 儲存編輯後的行程

// 把備註裡的網址變成可以點的連結
function formatNoteText(text) {
    const safeText = escapeHtml(text);

    const urlRegex = /(https?:\/\/[^\s]+)/g;

    return safeText.replace(urlRegex, function (url) {
        return `<a href="${url}" target="_blank" class="note-link">${url}</a>`;
    });
}

// 避免備註裡有特殊符號讓 HTML 壞掉
function escapeHtml(text) {
    return text
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}



// 日期轉成 yyyy-mm-dd
function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// 算出某日期是 Day 幾
function getDayNumber(dateText) {
    if (tripSetting.startDate === "") {
        return "";
    }

    const start = new Date(tripSetting.startDate);
    const target = new Date(dateText);

    const diffTime = target - start;
    const diffDay = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;

    return "Day " + diffDay;
}
// 編輯時產生 Day 下拉選單
function createEditDayOptions(selectedDate) {
    if (tripSetting.startDate === "" || tripSetting.endDate === "") {
        return `<option value="">請先設定旅行日期</option>`;
    }

    const start = new Date(tripSetting.startDate);
    const end = new Date(tripSetting.endDate);

    let html = "";
    let dayNumber = 1;
    let current = new Date(start);

    while (current <= end) {
        const dateText = formatDate(current);
        const selected = dateText === selectedDate ? "selected" : "";

        html += `
            <option value="${dateText}" ${selected}>
                Day ${dayNumber}｜${dateText}
            </option>
        `;

        current.setDate(current.getDate() + 1);
        dayNumber++;
    }

    return html;
}
// ===============================
// 首頁：旅行清單功能
// ===============================

// 顯示新增旅行表單
function showTravelForm() {
    document.getElementById("travelForm").classList.remove("travel-form-hidden");
}

// 隱藏新增旅行表單
function hideTravelForm() {
    document.getElementById("travelForm").classList.add("travel-form-hidden");

    document.getElementById("newTripName").value = "";
    document.getElementById("newStartDate").value = "";
    document.getElementById("newEndDate").value = "";
}

// 建立旅行
function createTravel() {
    const tripName = document.getElementById("newTripName").value.trim();
    const startDate = document.getElementById("newStartDate").value;
    const endDate = document.getElementById("newEndDate").value;

    if (tripName === "") {
        alert("請輸入旅行名稱");
        return;
    }

    if (startDate === "") {
        alert("請選擇開始日期");
        return;
    }

    if (endDate === "") {
        alert("請選擇結束日期");
        return;
    }

    if (endDate < startDate) {
        alert("結束日期不能早於開始日期");
        return;
    }

    const travel = {
        id: Date.now(),
        tripName: tripName,
        startDate: startDate,
        endDate: endDate
    };

    travelList.push(travel);
    saveTravelList();

    hideTravelForm();
    showTravelList();
}

// 儲存旅行清單
function saveTravelList() {
    localStorage.setItem("travelList", JSON.stringify(travelList));
}

// 讀取旅行清單
function loadTravelList() {
    const data = localStorage.getItem("travelList");

    if (data !== null) {
        travelList = JSON.parse(data);
    }
}

// 顯示旅行清單
function showTravelList() {
    const travelListDiv = document.getElementById("travelList");

    if (travelList.length === 0) {
        travelListDiv.innerHTML = `
            <div class="empty">
                目前還沒有旅行，請按「新增旅行」建立第一趟旅程
            </div>
        `;
        return;
    }

    let html = "";

    travelList.forEach(function (item) {
        html += `
        <div class="travel-card">
            <div class="travel-name">${item.tripName}</div>
            <div class="travel-date">${item.startDate} ～ ${item.endDate}</div>
            <div class="travel-hint">選擇進入或刪除這趟旅行</div>

            <div class="travel-actions">
                <button class="enter-travel-btn" onclick="openTravel(${item.id})">進入行程</button>
                <button class="delete-travel-btn" onclick="deleteTravel(${item.id})">刪除旅行</button>
            </div>
        </div>
    `;
    });

    travelListDiv.innerHTML = html;
}
function deleteTravel(id) {
    const result = confirm("確定要刪除這趟旅行嗎？裡面的行程也會一起刪除。");

    if (result === false) {
        return;
    }

    travelList = travelList.filter(function (item) {
        return item.id !== id;
    });

    localStorage.removeItem("tripPlannerData_" + id);

    const currentTravelId = localStorage.getItem("currentTravelId");

    if (currentTravelId == id) {
        localStorage.removeItem("currentTravelId");
    }

    saveTravelList();
    showTravelList();
}

// 進入某趟旅行
function openTravel(id) {
    localStorage.setItem("currentTravelId", id);
    window.location.href = "planner.html";
}

// 回首頁
function goHome() {
    window.location.href = "index.html";
}

// 讀取目前點進來的旅行設定
function loadCurrentTravelSetting() {
    const currentTravelId = localStorage.getItem("currentTravelId");

    if (currentTravelId === null) {
        alert("請先選擇一趟旅行");
        window.location.href = "index.html";
        return;
    }

    loadTravelList();

    const travel = travelList.find(function (item) {
        return item.id == currentTravelId;
    });

    if (!travel) {
        alert("找不到這趟旅行，請重新選擇");
        window.location.href = "index.html";
        return;
    }

    tripSetting = {
        tripName: travel.tripName,
        startDate: travel.startDate,
        endDate: travel.endDate
    };
}

// 顯示行程頁標題
function showPlannerTitle() {
    const plannerTitle = document.getElementById("plannerTitle");

    if (plannerTitle) {
        plannerTitle.innerText = tripSetting.tripName + " 行程規劃";
    }
}

// 每趟旅行用不同的 localStorage key
function getTripStorageKey() {
    const currentTravelId = localStorage.getItem("currentTravelId");
    return "tripPlannerData_" + currentTravelId;
}

function addLinkInput() {
    const linkInputList = document.getElementById("linkInputList");

    linkInputList.insertAdjacentHTML("beforeend", `
        <div class="link-input-row">
            <input type="text" class="link-name" placeholder="項目，例如：醬蟹">
            <input type="text" class="link-url" placeholder="連結，例如：https://maps.app.goo.gl/xxx">
            <button type="button" class="small-delete-btn" onclick="removeLinkInput(this)">刪除</button>
        </div>
    `);
}

function removeLinkInput(button) {
    const row = button.closest(".link-input-row");
    row.remove();
}

function resetLinkInputList() {
    const linkInputList = document.getElementById("linkInputList");

    linkInputList.innerHTML = `
        <div class="link-input-row">
            <input type="text" class="link-name" placeholder="項目，例如：醬蟹">
            <input type="text" class="link-url" placeholder="連結，例如：https://maps.app.goo.gl/xxx">
            <button type="button" class="small-delete-btn" onclick="removeLinkInput(this)">刪除</button>
        </div>
    `;
}

function readLinkInputs(containerId) {
    const container = document.getElementById(containerId);
    const rows = container.querySelectorAll(".link-input-row");

    const links = [];

    rows.forEach(function (row) {
        const name = row.querySelector(".link-name").value.trim();
        const url = row.querySelector(".link-url").value.trim();

        if (name !== "" || url !== "") {
            links.push({
                name: name,
                url: url
            });
        }
    });

    return links;
}


function createLinksHtml(links, tripId) {
    if (!links || links.length === 0) {
        return "";
    }

    let html = `<div class="link-list">`;

    links.forEach(function (link, index) {
        const type = link.type || "其他";
        const name = link.name || "未命名項目";
        const url = link.url || "";

        if (url !== "") {
            html += `
                <div class="link-item">
                    <div>
                        <span class="link-type-tag">${escapeHtml(type)}</span>
                        <span>${escapeHtml(name)}</span>
                    </div>

                    <div class="link-item-actions">
                        <a href="${escapeHtml(url)}" target="_blank" class="open-link-btn">開啟連結</a>
                        <button class="small-delete-btn" onclick="deleteQuickLink(${tripId}, ${index})">刪除</button>
                    </div>
                </div>
            `;
        } else {
            html += `
                <div class="link-item">
                    <div>
                        <span class="link-type-tag">${escapeHtml(type)}</span>
                        <span>${escapeHtml(name)}</span>
                    </div>

                    <div class="link-item-actions">
                        <span class="no-link-text">沒有連結</span>
                        <button class="small-delete-btn" onclick="deleteQuickLink(${tripId}, ${index})">刪除</button>
                    </div>
                </div>
            `;
        }
    });

    html += `</div>`;

    return html;
}

function createEditLinksHtml(id, links) {
    if (!links || links.length === 0) {
        return `
            <div class="link-input-row">
                <input type="text" class="link-name" placeholder="項目，例如：醬蟹">
                <input type="text" class="link-url" placeholder="連結，例如：https://maps.app.goo.gl/xxx">
                <button type="button" class="small-delete-btn" onclick="removeLinkInput(this)">刪除</button>
            </div>
        `;
    }

    let html = "";

    links.forEach(function (link) {
        html += `
            <div class="link-input-row">
                <input type="text" class="link-name" value="${link.name || ""}" placeholder="項目，例如：醬蟹">
                <input type="text" class="link-url" value="${link.url || ""}" placeholder="連結，例如：https://maps.app.goo.gl/xxx">
                <button type="button" class="small-delete-btn" onclick="removeLinkInput(this)">刪除</button>
            </div>
        `;
    });

    return html;
}

function addEditLinkInput(id) {
    const container = document.getElementById("editLinkInputList_" + id);

    container.insertAdjacentHTML("beforeend", `
        <div class="link-input-row">
            <input type="text" class="link-name" placeholder="項目，例如：醬蟹">
            <input type="text" class="link-url" placeholder="連結，例如：https://maps.app.goo.gl/xxx">
            <button type="button" class="small-delete-btn" onclick="removeLinkInput(this)">刪除</button>
        </div>
    `);
}

function createCategoryOptions(selectedCategory) {
    const categories = ["景點", "餐廳", "交通", "住宿", "購物", "備用", "其他"];
    let html = "";

    categories.forEach(function (category) {
        const selected = category === selectedCategory ? "selected" : "";
        html += `<option value="${category}" ${selected}>${category}</option>`;
    });

    return html;
}
function addQuickLink(id) {
    const type = document.getElementById("quickLinkType_" + id).value;
    const name = document.getElementById("quickLinkName_" + id).value.trim();
    const url = document.getElementById("quickLinkUrl_" + id).value.trim();

  

    if (name === "") {
        alert("請輸入項目名稱");
        return;
    }

    if (url === "") {
        alert("請輸入連結");
        return;
    }

    const trip = tripData.find(function (item) {
        return item.id === id;
    });

    if (!trip) {
        return;
    }

    if (!trip.links) {
        trip.links = [];
    }

    trip.links.push({
        type: type,
        name: name,
        url: url
    });
    addingLinkTripId = null;
    saveTrips();
    showTrips();
}
function deleteQuickLink(tripId, linkIndex) {
    const result = confirm("確定要刪除這個項目連結嗎？");

    if (result === false) {
        return;
    }

    const trip = tripData.find(function (item) {
        return item.id === tripId;
    });

    if (!trip || !trip.links) {
        return;
    }

    trip.links.splice(linkIndex, 1);

    saveTrips();
    showTrips();
}
function saveEditTrip(id) {
    const time = document.getElementById("editTime_" + id).value;
    const title = document.getElementById("editTitle_" + id).value.trim();
    const category = document.getElementById("editCategory_" + id).value;
    const place = document.getElementById("editPlace_" + id).value.trim();
    const mapUrl = document.getElementById("editMapUrl_" + id).value.trim();
    const note = document.getElementById("editNote_" + id).value.trim();

    if (title === "") {
        alert("請輸入行程名稱");
        return;
    }

    const trip = tripData.find(function (item) {
        return item.id === id;
    });

    if (!trip) {
        return;
    }

    trip.time = time;
    trip.title = title;
    trip.category = category;
    trip.place = place;
    trip.mapUrl = mapUrl;
    trip.note = note;

    editingId = null;

    saveTrips();
    showTrips();
}

function goBuyPage() {
    window.location.href = "buy.html";
}

function goPlanner() {
    window.location.href = "planner.html";
}

function initBuyPage() {
    loadCurrentTravelSetting();
    showBuyTitle();
    loadBuyItems();
    showBuyItems();
}

function showBuyTitle() {
    const buyTitle = document.getElementById("buyTitle");

    if (buyTitle) {
        buyTitle.innerText = tripSetting.tripName + " 必買清單";
    }
}

function getBuyStorageKey() {
    const currentTravelId = localStorage.getItem("currentTravelId");
    return "buyItems_" + currentTravelId;
}

function loadBuyItems() {
    const data = localStorage.getItem(getBuyStorageKey());

    if (data !== null) {
        buyItems = JSON.parse(data);
    } else {
        buyItems = [];
    }
}

function saveBuyItems() {
    localStorage.setItem(getBuyStorageKey(), JSON.stringify(buyItems));
}

function addBuyItem() {
    const name = document.getElementById("buyName").value.trim();
    const category = document.getElementById("buyCategory").value;
    const note = document.getElementById("buyNote").value.trim();
    const file = document.getElementById("buyImage").files[0];

    if (name === "") {
        alert("請輸入物品名稱");
        return;
    }

    if (!file) {
        const item = {
            id: Date.now(),
            name: name,
            category: category,
            note: note,
            imageData: ""
        };

        buyItems.push(item);
        saveBuyItems();
        showBuyItems();
        hideBuyForm();
        return;
    }

    const reader = new FileReader();

    reader.onload = function (event) {
        const item = {
            id: Date.now(),
            name: name,
            category: category,
            note: note,
            imageData: event.target.result
        };

        buyItems.push(item);
        saveBuyItems();
        showBuyItems();
        hideBuyForm();
    };

    reader.readAsDataURL(file);
}

function showBuyItems() {
    const buyList = document.getElementById("buyList");

    if (buyItems.length === 0) {
        buyList.innerHTML = `<div class="empty">目前還沒有必買物品</div>`;
        return;
    }

    let html = `<div class="buy-grid">`;

    buyItems.forEach(function (item) {
        html += `
            <div class="buy-card">
                ${item.imageData !== "" ? `<img src="${item.imageData}" alt="${escapeHtml(item.name)}">` : `<div class="no-image">沒有圖片</div>`}

                <div class="buy-category">${escapeHtml(item.category)}</div>
                <div class="buy-name">${escapeHtml(item.name)}</div>

                ${item.note !== "" ? `<div class="buy-note">${formatNoteText(item.note)}</div>` : ""}

                <button class="delete-btn" onclick="deleteBuyItem(${item.id})">刪除</button>
            </div>
        `;
    });

    html += `</div>`;

    buyList.innerHTML = html;
}

function deleteBuyItem(id) {
    const result = confirm("確定要刪除這個必買物品嗎？");

    if (result === false) {
        return;
    }

    buyItems = buyItems.filter(function (item) {
        return item.id !== id;
    });

    saveBuyItems();
    showBuyItems();
}

function clearBuyItems() {
    if (buyItems.length === 0) {
        alert("目前沒有必買物品可以清空");
        return;
    }

    const result = confirm("確定要清空全部必買物品嗎？");

    if (result === false) {
        return;
    }

    buyItems = [];
    saveBuyItems();
    showBuyItems();
}

function clearBuyForm() {
    document.getElementById("buyName").value = "";
    document.getElementById("buyCategory").selectedIndex = 0;
    document.getElementById("buyImage").value = "";
    document.getElementById("buyNote").value = "";
}

function showBuyForm() {
    document.getElementById("buyForm").classList.remove("buy-form-hidden");
}

function hideBuyForm() {
    document.getElementById("buyForm").classList.add("buy-form-hidden");
    clearBuyForm();
}