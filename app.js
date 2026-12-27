
import { firebaseConfig } from "./firebase-config.js";

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  collection,
  addDoc,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

// Signup
export async function signupUser(email, password, role = "member") {
  const cred = await createUserWithEmailAndPassword(
    auth, email, password
  );

  await setDoc(doc(db, "users", cred.user.uid), {
    email: cred.user.email,
    role,
    createdAt: serverTimestamp()
  });

  return cred.user;
}

// Login
export async function loginUser(email, password) {
  const cred = await signInWithEmailAndPassword(
    auth, email, password
  );

  return cred.user;
}

// Logout
export async function logoutUser() {
  await signOut(auth);
}

// Auth state
export function watchAuth(callback) {
  return onAuthStateChanged(auth, callback);
}

// Firestore Add Item
export async function addItem(collectionName, data) {
  return addDoc(collection(db, collectionName), {
    ...data,
    createdAt: serverTimestamp()
  });
}

// Firestore Live Updates
export function watchItems(collectionName, callback) {
  return onSnapshot(collection(db, collectionName), (snapshot) => {
    const items = snapshot.docs.map(d => ({
      id: d.id,
      ...d.data()
    }));

    callback(items);
  });
}

// Firestore Live Updates
export function watchItems(collectionName, callback) {
  return onSnapshot(collection(db, collectionName), (snapshot) => {
    const items = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data()
    }));

    callback(items);
  });
}


