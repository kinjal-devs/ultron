const robo = document.getElementById("ultronOrb");
const menuButton = document.getElementById("menuButton");
const menuPanel = document.getElementById("menuPanel");
const menuOverlay = document.getElementById("menuOverlay");
const closeMenu = document.getElementById("closeMenu");
const openDashboard = document.getElementById("openDashboard");
const openSmartChat = document.getElementById("openSmartChat");
const dashboardChat = document.getElementById("dashboardChat");
const dashboardVoice = document.getElementById("dashboardVoice");
const openVoice = document.getElementById("openVoice");
const roboScreen = document.querySelector(".home");
const dashboardScreen = document.getElementById("dashboardScreen");
const smartChatScreen = document.getElementById("smartChatScreen");
const voiceScreen = document.getElementById("voiceScreen");
const memoryScreen = document.getElementById("memoryScreen");
const openMemory = document.getElementById("openMemory");
const historyScreen = document.getElementById("historyScreen");
const knowledgeScreen = document.getElementById("knowledgeScreen");
const tasksScreen = document.getElementById("tasksScreen");
const automationsScreen = document.getElementById("automationsScreen");
const connectedServicesScreen = document.getElementById("connectedServicesScreen");
const deviceStatusScreen = document.getElementById("deviceStatusScreen");
const aboutScreen = document.getElementById("aboutScreen");

