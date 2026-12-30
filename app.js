(() => {
  "use strict";

  // 1. 移动端导航切换
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      mobileNav.hidden = expanded;
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      });
    });
  }

  // 2. Hero 场景切换示意
  const scenarios = {
    refactor: {
      title: "多 AI 协作讨论 · 架构方案评审",
      badge: "共识已达成",
      messages: [
        {
          agent: "Codex",
          agentClass: "agent-codex",
          verdict: "初步方案",
          verdictClass: "tag-blue",
          round: "第 1 轮",
          text: "建议把鉴权刷新逻辑抽离到独立模块，并增加并发保护，避免高并发场景下重复触发刷新导致会话异常。"
        },
        {
          agent: "Claude Code",
          agentClass: "agent-claude",
          verdict: "补充风险",
          verdictClass: "tag-rose",
          round: "第 1 轮",
          text: "思路合理，但需要补上超时保护与失败兜底。如果下游偶发超时，没有超时限制会拖慢整批并发请求。"
        },
        {
          agent: "Kimi Code",
          agentClass: "agent-kimi",
          verdict: "完善细节",
          verdictClass: "tag-indigo",
          round: "第 2 轮",
          text: "已结合双方意见补充超时阈值、旧版本兼容方案与边界测试用例，确保改造过程平滑可控。"
        },
        {
          agent: "多方一致",
          agentClass: "agent-all",
          verdict: "达成共识",
          verdictClass: "tag-green",
          round: "推进落地",
          text: "各方已就最终方案达成一致，由指定 AI 按约定推进实施，大幅降低返工概率。",
          consensus: true
        }
      ]
    },
    review: {
      title: "多 AI 协作讨论 · 疑难排错与代码评审",
      badge: "复查通过",
      messages: [
        {
          agent: "Codex",
          agentClass: "agent-codex",
          verdict: "问题定位",
          verdictClass: "tag-blue",
          round: "第 1 轮",
          text: "发现订单状态更新后缓存清理时机偏早，在高并发读写时存在回填旧数据的隐患，建议调整清理顺序。"
        },
        {
          agent: "Antigravity",
          agentClass: "agent-kimi",
          verdict: "边界查漏",
          verdictClass: "tag-amber",
          round: "第 1 轮",
          text: "补充发现批量更新入口遗漏了多租户键名隔离，建议一并修复并补齐对应的回归用例。"
        },
        {
          agent: "Claude Code",
          agentClass: "agent-claude",
          verdict: "整合方案",
          verdictClass: "tag-indigo",
          round: "第 2 轮",
          text: "两处问题已合并为统一修复清单，改动范围清晰可控，不影响现有对外接口兼容。"
        },
        {
          agent: "质量把关",
          agentClass: "agent-all",
          verdict: "复查通过",
          verdictClass: "tag-green",
          round: "顺利交付",
          text: "修改完成并经多方核对无遗漏，测试全部通过，可直接合并发布。",
          consensus: true
        }
      ]
    }
  };

  const tabButtons = document.querySelectorAll(".window-tab");
  const debateFeed = document.getElementById("debateFeed");
  const demoSceneTitle = document.getElementById("demoSceneTitle");
  const demoStatusBadge = document.getElementById("demoStatusBadge");

  function renderScenario(key) {
    const data = scenarios[key];
    if (!data || !debateFeed) return;

    if (demoSceneTitle) demoSceneTitle.textContent = data.title;
    if (demoStatusBadge) demoStatusBadge.textContent = data.badge;

    debateFeed.innerHTML = "";
    data.messages.forEach((item) => {
      const article = document.createElement("article");
      article.className = "debate-msg" + (item.consensus ? " is-consensus" : "");

      const head = document.createElement("div");
      head.className = "msg-head";

      const agentSpan = document.createElement("span");
      agentSpan.className = "agent-pill " + item.agentClass;
      agentSpan.textContent = item.agent;

      const verdictSpan = document.createElement("span");
      verdictSpan.className = "verdict-badge " + item.verdictClass;
      verdictSpan.textContent = item.verdict;

      const roundSpan = document.createElement("span");
      roundSpan.className = "msg-round";
      roundSpan.textContent = item.round;

      head.append(agentSpan, verdictSpan, roundSpan);

      const p = document.createElement("p");
      p.textContent = item.text;

      article.append(head, p);
      debateFeed.appendChild(article);
    });
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-scenario");
      tabButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      renderScenario(key);
    });
  });

  // 3. 联系 QQ 一键复制
  const copyQqBtn = document.getElementById("copyQqBtn");
  const qqCopyFeedback = document.getElementById("qqCopyFeedback");
  let qqFeedbackTimer = null;

  function showQqFeedback(text) {
    if (!qqCopyFeedback) return;
    qqCopyFeedback.textContent = text;
    if (qqFeedbackTimer) window.clearTimeout(qqFeedbackTimer);
    qqFeedbackTimer = window.setTimeout(() => {
      qqCopyFeedback.textContent = "";
    }, 3500);
  }

  if (copyQqBtn) {
    copyQqBtn.addEventListener("click", async () => {
      const qq = (copyQqBtn.getAttribute("data-copy-qq") || "").trim();
      if (!qq) return;

      try {
        await navigator.clipboard.writeText(qq);
        showQqFeedback(`已复制 QQ 号：${qq}`);
      } catch {
        const temp = document.createElement("textarea");
        temp.value = qq;
        temp.setAttribute("readonly", "");
        temp.style.position = "fixed";
        temp.style.opacity = "0";
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
        showQqFeedback(`已复制 QQ 号：${qq}`);
      }
    });
  }

  // 4. 收款码点击放大 Lightbox
  const qrModal = document.getElementById("qrModal");
  const qrModalImg = document.getElementById("qrModalImg");
  const qrModalTitle = document.getElementById("qrModalTitle");
  const qrModalClose = document.getElementById("qrModalClose");
  const qrModalBackdrop = document.getElementById("qrModalBackdrop");

  function closeModal() {
    if (!qrModal) return;
    qrModal.hidden = true;
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-zoom-src]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const src = trigger.getAttribute("data-zoom-src");
      const title = trigger.getAttribute("data-zoom-title") || "收款码";
      if (!qrModal || !qrModalImg || !src) return;
      qrModalImg.src = src;
      if (qrModalTitle) qrModalTitle.textContent = title;
      qrModal.hidden = false;
      document.body.style.overflow = "hidden";
    });
  });

  if (qrModalClose) qrModalClose.addEventListener("click", closeModal);
  if (qrModalBackdrop) qrModalBackdrop.addEventListener("click", closeModal);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && qrModal && !qrModal.hidden) {
      closeModal();
    }
  });
})();