const I18N = {
  en: {
    appSubtitle: "Shared Room Code Group Expense & Equal Split Platform",
    leaveRoom: "Switch / Leave Room",
    createTitle: "Create New Trip / Party Room",
    lblEventName: "Trip or Event Name",
    createEventPh: "e.g., Udaipur Trip / Dinner Party",
    lblCreatorName: "Your Name",
    yourNamePh: "Enter your name",
    btnCreateRoom: "Generate General Group Code & Enter",
    joinTitle: "Join Existing Room with Code",
    lblRoomCode: "General Group Code",
    lblJoinName: "Your Name",
    btnJoinRoom: "Join Room & View Live Status",
    lblActiveEvent: "ACTIVE GROUP EVENT",
    loggedInAs: (u) => `Logged in as: ${u}`,
    copyCodeBtn: "Copy Code & Link",
    lblTotalSpend: "TOTAL TRIP / PARTY SPEND",
    lblTotalFriends: "JOINED MEMBERS",
    lblPerHead: "EQUAL SHARE PER PERSON",
    secMembers: "1. Joined Friends in This Room",
    quickAddPh: "Add another friend manually (optional)",
    btnQuickAdd: "+ Add",
    secAddExpense: "2. Add Your Expense",
    paidByOption: (name) => `${name} paid`,
    expensePh: "Item or purpose (Hotel, Fuel, Food)",
    amountPh: "Amount (₹)",
    addExpense: "+ Add",
    secHistory: "3. Live Expense Feed (All Members)",
    thPaidBy: "Paid By",
    thItem: "Item / Purpose",
    thAmount: "Amount",
    thAction: "Action",
    noExpenses: "No expenses added yet.",
    deleteBtn: "Delete",
    secSummary: "4. Individual Paid Total & Status",
    thFriend: "Member",
    thTotalPaid: "Total Paid",
    thShare: "Share",
    thStatus: "Status",
    evenBadge: "Settled (₹0)",
    getBadge: (amt) => `Get Back: +₹${amt}`,
    payBadge: (amt) => `To Pay: ₹${amt}`,
    secTransfers: "5. Final Direct Settlements",
    noTransfers: "All balances are settled.",
    transferText: (from, to) => `<b>${from}</b> pays <b>${to}</b>`,
    secShare: "6. Share Summary",
    copyBtn: "Copy Summary",
    codeCopied: (c) => `Group Code ${c} and share link copied!`,
    summaryCopied: "Final summary copied!",
    fillFields: "Please enter both Event Name and Your Name.",
    fillJoin: "Please enter both Group Code and Your Name.",
    codeNotFound: "Room code not found on this browser. Create a room first or open the shared link.",
    invalidExpense: "Enter a valid item name and amount greater than 0.",
    waTitle: "Live Split Summary",
    waCode: "Group Code",
    waTotal: "Total Spend",
    waPerHead: "Equal Share",
    waPaidHeader: "Total Paid by Each Member:",
    waSettleHeader: "Final Transfers:",
    waNone: "Settled."
  },

  hinglish: {
    appSubtitle: "General Group Code Se Sab Friends Join Karein Aur Apna Kharcha Add Karein",
    leaveRoom: "Room Badlein / Bahar Jayein",
    createTitle: "Naya Trip / Party Room Banayein",
    lblEventName: "Trip ya Event ka Naam",
    createEventPh: "jaise Udaipur Trip / Dinner Party",
    lblCreatorName: "Aapka Naam",
    yourNamePh: "Apna naam likhein",
    btnCreateRoom: "General Group Code Banayein & Enter Karein",
    joinTitle: "Group Code Se Room Join Karein",
    lblRoomCode: "General Group Code",
    lblJoinName: "Aapka Naam",
    btnJoinRoom: "Room Join Karein & Live Status Dekhein",
    lblActiveEvent: "ACTIVE GROUP EVENT",
    loggedInAs: (u) => `Login: ${u}`,
    copyCodeBtn: "Code & Link Copy Karein",
    lblTotalSpend: "PURI TRIP / PARTY KA TOTAL KHARCHA",
    lblTotalFriends: "JOINED FRIENDS",
    lblPerHead: "HAR DOST KA BARABAR HISSA",
    secMembers: "1. Is Room Mein Joined Friends",
    quickAddPh: "Kisi aur dost ka naam add karein (optional)",
    btnQuickAdd: "+ Add",
    secAddExpense: "2. Apna Kharcha Add Karein",
    paidByOption: (name) => `${name} ne pay kiya`,
    expensePh: "Cheez ka naam (Hotel, Petrol, Khana)",
    amountPh: "Amount (₹)",
    addExpense: "+ Add",
    secHistory: "3. Live Expense List (Sabka Kharcha)",
    thPaidBy: "Kisne Pay Kiya",
    thItem: "Cheez / Detail",
    thAmount: "Amount",
    thAction: "Action",
    noExpenses: "Abhi tak koi kharcha add nahi hua hai.",
    deleteBtn: "Delete",
    secSummary: "4. Har Dost Ka Total Paid & Hisab",
    thFriend: "Dost",
    thTotalPaid: "Total Paid",
    thShare: "Hissa",
    thStatus: "Status",
    evenBadge: "Barabar (₹0)",
    getBadge: (amt) => `Wapas Milega: +₹${amt}`,
    payBadge: (amt) => `Dena Hai: ₹${amt}`,
    secTransfers: "5. Final Direct Transfer",
    noTransfers: "Sabka hisab barabar hai.",
    transferText: (from, to) => `<b>${from}</b> → <b>${to}</b> ko dega`,
    secShare: "6. Summary Share Karein",
    copyBtn: "Copy Summary",
    codeCopied: (c) => `Group Code ${c} aur link copy ho gaya! Doston ko bhejein.`,
    summaryCopied: "Hisab summary copy ho gayi!",
    fillFields: "Event ka naam aur apna naam dono dalein.",
    fillJoin: "Group Code aur apna naam dono dalein.",
    codeNotFound: "Yeh Group Code nahi mila. Pehle room banayein ya shared link kholein.",
    invalidExpense: "Sahi item naam aur 0 se bada amount dalein.",
    waTitle: "Live Hisab Summary",
    waCode: "Group Code",
    waTotal: "Total Kharcha",
    waPerHead: "Per Person Hissa",
    waPaidHeader: "Kisne Kitna Pay Kiya:",
    waSettleHeader: "Final Transfer:",
    waNone: "Hisab barabar hai."
  },

  hi: {
    appSubtitle: "जनरल ग्रुप कोड से सभी दोस्त जुड़ें और अपना खर्च जोड़ें",
    leaveRoom: "रूम बदलें / बाहर जाएं",
    createTitle: "नया ट्रिप / पार्टी रूम बनाएं",
    lblEventName: "ट्रिप या इवेंट का नाम",
    createEventPh: "जैसे उदयपुर ट्रिप / डिनर पार्टी",
    lblCreatorName: "आपका नाम",
    yourNamePh: "अपना नाम लिखें",
    btnCreateRoom: "जनरल ग्रुप कोड बनाएं और प्रवेश करें",
    joinTitle: "ग्रुप कोड से रूम में जुड़ें",
    lblRoomCode: "जनरल ग्रुप कोड",
    lblJoinName: "आपका नाम",
    btnJoinRoom: "रूम जॉइन करें और लाइव स्थिति देखें",
    lblActiveEvent: "सक्रिय ग्रुप इवेंट",
    loggedInAs: (u) => `लॉगिन: ${u}`,
    copyCodeBtn: "कोड और लिंक कॉपी करें",
    lblTotalSpend: "पूरी ट्रिप / पार्टी का कुल खर्च",
    lblTotalFriends: "जुड़े हुए दोस्त",
    lblPerHead: "प्रति व्यक्ति बराबर हिस्सा",
    secMembers: "1. इस रूम में जुड़े दोस्त",
    quickAddPh: "किसी अन्य दोस्त का नाम जोड़ें (वैकल्पिक)",
    btnQuickAdd: "+ जोड़ें",
    secAddExpense: "2. अपना खर्च जोड़ें",
    paidByOption: (name) => `${name} ने चुकाया`,
    expensePh: "विवरण (होटल, पेट्रोल, खाना)",
    amountPh: "राशि (₹)",
    addExpense: "+ जोड़ें",
    secHistory: "3. लाइव खर्च सूची",
    thPaidBy: "किसने चुकाया",
    thItem: "विवरण",
    thAmount: "राशि",
    thAction: "कार्रवाई",
    noExpenses: "अभी तक कोई खर्च नहीं जोड़ा गया है।",
    deleteBtn: "हटाएं",
    secSummary: "4. कुल भुगतान और हिसाब",
    thFriend: "दोस्त",
    thTotalPaid: "कुल चुकाया",
    thShare: "हिस्सा",
    thStatus: "स्थिति",
    evenBadge: "बराबर (₹0)",
    getBadge: (amt) => `वापस मिलेगा: +₹${amt}`,
    payBadge: (amt) => `देना है: ₹${amt}`,
    secTransfers: "5. अंतिम भुगतान",
    noTransfers: "सभी हिसाब बराबर हैं।",
    transferText: (from, to) => `<b>${from}</b> → <b>${to}</b> को देगा`,
    secShare: "6. सारांश साझा करें",
    copyBtn: "सारांश कॉपी करें",
    codeCopied: (c) => `ग्रुप कोड ${c} और लिंक कॉपी हो गया!`,
    summaryCopied: "सारांश कॉपी हो गया!",
    fillFields: "इवेंट का नाम और अपना नाम दोनों दर्ज करें।",
    fillJoin: "ग्रुप कोड और अपना नाम दोनों दर्ज करें।",
    codeNotFound: "यह ग्रुप कोड नहीं मिला। पहले नया रूम बनाएं।",
    invalidExpense: "सही विवरण और 0 से बड़ी राशि दर्ज करें।",
    waTitle: "लाइव हिसाब सारांश",
    waCode: "ग्रुप कोड",
    waTotal: "कुल खर्च",
    waPerHead: "प्रति व्यक्ति हिस्सा",
    waPaidHeader: "किसने कितना चुकाया:",
    waSettleHeader: "अंतिम भुगतान:",
    waNone: "हिसाब बराबर है।"
  }
};