function closeMenuPanel() {
  menuPanel?.classList.remove("open");
  menuOverlay?.classList.remove("open");
}
function openMenu() {
  menuPanel?.classList.add("open");
  menuOverlay?.classList.add("open");
}
function showScreen(screen) {
  if (!screen) return;
  if (roboScreen) roboScreen.hidden = screen !== roboScreen;
  if (dashboardScreen) dashboardScreen.hidden = screen !== dashboardScreen;
  if (smartChatScreen) smartChatScreen.hidden = screen !== smartChatScreen;
  if (voiceScreen) voiceScreen.hidden = screen !== voiceScreen;
  if (memoryScreen) memoryScreen.hidden = screen !== memoryScreen;
  if (historyScreen) historyScreen.hidden = screen !== historyScreen;
  if (knowledgeScreen) knowledgeScreen.hidden = screen !== knowledgeScreen;
  if (tasksScreen) tasksScreen.hidden = screen !== tasksScreen;
  if (automationsScreen) automationsScreen.hidden = screen !== automationsScreen;
  if (connectedServicesScreen) connectedServicesScreen.hidden = screen !== connectedServicesScreen;
  if (deviceStatusScreen) deviceStatusScreen.hidden = screen !== deviceStatusScreen;
  if (aboutScreen) aboutScreen.hidden = screen !== aboutScreen;
  closeMenuPanel();

  // Keep the shared mobile navigation in sync with the active workspace.
  const mobileNav = document.querySelector(".mobile-nav");
  if (mobileNav) {
    mobileNav.hidden = screen === roboScreen;
    const primaryDestination = new Map([
      [dashboardScreen, "dashboard"],
      [smartChatScreen, "smartChat"],
      [memoryScreen, "memory"],
      [tasksScreen, "tasks"]
    ]).get(screen);
    mobileNav.querySelectorAll("[data-ultron-screen]").forEach(button => {
      const active = button.dataset.ultronScreen === primaryDestination;
      button.classList.toggle("active", active);
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    const navToggle = document.getElementById("mobileMoreButton");
    const navItems = document.getElementById("mobileNavItems");
    navToggle?.classList.toggle("active", !primaryDestination);
    if (navToggle) navToggle.setAttribute("aria-expanded", "false");
    if (navItems) {
      navItems.classList.remove("open");
      navItems.setAttribute("aria-hidden", "true");
    }
  }
  document.body.classList.toggle("in-workspace", screen !== roboScreen);
}
menuButton?.addEventListener("click", openMenu);
closeMenu?.addEventListener("click", closeMenuPanel);
menuOverlay?.addEventListener("click", closeMenuPanel);
openDashboard?.addEventListener("click", () => showScreen(dashboardScreen));
openSmartChat?.addEventListener("click", () => { showScreen(smartChatScreen); renderCurrentConversation(); });
dashboardChat?.addEventListener("click", () => { showScreen(smartChatScreen); renderCurrentConversation(); });
document.getElementById("chatBack")?.addEventListener("click", () => showScreen(dashboardScreen));
document.addEventListener("keydown", event => {
  if (event.key === "Escape") { closeMenuPanel(); closeHistoryPanel(); }
});

// Robo interactions are retained.
document.addEventListener("pointermove", event => {
  if (!robo) return;
  const rect = robo.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width;
  const y = (event.clientY - rect.top) / rect.height;
  robo.style.setProperty("--look-x", `${(x - 0.5) * 7}px`);
  robo.style.setProperty("--look-y", `${(y - 0.5) * 7}px`);
});
function blink() {
  if (!robo) return;
  robo.classList.add("is-blinking");
  setTimeout(() => robo.classList.remove("is-blinking"), 150);
}
if (robo) {
  setInterval(blink, 3500);
  robo.addEventListener("click", () => {
    robo.classList.add("is-tapped");
    setTimeout(() => robo.classList.remove("is-tapped"), 620);
  });
}

// Dashboard shortcuts and compact mobile navigation.
const mobileMoreButton = document.getElementById("mobileMoreButton");
const mobileNavItems = document.getElementById("mobileNavItems");
mobileMoreButton?.addEventListener("click", () => {
  const expanded = mobileNavItems?.classList.toggle("open") || false;
  mobileMoreButton.setAttribute("aria-expanded", String(expanded));
  mobileNavItems?.setAttribute("aria-hidden", String(!expanded));
});
const mobileNavTargets = {
  robo: null, dashboard: openDashboard, smartChat: openSmartChat, voice: openVoice,
  memory: openMemory, history: document.getElementById("openHistory"),
  knowledge: document.getElementById("openKnowledge"), tasks: document.getElementById("openTasks"),
  automations: document.getElementById("openAutomations"),
  connectedServices: document.getElementById("openConnectedServices"),
  deviceStatus: document.getElementById("openDeviceStatus"), about: document.getElementById("openAbout")
};
mobileNavItems?.querySelectorAll("[data-ultron-screen]").forEach(button => {
  button.addEventListener("click", () => {
    const destination = button.dataset.ultronScreen;
    if (destination === "robo") showScreen(roboScreen);
    else mobileNavTargets[destination]?.click();
  });
});
document.addEventListener("click", event => {
  const control = event.target.closest("[data-ultron-screen]");
  if (!control) return;
  const destinations = {
    robo: roboScreen,
    dashboard: dashboardScreen,
    smartChat: smartChatScreen,
    memory: memoryScreen,
    history: historyScreen,
    knowledge: knowledgeScreen,
    tasks: tasksScreen,
    automations: automationsScreen,
    connectedServices: connectedServicesScreen,
    voice: voiceScreen,
    deviceStatus: deviceStatusScreen,
    about: aboutScreen
  };
  const destination = destinations[control.dataset.ultronScreen];
  if (!destination) return;
  showScreen(destination);
  if (destination === smartChatScreen) renderCurrentConversation();
});

// Dashboard activity history
const historyList = document.getElementById("historyList");
const clearHistoryButton = document.getElementById("clearHistory");
function getUltronHistory() {
  try { return JSON.parse(localStorage.getItem("ultronHistory") || "[]"); }
  catch { return []; }
}
function saveUltronActivity(title, type, details = {}) {
  const history = getUltronHistory();
  history.unshift({ title, type, time: new Date().toLocaleString(), timestamp: new Date().toISOString(), ...details });
  localStorage.setItem("ultronHistory", JSON.stringify(history.slice(0, 30)));
  renderUltronHistory();
}
function renderUltronHistory() {
  if (!historyList) return;
  historyList.replaceChildren();
  const history = getUltronHistory();
  if (!history.length) {
    const empty = document.createElement("p");
    empty.className = "history-empty";
    empty.textContent = "No recent activity yet.";
    historyList.appendChild(empty);
    return;
  }
  const icons = { assistant: "✦", voice: "◉", image: "✧", chat: "✦" };
  history.forEach(item => {
    const entry = document.createElement("div");
    entry.className = "history-item";
    const icon = document.createElement("span");
    icon.className = "history-icon";
    icon.textContent = icons[item.type] || "•";
    const info = document.createElement("div");
    info.className = "history-info";
    const heading = document.createElement("h4");
    heading.textContent = item.title;
    const time = document.createElement("p");
    time.textContent = item.time;
    info.append(heading, time);
    entry.append(icon, info);
    historyList.appendChild(entry);
  });
}
document.querySelectorAll(".dashboard-card").forEach(card => {
  card.addEventListener("click", () => {
    const title = card.querySelector("h3")?.textContent.trim();
    if (!title || card.id === "dashboardChat") return;
    saveUltronActivity(title, title.toLowerCase());
  });
});
clearHistoryButton?.addEventListener("click", () => {
  localStorage.removeItem("ultronHistory");
  renderUltronHistory();
});
renderUltronHistory();

// Smart Chat: local conversation workspace. No fake AI responses.
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatThread = document.getElementById("chatThread");
const newChatButton = document.getElementById("newChat");
const chatTitle = document.getElementById("chatTitle");
const chatFiles = document.getElementById("chatFiles");
const attachFileButton = document.getElementById("attachFile");
const attachmentList = document.getElementById("attachmentList");
const historyPanel = document.getElementById("chatHistoryPanel");
const historyScrim = document.getElementById("chatHistoryScrim");
const conversationList = document.getElementById("conversationList");
const chatSearch = document.getElementById("chatSearch");
let pendingFiles = [];

function readConversations() {
  try {
    const value = JSON.parse(localStorage.getItem("ultronConversations") || "[]");
    return Array.isArray(value) ? value : [];
  } catch { return []; }
}
function writeConversations(items) {
  localStorage.setItem("ultronConversations", JSON.stringify(items));
}
let conversations = readConversations();
let activeConversationId = conversations[0]?.id || null;
function makeId() {
  return `chat-${Date.now()}-${Math.random().toString(36).slice(2,8)}`;
}
function createConversation() {
  const item = { id: makeId(), title: "New conversation", updatedAt: new Date().toISOString(), messages: [] };
  conversations.unshift(item);
  activeConversationId = item.id;
  writeConversations(conversations);
  renderCurrentConversation();
  renderConversationList();
}
function getActiveConversation() {
  return conversations.find(item => item.id === activeConversationId) || null;
}
function updateConversation(item) {
  item.updatedAt = new Date().toISOString();
  conversations = [item, ...conversations.filter(entry => entry.id !== item.id)]
    .sort((a,b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  writeConversations(conversations);
}
function closeHistoryPanel() {
  historyPanel?.classList.remove("open");
  historyScrim?.classList.remove("open");
  historyPanel?.setAttribute("aria-hidden", "true");
}
function openHistoryPanel() {
  renderConversationList();
  historyPanel?.classList.add("open");
  historyScrim?.classList.add("open");
  historyPanel?.setAttribute("aria-hidden", "false");
  chatSearch?.focus();
}
document.getElementById("openChatHistory")?.addEventListener("click", openHistoryPanel);
document.getElementById("closeChatHistory")?.addEventListener("click", closeHistoryPanel);
historyScrim?.addEventListener("click", closeHistoryPanel);
function renderConversationList() {
  if (!conversationList) return;
  conversationList.replaceChildren();
  const query = (chatSearch?.value || "").trim().toLowerCase();
  const filtered = conversations.filter(item =>
    item.title.toLowerCase().includes(query) ||
    item.messages.some(message => message.text.toLowerCase().includes(query))
  );
  if (!filtered.length) {
    const empty = document.createElement("p");
    empty.className = "conversation-empty";
    empty.textContent = conversations.length ? "No conversations match your search." : "Your conversations will appear here after you send a message.";
    conversationList.appendChild(empty);
    return;
  }
  filtered.forEach(item => {
    const row = document.createElement("div");
    row.className = "conversation-row" + (item.id === activeConversationId ? " active" : "");
    const open = document.createElement("button");
    open.className = "conversation-open";
    open.type = "button";
    const title = document.createElement("strong");
    title.textContent = item.title;
    const date = document.createElement("small");
    date.textContent = new Date(item.updatedAt).toLocaleString();
    open.append(title, date);
    open.addEventListener("click", () => {
      activeConversationId = item.id;
      renderCurrentConversation();
      renderConversationList();
      closeHistoryPanel();
    });
    const actions = document.createElement("div");
    actions.className = "conversation-actions";
    const rename = document.createElement("button");
    rename.type = "button"; rename.textContent = "✎"; rename.title = "Rename conversation";
    rename.addEventListener("click", () => {
      const next = window.prompt("Rename conversation", item.title);
      if (next && next.trim()) {
        item.title = next.trim().slice(0, 70);
        updateConversation(item);
        renderConversationList();
        renderCurrentConversation();
      }
    });
    const remove = document.createElement("button");
    remove.type = "button"; remove.textContent = "×"; remove.title = "Delete conversation";
    remove.addEventListener("click", () => {
      if (!window.confirm("Delete this conversation from this browser?")) return;
      conversations = conversations.filter(entry => entry.id !== item.id);
      if (activeConversationId === item.id) activeConversationId = conversations[0]?.id || null;
      writeConversations(conversations);
      renderConversationList();
      renderCurrentConversation();
    });
    actions.append(rename, remove);
    row.append(open, actions);
    conversationList.appendChild(row);
  });
}
chatSearch?.addEventListener("input", renderConversationList);

function renderCurrentConversation() {
  if (!chatThread) return;
  chatThread.replaceChildren();
  const item = getActiveConversation();
  if (chatTitle) {
    const label = item?.title || "Smart Chat";
    chatTitle.replaceChildren(document.createTextNode(label), Object.assign(document.createElement("span"), { textContent: "." }));
  }
  if (!item || !item.messages.length) {
    const empty = document.createElement("div");
    empty.className = "chat-empty";
    const heading = document.createElement("h2"); heading.textContent = "What’s on your mind?";
    const description = document.createElement("p");
    description.textContent = "Start a conversation below.";
    empty.append(heading, description);
    chatThread.appendChild(empty);
    return;
  }
  item.messages.forEach(message => {
    const article = document.createElement("article");
    article.className = message.role === "user" ? "message user-message" : "message assistant-message";
    const avatar = document.createElement("div"); avatar.className = "message-avatar"; avatar.textContent = message.role === "user" ? "YOU" : "U";
    const content = document.createElement("div"); content.className = "message-content";
    const paragraph = document.createElement("p"); paragraph.textContent = message.text;
    const time = document.createElement("span"); time.className = "message-time";
    time.textContent = new Date(message.createdAt).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"});
    content.append(paragraph);
    (message.files || []).forEach(fileName => {
      const file = document.createElement("div"); file.className = "message-attachment";
      file.textContent = "▧ " + fileName; content.appendChild(file);
    });
    content.append(time); article.append(avatar, content); chatThread.appendChild(article);
  });
  chatThread.scrollTop = chatThread.scrollHeight;
}
function renderPendingFiles() {
  if (!attachmentList) return;
  attachmentList.replaceChildren();
  pendingFiles.forEach((file, index) => {
    const chip = document.createElement("div"); chip.className = "attachment-chip";
    const name = document.createElement("span"); name.textContent = file.name;
    const remove = document.createElement("button"); remove.type = "button"; remove.textContent = "×"; remove.setAttribute("aria-label", "Remove " + file.name);
    remove.addEventListener("click", () => { pendingFiles.splice(index,1); renderPendingFiles(); });
    chip.append(name, remove); attachmentList.appendChild(chip);
  });
}
attachFileButton?.addEventListener("click", () => chatFiles?.click());
chatFiles?.addEventListener("change", () => {
  pendingFiles = [...pendingFiles, ...Array.from(chatFiles.files || [])];
  renderPendingFiles();
  chatFiles.value = "";
});
function sendMessage() {
  const text = chatInput?.value.trim() || "";
  if (!text && !pendingFiles.length) return;
  if (!getActiveConversation()) createConversation();
  const item = getActiveConversation();
  const files = pendingFiles.map(file => file.name);
  item.messages.push({ role:"user", text, files, createdAt:new Date().toISOString() });
  if (item.title === "New conversation") {
    const firstWords = text.trim().split(/\s+/).slice(0,7).join(" ");
    item.title = firstWords || files[0] || "New conversation";
  }
  updateConversation(item);
  if (chatInput) chatInput.value = "";
  pendingFiles = [];
  renderPendingFiles();
  renderCurrentConversation();
  renderConversationList();
  saveUltronActivity("Smart Chat: " + item.title, "chat", { conversationId: item.id });
}
chatForm?.addEventListener("submit", event => { event.preventDefault(); sendMessage(); });
chatInput?.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); chatForm?.requestSubmit(); }
});
chatInput?.addEventListener("input", () => {
  chatInput.style.height = "auto";
  chatInput.style.height = Math.min(chatInput.scrollHeight, 140) + "px";
});
newChatButton?.addEventListener("click", createConversation);
renderCurrentConversation();
renderConversationList();

