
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

  function t() { return I18N[currentLang]; }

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
