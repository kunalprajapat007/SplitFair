import { firebaseConfig } from "./firebase-config.js";

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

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

let authReady = false;

const authPromise = new Promise((resolve, reject) => {
  onAuthStateChanged(auth, async (user) => {
    try {
      if (user) {
        authReady = true;
        resolve(user);
        return;
      }

      const result = await signInAnonymously(auth);

      authReady = true;
      resolve(result.user);

    } catch (error) {
      console.error("Authentication error:", error);
      reject(error);
    }
  });
});


let activeCode = null;
let currentUser = null;
let unsubscribeRoom = null;
let currentLang = "en";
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
  if (activeCode) renderRoom();
}

function generateGroupCode(name) {
  const prefix =
    name.replace(/[^a-zA-Z]/g, "").slice(0, 4).toUpperCase() || "TRIP";

  return `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
}

// CREATE ROOM
async function createRoom() {
  try {
    if (!auth.currentUser) {
      alert("Please wait. Authentication is loading.");
      return;
    }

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
      expenses: [],
      createdAt: serverTimestamp()
    });

    enterRoom(code, userName);

  } catch (error) {
    console.error(error);
    alert("Room create error: " + error.message);
  }
}

// JOIN ROOM
async function joinRoom() {
  try {
    if (!auth.currentUser) {
      alert("Please wait. Authentication is loading.");
      return;
    }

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
    console.error(error);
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

  unsubscribeRoom = onSnapshot(
    doc(db, "rooms", code),
    snapshot => {
      if (!snapshot.exists()) {
        alert("This room no longer exists.");
        leaveRoom();
        return;
      }

      renderRoom(snapshot.data());
    },
    error => {
      console.error(error);
      alert("Room sync error: " + error.message);
    }
  );
}

// LEAVE ROOM
function leaveRoom() {
  if (unsubscribeRoom) {
    unsubscribeRoom();
    unsubscribeRoom = null;
  }

  activeCode = null;
  currentUser = null;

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
    const inp = document.getElementById("quickAddFriend");
    const name = inp.value.trim();

    if (!name || !activeCode) return;

    await updateDoc(doc(db, "rooms", activeCode), {
      members: arrayUnion(name)
    });

    inp.value = "";

  } catch (error) {
    alert(error.message);
  }
}

// ADD EXPENSE
async function addExpense() {
  try {
    if (!activeCode) return;

    const payer = document.getElementById("payerSelect").value;
    const title = document.getElementById("expenseTitle").value.trim();
    const amount = Number(document.getElementById("expenseAmount").value);

    if (!title || !Number.isFinite(amount) || amount <= 0) {
      alert(t().invalidExpense);
      return;
    }

    await addDoc(
      collection(db, "rooms", activeCode, "expenses"),
      {
        payer,
        title,
        amount,
        createdAt: serverTimestamp()
      }
    );

    document.getElementById("expenseTitle").value = "";
    document.getElementById("expenseAmount").value = "";

  } catch (error) {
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
    alert(error.message);
  }
}

// COPY INVITE
async function copyRoomInvite() {
  const url = `${location.origin}${location.pathname}?code=${activeCode}`;

  const msg =
    `Join SplitFair!\nRoom Code: ${activeCode}\nLink: ${url}`;

  await navigator.clipboard.writeText(msg);
  alert(t().codeCopied);
}

// COPY RECEIPT
async function copyReceipt() {
  await navigator.clipboard.writeText(
    document.getElementById("waPreview").innerText
  );

  alert(t().summaryCopied);
}

// RENDER ROOM
let unsubscribeExpenses = null;
let latestRoomData = null;
let latestExpenses = [];

function renderRoom(data) {
  if (!activeCode) return;

  latestRoomData = data;

  if (unsubscribeExpenses) unsubscribeExpenses();

  unsubscribeExpenses = onSnapshot(
    collection(db, "rooms", activeCode, "expenses"),
    snapshot => {
      latestExpenses = snapshot.docs.map(d => ({
        id: d.id,
        ...d.data()
      }));

      drawRoom(latestRoomData, latestExpenses);
    }
  );
}

function drawRoom(data, expenses) {
  const tr = t();

  document.getElementById("displayEventName").innerText = data.eventName;
  document.getElementById("displayRoomCode").innerText = data.code;
  document.getElementById("loggedInBadge").innerText =
    tr.loggedInAs(currentUser);

  document.getElementById("friendChips").innerHTML =
    data.members.map(m =>
      `<div class="chip ${m === currentUser ? "me" : ""}">
        ${escapeHTML(m)}${m === currentUser ? " (You)" : ""}
      </div>`
    ).join("");

  const sel = document.getElementById("payerSelect");
  const previous = sel.value;

  sel.innerHTML = data.members.map(m =>
    `<option value="${escapeHTML(m)}">${escapeHTML(tr.paidByOption(m))}</option>`
  ).join("");

  if (data.members.includes(previous)) sel.value = previous;
  else sel.value = currentUser;

  const paid = {};
  data.members.forEach(m => paid[m] = 0);

  let total = 0;

  expenses.forEach(e => {
    total += Number(e.amount);
    if (paid[e.payer] !== undefined) paid[e.payer] += Number(e.amount);
  });

  const share = data.members.length ? total / data.members.length : 0;

  document.getElementById("grandTotal").innerText = `₹${total.toFixed(2)}`;
  document.getElementById("totalFriends").innerText = data.members.length;
  document.getElementById("perHeadShare").innerText = `₹${share.toFixed(2)}`;

  document.getElementById("expenseTableBody").innerHTML =
    expenses.length ? expenses.map(e => `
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
    `).join("") :
    `<tr><td colspan="4">${tr.noExpenses}</td></tr>`;

  let debtors = [];
  let creditors = [];

  document.getElementById("memberSummaryBody").innerHTML =
    data.members.map(m => {
      const amount = paid[m] || 0;
      const diff = +(amount - share).toFixed(2);

      let badge = tr.evenBadge;

      if (diff > 0.01) {
        badge = tr.getBadge(diff.toFixed(2));
        creditors.push({ name: m, amount: diff });
      } else if (diff < -0.01) {
        badge = tr.payBadge(Math.abs(diff).toFixed(2));
        debtors.push({ name: m, amount: Math.abs(diff) });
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

  const transfers = [];
  let i = 0, j = 0;

  while (i < debtors.length && j < creditors.length) {
    const amount = Math.min(debtors[i].amount, creditors[j].amount);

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
    transfers.length ? transfers.map(x => `
      <div class="settle-item">
        <span>${escapeHTML(x.from)} pays ${escapeHTML(x.to)}</span>
        <b>₹${x.amount.toFixed(2)}</b>
      </div>
    `).join("") :
    `<div class="empty-note">${tr.noTransfers}</div>`;

  let summary = `${data.eventName} - SplitFair\n`;
  summary += `Room Code: ${data.code}\n`;
  summary += `Total: ₹${total.toFixed(2)}\n`;
  summary += `Per Person: ₹${share.toFixed(2)}\n\n`;

  summary += "Members:\n";

  data.members.forEach(m => {
    summary += `${m}: ₹${(paid[m] || 0).toFixed(2)}\n`;
  });

  summary += "\nFinal Transfers:\n";

  transfers.forEach(x => {
    summary += `${x.from} -> ${x.to}: ₹${x.amount.toFixed(2)}\n`;
  });

  document.getElementById("waPreview").innerText = summary;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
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

// AUTH + RESTORE SESSION
onAuthStateChanged(auth, async user => {
  if (!user) {
    console.error("User is not logged in.");
    return;
  }

  const savedCode = sessionStorage.getItem("sf_active_code");
  const savedUser = sessionStorage.getItem("sf_active_user");

  const params = new URLSearchParams(location.search);
  const urlCode = params.get("code");

  if (urlCode) {
    document.getElementById("joinCodeInput").value =
      urlCode.toUpperCase();
  }

  if (savedCode && savedUser) {
    const snap = await getDoc(doc(db, "rooms", savedCode));

    if (snap.exists()) {
      enterRoom(savedCode, savedUser);
    }
  }
});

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