/* Voice Interface — browser speech recognition only; no simulated AI replies. */
const voiceStart = document.getElementById("voiceStart");
const voiceStatus = document.getElementById("voiceStatus");
const voicePrompt = document.getElementById("voicePrompt");
const voiceTranscript = document.getElementById("voiceTranscript");
const voiceVisual = document.getElementById("voiceVisual");
const voiceScreenElement = document.getElementById("voiceScreen");
const roboGreeting = document.querySelector(".robo-title");
const roboSubtitle = document.querySelector(".robo-subtitle");
const defaultRoboGreeting = roboGreeting?.textContent || "Hi, I am Robo";
const defaultRoboSubtitle = roboSubtitle?.textContent || "your personal assistant";
const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
let voiceRecognition = null;
let voiceText = "";
let voiceListening = false;

function updateRoboGreeting(transcript, listening = false) {
  if (!roboGreeting) return;
  const spokenText = (transcript || "").trim();
  roboGreeting.textContent = spokenText || (listening ? "Listening…" : defaultRoboGreeting);
  if (roboSubtitle) {
    roboSubtitle.hidden = Boolean(spokenText) || listening;
    if (!spokenText && !listening) roboSubtitle.textContent = defaultRoboSubtitle;
  }
}
function openVoiceScreen() {
  showScreen(voiceScreen);
  voiceTranscript.textContent = voiceText || "Your recognized speech will appear here.";
}
openVoice?.addEventListener("click", openVoiceScreen);
dashboardVoice?.addEventListener("click", openVoiceScreen);
document.getElementById("voiceBack")?.addEventListener("click", () => showScreen(dashboardScreen));
if (!SpeechRecognitionAPI) {
  voiceStart.disabled = true;
  voicePrompt.textContent = "Speech recognition is not supported in this browser.";
  voiceStatus.textContent = "UNAVAILABLE";
  document.getElementById("voiceSupportNote").textContent = "Try a supported browser such as a recent version of Chrome.";
}
function stopVoiceRecognition() {
  if (voiceRecognition && voiceListening) voiceRecognition.stop();
}
voiceStart?.addEventListener("click", () => {
  if (!SpeechRecognitionAPI) return;
  if (voiceListening) { stopVoiceRecognition(); return; }
  voiceRecognition = new SpeechRecognitionAPI();
  voiceRecognition.continuous = true;
  voiceRecognition.interimResults = true;
  voiceRecognition.lang = navigator.language || "en-IN";
  voiceRecognition.onstart = () => {
    voiceListening = true;
    updateRoboGreeting("", true);
    voiceScreenElement.classList.add("is-listening");
    voiceStart.innerHTML = "<span>■</span> Stop listening";
    voiceStatus.textContent = "LISTENING";
    voicePrompt.textContent = "Listening for your voice…";
  };
  voiceRecognition.onresult = event => {
    let interim = "";
    let finalText = voiceText;
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const phrase = event.results[i][0].transcript;
      if (event.results[i].isFinal) finalText += (finalText ? " " : "") + phrase.trim();
      else interim += phrase;
    }
    voiceText = finalText.trim();
    const liveTranscript = [voiceText, interim].filter(Boolean).join(" ");
    voiceTranscript.textContent = liveTranscript;
    updateRoboGreeting(liveTranscript, voiceListening);
    if (voiceText) saveUltronActivity("Voice transcription", "voice");
  };
  voiceRecognition.onerror = event => {
    voicePrompt.textContent = event.error === "not-allowed" ? "Microphone permission was not granted." : "Voice capture stopped: " + event.error;
    voiceStatus.textContent = "CAPTURE ERROR";
  };
  voiceRecognition.onend = () => {
    voiceListening = false;
    updateRoboGreeting(voiceText);
    voiceScreenElement.classList.remove("is-listening");
    voiceStart.innerHTML = "<span>◉</span> Start listening";
    if (voiceStatus.textContent === "LISTENING") voiceStatus.textContent = "STANDBY";
    if (voicePrompt.textContent === "Listening for your voice…") voicePrompt.textContent = "Capture paused. Start again whenever you're ready.";
  };
  try { voiceRecognition.start(); }
  catch (error) { voicePrompt.textContent = "Unable to start microphone capture. Please try again."; }
});
document.getElementById("voiceClear")?.addEventListener("click", () => {
  voiceText = "";
  voiceTranscript.textContent = "Your recognized speech will appear here.";
  updateRoboGreeting("");
});
document.getElementById("voiceCopy")?.addEventListener("click", async () => {
  if (!voiceText) { voicePrompt.textContent = "There is no transcript to copy yet."; return; }
  try {
    await navigator.clipboard.writeText(voiceText);
    voicePrompt.textContent = "Transcript copied.";
  } catch { voicePrompt.textContent = "Clipboard access is unavailable in this browser."; }
});

