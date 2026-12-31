(() => {
  "use strict";

  // 1. 移动端导航切换
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");

  function closeMobileNav() {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute("aria-expanded", "false");
    mobileNav.hidden = true;
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", (event) => {
      event.stopPropagation();
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      mobileNav.hidden = expanded;
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMobileNav);
    });

    document.addEventListener("click", (event) => {
      if (mobileNav.hidden) return;
      if (!mobileNav.contains(event.target) && !menuToggle.contains(event.target)) {
        closeMobileNav();
      }
    });
  }

  // 2. Hero 四大协作模式交互演示
  const scenarios = {
    debate: {
      title: "多 AI 讨论 · 方案评审与随时纠偏",
      badge: "共识已达成",
      badgeClass: "",
      footerStatus: "多端自动衔接推进，告别手动搬运上下文",
      footerNote: "全程清晰可观战",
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
          agent: "你 · 中途指引",
          agentClass: "agent-human",
          verdict: "随时介入",
          verdictClass: "tag-amber",
          round: "补充约束",
          text: "补充一条业务要求：必须完全兼容旧版客户端，实施完成后自动让另一位 AI 再做一轮代码复查。",
          human: true
        },
        {
          agent: "多方一致",
          agentClass: "agent-all",
          verdict: "达成共识",
          verdictClass: "tag-green",
          round: "推进落地",
          text: "各方已逐项核对你的约束并整合为最终清单，由指定 AI 按约定推进实施并在完成后自动复核把关。",
          consensus: true
        }
      ]
    },
    delegate: {
      title: "将领模式（强弱配合）· 省额度不降质",
      badge: "Review 通过",
      badgeClass: "",
      footerStatus: "强模型把关头尾两端，高性价比模型专注写码",
      footerNote: "省强模型额度",
      messages: [
        {
          agent: "Claude Code",
          agentClass: "agent-claude",
          verdict: "将领 · 定方案",
          verdictClass: "tag-indigo",
          round: "方案制定",
          text: "已完成代码核查：明确拆分支付回调校验与幂等落库两步，给出改动范围、边界条件与验收要求，移交实施。"
        },
        {
          agent: "Kimi Code",
          agentClass: "agent-kimi",
          verdict: "小兵 · 写代码",
          verdictClass: "tag-blue",
          round: "专注实施",
          text: "已严格按将领方案完成代码改动与本地测试验证，整理改动清单并自动唤醒将领进行代码复查。"
        },
        {
          agent: "Claude Code",
          agentClass: "agent-claude",
          verdict: "将领 · 查漏洞",
          verdictClass: "tag-rose",
          round: "代码 Review",
          text: "复查发现异常重试分支遗漏了重复单号判断，已列出精确修复项退回修正，修完后再复核。"
        },
        {
          agent: "复审通过",
          agentClass: "agent-all",
          verdict: "LGTM 交付",
          verdictClass: "tag-green",
          round: "质量闭环",
          text: "小兵完成修正并经将领二次复查通过，既省下主力模型写码额度，又守住核心交付质量。",
          consensus: true
        }
      ]
    },
    compete: {
      title: "竞选 / 赛马模式 · 先独立思考再亮牌",
      badge: "统一亮牌",
      badgeClass: "badge-indigo",
      footerStatus: "互不可见独立出方案，拒绝“顺着第一个 AI 夸”",
      footerNote: "由你择优拍板",
      messages: [
        {
          agent: "Codex",
          agentClass: "agent-codex",
          verdict: "独立方案 A",
          verdictClass: "tag-blue",
          round: "盲交封存",
          text: "独立分析后提出低改造渐进方案：保留现有核心接口，通过旁路索引把慢查询响应耗时压到 50ms 内。"
        },
        {
          agent: "Claude Code",
          agentClass: "agent-claude",
          verdict: "独立方案 B",
          verdictClass: "tag-indigo",
          round: "盲交封存",
          text: "不受他人思路锚定，提出读写分离与分层缓存方案，附带长期扩展收益与数据一致性取舍分析。"
        },
        {
          agent: "Antigravity",
          agentClass: "agent-antigravity",
          verdict: "独立方案 C",
          verdictClass: "tag-teal",
          round: "盲交封存",
          text: "聚焦高并发热点穿透场景，补充批量合并查询、压测验收指标与一键灰度回滚预案。"
        },
        {
          agent: "你 · 择优拍板",
          agentClass: "agent-human",
          verdict: "选优推进",
          verdictClass: "tag-amber",
          round: "一锤定音",
          text: "三份方案收齐后同步公开对比，你可以直接拍板采纳其一或融合亮点，指定最优 AI 推进实施。",
          human: true
        }
      ]
    },
    persistent: {
      title: "常驻会议室 · 多小节连续推进不散会",
      badge: "会议室待命",
      badgeClass: "badge-blue",
      footerStatus: "桌面端主动提醒，空闲超时自动休会防消耗",
      footerNote: "随叫随到协作",
      messages: [
        {
          agent: "第 1 小节完成",
          agentClass: "agent-all",
          verdict: "待命提醒",
          verdictClass: "tag-green",
          round: "小节 1",
          text: "订单导出性能优化已完成并复查通过，所有 AI 保持待命，桌面端已弹出系统通知提醒你回来主持。",
          consensus: true
        },
        {
          agent: "你 · 会议室主持台",
          agentClass: "agent-human",
          verdict: "开启第 2 小节",
          verdictClass: "tag-amber",
          round: "小节 2",
          text: "顺手给导出任务补齐失败告警与重试按钮——本节切换为「将领模式」，由 Codex 把关、Kimi 负责落地。",
          human: true
        },
        {
          agent: "Codex + Kimi",
          agentClass: "agent-codex",
          verdict: "无缝衔接",
          verdictClass: "tag-blue",
          round: "增量推进",
          text: "自动承接上一节定稿结论，无需重新拉人建讨论或重复粘贴背景，直接聚焦第 2 小节高效交付。"
        },
        {
          agent: "智能休会保护",
          agentClass: "agent-antigravity",
          verdict: "空闲防耗",
          verdictClass: "tag-teal",
          round: "省心兜底",
          text: "临时离开超过设定时长自动休会释放资源，回来后可随时恢复继续下一小节或一键正式散会。"
        }
      ]
    }
  };

  const tabButtons = document.querySelectorAll(".window-tab");
  const debateFeed = document.getElementById("debateFeed");
  const demoSceneTitle = document.getElementById("demoSceneTitle");
  const demoStatusBadge = document.getElementById("demoStatusBadge");
  const demoFooterStatus = document.getElementById("demoFooterStatus");
  const demoFooterNote = document.getElementById("demoFooterNote");

  function renderScenario(key) {
    const data = scenarios[key];
    if (!data || !debateFeed) return;

    if (demoSceneTitle) demoSceneTitle.textContent = data.title;
    if (demoStatusBadge) {
      demoStatusBadge.textContent = data.badge;
      demoStatusBadge.className = "window-badge" + (data.badgeClass ? " " + data.badgeClass : "");
    }
    if (demoFooterStatus) demoFooterStatus.textContent = data.footerStatus;
    if (demoFooterNote) demoFooterNote.textContent = data.footerNote;

    debateFeed.innerHTML = "";
    data.messages.forEach((item) => {
      const article = document.createElement("article");
      let cls = "debate-msg";
      if (item.consensus) cls += " is-consensus";
      if (item.human) cls += " is-human";
      article.className = cls;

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

  // 4. 收款码点击放大 Lightbox（含键盘焦点管理）
  const qrModal = document.getElementById("qrModal");
  const qrModalImg = document.getElementById("qrModalImg");
  const qrModalTitle = document.getElementById("qrModalTitle");
  const qrModalClose = document.getElementById("qrModalClose");
  const qrModalBackdrop = document.getElementById("qrModalBackdrop");
  let lastFocusedTrigger = null;

  function closeModal() {
    if (!qrModal || qrModal.hidden) return;
    qrModal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
      lastFocusedTrigger.focus();
      lastFocusedTrigger = null;
    }
  }

  document.querySelectorAll("[data-zoom-src]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const src = trigger.getAttribute("data-zoom-src");
      const title = trigger.getAttribute("data-zoom-title") || "收款码";
      if (!qrModal || !qrModalImg || !src) return;
      lastFocusedTrigger = trigger;
      qrModalImg.src = src;
      if (qrModalTitle) qrModalTitle.textContent = title;
      qrModal.hidden = false;
      document.body.style.overflow = "hidden";
      if (qrModalClose) qrModalClose.focus();
    });
  });

  if (qrModalClose) qrModalClose.addEventListener("click", closeModal);
  if (qrModalBackdrop) qrModalBackdrop.addEventListener("click", closeModal);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (qrModal && !qrModal.hidden) {
        closeModal();
      } else if (mobileNav && !mobileNav.hidden) {
        closeMobileNav();
      }
    }
  });

  // 5. 自动年份范围
  const yearEl = document.getElementById("copyrightYear");
  if (yearEl) {
    const nowYear = new Date().getFullYear();
    if (nowYear > 2026) {
      yearEl.textContent = `2026–${nowYear}`;
    }
  }
})();
