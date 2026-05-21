const orders = {
  "202605210881": {
    name: "旗舰手机 Pro",
    status: "待签收",
    image: "assets/phone.png",
    price: "¥ 4,699.00",
    scene: "售后处理",
    ticket: "未创建",
  },
  "202605180226": {
    name: "家用清洁套装",
    status: "运输中",
    image: "assets/package.png",
    price: "¥ 239.00",
    scene: "物流追踪",
    ticket: "催办中",
  },
  "202605160719": {
    name: "蓝牙降噪耳机",
    status: "已完成",
    image: "assets/headset.png",
    price: "¥ 599.00",
    scene: "价格保护",
    ticket: "已关闭",
  },
};

const replies = [
  {
    keys: ["物流", "配送", "送达", "电话", "地址", "催"],
    text: "已为您同步配送站并备注送达前电话联系。若 30 分钟内无新节点，系统会自动升级为站点催办并保留处理凭证。",
    action: "物流催办已记录",
  },
  {
    keys: ["退货", "退款", "换货", "售后"],
    text: "该订单支持 7 天无理由。建议先创建退货服务单，系统会检查商品状态、运费险和极速退款资格。",
    action: "退货服务单草稿已生成",
  },
  {
    keys: ["发票", "抬头", "税号"],
    text: "该订单可开具电子普通发票。请确认发票抬头和税号，提交后通常 10 分钟内发送到账号绑定邮箱。",
    action: "发票信息待确认",
  },
  {
    keys: ["价保", "降价", "价格"],
    text: "我已检查当前商品价格，若符合价保周期，可按差价原路退回。系统会在提交前展示可退金额。",
    action: "价保资格检测完成",
  },
  {
    keys: ["人工", "客服", "转接"],
    text: "已为您排队转接人工客服，当前预计等待 18 秒。AI 会把订单、问题摘要和已执行动作同步给人工席位。",
    action: "人工接入排队中",
  },
];

const chatStream = document.querySelector("#chatStream");
const input = document.querySelector("#messageInput");
const sendBtn = document.querySelector("#sendBtn");
const handoffBtn = document.querySelector("#handoffBtn");
const sceneTitle = document.querySelector("#sceneTitle");
const scoreText = document.querySelector("#scoreText");
const orderList = document.querySelector("#orderList");
const globalSearch = document.querySelector("#globalSearch");

function nowTime() {
  return new Intl.DateTimeFormat("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());
}

function appendMessage(role, text, actionText) {
  const article = document.createElement("article");
  article.className = `message ${role}`;

  if (role === "agent") {
    const image = document.createElement("img");
    image.src = "assets/headset.png";
    image.alt = "";
    article.append(image);
  }

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.innerHTML = `
    <div class="message-meta">${role === "agent" ? "智能客服" : "用户"} · ${nowTime()}</div>
    <p>${escapeHtml(text)}</p>
  `;

  if (actionText) {
    const card = document.createElement("div");
    card.className = "action-card";
    card.innerHTML = `
      <strong>处理进度</strong>
      <span>${escapeHtml(actionText)}</span>
      <button type="button" data-prompt="继续跟进这个处理结果">继续跟进</button>
    `;
    bubble.append(card);
  }

  article.append(bubble);
  chatStream.append(article);
  chatStream.scrollTop = chatStream.scrollHeight;
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => {
    const map = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return map[char];
  });
}

function findReply(text) {
  const normalized = text.toLowerCase();
  return (
    replies.find((item) => item.keys.some((key) => normalized.includes(key))) || {
      text: "我已整理您的问题摘要，并关联当前订单上下文。建议先确认诉求类型，再由 Agent 调用对应工具处理。",
      action: "问题摘要已更新",
    }
  );
}

function sendMessage(text = input.value.trim()) {
  if (!text) return;
  appendMessage("user", text);
  input.value = "";
  autoResize();

  setTimeout(() => {
    const reply = findReply(text);
    appendMessage("agent", reply.text, reply.action);
    if (text.includes("人工") || text.includes("转接")) {
      setHandoff(true);
    }
    if (text.includes("服务单")) {
      document.querySelector("#ticketState").textContent = "已创建";
    }
  }, 320);
}

function setHandoff(active) {
  handoffBtn.classList.toggle("active", active);
  handoffBtn.innerHTML = active
    ? '<svg><use href="#i-check"></use></svg> 已接入人工'
    : '<svg><use href="#i-phone"></use></svg> 人工接入';
}

function updateOrder(orderId) {
  const order = orders[orderId];
  if (!order) return;
  document.querySelector("#detailName").textContent = order.name;
  document.querySelector("#detailOrder").textContent = `订单 ${orderId}`;
  document.querySelector("#detailPrice").textContent = order.price;
  document.querySelector("#detailImage").src = order.image;
  document.querySelector("#orderStatus").textContent = order.status;
  document.querySelector("#ticketState").textContent = order.ticket;
  sceneTitle.textContent = order.scene;
}

function filterOrders(query) {
  const normalized = query.trim().toLowerCase();
  let visible = 0;
  orderList.querySelectorAll(".order-card").forEach((card) => {
    const text = card.textContent.toLowerCase();
    const matched = !normalized || text.includes(normalized);
    card.classList.toggle("is-hidden", !matched);
    if (matched) visible += 1;
  });
  document.querySelector("#orderCount").textContent = `${visible} 单`;
}

function autoResize() {
  input.style.height = "auto";
  input.style.height = `${Math.min(input.scrollHeight, 116)}px`;
}

document.addEventListener("click", (event) => {
  const promptButton = event.target.closest("[data-prompt]");
  if (promptButton) {
    sendMessage(promptButton.dataset.prompt);
    return;
  }

  const orderButton = event.target.closest(".order-card");
  if (orderButton) {
    document.querySelectorAll(".order-card").forEach((item) => item.classList.remove("selected"));
    orderButton.classList.add("selected");
    updateOrder(orderButton.dataset.order);
    return;
  }

  const sceneTab = event.target.closest(".scene-tab");
  if (sceneTab) {
    document.querySelectorAll(".scene-tab").forEach((item) => item.classList.remove("active"));
    sceneTab.classList.add("active");
    sceneTitle.textContent = sceneTab.dataset.scene;
    return;
  }

  const ratingButton = event.target.closest(".rating-row button");
  if (ratingButton) {
    const buttons = [...document.querySelectorAll(".rating-row button")];
    const score = buttons.indexOf(ratingButton) + 1;
    buttons.forEach((button, index) => button.classList.toggle("active", index < score));
    scoreText.textContent = `${score} 星`;
  }
});

sendBtn.addEventListener("click", () => sendMessage());

handoffBtn.addEventListener("click", () => {
  setHandoff(true);
  appendMessage("agent", "已为您接入人工客服。人工席位将看到本轮对话摘要、订单状态和已推荐动作。", "上下文已同步给人工席位");
});

input.addEventListener("input", autoResize);
input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});

globalSearch.addEventListener("input", (event) => filterOrders(event.target.value));