/* Memory Core — explicit user-saved entries stored in this browser only. */
const memoryForm = document.getElementById("memoryForm");
const memoryTitleInput = document.getElementById("memoryTitle");
const memoryBodyInput = document.getElementById("memoryBody");
const memoryList = document.getElementById("memoryList");
const memorySearch = document.getElementById("memorySearch");
const memoryFormStatus = document.getElementById("memoryFormStatus");
let memoryEntries = [];
let editingMemoryId = null;
let memoryFilter = "all";
try { const storedMemories = JSON.parse(localStorage.getItem("ultronMemories") || "[]"); memoryEntries = Array.isArray(storedMemories) ? storedMemories : []; } catch { memoryEntries = []; }
function saveMemoryEntries() { localStorage.setItem("ultronMemories", JSON.stringify(memoryEntries)); }
function renderMemories() {
  if (!memoryList) return;
  const query = (memorySearch?.value || "").trim().toLowerCase();
  const visible = memoryEntries.filter(entry => (memoryFilter === "all" || entry.pinned) && (entry.title.toLowerCase().includes(query) || entry.body.toLowerCase().includes(query)));
  memoryList.replaceChildren();
  document.getElementById("memoryCount").textContent = String(memoryEntries.length);
  document.getElementById("pinnedCount").textContent = String(memoryEntries.filter(entry => entry.pinned).length);
  document.getElementById("memoryLibraryCount").textContent = memoryEntries.length + " ENTRIES";
  if (!visible.length) { const empty = document.createElement("div"); empty.className = "memory-empty"; empty.textContent = memoryEntries.length ? "No saved memories match this view." : "Your archive is empty. Save your first memory above."; memoryList.appendChild(empty); return; }
  visible.forEach(entry => {
    const card = document.createElement("article"); card.className = "memory-entry";
    const top = document.createElement("div"); top.className = "memory-entry-top";
    const title = document.createElement("h3"); title.textContent = (entry.pinned ? "⌖  " : "") + entry.title;
    const actions = document.createElement("div"); actions.className = "memory-entry-actions";
    const pin = document.createElement("button"); pin.type = "button"; pin.className = entry.pinned ? "pinned" : ""; pin.textContent = entry.pinned ? "Unpin" : "Pin"; pin.addEventListener("click", () => { entry.pinned = !entry.pinned; saveMemoryEntries(); renderMemories(); });
    const edit = document.createElement("button"); edit.type = "button"; edit.textContent = "Edit"; edit.addEventListener("click", () => { editingMemoryId = entry.id; memoryTitleInput.value = entry.title; memoryBodyInput.value = entry.body; memoryFormStatus.textContent = "Editing selected memory."; document.getElementById("memorySave").textContent = "Save changes"; document.getElementById("cancelMemoryEdit").hidden = false; memoryTitleInput.focus(); window.scrollTo({top:0,behavior:"smooth"}); });
    const remove = document.createElement("button"); remove.type = "button"; remove.textContent = "Delete"; remove.addEventListener("click", () => { if (!window.confirm("Delete this saved memory?")) return; memoryEntries = memoryEntries.filter(item => item.id !== entry.id); saveMemoryEntries(); renderMemories(); });
    actions.append(pin, edit, remove); top.append(title, actions);
    const body = document.createElement("p"); body.textContent = entry.body;
    const date = document.createElement("time"); date.textContent = "SAVED " + new Date(entry.updatedAt).toLocaleString();
    card.append(top, body, date); memoryList.appendChild(card);
  });
}
function resetMemoryEditor() { editingMemoryId = null; memoryForm.reset(); document.getElementById("memorySave").textContent = "＋ Save memory"; document.getElementById("cancelMemoryEdit").hidden = true; memoryFormStatus.textContent = "Only information you enter here is saved."; }
memoryForm?.addEventListener("submit", event => { event.preventDefault(); const title = memoryTitleInput.value.trim(); const body = memoryBodyInput.value.trim(); if (!title || !body) return; if (editingMemoryId) { const entry = memoryEntries.find(item => item.id === editingMemoryId); if (entry) { entry.title = title; entry.body = body; entry.updatedAt = new Date().toISOString(); } } else { memoryEntries.unshift({id:"memory-" + Date.now() + "-" + Math.random().toString(36).slice(2,7),title,body,pinned:false,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()}); } saveMemoryEntries(); resetMemoryEditor(); renderMemories(); });
document.getElementById("cancelMemoryEdit")?.addEventListener("click", resetMemoryEditor);
memorySearch?.addEventListener("input", renderMemories);
document.querySelectorAll(".memory-filter").forEach(button => button.addEventListener("click", () => { memoryFilter = button.dataset.filter; document.querySelectorAll(".memory-filter").forEach(item => item.classList.toggle("active", item === button)); renderMemories(); }));
function openMemoryScreen() { showScreen(memoryScreen); renderMemories(); }
openMemory?.addEventListener("click", openMemoryScreen);
document.getElementById("memoryBack")?.addEventListener("click", () => showScreen(dashboardScreen));
renderMemories();

/* History page — combines recorded activity with real saved chat sessions. */
let activeHistoryFilter = "all";
function getHistoryTimestamp(item) {
  const value = item.timestamp || item.time || item.updatedAt || item.createdAt;
  const parsed = value ? new Date(value) : new Date(0);
  return Number.isNaN(parsed.getTime()) ? new Date(0) : parsed;
}
function historyDayLabel(date) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const difference = Math.round((today - day) / 86400000);
  if (difference === 0) return "TODAY";
  if (difference === 1) return "YESTERDAY";
  if (difference >= 2 && difference <= 6) return "THIS WEEK";
  return date.toLocaleDateString([], {day:"numeric",month:"long",year:"numeric"}).toUpperCase();
}
function buildHistoryItems() {
  const events = getUltronHistory().map((item, index) => ({...item, id:"event-" + index, source:"event", date:getHistoryTimestamp(item)}));
  const chats = conversations.map(item => ({
    id:"conversation-" + item.id, source:"conversation", type:"chat",
    title:item.title || "Saved conversation",
    description:(item.messages || []).length + " saved message" + ((item.messages || []).length === 1 ? "" : "s"),
    conversationId:item.id, date:getHistoryTimestamp(item)
  }));
  return [...events, ...chats].sort((a,b) => b.date - a.date);
}
function renderHistoryTimeline() {
  const target = document.getElementById("historyTimeline");
  if (!target) return;
  const all = buildHistoryItems();
  const query = (document.getElementById("historySearch")?.value || "").trim().toLowerCase();
  const filtered = all.filter(item => {
    const category = item.type === "chat" || item.source === "conversation" ? "chat" : item.type === "voice" ? "voice" : "other";
    return (activeHistoryFilter === "all" || activeHistoryFilter === category) &&
      [item.title, item.description || "", item.type || ""].join(" ").toLowerCase().includes(query);
  });
  document.getElementById("historyTotal").textContent = String(all.length);
  document.getElementById("historyChats").textContent = String(all.filter(item => item.type === "chat" || item.source === "conversation").length);
  document.getElementById("historyVoices").textContent = String(all.filter(item => item.type === "voice").length);
  target.replaceChildren();
  if (!filtered.length) {
    const empty = document.createElement("div");
    empty.className = "history-empty";
    empty.textContent = all.length ? "No activity matches this search or filter." : "No history yet. Your recorded ULTRON activity and saved chat sessions will appear here.";
    target.appendChild(empty);
    return;
  }
  const groups = new Map();
  filtered.forEach(item => {
    const label = historyDayLabel(item.date);
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push(item);
  });
  const icons = {chat:"✦",voice:"◉",image:"✧",task:"✓",knowledge:"⌘"};
  groups.forEach((items,label) => {
    const group = document.createElement("section");
    group.className = "history-day-group";
    const heading = document.createElement("h3");
    heading.className = "history-day-label";
    heading.textContent = label;
    group.appendChild(heading);
    items.forEach(item => {
      const event = document.createElement("article");
      event.className = "history-event";
      const icon = document.createElement("span");
      icon.className = "history-event-icon";
      icon.textContent = icons[item.type] || (item.source === "conversation" ? "✦" : "•");
      const main = document.createElement("div");
      main.className = "history-event-main";
      const title = document.createElement("h3");
      title.textContent = item.title || "ULTRON activity";
      const description = document.createElement("p");
      description.textContent = item.description || (item.type === "voice" ? "Voice transcription recorded" : item.type === "chat" ? "Chat activity recorded" : "Activity recorded in ULTRON");
      const time = document.createElement("time");
      time.textContent = item.date.getTime() ? item.date.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}) : "Time unavailable";
      main.append(title,description,time);
      event.append(icon,main);
      if (item.conversationId) {
        const open = document.createElement("button");
        open.type = "button";
        open.className = "history-event-open";
        open.textContent = "Open chat";
        open.addEventListener("click", () => {
          activeConversationId = item.conversationId;
          renderCurrentConversation();
          renderConversationList();
          showScreen(smartChatScreen);
        });
        event.appendChild(open);
      }
      group.appendChild(event);
    });
    target.appendChild(group);
  });
}
function openHistoryScreen() {
  showScreen(historyScreen);
  renderHistoryTimeline();
}
document.getElementById("openHistory")?.addEventListener("click", openHistoryScreen);
document.getElementById("historyBack")?.addEventListener("click", () => showScreen(dashboardScreen));
document.getElementById("historySearch")?.addEventListener("input", renderHistoryTimeline);
document.querySelectorAll("[data-history-filter]").forEach(button => button.addEventListener("click", () => {
  activeHistoryFilter = button.dataset.historyFilter;
  document.querySelectorAll("[data-history-filter]").forEach(item => item.classList.toggle("active", item === button));
  renderHistoryTimeline();
}));
document.getElementById("historyClear")?.addEventListener("click", () => {
  if (!window.confirm("Clear recorded activity? Saved Smart Chat conversations will remain available.")) return;
  localStorage.removeItem("ultronHistory");
  renderUltronHistory();
  renderHistoryTimeline();
});


