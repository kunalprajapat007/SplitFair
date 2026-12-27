
import { firebaseConfig } from "./firebase-config.js";

import {
  initializeApp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  onSnapshot,
  collection,
  addDoc,
  deleteDoc,
  serverTimestamp,
  arrayUnion
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

let activeCode = null;
let currentUser = null;
let unsubscribeRoom = null;
let unsubscribeExpenses = null;
let currentLang = "hinglish";

let latestRoomData = null;
let latestExpenses = [];

const authPromise = new Promise((resolve, reject) => {
  const unsubscribe = onAuthStateChanged(auth, async (user) => {
    try {
      if (!user) {
        const result = await signInAnonymously(auth);
        unsubscribe();
        resolve(result.user);
      } else {
        unsubscribe();
        resolve(user);
      }
    } catch (error) {
      reject(error);
    }
  });
});

const I18N = {
  en: {
    fillFields: "Enter event name and your name.",
    fillJoin: "Enter room code and your name.",
    codeNotFound: "Room not found. Check the room code.",
    invalidExpense: "Enter a valid item and amount.",
    noExpenses: "No expenses added yet.",
    noTransfers: "All balances are settled.",
    deleteBtn: "Delete",
    paidByOption: n => `${n} paid`,
    evenBadge: "Settled",
    getBadge: a => `Get Back: ₹${a}`,
    payBadge: a => `To Pay: ₹${a}`,
    loggedInAs: n => `User: ${n}`,
    codeCopied: "Room invite copied!",
    summaryCopied: "Summary copied!"
  },

  hinglish: {
    fillFields: "Event aur apna naam likho.",
    fillJoin: "Room code aur apna naam likho.",
    codeNotFound: "Room nahi mila. Code check karo.",
    invalidExpense: "Sahi item aur amount likho.",
    noExpenses: "Abhi koi kharcha nahi hai.",
    noTransfers: "Sabka hisab barabar hai.",
    deleteBtn: "Delete",
    paidByOption: n => `${n} ne pay kiya`,
    evenBadge: "Barabar",
    getBadge: a => `Wapas: ₹${a}`,
    payBadge: a => `Dena hai: ₹${a}`,
    loggedInAs: n => `User: ${n}`,
    codeCopied: "Room invite copy ho gaya!",
    summaryCopied: "Summary copy ho gayi!"
  },

  hi: {
    fillFields: "इवेंट और अपना नाम लिखें।",
    fillJoin: "रूम कोड और अपना नाम लिखें।",
    codeNotFound: "रूम नहीं मिला। कोड चेक करें।",
    invalidExpense: "सही विवरण और राशि लिखें।",
    noExpenses: "अभी कोई खर्च नहीं है।",
    noTransfers: "सभी का हिसाब बराबर है।",
    deleteBtn: "हटाएं",
    paidByOption: n => `${n} ने भुगतान किया`,
    evenBadge: "बराबर",
    getBadge: a => `वापस: ₹${a}`,
    payBadge: a => `देना है: ₹${a}`,
    loggedInAs: n => `यूजर: ${n}`,
    codeCopied: "रूम लिंक कॉपी हो गया!",
    summaryCopied: "सारांश कॉपी हो गया!"
  }
};

function t() {
  return I18N[currentLang];
}


function changeLanguage() {
  currentLang = document.getElementById("langSelect").value;

  const hi = {
    appSubtitle: "समूह के खर्च और बराबर बंटवारे का प्लेटफॉर्म",
    welcome: "स्प्लिटफेयर में आपका स्वागत है",
    intro: "दोस्तों के साथ खर्च आसानी से बांटें। नया रूम बनाएं या मौजूदा रूम से जुड़ें।",
    create: "+ नया रूम बनाएं",
    join: "रूम से जुड़ें",
    back: "← वापस जाएं",
    createTitle: "नई यात्रा / पार्टी का रूम बनाएं",
    event: "यात्रा या कार्यक्रम का नाम",
    creator: "आपका नाम",
    createBtn: "रूम बनाएं",
    joinTitle: "मौजूदा रूम से जुड़ें",
    roomCode: "रूम कोड",
    joinBtn: "रूम से जुड़ें",
    leave: "रूम छोड़ें / बदलें",
    active: "सक्रिय समूह कार्यक्रम",
    total: "कुल खर्च",
    members: "कुल सदस्य",
    share: "प्रति व्यक्ति बराबर हिस्सा",
    friends: "1. जुड़े हुए दोस्त",
    addFriend: "दूसरे दोस्त का नाम लिखें",
    add: "+ जोड़ें",
    expense: "2. खर्च जोड़ें",
    expenseName: "खर्च का विवरण",
    amount: "राशि",
    history: "3. खर्चों की सूची",
    paidBy: "भुगतान किसने किया",
    item: "वस्तु / विवरण",
    action: "कार्रवाई",
    summary: "4. प्रत्येक सदस्य का भुगतान और स्थिति",
    member: "सदस्य",
    paid: "कुल भुगतान",
    shareColumn: "हिस्सा",
    status: "स्थिति",
    transfers: "5. अंतिम भुगतान निपटान",
    receipt: "6. खर्च का सारांश",
    copy: "सारांश कॉपी करें",
    copyCode: "रूम कोड और लिंक कॉपी करें"
  };

  const en = {
    appSubtitle: "Shared Room Code Group Expense & Equal Split Platform",
    welcome: "Welcome to SplitFair",
    intro: "Split expenses easily with your friends. Create a room or join an existing group.",
    create: "+ Create Room",
    join: "Join Room",
    back: "← Back",
    createTitle: "Create New Trip / Party Room",
    event: "Trip or Event Name",
    creator: "Your Name",
    createBtn: "Create Room",
    joinTitle: "Join Existing Room",
    roomCode: "Room Code",
    joinBtn: "Join Room",
    leave: "Switch / Leave Room",
    active: "ACTIVE GROUP EVENT",
    total: "TOTAL SPEND",
    members: "JOINED MEMBERS",
    share: "EQUAL SHARE PER PERSON",
    friends: "1. Joined Friends",
    addFriend: "Add another friend",
    add: "+ Add",
    expense: "2. Add Your Expense",
    expenseName: "Expense name",
    amount: "Amount",
    history: "3. Live Expense Feed",
    paidBy: "Paid By",
    item: "Item / Purpose",
    action: "Action",
    summary: "4. Individual Paid Total & Status",
    member: "Member",
    paid: "Total Paid",
    shareColumn: "Share",
    status: "Status",
    transfers: "5. Final Direct Settlements",
    receipt: "6. Share Summary",
    copy: "Copy Summary",
    copyCode: "Copy Code & Link"
  };

  const x = currentLang === "hi" ? hi : en;

  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.innerText = value;
  };

  const setPlaceholder = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.placeholder = value;
  };

  const map = {
    appSubtitle: "appSubtitle",
    createTitle: "createTitle",
    lblEventName: "event",
    lblCreatorName: "creator",
    btnCreateRoom: "createBtn",
    joinTitle: "joinTitle",
    lblRoomCode: "roomCode",
    lblJoinName: "creator",
    btnJoinRoom: "joinBtn",
    leaveRoomBtn: "leave",
    lblActiveEvent: "active",
    lblTotalSpend: "total",
    lblTotalFriends: "members",
    lblPerHead: "share",
    secMembers: "friends",
    btnQuickAdd: "add",
    secAddExpense: "expense",
    secHistory: "history",
    thPaidBy: "paidBy",
    thItem: "item",
    thAction: "action",
    secSummary: "summary",
    thFriend: "member",
    thTotalPaid: "paid",
    thShare: "shareColumn",
    thStatus: "status",
    secTransfers: "transfers",
    secShare: "receipt",
    copyBtn: "copy",
    copyCodeBtn: "copyCode"
  };

  Object.entries(map).forEach(([id, key]) => {
    setText(id, x[key]);
  });

  const startHeading = document.querySelector("#startView h2");
  const startIntro = document.querySelector("#startView p");
  const startButtons = document.querySelectorAll("#startView button");

  if (startHeading) startHeading.innerText = x.welcome;
  if (startIntro) startIntro.innerText = x.intro;
  if (startButtons[0]) startButtons[0].innerText = x.create;
  if (startButtons[1]) startButtons[1].innerText = x.join;

  document.querySelectorAll("#createForm .btn-outline, #joinForm .btn-outline")
    .forEach(el => el.innerText = x.back);

  setPlaceholder("createEventName", x.event);
  setPlaceholder("createUserName", x.creator);
  setPlaceholder("joinCodeInput", x.roomCode);
  setPlaceholder("joinUserName", x.creator);
  setPlaceholder("quickAddFriend", x.addFriend);
  setPlaceholder("expenseTitle", x.expenseName);
  setPlaceholder("expenseAmount", x.amount);

  if (activeCode && latestRoomData) {
    drawRoom(latestRoomData, latestExpenses);
  }
}