let currentLang = "en";
let activeCode = null;
let currentUser = null;

function t() {
  return I18N[currentLang];
}

function changeLanguage() {
  currentLang = document.getElementById("langSelect").value;
  applyStaticTexts();
  if (activeCode) renderRoom();
}

function applyStaticTexts() {
  const tr = t();

  document.getElementById("appSubtitle").innerText = tr.appSubtitle;
  document.getElementById("leaveRoomBtn").innerText = tr.leaveRoom;
  document.getElementById("createTitle").innerText = tr.createTitle;
  document.getElementById("lblEventName").innerText = tr.lblEventName;
  document.getElementById("createEventName").placeholder = tr.createEventPh;
  document.getElementById("lblCreatorName").innerText = tr.lblCreatorName;
  document.getElementById("createUserName").placeholder = tr.yourNamePh;
  document.getElementById("btnCreateRoom").innerText = tr.btnCreateRoom;
  document.getElementById("joinTitle").innerText = tr.joinTitle;
  document.getElementById("lblRoomCode").innerText = tr.lblRoomCode;
  document.getElementById("lblJoinName").innerText = tr.lblJoinName;
  document.getElementById("joinUserName").placeholder = tr.yourNamePh;
  document.getElementById("btnJoinRoom").innerText = tr.btnJoinRoom;
  document.getElementById("lblActiveEvent").innerText = tr.lblActiveEvent;
  document.getElementById("copyCodeBtn").innerText = tr.copyCodeBtn;
  document.getElementById("lblTotalSpend").innerText = tr.lblTotalSpend;
  document.getElementById("lblTotalFriends").innerText = tr.lblTotalFriends;
  document.getElementById("lblPerHead").innerText = tr.lblPerHead;
  document.getElementById("secMembers").innerText = tr.secMembers;
  document.getElementById("quickAddFriend").placeholder = tr.quickAddPh;
  document.getElementById("btnQuickAdd").innerText = tr.btnQuickAdd;
  document.getElementById("secAddExpense").innerText = tr.secAddExpense;
  document.getElementById("expenseTitle").placeholder = tr.expensePh;
  document.getElementById("expenseAmount").placeholder = tr.amountPh;
  document.getElementById("addExpenseBtn").innerText = tr.addExpense;
  document.getElementById("secHistory").innerText = tr.secHistory;
  document.getElementById("thPaidBy").innerText = tr.thPaidBy;
  document.getElementById("thItem").innerText = tr.thItem;
  document.getElementById("thAmount").innerText = tr.thAmount;
  document.getElementById("thAction").innerText = tr.thAction;
  document.getElementById("secSummary").innerText = tr.secSummary;
  document.getElementById("thFriend").innerText = tr.thFriend;
  document.getElementById("thTotalPaid").innerText = tr.thTotalPaid;
  document.getElementById("thShare").innerText = tr.thShare;
  document.getElementById("thStatus").innerText = tr.thStatus;
  document.getElementById("secTransfers").innerText = tr.secTransfers;
  document.getElementById("secShare").innerText = tr.secShare;
  document.getElementById("copyBtn").innerText = tr.copyBtn;
}