/* Knowledge Core — entries explicitly added by the user, stored locally. */
const knowledgeForm = document.getElementById("knowledgeForm");
const knowledgeTitle = document.getElementById("knowledgeTitle");
const knowledgeCategory = document.getElementById("knowledgeCategory");
const knowledgeBody = document.getElementById("knowledgeBody");
const knowledgeList = document.getElementById("knowledgeList");
const knowledgeSearch = document.getElementById("knowledgeSearch");
let knowledgeEntries = [];
let knowledgeEditingId = null;
let knowledgeActiveFilter = "All";
try { const saved = JSON.parse(localStorage.getItem("ultronKnowledge") || "[]"); knowledgeEntries = Array.isArray(saved) ? saved : []; } catch { knowledgeEntries = []; }
function saveKnowledge() { localStorage.setItem("ultronKnowledge", JSON.stringify(knowledgeEntries)); }
function resetKnowledgeForm() { knowledgeEditingId = null; knowledgeForm.reset(); document.getElementById("knowledgeFormHeading").textContent = "Add knowledge"; document.querySelector(".knowledge-save").textContent = "＋ Save entry"; document.getElementById("knowledgeCancel").hidden = true; document.getElementById("knowledgeFormStatus").textContent = "Only entries you add are saved in this browser."; }
function renderKnowledge() {
 if (!knowledgeList) return;
 const query = (knowledgeSearch?.value || "").trim().toLowerCase();
 const categories = [...new Set(knowledgeEntries.map(entry => entry.category || "General"))].sort();
 const filters = document.getElementById("knowledgeCategoryFilters");
 filters.replaceChildren();
 ["All", ...categories].forEach(category => { const button = document.createElement("button"); button.type = "button"; button.textContent = category; button.dataset.knowledgeFilter = category; button.classList.toggle("active", knowledgeActiveFilter === category); button.addEventListener("click", () => { knowledgeActiveFilter = category; renderKnowledge(); }); filters.appendChild(button); });
 const visible = knowledgeEntries.filter(entry => (knowledgeActiveFilter === "All" || (entry.category || "General") === knowledgeActiveFilter) && [entry.title,entry.body,entry.category].join(" ").toLowerCase().includes(query));
 document.getElementById("knowledgeCount").textContent = String(knowledgeEntries.length);
 document.getElementById("knowledgeCategories").textContent = String(categories.length);
 document.getElementById("knowledgeLibraryCount").textContent = knowledgeEntries.length + " ENTRIES";
 knowledgeList.replaceChildren();
 if (!visible.length) { const empty = document.createElement("div"); empty.className = "knowledge-empty"; empty.textContent = knowledgeEntries.length ? "No entries match this search or category." : "Your knowledge archive is empty. Add your first entry above."; knowledgeList.appendChild(empty); return; }
 visible.sort((a,b) => new Date(b.updatedAt) - new Date(a.updatedAt)).forEach(entry => {
  const card = document.createElement("article"); card.className = "knowledge-entry";
  const top = document.createElement("div"); top.className = "knowledge-entry-top";
  const heading = document.createElement("div"); const title = document.createElement("h3"); title.textContent = entry.title; const category = document.createElement("span"); category.className = "knowledge-category-tag"; category.textContent = entry.category || "General"; heading.append(title,category);
  const actions = document.createElement("div"); actions.className = "knowledge-entry-actions";
  const edit = document.createElement("button"); edit.type = "button"; edit.textContent = "Edit"; edit.addEventListener("click", () => { knowledgeEditingId = entry.id; knowledgeTitle.value = entry.title; knowledgeCategory.value = entry.category || "General"; knowledgeBody.value = entry.body; document.getElementById("knowledgeFormHeading").textContent = "Edit knowledge"; document.querySelector(".knowledge-save").textContent = "Save changes"; document.getElementById("knowledgeCancel").hidden = false; document.getElementById("knowledgeFormStatus").textContent = "Editing selected entry."; knowledgeTitle.focus(); document.querySelector(".knowledge-editor").scrollIntoView({behavior:"smooth",block:"start"}); });
  const remove = document.createElement("button"); remove.type = "button"; remove.textContent = "Delete"; remove.addEventListener("click", () => { if (!confirm("Delete this knowledge entry?")) return; knowledgeEntries = knowledgeEntries.filter(item => item.id !== entry.id); saveKnowledge(); saveUltronActivity("Knowledge deleted: " + entry.title, "knowledge"); renderKnowledge(); });
  actions.append(edit,remove); top.append(heading,actions);
  const body = document.createElement("p"); body.textContent = entry.body;
  const date = document.createElement("time"); date.textContent = "UPDATED " + new Date(entry.updatedAt).toLocaleString();
  card.append(top,body,date); knowledgeList.appendChild(card);
 });
}
knowledgeForm?.addEventListener("submit", event => { event.preventDefault(); const title = knowledgeTitle.value.trim(); const body = knowledgeBody.value.trim(); if (!title || !body) return; const now = new Date().toISOString(); if (knowledgeEditingId) { const entry = knowledgeEntries.find(item => item.id === knowledgeEditingId); if (entry) Object.assign(entry,{title,body,category:knowledgeCategory.value,updatedAt:now}); } else knowledgeEntries.unshift({id:"knowledge-" + Date.now() + "-" + Math.random().toString(36).slice(2,7),title,body,category:knowledgeCategory.value,createdAt:now,updatedAt:now}); saveKnowledge(); saveUltronActivity((knowledgeEditingId ? "Knowledge updated: " : "Knowledge added: ") + title, "knowledge"); resetKnowledgeForm(); renderKnowledge(); });
document.getElementById("knowledgeCancel")?.addEventListener("click",resetKnowledgeForm);
knowledgeSearch?.addEventListener("input",renderKnowledge);
function openKnowledgeScreen() { showScreen(knowledgeScreen); renderKnowledge(); }
document.getElementById("openKnowledge")?.addEventListener("click",openKnowledgeScreen);
document.getElementById("knowledgeBack")?.addEventListener("click",() => showScreen(dashboardScreen));
renderKnowledge();

