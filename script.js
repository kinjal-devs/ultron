const robo = document.getElementById("ultronOrb");
const menuButton = document.getElementById("menuButton");
const menuPanel = document.getElementById("menuPanel");
const menuOverlay = document.getElementById("menuOverlay");
const closeMenu = document.getElementById("closeMenu");
const openDashboard = document.getElementById("openDashboard");
const openSmartChat = document.getElementById("openSmartChat");
const dashboardChat = document.getElementById("dashboardChat");
const roboScreen = document.querySelector(".home");
const dashboardScreen = document.getElementById("dashboardScreen");
const smartChatScreen = document.getElementById("smartChatScreen");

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
  closeMenuPanel();
}
menuButton?.addEventListener("click", openMenu);
closeMenu?.addEventListener("click", closeMenuPanel);
menuOverlay?.addEventListener("click", closeMenuPanel);
openDashboard?.addEventListener("click", () => showScreen(dashboardScreen));
openSmartChat?.addEventListener("click", () => showScreen(smartChatScreen));
dashboardChat?.addEventListener("click", () => showScreen(smartChatScreen));

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeMenuPanel();
});

// Robo eye movement, blink and tap reaction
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

// Local activity history
const historyList = document.getElementById("historyList");
const clearHistoryButton = document.getElementById("clearHistory");
function getUltronHistory() {
  try { return JSON.parse(localStorage.getItem("ultronHistory") || "[]"); }
  catch { return []; }
}
function saveUltronActivity(title, type) {
  const history = getUltronHistory();
  history.unshift({ title, type, time: new Date().toLocaleString() });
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
    const type = title.toLowerCase();
    saveUltronActivity(title, type);
  });
});
clearHistoryButton?.addEventListener("click", () => {
  localStorage.removeItem("ultronHistory");
  renderUltronHistory();
});
renderUltronHistory();

// Smart Chat local demo interaction — not connected to a live AI engine
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatThread = document.getElementById("chatThread");
const newChatButton = document.getElementById("newChat");

function addMessage(text, role) {
  const article = document.createElement("article");
  article.className = role === "user" ? "message user-message" : "message assistant-message";
  const avatar = document.createElement("div");
  avatar.className = "message-avatar";
  avatar.textContent = role === "user" ? "Y" : "U";
  const content = document.createElement("div");
  content.className = "message-content";
  if (role !== "user") {
    const author = document.createElement("span");
    author.className = "message-author";
    author.textContent = "ULTRON ";
    const label = document.createElement("small");
    label.textContent = "ASSISTANT";
    author.appendChild(label);
    content.appendChild(author);
  }
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  const time = document.createElement("span");
  time.className = "message-time";
  time.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  content.append(paragraph, time);
  article.append(avatar, content);
  chatThread?.appendChild(article);
  article.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
function demoReply(message) {
  const text = message.toLowerCase();
  if (text.includes("hello") || text.includes("hi")) return "Hello! I'm here. This chat interface is connected locally, and the live AI engine can be integrated in a later phase.";
  if (text.includes("ultron")) return "ULTRON is your personal assistant project. I can demonstrate the chat flow here; live intelligence and connected services are not enabled yet.";
  if (text.includes("help")) return "Tell me what you're trying to do, and I'll help you break it into clear steps. This is currently a sample response.";
  return "I received your message. The Smart Chat interface is working in local demo mode, but it isn't connected to an AI model yet. The next integration step is the ULTRON AI engine.";
}
chatForm?.addEventListener("submit", event => {
  event.preventDefault();
  const message = chatInput?.value.trim();
  if (!message) return;
  addMessage(message, "user");
  chatInput.value = "";
  saveUltronActivity("Smart Chat conversation", "chat");
  setTimeout(() => addMessage(demoReply(message), "assistant"), 450);
});
chatInput?.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    chatForm?.requestSubmit();
  }
});
newChatButton?.addEventListener("click", () => {
  if (!chatThread) return;
  chatThread.replaceChildren();
  addMessage("New conversation started. What would you like to work on?", "assistant");
});