function generateGroupCode(name) {
  const prefix =
    name.replace(/[^a-zA-Z]/g, "").slice(0, 4).toUpperCase() || "TRIP";

  return `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
}

// CREATE ROOM
async function createRoom() {
  try {
    const user = await authPromise;

    const eventName =
      document.getElementById("createEventName").value.trim();

    const userName =
      document.getElementById("createUserName").value.trim();

    if (!eventName || !userName) {
      alert(t().fillFields);
      return;
    }

    let code;
    let roomRef;
    let exists = true;

    while (exists) {
      code = generateGroupCode(eventName);
      roomRef = doc(db, "rooms", code);

      const snap = await getDoc(roomRef);
      exists = snap.exists();
    }

    await setDoc(roomRef, {
      code,
      eventName,
      members: [userName],
      createdBy: user.uid,
      createdAt: serverTimestamp()
    });

    enterRoom(code, userName);

  } catch (error) {
    console.error("Create Room Error:", error);
    alert("Room create error: " + error.message);
  }
}


// JOIN ROOM
async function joinRoom() {
  try {
    await authPromise;

    const code =
      document.getElementById("joinCodeInput").value.trim().toUpperCase();

    const userName =
      document.getElementById("joinUserName").value.trim();

    if (!code || !userName) {
      alert(t().fillJoin);
      return;
    }

    const roomRef = doc(db, "rooms", code);
    const snap = await getDoc(roomRef);

    if (!snap.exists()) {
      alert(t().codeNotFound);
      return;
    }

    await updateDoc(roomRef, {
      members: arrayUnion(userName)
    });

    enterRoom(code, userName);

  } catch (error) {
    console.error("Join Room Error:", error);
    alert("Join error: " + error.message);
  }
}


// ENTER ROOM
function enterRoom(code, userName) {
  activeCode = code;
  currentUser = userName;

  sessionStorage.setItem("sf_active_code", code);
  sessionStorage.setItem("sf_active_user", userName);

  document.getElementById("startView").classList.add("hidden");
  document.getElementById("lobbyView").classList.add("hidden");
  document.getElementById("roomView").classList.remove("hidden");
  document.getElementById("leaveRoomBtn").classList.remove("hidden");

  if (unsubscribeRoom) unsubscribeRoom();
  if (unsubscribeExpenses) unsubscribeExpenses();

  unsubscribeRoom = onSnapshot(
    doc(db, "rooms", code),
    snapshot => {
      if (!snapshot.exists()) {
        alert("Room no longer exists.");
        leaveRoom();
        return;
      }

      latestRoomData = snapshot.data();
      renderRoom(latestRoomData);
    },
    error => {
      console.error(error);
      alert("Room sync error: " + error.message);
    }
  );

  unsubscribeExpenses = onSnapshot(
    collection(db, "rooms", code, "expenses"),
    snapshot => {
      latestExpenses = snapshot.docs.map(d => ({
        id: d.id,
        ...d.data()
      }));

      if (latestRoomData) {
        drawRoom(latestRoomData, latestExpenses);
      }
    },
    error => {
      console.error(error);
      alert("Expense sync error: " + error.message);
    }
  );
}


// RENDER ROOM
function renderRoom(data) {
  latestRoomData = data;
  drawRoom(data, latestExpenses);
}


// LEAVE ROOM
function leaveRoom() {
  if (unsubscribeRoom) {
    unsubscribeRoom();
    unsubscribeRoom = null;
  }

  if (unsubscribeExpenses) {
    unsubscribeExpenses();
    unsubscribeExpenses = null;
  }

  activeCode = null;
  currentUser = null;
  latestRoomData = null;
  latestExpenses = [];

  sessionStorage.removeItem("sf_active_code");
  sessionStorage.removeItem("sf_active_user");

  document.getElementById("roomView").classList.add("hidden");
  document.getElementById("leaveRoomBtn").classList.add("hidden");
  document.getElementById("lobbyView").classList.add("hidden");
  document.getElementById("startView").classList.remove("hidden");
}

// ADD FRIEND
async function addManualFriend() {
  try {
    if (!activeCode) return;

    const input = document.getElementById("quickAddFriend");
    const name = input.value.trim();

    if (!name) return;

    await updateDoc(doc(db, "rooms", activeCode), {
      members: arrayUnion(name)
    });

    input.value = "";

  } catch (error) {
    console.error(error);
    alert("Add friend error: " + error.message);
  }
}


// ADD EXPENSE
async function addExpense() {
  try {
    if (!activeCode) return;

    const payer =
      document.getElementById("payerSelect").value;

    const title =
      document.getElementById("expenseTitle").value.trim();

    const amount =
      Number(document.getElementById("expenseAmount").value);

    if (!payer || !title || !Number.isFinite(amount) || amount <= 0) {
      alert(t().invalidExpense);
      return;
    }

    await addDoc(
      collection(db, "rooms", activeCode, "expenses"),
      {
        payer,
        title,
        amount,
        createdBy: auth.currentUser.uid,
        createdAt: serverTimestamp()
      }
    );

    document.getElementById("expenseTitle").value = "";
    document.getElementById("expenseAmount").value = "";

  } catch (error) {
    console.error(error);
    alert("Expense error: " + error.message);
  }
}


// DELETE EXPENSE
async function deleteExpense(id) {
  try {
    if (!activeCode) return;

    await deleteDoc(
      doc(db, "rooms", activeCode, "expenses", id)
    );

  } catch (error) {
    console.error(error);
    alert("Delete error: " + error.message);
  }
}


// COPY ROOM INVITE
async function copyRoomInvite() {
  try {
    if (!activeCode) return;

    const url =
      `${location.origin}${location.pathname}?code=${encodeURIComponent(activeCode)}`;

    const msg =
      `Join SplitFair!\nRoom Code: ${activeCode}\nLink: ${url}`;

    await navigator.clipboard.writeText(msg);

    alert(t().codeCopied);

  } catch (error) {
    console.error(error);
    alert("Copy error: " + error.message);
  }
}


// COPY SUMMARY
async function copyReceipt() {
  try {
    const summary =
      document.getElementById("waPreview").innerText;

    await navigator.clipboard.writeText(summary);

    alert(t().summaryCopied);

  } catch (error) {
    console.error(error);
    alert("Copy error: " + error.message);
  }
}


// SAFE HTML TEXT
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// DRAW ROOM
function drawRoom(data, expenses) {
  if (!activeCode || !data) return;

  const tr = t();

  document.getElementById("displayEventName").innerText =
    data.eventName;

  document.getElementById("displayRoomCode").innerText =
    data.code;

  document.getElementById("loggedInBadge").innerText =
    tr.loggedInAs(currentUser);

  // MEMBERS
  document.getElementById("friendChips").innerHTML =
    data.members.map(m => `
      <div class="chip ${m === currentUser ? "me" : ""}">
        ${escapeHTML(m)}${m === currentUser ? " (You)" : ""}
      </div>
    `).join("");

  // PAYER DROPDOWN
  const sel = document.getElementById("payerSelect");
  const previous = sel.value;

  sel.innerHTML = data.members.map(m => `
    <option value="${escapeHTML(m)}">
      ${escapeHTML(tr.paidByOption(m))}
    </option>
  `).join("");

  if (data.members.includes(previous)) {
    sel.value = previous;
  } else if (data.members.includes(currentUser)) {
    sel.value = currentUser;
  }

  // CALCULATIONS
  const paid = {};
  data.members.forEach(m => paid[m] = 0);

  let total = 0;

  expenses.forEach(e => {
    const amount = Number(e.amount) || 0;
    total += amount;

    if (paid[e.payer] !== undefined) {
      paid[e.payer] += amount;
    }
  });

  const share = data.members.length
    ? total / data.members.length
    : 0;

  document.getElementById("grandTotal").innerText =
    `₹${total.toFixed(2)}`;

  document.getElementById("totalFriends").innerText =
    data.members.length;

  document.getElementById("perHeadShare").innerText =
    `₹${share.toFixed(2)}`;

  // EXPENSE TABLE
  document.getElementById("expenseTableBody").innerHTML =
    expenses.length
      ? expenses.map(e => `
        <tr>
          <td>${escapeHTML(e.payer)}</td>
          <td>${escapeHTML(e.title)}</td>
          <td>₹${Number(e.amount).toFixed(2)}</td>
          <td>
            <button class="btn-sm"
              onclick="deleteExpense('${e.id}')">
              ${tr.deleteBtn}
            </button>
          </td>
        </tr>
      `).join("")
      : `<tr>
          <td colspan="4">${tr.noExpenses}</td>
        </tr>`;

  // MEMBER SUMMARY
  const debtors = [];
  const creditors = [];

  document.getElementById("memberSummaryBody").innerHTML =
    data.members.map(m => {
      const amount = paid[m] || 0;
      const diff = +(amount - share).toFixed(2);

      let badge = tr.evenBadge;

      if (diff > 0.01) {
        badge = tr.getBadge(diff.toFixed(2));

        creditors.push({
          name: m,
          amount: diff
        });

      } else if (diff < -0.01) {
        badge = tr.payBadge(Math.abs(diff).toFixed(2));

        debtors.push({
          name: m,
          amount: Math.abs(diff)
        });
      }

      return `
        <tr>
          <td>${escapeHTML(m)}</td>
          <td>₹${amount.toFixed(2)}</td>
          <td>₹${share.toFixed(2)}</td>
          <td>${badge}</td>
        </tr>
      `;
    }).join("");

  // FINAL SETTLEMENT
  const transfers = [];

  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const amount = Math.min(
      debtors[i].amount,
      creditors[j].amount
    );

    transfers.push({
      from: debtors[i].name,
      to: creditors[j].name,
      amount
    });

    debtors[i].amount -= amount;
    creditors[j].amount -= amount;

    if (debtors[i].amount < 0.01) i++;
    if (creditors[j].amount < 0.01) j++;
  }

  document.getElementById("transferList").innerHTML =
    transfers.length
      ? transfers.map(x => `
        <div class="settle-item">
          <span>
            ${escapeHTML(x.from)} pays ${escapeHTML(x.to)}
          </span>
          <b>₹${x.amount.toFixed(2)}</b>
        </div>
      `).join("")
      : `<div class="empty-note">${tr.noTransfers}</div>`;

  // SHARE SUMMARY
  let summary = `${data.eventName} - SplitFair\n`;
  summary += `Room Code: ${data.code}\n`;
  summary += `Total Spend: ₹${total.toFixed(2)}\n`;
  summary += `Per Person: ₹${share.toFixed(2)}\n\n`;

  summary += "Members Paid:\n";

  data.members.forEach(m => {
    summary +=
      `${m}: ₹${(paid[m] || 0).toFixed(2)}\n`;
  });

  summary += "\nFinal Transfers:\n";

  if (transfers.length) {
    transfers.forEach(x => {
      summary +=
        `${x.from} -> ${x.to}: ₹${x.amount.toFixed(2)}\n`;
    });
  } else {
    summary += "All settled.\n";
  }

  document.getElementById("waPreview").innerText = summary;
}


// START SCREEN
function showCreateForm() {
  document.getElementById("startView").classList.add("hidden");
  document.getElementById("lobbyView").classList.remove("hidden");
  document.getElementById("createForm").classList.remove("hidden");
  document.getElementById("joinForm").classList.add("hidden");
}

function showJoinForm() {
  document.getElementById("startView").classList.add("hidden");
  document.getElementById("lobbyView").classList.remove("hidden");
  document.getElementById("joinForm").classList.remove("hidden");
  document.getElementById("createForm").classList.add("hidden");
}

function backToStart() {
  document.getElementById("lobbyView").classList.add("hidden");
  document.getElementById("createForm").classList.add("hidden");
  document.getElementById("joinForm").classList.add("hidden");
  document.getElementById("startView").classList.remove("hidden");
}


// RESTORE SESSION + URL CODE
async function restoreSession() {
  try {
    await authPromise;

    const params = new URLSearchParams(location.search);
    const urlCode = params.get("code");

    if (urlCode) {
      document.getElementById("joinCodeInput").value =
        urlCode.toUpperCase();

      showJoinForm();
    }

    const savedCode =
      sessionStorage.getItem("sf_active_code");

    const savedUser =
      sessionStorage.getItem("sf_active_user");

    if (savedCode && savedUser) {
      const snap = await getDoc(doc(db, "rooms", savedCode));

      if (snap.exists()) {
        enterRoom(savedCode, savedUser);
      }
    }

  } catch (error) {
    console.error("Restore error:", error);
  }
}


// INITIALIZE
window.addEventListener("DOMContentLoaded", () => {
  const langSelect = document.getElementById("langSelect");

  if (langSelect) {
    currentLang = langSelect.value || "hinglish";
  }

  restoreSession();
});


// HTML ONCLICK FUNCTIONS
Object.assign(window, {
  showCreateForm,
  showJoinForm,
  backToStart,
  changeLanguage,
  createRoom,
  joinRoom,
  leaveRoom,
  addManualFriend,
  addExpense,
  deleteExpense,
  copyRoomInvite,
  copyReceipt
});