/* TASK COMMAND CENTER */
const taskForm = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");
let ultronTasks = [];
let editingTaskId = null;
let activeTaskFilter = "All";
try { const storedTasks = JSON.parse(localStorage.getItem("ultronTasks") || "[]"); ultronTasks = Array.isArray(storedTasks) ? storedTasks : []; } catch { ultronTasks = []; }
function persistTasks(){ localStorage.setItem("ultronTasks",JSON.stringify(ultronTasks)); }
function resetTaskForm(){ editingTaskId=null; taskForm.reset(); document.getElementById("taskFormTitle").textContent="Create a task"; document.querySelector(".task-submit").textContent="＋ Save task"; document.getElementById("taskCancel").hidden=true; document.getElementById("taskFormHint").textContent="Tasks are saved in this browser."; }
function renderTasks(){
 if(!taskList)return;
 const today=new Date(); today.setHours(0,0,0,0);
 const query=(document.getElementById("taskSearch").value||"").trim().toLowerCase();
 const filtered=ultronTasks.filter(task=>{
  const due=task.due?new Date(task.due+"T00:00:00"):null;
  const matches=activeTaskFilter==="All"||(activeTaskFilter==="Completed"?task.status==="Completed":activeTaskFilter==="Today"?!!due&&due.getTime()===today.getTime()&&task.status!=="Completed":activeTaskFilter==="Upcoming"?!!due&&due>today&&task.status!=="Completed":true);
  return matches&&[task.title,task.description,task.priority,task.status].join(" ").toLowerCase().includes(query);
 });
 const done=ultronTasks.filter(t=>t.status==="Completed").length;
 document.getElementById("tasksTotal").textContent=ultronTasks.length;
 document.getElementById("tasksActive").textContent=ultronTasks.length-done;
 document.getElementById("tasksDone").textContent=done;
 document.getElementById("tasksProgress").textContent=(ultronTasks.length?Math.round(done/ultronTasks.length*100):0)+"%";
 document.getElementById("taskCountLabel").textContent=ultronTasks.length+" TASKS";
 document.querySelectorAll("[data-task-filter]").forEach(b=>b.classList.toggle("active",b.dataset.taskFilter===activeTaskFilter));
 taskList.replaceChildren();
 if(!filtered.length){const empty=document.createElement("div");empty.className="task-empty";empty.textContent=ultronTasks.length?"No tasks match this filter or search.":"No tasks yet. Create your first task above.";taskList.appendChild(empty);return;}
 filtered.sort((a,b)=>(a.status==="Completed")-(b.status==="Completed")||((a.due||"9999").localeCompare(b.due||"9999")));
 filtered.forEach(task=>{
  const card=document.createElement("article");card.className="task-card"+(task.status==="Completed"?" is-complete":"");
  const check=document.createElement("button");check.type="button";check.className="task-check";check.textContent=task.status==="Completed"?"✓":"○";check.setAttribute("aria-label",task.status==="Completed"?"Mark pending":"Mark completed");check.addEventListener("click",()=>{task.status=task.status==="Completed"?"Pending":"Completed";task.updatedAt=new Date().toISOString();persistTasks();saveUltronActivity("Task "+(task.status==="Completed"?"completed: ":"reopened: ")+task.title,"task");renderTasks();});
  const info=document.createElement("div");info.className="task-card-info";const title=document.createElement("h3");title.textContent=task.title;const desc=document.createElement("p");desc.textContent=task.description||"No description";const meta=document.createElement("div");meta.className="task-meta";const priority=document.createElement("span");priority.className="task-priority "+task.priority.toLowerCase();priority.textContent=task.priority+" priority";const due=document.createElement("span");due.textContent=task.due?"Due "+new Date(task.due+"T00:00:00").toLocaleDateString():"No due date";meta.append(priority,due);const status=document.createElement("select");status.className="task-status";["Pending","In Progress","Completed"].forEach(s=>{const o=document.createElement("option");o.value=s;o.textContent=s;o.selected=task.status===s;status.appendChild(o);});status.addEventListener("change",()=>{task.status=status.value;task.updatedAt=new Date().toISOString();persistTasks();saveUltronActivity("Task status changed: "+task.title+" · "+task.status,"task");renderTasks();});info.append(title,desc,meta,status);
  const actions=document.createElement("div");actions.className="task-actions";const edit=document.createElement("button");edit.type="button";edit.textContent="Edit";edit.addEventListener("click",()=>{editingTaskId=task.id;document.getElementById("taskName").value=task.title;document.getElementById("taskDescription").value=task.description||"";document.getElementById("taskDue").value=task.due||"";document.getElementById("taskPriority").value=task.priority;document.getElementById("taskFormTitle").textContent="Edit task";document.querySelector(".task-submit").textContent="Save changes";document.getElementById("taskCancel").hidden=false;document.querySelector(".tasks-panel").scrollIntoView({behavior:"smooth",block:"start"});});
  const del=document.createElement("button");del.type="button";del.textContent="Delete";del.addEventListener("click",()=>{if(!confirm("Delete this task?"))return;ultronTasks=ultronTasks.filter(t=>t.id!==task.id);persistTasks();saveUltronActivity("Task deleted: "+task.title,"task");renderTasks();});actions.append(edit,del);card.append(check,info,actions);taskList.appendChild(card);
 });
}
taskForm?.addEventListener("submit",e=>{e.preventDefault();const title=document.getElementById("taskName").value.trim();if(!title)return;const now=new Date().toISOString();const data={title,description:document.getElementById("taskDescription").value.trim(),due:document.getElementById("taskDue").value,priority:document.getElementById("taskPriority").value,updatedAt:now};if(editingTaskId){const t=ultronTasks.find(x=>x.id===editingTaskId);if(t)Object.assign(t,data);}else ultronTasks.unshift({id:"task-"+Date.now()+"-"+Math.random().toString(36).slice(2,7),...data,status:"Pending",createdAt:now});persistTasks();saveUltronActivity((editingTaskId?"Task updated: ":"Task created: ")+title,"task");resetTaskForm();renderTasks();});
document.getElementById("taskCancel")?.addEventListener("click",resetTaskForm);
document.getElementById("taskSearch")?.addEventListener("input",renderTasks);
document.querySelectorAll("[data-task-filter]").forEach(b=>b.addEventListener("click",()=>{activeTaskFilter=b.dataset.taskFilter;renderTasks();}));
document.getElementById("openTasks")?.addEventListener("click",()=>{showScreen(tasksScreen);renderTasks();});
document.getElementById("tasksBack")?.addEventListener("click",()=>showScreen(dashboardScreen));
renderTasks();

