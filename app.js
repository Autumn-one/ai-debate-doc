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

  // 3. 阶梯价格动态状态与北京时间倒计时
  const EARLY_END = new Date("2026-12-20T12:00:00+08:00").getTime();
  const LAUNCH_END = new Date("2026-12-27T12:00:00+08:00").getTime();

  const tierCards = {
    early: document.getElementById("tier-early"),
    launch: document.getElementById("tier-launch"),
    regular: document.getElementById("tier-regular")
  };

  const currentStagePill = document.getElementById("currentStagePill");
  const currentStageSummary = document.getElementById("currentStageSummary");
  const countdownWrap = document.getElementById("stageCountdownWrap");
  const countdownLabel = document.getElementById("countdownLabel");
  const countdownValue = document.getElementById("countdownValue");
  const purchasePriceHint = document.getElementById("purchasePriceHint");

  function pad(num) {
    return String(num).padStart(2, "0");
  }

  function formatRemain(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return `${days}天 ${pad(hours)}:${pad(mins)}:${pad(secs)}`;
  }

  function setTierState(activeKey, endedKeys) {
    const labels = {
      early: { active: "当前开放", upcoming: "即将开启", ended: "已截止" },
      launch: { active: "当前开放", upcoming: "下一阶段", ended: "已截止" },
      regular: { active: "当前执行价", upcoming: "日常最低价", ended: "已截止" }
    };

    const ctaTexts = {
      early: { active: "以早鸟价 ¥89 扫码购买", inactive: "早鸟期已截止" },
      launch: { active: "以首发价 ¥99 扫码购买", upcoming: "12月20日 12:00 开启", ended: "首发期已截止" },
      regular: { active: "以日常价 ¥129 扫码购买", upcoming: "12月27日 12:00 后执行" }
    };

    Object.entries(tierCards).forEach(([key, card]) => {
      if (!card) return;
      const isCurrent = key === activeKey;
      const isEnded = endedKeys.includes(key);

      card.classList.toggle("is-current", isCurrent);
      card.classList.toggle("is-ended", isEnded);

      const statusEl = card.querySelector(`[data-status-for="${key}"]`);
      const ctaEl = card.querySelector(`[data-cta-for="${key}"]`);

      if (statusEl) {
        statusEl.textContent = isCurrent
          ? labels[key].active
          : isEnded
            ? labels[key].ended
            : labels[key].upcoming;
      }

      if (ctaEl) {
        ctaEl.classList.toggle("btn-primary", isCurrent);
        ctaEl.classList.toggle("btn-secondary", !isCurrent);

        if (isCurrent) {
          ctaEl.textContent = ctaTexts[key].active;
        } else if (isEnded) {
          ctaEl.textContent = ctaTexts[key].ended || ctaTexts[key].inactive;
        } else {
          ctaEl.textContent = ctaTexts[key].upcoming || "查看扫码付款";
        }
      }
    });
  }

  function updatePricingStage() {
    const now = Date.now();

    if (now < EARLY_END) {
      setTierState("early", []);
      if (currentStagePill) currentStagePill.textContent = "当前阶段：早鸟价";
      if (currentStageSummary) currentStageSummary.textContent = "早鸟价 ¥89 限时开放中（12月20日 12:00 截止）";
      if (purchasePriceHint) purchasePriceHint.textContent = "早鸟价 ¥89";
      if (countdownWrap) countdownWrap.hidden = false;
      if (countdownLabel) countdownLabel.textContent = "距早鸟价截止";
      if (countdownValue) countdownValue.textContent = formatRemain(EARLY_END - now);
    } else if (now < LAUNCH_END) {
      setTierState("launch", ["early"]);
      if (currentStagePill) currentStagePill.textContent = "当前阶段：首发价";
      if (currentStageSummary) currentStageSummary.textContent = "首发价 ¥99 限时开放中（12月27日 12:00 截止）";
      if (purchasePriceHint) purchasePriceHint.textContent = "首发价 ¥99";
      if (countdownWrap) countdownWrap.hidden = false;
      if (countdownLabel) countdownLabel.textContent = "距首发价截止";
      if (countdownValue) countdownValue.textContent = formatRemain(LAUNCH_END - now);
    } else {
      setTierState("regular", ["early", "launch"]);
      if (currentStagePill) currentStagePill.textContent = "当前阶段：日常价";
      if (currentStageSummary) currentStageSummary.textContent = "日常价 ¥129（单个注册码 · 默认 2 台电脑 · 含 1 次换绑）";
      if (purchasePriceHint) purchasePriceHint.textContent = "日常价 ¥129";
      if (countdownWrap) countdownWrap.hidden = true;
    }
  }

  updatePricingStage();
  window.setInterval(updatePricingStage, 1000);

  // 4. 转账备注实时预览与一键复制
  const emailInput = document.getElementById("buyerEmailInput");
  const remarkPreview = document.getElementById("remarkPreview");
  const copyRemarkBtn = document.getElementById("copyRemarkBtn");
  const copyFeedback = document.getElementById("copyFeedback");
  let feedbackTimer = null;

  function buildRemarkText() {
    const raw = (emailInput ? emailInput.value : "").trim();
    return raw ? `ai debate ${raw}` : "ai debate 你的真实邮箱@example.com";
  }

  function showFeedback(text, isWarn = false) {
    if (!copyFeedback) return;
    copyFeedback.textContent = text;
    copyFeedback.classList.toggle("is-warn", isWarn);
    if (feedbackTimer) window.clearTimeout(feedbackTimer);
    feedbackTimer = window.setTimeout(() => {
      copyFeedback.textContent = "";
      copyFeedback.classList.remove("is-warn");
    }, 4500);
  }

  if (emailInput && remarkPreview) {
    emailInput.addEventListener("input", () => {
      remarkPreview.textContent = buildRemarkText();
    });
  }

  if (copyRemarkBtn) {
    copyRemarkBtn.addEventListener("click", async () => {
      const email = (emailInput ? emailInput.value : "").trim();
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!email) {
        showFeedback("请先输入您真实可接收邮件的邮箱，再复制备注", true);
        if (emailInput) emailInput.focus();
        return;
      }

      if (!emailPattern.test(email)) {
        showFeedback("邮箱格式似乎不正确，请检查是否包含 @ 和完整域名", true);
        if (emailInput) emailInput.focus();
        return;
      }

      const remark = `ai debate ${email}`;
      try {
        await navigator.clipboard.writeText(remark);
        showFeedback("已复制备注！扫码付款时直接粘贴到转账备注即可");
      } catch {
        const temp = document.createElement("textarea");
        temp.value = remark;
        temp.setAttribute("readonly", "");
        temp.style.position = "fixed";
        temp.style.opacity = "0";
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
        showFeedback("已复制备注！扫码付款时直接粘贴到转账备注即可");
      }
    });
  }

  // 5. 收款码点击放大 Lightbox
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