function getRoomData(code) {
  const raw = localStorage.getItem("splitfair_room_" + code);
  return raw ? JSON.parse(raw) : null;
}

function saveRoomData(code, data) {
  localStorage.setItem("splitfair_room_" + code, JSON.stringify(data));
}

function generateGroupCode(eventName) {
  const prefix = (eventName.replace(/[^a-zA-Z]/g, "").slice(0, 4) || "TRIP").toUpperCase();
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${num}`;
}

function createRoom() {
  const eventName = document.getElementById("createEventName").value.trim();
  const userName = document.getElementById("createUserName").value.trim();

  if (!eventName || !userName) {
    alert(t().fillFields);
    return;
  }

  const code = generateGroupCode(eventName);

  const roomData = {
    code,
    eventName,
    members: [userName],
    expenses: []
  };

  saveRoomData(code, roomData);
  enterRoom(code, userName);
}

function joinRoom() {
  const code = document.getElementById("joinCodeInput").value.trim().toUpperCase();
  const userName = document.getElementById("joinUserName").value.trim();

  if (!code || !userName) {
    alert(t().fillJoin);
    return;
  }

  const roomData = getRoomData(code);

  if (!roomData) {
    alert(t().codeNotFound);
    return;
  }

  if (!roomData.members.includes(userName)) {
    roomData.members.push(userName);
    saveRoomData(code, roomData);
  }

  enterRoom(code, userName);
}

function enterRoom(code, userName) {
  activeCode = code;
  currentUser = userName;

  sessionStorage.setItem("sf_active_code", code);
  sessionStorage.setItem("sf_active_user", userName);

  document.getElementById("lobbyView").classList.add("hidden");
  document.getElementById("roomView").classList.remove("hidden");
  document.getElementById("leaveRoomBtn").classList.remove("hidden");

  renderRoom();
}

function leaveRoom() {
  activeCode = null;
  currentUser = null;

  sessionStorage.removeItem("sf_active_code");
  sessionStorage.removeItem("sf_active_user");

  document.getElementById("roomView").classList.add("hidden");
  document.getElementById("leaveRoomBtn").classList.add("hidden");
  document.getElementById("lobbyView").classList.remove("hidden");
}

function addManualFriend() {
  const inp = document.getElementById("quickAddFriend");
  const name = inp.value.trim();

  if (!name || !activeCode) return;

  const data = getRoomData(activeCode);

  if (!data.members.includes(name)) {
    data.members.push(name);
    saveRoomData(activeCode, data);
  }

  inp.value = "";
  renderRoom();
}

function addExpense() {
  const data = getRoomData(activeCode);
  const payer = document.getElementById("payerSelect").value;
  const title = document.getElementById("expenseTitle").value.trim();
  const amount = parseFloat(document.getElementById("expenseAmount").value);

  if (!title || isNaN(amount) || amount <= 0) {
    alert(t().invalidExpense);
    return;
  }

  data.expenses.push({ id: Date.now(), payer, title, amount });

  saveRoomData(activeCode, data);

  document.getElementById("expenseTitle").value = "";
  document.getElementById("expenseAmount").value = "";

  renderRoom();
}

function deleteExpense(id) {
  const data = getRoomData(activeCode);
  data.expenses = data.expenses.filter(e => e.id !== id);
  saveRoomData(activeCode, data);
  renderRoom();
}

function copyRoomInvite() {
  const data = getRoomData(activeCode);
  const url = `${window.location.href.split("?")[0]}?code=${activeCode}`;

  const msg = `Join "${data.eventName}" on SplitFair!\nGeneral Group Code: ${activeCode}\nLink: ${url}`;

  navigator.clipboard.writeText(msg);
  alert(t().codeCopied(activeCode));
}

function copyReceipt() {
  navigator.clipboard.writeText(document.getElementById("waPreview").innerText);
  alert(t().summaryCopied);
}

function renderRoom() {
  if (!activeCode) return;

  const data = getRoomData(activeCode);
  if (!data) {
    leaveRoom();
    return;
  }

  const tr = t();

  document.getElementById("displayEventName").innerText = data.eventName;
  document.getElementById("displayRoomCode").innerText = data.code;
  document.getElementById("loggedInBadge").innerText = tr.loggedInAs(currentUser);

  // Members chips
  document.getElementById("friendChips").innerHTML = data.members.map(m =>
    `<div class="chip ${m === currentUser ? 'me' : ''}">${m}${m === currentUser ? ' (You)' : ''}</div>`
  ).join("");

  // Payer dropdown
  const sel = document.getElementById("payerSelect");
  const prev = sel.value;

  sel.innerHTML = data.members.map(m =>
    `<option value="${m}">${tr.paidByOption(m)}</option>`
  ).join("");

  if (data.members.includes(prev)) sel.value = prev;
  else if (data.members.includes(currentUser)) sel.value = currentUser;

  // Calculations
  let totalTrip = 0;
  let paidByFriend = {};

  data.members.forEach(m => paidByFriend[m] = 0);

  data.expenses.forEach(e => {
    totalTrip += e.amount;
    if (paidByFriend[e.payer] !== undefined) {
      paidByFriend[e.payer] += e.amount;
    }
  });

  const perHead = data.members.length > 0
    ? totalTrip / data.members.length
    : 0;

  document.getElementById("grandTotal").innerText = `₹${totalTrip.toFixed(2)}`;
  document.getElementById("totalFriends").innerText = data.members.length;
  document.getElementById("perHeadShare").innerText = `₹${perHead.toFixed(2)}`;

  // Expense Table
  const expBody = document.getElementById("expenseTableBody");

  expBody.innerHTML = data.expenses.length
    ? data.expenses.map(e => `
        <tr>
          <td><b>${e.payer}</b></td>
          <td>${e.title}</td>
          <td><b>₹${e.amount.toFixed(2)}</b></td>
          <td><button class="btn-sm" style="background:#fee2e2;color:#dc2626;" onclick="deleteExpense(${e.id})">${tr.deleteBtn}</button></td>
        </tr>
      `).join("")
    : `<tr><td colspan="4" class="empty-note">${tr.noExpenses}</td></tr>`;

  // Member summary
  let debtors = [];
  let creditors = [];

  document.getElementById("memberSummaryBody").innerHTML = data.members.map(m => {
    const paid = paidByFriend[m] || 0;
    const diff = +(paid - perHead).toFixed(2);

    let badge = `<span class="badge-ok">${tr.evenBadge}</span>`;

    if (diff > 0.01) {
      badge = `<span class="badge-get">${tr.getBadge(diff.toFixed(2))}</span>`;
      creditors.push({ name: m, amount: diff });
    } else if (diff < -0.01) {
      badge = `<span class="badge-pay">${tr.payBadge(Math.abs(diff).toFixed(2))}</span>`;
      debtors.push({ name: m, amount: Math.abs(diff) });
    }

    return `
      <tr>
        <td><b>${m}</b></td>
        <td>₹${paid.toFixed(2)}</td>
        <td>₹${perHead.toFixed(2)}</td>
        <td>${badge}</td>
      </tr>
    `;
  }).join("");

  // Minimum Direct Transfers
  let transfers = [];
  let i = 0, j = 0;

  while (i < debtors.length && j < creditors.length) {
    const amt = Math.min(debtors[i].amount, creditors[j].amount);

    transfers.push({
      from: debtors[i].name,
      to: creditors[j].name,
      amount: amt
    });

    debtors[i].amount -= amt;
    creditors[j].amount -= amt;

    if (debtors[i].amount < 0.01) i++;
    if (creditors[j].amount < 0.01) j++;
  }

  const transDiv = document.getElementById("transferList");

  transDiv.innerHTML = transfers.length
    ? transfers.map(item => `
        <div class="settle-item">
          <span>${tr.transferText(item.from, item.to)}</span>
          <span style="font-weight:800;color:var(--primary-dark);font-size:1.05rem;">₹${item.amount.toFixed(2)}</span>
        </div>
      `).join("")
    : `<div class="empty-note">${tr.noTransfers}</div>`;

  // Shareable Summary
  let wa = `*${data.eventName} — ${tr.waTitle}*\n`;
  wa += `${tr.waCode}: ${data.code}\n`;
  wa += `${tr.waTotal}: ₹${totalTrip.toFixed(2)}\n`;
  wa += `${tr.waPerHead} (${data.members.length}): ₹${perHead.toFixed(2)}\n\n`;
  wa += `${tr.waPaidHeader}\n`;

  data.members.forEach(m => {
    wa += `- ${m}: ₹${(paidByFriend[m] || 0).toFixed(2)}\n`;
  });

  wa += `\n${tr.waSettleHeader}\n`;

  if (transfers.length) {
    transfers.forEach(item => {
      wa += `- ${item.from} -> ${item.to}: ₹${item.amount.toFixed(2)}\n`;
    });
  } else {
    wa += `${tr.waNone}\n`;
  }

  document.getElementById("waPreview").innerText = wa;
}

// Real-time multi-tab sync listener
window.addEventListener("storage", (e) => {
  if (activeCode && e.key === "splitfair_room_" + activeCode) {
    renderRoom();
  }
});

// Auto-fill code from URL and restore session
window.addEventListener("DOMContentLoaded", () => {
  applyStaticTexts();

  const params = new URLSearchParams(window.location.search);
  const urlCode = params.get("code");

  if (urlCode) {
    document.getElementById("joinCodeInput").value = urlCode.toUpperCase();
  }

  const savedCode = sessionStorage.getItem("sf_active_code");
  const savedUser = sessionStorage.getItem("sf_active_user");

  if (savedCode && savedUser && getRoomData(savedCode)) {
    enterRoom(savedCode, savedUser);
  }
});

// Show Create Room screen
function showCreateForm() {
  document.getElementById("startView").classList.add("hidden");
  document.getElementById("lobbyView").classList.remove("hidden");
  document.getElementById("createForm").classList.remove("hidden");
  document.getElementById("joinForm").classList.add("hidden");
}

// Show Join Room screen
function showJoinForm() {
  document.getElementById("startView").classList.add("hidden");
  document.getElementById("lobbyView").classList.remove("hidden");
  document.getElementById("joinForm").classList.remove("hidden");
  document.getElementById("createForm").classList.add("hidden");
}

// Back to starting screen
function backToStart() {
  document.getElementById("lobbyView").classList.add("hidden");
  document.getElementById("createForm").classList.add("hidden");
  document.getElementById("joinForm").classList.add("hidden");
  document.getElementById("startView").classList.remove("hidden");
}

// Make functions accessible to HTML onclick attributes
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