/* AUTOMATION CENTER */
const automationForm=document.getElementById("automationForm");
const automationList=document.getElementById("automationList");
let ultronAutomations=[],automationEditingId=null,automationFilter="All",automationLog=[];
try{const a=JSON.parse(localStorage.getItem("ultronAutomations")||"[]");ultronAutomations=Array.isArray(a)?a:[]}catch{ultronAutomations=[]}
try{const l=JSON.parse(localStorage.getItem("ultronAutomationLog")||"[]");automationLog=Array.isArray(l)?l:[]}catch{automationLog=[]}
function saveAutomations(){localStorage.setItem("ultronAutomations",JSON.stringify(ultronAutomations))}
function saveAutomationLog(){localStorage.setItem("ultronAutomationLog",JSON.stringify(automationLog.slice(0,50)))}
function resetAutomationForm(){automationEditingId=null;automationForm.reset();document.getElementById("automationFormHeading").textContent="Create automation";document.querySelector(".automation-save").textContent="＋ Save workflow";document.getElementById("automationCancel").hidden=true;document.getElementById("automationFormHint").textContent="Saved in this browser. Background execution is not connected."}
function addAutomationLog(name,message){automationLog.unshift({id:"log-"+Date.now(),name,message,at:new Date().toISOString()});automationLog=automationLog.slice(0,50);saveAutomationLog();renderAutomationLog()}
function renderAutomationLog(){const root=document.getElementById("automationLog");if(!root)return;root.replaceChildren();if(!automationLog.length){const e=document.createElement("div");e.className="automation-empty";e.textContent="No activity yet. Manual test runs will appear here.";root.appendChild(e);return}automationLog.forEach(item=>{const row=document.createElement("div");row.className="automation-log-row";const mark=document.createElement("span");mark.className="automation-log-mark";mark.textContent="✓";const copy=document.createElement("div");const title=document.createElement("strong");title.textContent=item.name;const detail=document.createElement("small");detail.textContent=item.message+" · "+new Date(item.at).toLocaleString();copy.append(title,detail);row.append(mark,copy);root.appendChild(row)})}
function renderAutomations(){if(!automationList)return;const query=(document.getElementById("automationSearch").value||"").toLowerCase().trim();const enabled=ultronAutomations.filter(a=>a.enabled).length;document.getElementById("automationTotal").textContent=ultronAutomations.length;document.getElementById("automationEnabled").textContent=enabled;document.getElementById("automationPaused").textContent=ultronAutomations.length-enabled;document.getElementById("automationRuns").textContent=automationLog.length;document.getElementById("automationCount").textContent=ultronAutomations.length+" WORKFLOWS";document.querySelectorAll("[data-automation-filter]").forEach(b=>b.classList.toggle("active",b.dataset.automationFilter===automationFilter));const items=ultronAutomations.filter(a=>(automationFilter==="All"||(automationFilter==="Enabled"?a.enabled:!a.enabled))&&[a.name,a.trigger,a.action,a.details].join(" ").toLowerCase().includes(query));automationList.replaceChildren();if(!items.length){const e=document.createElement("div");e.className="automation-empty";e.textContent=ultronAutomations.length?"No workflows match this view.":"No workflows created yet. Use the builder above to add one.";automationList.appendChild(e);renderAutomationLog();return}items.forEach(a=>{const card=document.createElement("article");card.className="automation-card";const main=document.createElement("div");main.className="automation-card-main";const title=document.createElement("h3");title.textContent=a.name;const desc=document.createElement("p");desc.textContent=(a.trigger==="Manual"?"Starts manually":a.trigger)+(a.schedule?" · "+new Date(a.schedule).toLocaleString():"")+" → "+a.action;const details=document.createElement("small");details.textContent=a.details||"No additional action details";const state=document.createElement("span");state.className="automation-state "+(a.enabled?"enabled":"paused");state.textContent=a.enabled?"Enabled":"Paused";main.append(title,desc,details,state);const actions=document.createElement("div");actions.className="automation-card-actions";const run=document.createElement("button");run.type="button";run.textContent="Test run";run.disabled=!a.enabled;run.title=a.enabled?"Record a manual test run":"Enable this workflow before testing";run.addEventListener("click",()=>{addAutomationLog(a.name,"Manual test recorded — no external action executed");});const toggle=document.createElement("button");toggle.type="button";toggle.textContent=a.enabled?"Pause":"Enable";toggle.addEventListener("click",()=>{a.enabled=!a.enabled;saveAutomations();addAutomationLog(a.name,a.enabled?"Workflow enabled":"Workflow paused");renderAutomations()});const edit=document.createElement("button");edit.type="button";edit.textContent="Edit";edit.addEventListener("click",()=>{automationEditingId=a.id;document.getElementById("automationName").value=a.name;document.getElementById("automationTrigger").value=a.trigger;document.getElementById("automationSchedule").value=a.schedule||"";document.getElementById("automationAction").value=a.action;document.getElementById("automationDetails").value=a.details||"";document.getElementById("automationFormHeading").textContent="Edit automation";document.querySelector(".automation-save").textContent="Save changes";document.getElementById("automationCancel").hidden=false;document.querySelector(".automation-builder").scrollIntoView({behavior:"smooth",block:"start"})});const del=document.createElement("button");del.type="button";del.textContent="Delete";del.addEventListener("click",()=>{if(!confirm("Delete this automation?"))return;ultronAutomations=ultronAutomations.filter(x=>x.id!==a.id);saveAutomations();addAutomationLog(a.name,"Workflow deleted");renderAutomations()});actions.append(run,toggle,edit,del);card.append(main,actions);automationList.appendChild(card)});renderAutomationLog()}
automationForm?.addEventListener("submit",e=>{e.preventDefault();const name=document.getElementById("automationName").value.trim();if(!name)return;const data={name,trigger:document.getElementById("automationTrigger").value,schedule:document.getElementById("automationSchedule").value,action:document.getElementById("automationAction").value,details:document.getElementById("automationDetails").value.trim(),updatedAt:new Date().toISOString()};if(automationEditingId){const item=ultronAutomations.find(a=>a.id===automationEditingId);if(item)Object.assign(item,data)}else{ultronAutomations.unshift({id:"automation-"+Date.now()+"-"+Math.random().toString(36).slice(2,7),...data,enabled:true,createdAt:new Date().toISOString()});}saveAutomations();resetAutomationForm();renderAutomations()});
document.getElementById("automationCancel")?.addEventListener("click",resetAutomationForm);
document.getElementById("automationSearch")?.addEventListener("input",renderAutomations);
document.querySelectorAll("[data-automation-filter]").forEach(b=>b.addEventListener("click",()=>{automationFilter=b.dataset.automationFilter;renderAutomations()}));
document.getElementById("clearAutomationLog")?.addEventListener("click",()=>{if(!automationLog.length)return;if(!confirm("Clear the automation activity log?"))return;automationLog=[];saveAutomationLog();renderAutomations()});
document.getElementById("openAutomations")?.addEventListener("click",()=>{showScreen(automationsScreen);renderAutomations()});
document.getElementById("automationBack")?.addEventListener("click",()=>showScreen(dashboardScreen));
renderAutomations();

/* CONNECTED SERVICES MANAGER */
const serviceDirectory=[{name:"Google Drive",permissions:"View selected files and read file metadata. ULTRON should only request access to files you explicitly choose.",category:"Productivity"},{name:"Google Calendar",permissions:"View calendars and manage events, only after you approve the requested Google authorization scopes.",category:"Productivity"},{name:"Gmail",permissions:"Read and send email only if those scopes are explicitly requested and approved. Email access is not active.",category:"Productivity"},{name:"GitHub",permissions:"Read repository information and manage selected repository content only with an authorized GitHub app or token.",category:"Development"},{name:"Pinterest",permissions:"View boards and pins, and manage selected content only after an official Pinterest authorization flow is implemented.",category:"Social"}];
let serviceLog=[];let serviceFilter="All";
try{const saved=JSON.parse(localStorage.getItem("ultronServiceLog")||"[]");serviceLog=Array.isArray(saved)?saved:[]}catch{serviceLog=[]}
function saveServiceLog(){localStorage.setItem("ultronServiceLog",JSON.stringify(serviceLog.slice(0,50)))}
function renderServiceLog(){const root=document.getElementById("serviceLog");if(!root)return;root.replaceChildren();if(!serviceLog.length){const e=document.createElement("div");e.className="service-empty";e.textContent="No connection requests recorded yet.";root.appendChild(e);return}serviceLog.forEach(item=>{const row=document.createElement("div");row.className="service-log-row";const mark=document.createElement("span");mark.textContent="•";const content=document.createElement("div");const title=document.createElement("strong");title.textContent=item.name;const detail=document.createElement("small");detail.textContent=item.message+" · "+new Date(item.at).toLocaleString();content.append(title,detail);row.append(mark,content);root.appendChild(row)})}
function addServiceLog(name,message){serviceLog.unshift({name,message,at:new Date().toISOString()});serviceLog=serviceLog.slice(0,50);saveServiceLog();renderServiceLog();document.getElementById("serviceEvents").textContent=serviceLog.length}
function renderServices(){const cards=[...document.querySelectorAll(".service-card")];const query=(document.getElementById("servicesSearch").value||"").trim().toLowerCase();cards.forEach(card=>{const matchesFilter=serviceFilter==="All"||card.dataset.serviceCategory===serviceFilter;const matchesQuery=(card.dataset.serviceName+" "+card.dataset.serviceCategory+" "+card.textContent).toLowerCase().includes(query);card.hidden=!(matchesFilter&&matchesQuery)});document.querySelectorAll("[data-service-filter]").forEach(b=>b.classList.toggle("active",b.dataset.serviceFilter===serviceFilter));document.getElementById("serviceTotal").textContent=serviceDirectory.length;document.getElementById("serviceConnected").textContent="0";document.getElementById("servicePending").textContent=serviceDirectory.length;document.getElementById("serviceEvents").textContent=serviceLog.length;renderServiceLog()}
document.querySelectorAll(".service-card").forEach(card=>{const name=card.dataset.serviceName;card.querySelector(".service-connect-button")?.addEventListener("click",()=>{addServiceLog(name,"Connection setup requested — authorization is not configured");const modal=document.getElementById("serviceModal");document.getElementById("serviceModalTitle").textContent="Connect "+name;document.getElementById("serviceModalBody").textContent="ULTRON does not have an authenticated connection flow for "+name+" yet. No account access has been requested or granted. This service remains Not connected until its official OAuth integration is implemented.";modal.hidden=false});card.querySelector(".service-permission-button")?.addEventListener("click",()=>{const item=serviceDirectory.find(s=>s.name===name);document.getElementById("serviceModalTitle").textContent=name+" permissions";document.getElementById("serviceModalBody").textContent=item.permissions;document.getElementById("serviceModal").hidden=false})});
document.getElementById("serviceModalClose")?.addEventListener("click",()=>document.getElementById("serviceModal").hidden=true);
document.getElementById("serviceModal")?.addEventListener("click",e=>{if(e.target.id==="serviceModal")e.currentTarget.hidden=true});
document.getElementById("servicesSearch")?.addEventListener("input",renderServices);
document.querySelectorAll("[data-service-filter]").forEach(b=>b.addEventListener("click",()=>{serviceFilter=b.dataset.serviceFilter;renderServices()}));
document.getElementById("clearServiceLog")?.addEventListener("click",()=>{if(!serviceLog.length)return;if(!confirm("Clear the connection activity log?"))return;serviceLog=[];saveServiceLog();renderServices()});
document.getElementById("openConnectedServices")?.addEventListener("click",()=>{showScreen(connectedServicesScreen);renderServices()});
document.getElementById("servicesBack")?.addEventListener("click",()=>showScreen(dashboardScreen));
renderServices();

/* DEVICE STATUS MONITOR */
const deviceLog=[];
function setDeviceCapability(id,stateId,state,detail){const stateEl=document.getElementById(stateId),detailEl=document.getElementById(id);if(stateEl){stateEl.textContent=state;stateEl.dataset.state=state.toLowerCase().replace(/[^a-z]+/g,"-")}if(detailEl)detailEl.textContent=detail}
function addDeviceLog(label,detail){deviceLog.unshift({label,detail,at:new Date()});deviceLog.splice(12);renderDeviceLog()}
function renderDeviceLog(){const root=document.getElementById("deviceDiagnosticLog");if(!root)return;root.replaceChildren();if(!deviceLog.length){const empty=document.createElement("div");empty.className="device-log-empty";empty.textContent="No checks recorded yet.";root.appendChild(empty);return}deviceLog.forEach(item=>{const row=document.createElement("div");row.className="device-log-row";const dot=document.createElement("i");const content=document.createElement("div");const title=document.createElement("strong");title.textContent=item.label;const detail=document.createElement("small");detail.textContent=item.detail+" · "+item.at.toLocaleTimeString();content.append(title,detail);row.append(dot,content);root.appendChild(row)})}
async function refreshDeviceStatus(){const now=new Date();let checks=0,available=0;const mark=(id,stateId,state,detail,label)=>{setDeviceCapability(id,stateId,state,detail);checks++;if(state==="Available"||state==="Online"||state==="Granted"||state==="Supported")available++;addDeviceLog(label,state+": "+detail)};
const ua=navigator.userAgent||"Browser";let browser="Browser";if(/Edg\//.test(ua))browser="Microsoft Edge";else if(/Chrome\//.test(ua))browser="Google Chrome";else if(/Firefox\//.test(ua))browser="Mozilla Firefox";else if(/Safari\//.test(ua)&&!/Chrome\//.test(ua))browser="Safari";
mark("deviceBrowserDetail","deviceBrowserState","Available",browser+" · "+(navigator.userAgentData?.platform||navigator.platform||"Platform not exposed"),"Browser");
let micState="Not supported",micDetail="This browser does not expose the Permissions API for microphone status.";try{if(navigator.permissions?.query){const permission=await navigator.permissions.query({name:"microphone"});micState=permission.state==="granted"?"Granted":permission.state==="denied"?"Denied":"Not granted";micDetail="Permission state: "+permission.state+". ULTRON did not request microphone access.";}}catch{micState="Unavailable";micDetail="Microphone permission status cannot be queried by this browser."}mark("deviceMicDetail","deviceMicState",micState,micDetail,"Microphone permission");
let storageState="Unavailable",storageDetail="Local storage is not accessible in this browser context.";try{const length=localStorage.length;storageState="Available";storageDetail="Local storage is accessible. "+length+" stored key(s) are visible to this site."; }catch{storageState="Unavailable"}mark("deviceStorageDetail","deviceStorageState",storageState,storageDetail,"Local storage");
const online=navigator.onLine;mark("deviceNetworkDetail","deviceNetworkState",online?"Online":"Offline",online?"Browser reports an active network connection. This does not verify internet reachability.":"Browser reports that the device is offline.","Network");
const platform=navigator.userAgentData?.platform||navigator.platform||"Not exposed";document.getElementById("devicePlatform").textContent=platform;document.getElementById("deviceLanguage").textContent=navigator.language||"Not exposed";document.getElementById("deviceScreen").textContent=screen.width+" × "+screen.height+" px";document.getElementById("deviceViewport").textContent=window.innerWidth+" × "+window.innerHeight+" px";document.getElementById("deviceCores").textContent=navigator.hardwareConcurrency?String(navigator.hardwareConcurrency):"Not exposed";
let estimate="Not available";try{if(navigator.storage?.estimate){const info=await navigator.storage.estimate();if(info.quota){const used=info.usage||0;const mb=n=> (n/1024/1024).toFixed(1)+" MB";estimate=mb(used)+" used / "+mb(info.quota)+" quota"}}}catch{}document.getElementById("deviceStorageEstimate").textContent=estimate;
document.getElementById("deviceLastCheck").textContent=now.toLocaleTimeString();document.getElementById("deviceCheckCount").textContent=checks+" checks";document.getElementById("deviceOverallState").textContent=available+" / "+checks+" AVAILABLE"; }
document.getElementById("openDeviceStatus")?.addEventListener("click",()=>{showScreen(deviceStatusScreen);refreshDeviceStatus()});
document.getElementById("deviceStatusBack")?.addEventListener("click",()=>showScreen(dashboardScreen));
document.getElementById("refreshDeviceStatus")?.addEventListener("click",refreshDeviceStatus);
document.getElementById("clearDeviceLog")?.addEventListener("click",()=>{deviceLog.length=0;renderDeviceLog()});
window.addEventListener("online",()=>{if(deviceStatusScreen&&!deviceStatusScreen.hidden)refreshDeviceStatus()});
window.addEventListener("offline",()=>{if(deviceStatusScreen&&!deviceStatusScreen.hidden)refreshDeviceStatus()});
window.addEventListener("resize",()=>{if(deviceStatusScreen&&!deviceStatusScreen.hidden){document.getElementById("deviceViewport").textContent=window.innerWidth+" × "+window.innerHeight+" px"}});

/* ABOUT ULTRON PAGE */
document.getElementById("openAbout")?.addEventListener("click",()=>showScreen(aboutScreen));
document.getElementById("aboutBack")?.addEventListener("click",()=>showScreen(dashboardScreen));
