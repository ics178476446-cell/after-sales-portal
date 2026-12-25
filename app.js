(function () {
  "use strict";

  const DATA = window.AFTER_SALES_DATA;
  const STORAGE_KEYS = {
    tickets: "xinglan_after_sales_tickets_v1",
    bookings: "xinglan_after_sales_bookings_v1"
  };

  let uploadedPhotos = [];
  let activePricingCategory = "全部";
  let activeFaqCategory = "全部";
  let activeCity = "全部";
  let lastCreatedTicketId = "";
  let lastFocusedElement = null;

  /* ================= 工具函数 ================= */
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // 忽略无痕模式或配额限制
    }
  }

  function getUserTickets() {
    return loadJson(STORAGE_KEYS.tickets, []);
  }

  function getAllTickets() {
    const userTickets = getUserTickets();
    const map = new Map();
    DATA.seedTickets.forEach((t) => map.set(t.id, t));
    userTickets.forEach((t) => map.set(t.id, t));
    return Array.from(map.values());
  }

  function saveTicket(ticket) {
    const list = getUserTickets();
    const idx = list.findIndex((t) => t.id === ticket.id);
    if (idx >= 0) {
      list[idx] = ticket;
    } else {
      list.unshift(ticket);
    }
    saveJson(STORAGE_KEYS.tickets, list);
    updateRecordsBadge();
  }

  function getBookings() {
    return loadJson(STORAGE_KEYS.bookings, []);
  }

  function saveBooking(booking) {
    const list = getBookings();
    list.unshift(booking);
    saveJson(STORAGE_KEYS.bookings, list);
    updateRecordsBadge();
  }

  function nowFormatted() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function todayIso() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function generateTicketId() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const datePart = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `WO-${datePart}-${rand}`;
  }

  function showToast(message, type = "info") {
    const region = document.getElementById("toast-region");
    if (!region) return;
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    region.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3000);
  }

  function updateRecordsBadge() {
    const total = getUserTickets().length + getBookings().length;
    const badge = document.getElementById("records-count");
    if (!badge) return;
    badge.textContent = String(total);
    badge.hidden = total === 0;
  }

  /* ================= Tab 切换与跳转 ================= */
  function activateTab(tabName, shouldScroll = false) {
    const tabs = document.querySelectorAll(".tab-btn[data-tab]");
    const panels = document.querySelectorAll(".tab-panel");

    tabs.forEach((btn) => {
      const isMatch = btn.dataset.tab === tabName;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-selected", String(isMatch));
    });

    panels.forEach((panel) => {
      panel.hidden = panel.id !== `panel-${tabName}`;
    });

    if (shouldScroll) {
      const workspace = document.getElementById("workspace");
      if (workspace) {
        workspace.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }

  function bindNavigation() {
    document.querySelectorAll(".tab-btn[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => activateTab(btn.dataset.tab, false));
    });

    document.querySelectorAll("[data-jump-tab]").forEach((el) => {
      el.addEventListener("click", (e) => {
        if (el.tagName === "A") e.preventDefault();
        const tab = el.dataset.jumpTab;
        const presetType = el.dataset.presetType;
        if (presetType) {
          const radio = document.querySelector(`input[name="serviceType"][value="${presetType}"]`);
          if (radio) radio.checked = true;
        }
        activateTab(tab, true);
        closeMobileNav();
      });
    });

    const menuBtn = document.getElementById("mobile-menu-btn");
    const mobileNav = document.getElementById("mobile-nav");
    if (menuBtn && mobileNav) {
      menuBtn.addEventListener("click", () => {
        const isOpen = !mobileNav.hidden;
        mobileNav.hidden = isOpen;
        menuBtn.setAttribute("aria-expanded", String(!isOpen));
      });
      mobileNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeMobileNav);
      });
    }
  }

  function closeMobileNav() {
    const mobileNav = document.getElementById("mobile-nav");
    const menuBtn = document.getElementById("mobile-menu-btn");
    if (mobileNav && !mobileNav.hidden) {
      mobileNav.hidden = true;
      if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
    }
  }

  /* ================= Hero 智能搜索 ================= */
  function runUnifiedSearch(rawQuery) {
    const q = rawQuery.trim();
    if (!q) {
      showToast("请输入工单号、设备序列号或关键词");
      document.getElementById("hero-search-input")?.focus();
      return;
    }

    const upper = q.toUpperCase();
    if (upper.startsWith("WO-") || /^1\d{10}$/.test(q)) {
      activateTab("track", true);
      const trackInput = document.getElementById("track-input");
      if (trackInput) trackInput.value = q;
      searchTickets(q);
      return;
    }

    if (upper.startsWith("XL") && upper.length >= 8) {
      activateTab("warranty", true);
      const wInput = document.getElementById("warranty-input");
      if (wInput) wInput.value = upper;
      searchWarranty(upper);
      return;
    }

    // 关键词路由：若匹配 FAQ 或价格表
    const faqMatch = DATA.faqs.some(
      (item) => item.q.includes(q) || item.a.includes(q) || item.category.includes(q)
    );
    if (faqMatch) {
      activeFaqCategory = "全部";
      renderFaqCategories();
      const faqInput = document.getElementById("faq-search-input");
      if (faqInput) faqInput.value = q;
      renderFaqs();
      document.getElementById("faq")?.scrollIntoView({ behavior: "smooth" });
      showToast(`已为您筛选“${q}”相关的常见问题`);
      return;
    }

    const priceMatch = DATA.pricingItems.some(
      (p) => p.part.includes(q) || p.category.includes(q) || p.model.toLowerCase().includes(q.toLowerCase())
    );
    if (priceMatch) {
      const cat = DATA.pricingCategories.find((c) => c !== "全部" && q.includes(c)) || "全部";
      activePricingCategory = cat;
      renderPricingCategories();
      renderPricingTable(q);
      document.getElementById("policy-pricing")?.scrollIntoView({ behavior: "smooth" });
      showToast(`已为您展示“${q}”相关参考报价`);
      return;
    }

    // 默认跳到 FAQ 展示空态并给出引导
    activeFaqCategory = "全部";
    renderFaqCategories();
    const faqInput = document.getElementById("faq-search-input");
    if (faqInput) faqInput.value = q;
    renderFaqs();
    document.getElementById("faq")?.scrollIntoView({ behavior: "smooth" });
  }

  function bindHeroSearch() {
    const form = document.getElementById("hero-search-form");
    const input = document.getElementById("hero-search-input");
    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      runUnifiedSearch(input?.value || "");
    });

    document.querySelectorAll("[data-quick-search]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.dataset.quickSearch || "";
        if (input) input.value = val;
        runUnifiedSearch(val);
      });
    });
  }

  /* ================= 在线报修表单 ================= */
  function populateModels(category) {
    const select = document.getElementById("product-model");
    if (!select) return;
    const models = DATA.modelsByCategory[category] || [];
    select.innerHTML = models
      .map((m) => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`)
      .join("");
  }

  function toggleAddressField() {
    const selectedMethod = document.querySelector('input[name="method"]:checked')?.value;
    const addressGroup = document.getElementById("address-group");
    if (!addressGroup) return;
    const needsAddress = selectedMethod === "上门取件/检修";
    addressGroup.hidden = !needsAddress;
  }

  function renderPhotoPreviews() {
    const list = document.getElementById("photo-preview-list");
    if (!list) return;
    list.innerHTML = uploadedPhotos
      .map(
        (photo, i) => `
      <div class="photo-thumb">
        <img src="${photo.url}" alt="故障照片预览 ${i + 1}" />
        <button type="button" class="photo-remove" data-remove-photo="${i}" aria-label="移除照片 ${i + 1}">×</button>
      </div>`
      )
      .join("");

    list.querySelectorAll("[data-remove-photo]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.removePhoto);
        uploadedPhotos.splice(idx, 1);
        renderPhotoPreviews();
      });
    });
  }

  function setError(id, msg) {
    const el = document.getElementById(`err-${id}`);
    if (el) el.textContent = msg;
  }

  function clearRepairErrors() {
    ["sn", "description", "contactName", "contactPhone", "address"].forEach((k) => setError(k, ""));
  }

  function bindRepairForm() {
    const catSelect = document.getElementById("product-category");
    const purchaseDate = document.getElementById("purchase-date");
    if (purchaseDate) purchaseDate.max = todayIso();
    if (catSelect) {
      populateModels(catSelect.value);
      catSelect.addEventListener("change", () => populateModels(catSelect.value));
    }

    document.querySelectorAll('input[name="method"]').forEach((r) => {
      r.addEventListener("change", toggleAddressField);
    });
    toggleAddressField();

    document.getElementById("fill-sample-sn")?.addEventListener("click", () => {
      const snInput = document.getElementById("device-sn");
      if (snInput) {
        snInput.value = "XL2025PRO8891";
        setError("sn", "");
        showToast("已填入示例序列号 XL2025PRO8891");
      }
    });

    const photoInput = document.getElementById("fault-photos");
    photoInput?.addEventListener("change", () => {
      const files = Array.from(photoInput.files || []);
      const remain = 3 - uploadedPhotos.length;
      if (remain <= 0) {
        showToast("最多可上传 3 张照片", "error");
        photoInput.value = "";
        return;
      }
      files.slice(0, remain).forEach((file) => {
        if (!file.type.startsWith("image/")) return;
        const reader = new FileReader();
        reader.onload = () => {
          uploadedPhotos.push({ name: file.name, url: String(reader.result) });
          renderPhotoPreviews();
        };
        reader.readAsDataURL(file);
      });
      photoInput.value = "";
    });

    const form = document.getElementById("repair-form");
    form?.addEventListener("reset", () => {
      setTimeout(() => {
        uploadedPhotos = [];
        renderPhotoPreviews();
        clearRepairErrors();
        if (catSelect) populateModels(catSelect.value);
        toggleAddressField();
      }, 0);
    });

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      clearRepairErrors();

      const serviceType = document.querySelector('input[name="serviceType"]:checked')?.value || "维修申请";
      const category = document.getElementById("product-category")?.value || "";
      const model = document.getElementById("product-model")?.value || "";
      const sn = (document.getElementById("device-sn")?.value || "").trim().toUpperCase();
      const pDate = document.getElementById("purchase-date")?.value || "";
      const description = (document.getElementById("fault-desc")?.value || "").trim();
      const method = document.querySelector('input[name="method"]:checked')?.value || "双向免邮寄修";
      const contactName = (document.getElementById("contact-name")?.value || "").trim();
      const contactPhone = (document.getElementById("contact-phone")?.value || "").trim();
      const address = (document.getElementById("contact-address")?.value || "").trim();

      let valid = true;
      if (sn && !/^[A-Z0-9-]{6,20}$/.test(sn)) {
        setError("sn", "序列号格式有误，请输入 6–20 位字母或数字");
        valid = false;
      }
      if (description.length < 6) {
        setError("description", "请至少输入 6 个字描述您遇到的问题");
        valid = false;
      }
      if (contactName.length < 2) {
        setError("contactName", "请输入联系人姓名");
        valid = false;
      }
      if (!/^1\d{10}$/.test(contactPhone)) {
        setError("contactPhone", "请输入正确的 11 位手机号码");
        valid = false;
      }
      if (method === "上门取件/检修" && address.length < 6) {
        setError("address", "请填写详细的上门服务地址");
        valid = false;
      }

      if (!valid) {
        showToast("请先完善表单中标红的必填项", "error");
        return;
      }

      const id = generateTicketId();
      const now = nowFormatted();
      const ticket = {
        id,
        serviceType,
        category,
        model,
        sn: sn || "未填写",
        purchaseDate: pDate || "未填写",
        description,
        method,
        contactName,
        contactPhone,
        address,
        status: "pending",
        stepIndex: 0,
        engineer: "待分配认证工程师",
        feeEstimate: "待检测确认（保内免费）",
        createdAt: now,
        eta: "预计 2 小时内由专员联系确认",
        rating: 0,
        ratingComment: "",
        logs: [
          { time: now, msg: `工单已成功提交（${serviceType} · ${method}），正在等待售后专员受理。` }
        ]
      };

      saveTicket(ticket);
      lastCreatedTicketId = id;

      const box = document.getElementById("repair-success-box");
      const idEl = document.getElementById("created-ticket-id");
      if (idEl) idEl.textContent = id;
      if (box) box.hidden = false;

      form.reset();
      showToast(`工单 ${id} 已提交成功`, "success");
      box?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    document.getElementById("btn-copy-ticket")?.addEventListener("click", async () => {
      if (!lastCreatedTicketId) return;
      try {
        await navigator.clipboard.writeText(lastCreatedTicketId);
        showToast("工单号已复制到剪贴板", "success");
      } catch {
        showToast(`请手动复制工单号：${lastCreatedTicketId}`);
      }
    });

    document.getElementById("btn-track-created")?.addEventListener("click", () => {
      if (!lastCreatedTicketId) return;
      activateTab("track", false);
      const trackInput = document.getElementById("track-input");
      if (trackInput) trackInput.value = lastCreatedTicketId;
      searchTickets(lastCreatedTicketId);
    });

    document.getElementById("btn-new-ticket")?.addEventListener("click", () => {
      const box = document.getElementById("repair-success-box");
      if (box) box.hidden = true;
      document.getElementById("fault-desc")?.focus();
    });
  }

  /* ================= 进度查询 ================= */
  function statusMeta(status) {
    switch (status) {
      case "pending":
        return { label: "待受理", cls: "pending" };
      case "progress":
        return { label: "处理中", cls: "progress" };
      case "done":
        return { label: "已完成", cls: "done" };
      case "cancelled":
        return { label: "已取消", cls: "cancelled" };
      default:
        return { label: "处理中", cls: "progress" };
    }
  }

  function renderTicketCard(ticket) {
    const meta = statusMeta(ticket.status);
    const stepsHtml = DATA.ticketSteps
      .map((label, idx) => {
        let cls = "";
        if (ticket.status !== "cancelled") {
          if (idx < ticket.stepIndex || ticket.status === "done") cls = "completed";
          else if (idx === ticket.stepIndex) cls = "active";
        }
        const marker = cls === "completed" ? "✓" : String(idx + 1);
        return `
          <div class="track-step ${cls}">
            <div class="track-dot" aria-hidden="true">${marker}</div>
            <span>${escapeHtml(label)}</span>
          </div>`;
      })
      .join("");

    const logsHtml = ticket.logs
      .slice()
      .reverse()
      .map(
        (l) => `
      <li>
        <div class="timeline-time">${escapeHtml(l.time)}</div>
        <div class="timeline-msg">${escapeHtml(l.msg)}</div>
      </li>`
      )
      .join("");

    const canCancel = ticket.status === "pending";
    const canRate = ticket.status === "done";

    let sideActionHtml = "";
    if (canRate) {
      const stars = [1, 2, 3, 4, 5]
        .map(
          (n) => `<button type="button" class="star-btn ${n <= ticket.rating ? "filled" : ""}" data-rate-ticket="${escapeHtml(ticket.id)}" data-rate-value="${n}" aria-label="评分 ${n} 星">★</button>`
        )
        .join("");
      sideActionHtml = `
        <div>
          <h4>服务评价</h4>
          <p class="aside-muted" style="margin:6px 0 10px">${ticket.rating > 0 ? `感谢您的 ${ticket.rating} 星评价！` : "请为本次售后服务打分："}</p>
          <div class="star-rating" role="group" aria-label="服务星级评价">${stars}</div>
          ${ticket.ratingComment ? `<p style="font-size:13px;color:var(--text-secondary);margin:8px 0 0">“${escapeHtml(ticket.ratingComment)}”</p>` : ""}
        </div>`;
    } else if (ticket.status !== "cancelled") {
      sideActionHtml = `
        <div>
          <h4>追加留言 / 催办备注</h4>
          <form class="note-form" data-note-ticket="${escapeHtml(ticket.id)}">
            <label class="sr-only" for="note-${escapeHtml(ticket.id)}">留言内容</label>
            <input type="text" id="note-${escapeHtml(ticket.id)}" placeholder="补充故障细节或联系时间..." required />
            <button type="submit" class="btn btn-primary btn-sm">发送</button>
          </form>
        </div>
        ${
          canCancel
            ? `<button type="button" class="btn btn-danger btn-sm" data-cancel-ticket="${escapeHtml(ticket.id)}">取消此工单</button>`
            : `<p class="aside-muted">工单已进入工程师处理流程，如需加急或修改地址请联系客服 400-800-9620。</p>`
        }`;
    } else {
      sideActionHtml = `<p class="aside-muted">此工单已取消。如仍有售后需求，可随时重新提交报修。</p>`;
    }

    return `
      <article class="ticket-detail-card">
        <div class="ticket-detail-head">
          <div class="ticket-head-id">
            <h3>${escapeHtml(ticket.id)}</h3>
            <span class="status-badge ${meta.cls}">${meta.label}</span>
            <span class="status-badge" style="background:#f1f5f9;color:#334155">${escapeHtml(ticket.serviceType)}</span>
          </div>
          <span class="aside-muted">${escapeHtml(ticket.eta)}</span>
        </div>

        <div class="ticket-meta-grid">
          <div class="meta-item"><small>产品型号</small><strong>${escapeHtml(ticket.model)}</strong></div>
          <div class="meta-item"><small>序列号 (SN)</small><strong>${escapeHtml(ticket.sn)}</strong></div>
          <div class="meta-item"><small>负责工程师</small><strong>${escapeHtml(ticket.engineer)}</strong></div>
          <div class="meta-item"><small>预计费用</small><strong>${escapeHtml(ticket.feeEstimate)}</strong></div>
        </div>

        <div class="step-tracker" aria-label="工单处理阶段">${stepsHtml}</div>

        <div class="ticket-body-grid">
          <div>
            <h4 style="margin:0 0 12px;font-size:14.5px">处理动态日志</h4>
            <ul class="timeline">${logsHtml}</ul>
          </div>
          <div class="ticket-side-actions">
            <div>
              <h4>故障描述</h4>
              <p class="aside-muted" style="margin:6px 0 0">${escapeHtml(ticket.description)}</p>
            </div>
            <div>
              <h4>服务方式</h4>
              <p class="aside-muted" style="margin:6px 0 0">${escapeHtml(ticket.method)}${ticket.address ? ` · ${escapeHtml(ticket.address)}` : ""}</p>
            </div>
            ${sideActionHtml}
          </div>
        </div>
      </article>`;
  }

  function searchTickets(rawQuery) {
    const container = document.getElementById("track-result");
    if (!container) return;
    const q = (rawQuery || "").trim().toUpperCase();
    const all = getAllTickets();
    const matches = q
      ? all.filter((t) => t.id.toUpperCase().includes(q) || t.contactPhone === rawQuery.trim() || t.sn.toUpperCase() === q)
      : [all[0]].filter(Boolean);

    if (matches.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <strong>未找到匹配的工单记录</strong>
          <span>请核对工单号（如 WO-20261220-8842）或预留的 11 位手机号后重试。</span>
        </div>`;
      return;
    }

    container.innerHTML = matches.map(renderTicketCard).join('<div style="height:16px"></div>');

    // 绑定工单内操作：留言、取消、评分
    container.querySelectorAll("[data-note-ticket]").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const id = form.dataset.noteTicket;
        const input = form.querySelector("input");
        const text = (input?.value || "").trim();
        if (!text) return;
        const ticket = getAllTickets().find((t) => t.id === id);
        if (!ticket) return;
        const updated = {
          ...ticket,
          logs: [...ticket.logs, { time: nowFormatted(), msg: `用户留言：${text}` }]
        };
        saveTicket(updated);
        showToast("留言已添加至工单日志", "success");
        searchTickets(id);
      });
    });

    container.querySelectorAll("[data-cancel-ticket]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.cancelTicket;
        const ticket = getAllTickets().find((t) => t.id === id);
        if (!ticket) return;
        const updated = {
          ...ticket,
          status: "cancelled",
          eta: "工单已由用户主动取消",
          logs: [...ticket.logs, { time: nowFormatted(), msg: "用户主动取消了本工单。" }]
        };
        saveTicket(updated);
        showToast(`工单 ${id} 已取消`);
        searchTickets(id);
      });
    });

    container.querySelectorAll("[data-rate-ticket]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.rateTicket;
        const val = Number(btn.dataset.rateValue);
        const ticket = getAllTickets().find((t) => t.id === id);
        if (!ticket) return;
        const updated = { ...ticket, rating: val };
        saveTicket(updated);
        showToast(`感谢您的 ${val} 星服务评价！`, "success");
        searchTickets(id);
      });
    });
  }

  function bindTrackPanel() {
    const form = document.getElementById("track-search-form");
    const input = document.getElementById("track-input");
    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      searchTickets(input?.value || "");
    });

    document.querySelectorAll("[data-track-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.trackId || "";
        if (input) input.value = id;
        searchTickets(id);
      });
    });

    // 默认展示第一条演示工单，避免空白
    searchTickets("WO-20261220-8842");
  }

  /* ================= 保修查询 ================= */
  function searchWarranty(rawSn) {
    const container = document.getElementById("warranty-result");
    if (!container) return;
    const sn = (rawSn || "").trim().toUpperCase();
    const record = DATA.warrantyRecords[sn];

    if (!record) {
      container.innerHTML = `
        <div class="empty-state">
          <strong>未查询到序列号“${escapeHtml(sn || "空")}”的激活记录</strong>
          <span>请核对机身背面或包装盒条码，也可点击上方示例序列号快速体验。</span>
        </div>`;
      return;
    }

    const percent = record.totalDays > 0 ? Math.min(100, Math.round((record.remainingDays / record.totalDays) * 100)) : 0;
    const rightsHtml = record.rights.map((r) => `<li>${escapeHtml(r)}</li>`).join("");

    container.innerHTML = `
      <div class="warranty-card">
        <div>
          <div class="warranty-head">
            <h3>${escapeHtml(record.model)}</h3>
            <span class="status-badge ${record.badgeClass}">${escapeHtml(record.badgeText)}</span>
          </div>
          <p class="aside-muted" style="margin:0">序列号：<strong>${escapeHtml(record.sn)}</strong> · 购机渠道：${escapeHtml(record.channel)}</p>

          <div class="warranty-progress-wrap">
            <div class="warranty-progress-label">
              <span>保障进度</span>
              <strong>${record.remainingDays > 0 ? `剩余 ${record.remainingDays} 天` : "已到期"}</strong>
            </div>
            <div class="progress-track" role="progressbar" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100" aria-label="剩余保修时间比例">
              <div class="progress-fill ${record.state === "expired" ? "expired" : ""}" style="width:${record.state === "expired" ? 100 : Math.max(percent, 4)}%"></div>
            </div>
          </div>

          <dl class="warranty-info-list">
            <div><dt>产品品类</dt><dd>${escapeHtml(record.category)}</dd></div>
            <div><dt>激活日期</dt><dd>${escapeHtml(record.activatedAt)}</dd></div>
            <div><dt>保修截止</dt><dd>${escapeHtml(record.expireAt)}</dd></div>
            <div><dt>增值服务</dt><dd>${escapeHtml(record.carePlan)}</dd></div>
          </dl>

          <div style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap">
            <button type="button" class="btn btn-primary btn-sm" id="btn-repair-from-warranty">以此设备发起报修</button>
            <a href="#policy-pricing" class="btn btn-ghost btn-sm">查看配件参考价</a>
          </div>
        </div>

        <div class="warranty-rights-box">
          <h4>当前可享服务权益</h4>
          <ul class="check-list">${rightsHtml}</ul>
        </div>
      </div>`;

    document.getElementById("btn-repair-from-warranty")?.addEventListener("click", () => {
      const catSelect = document.getElementById("product-category");
      const snInput = document.getElementById("device-sn");
      const pDateInput = document.getElementById("purchase-date");
      if (catSelect) {
        catSelect.value = record.category;
        populateModels(record.category);
      }
      if (snInput) snInput.value = record.sn;
      if (pDateInput) pDateInput.value = record.activatedAt;
      activateTab("repair", true);
      showToast("已为您自动填入设备信息");
    });
  }

  function bindWarrantyPanel() {
    const form = document.getElementById("warranty-search-form");
    const input = document.getElementById("warranty-input");
    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      searchWarranty(input?.value || "");
    });

    document.querySelectorAll("[data-sn-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sn = btn.dataset.snId || "";
        if (input) input.value = sn;
        searchWarranty(sn);
      });
    });

    searchWarranty("XL2025PRO8891");
  }

  /* ================= 配件报价表 ================= */
  function renderPricingCategories() {
    const wrap = document.getElementById("pricing-category-pills");
    if (!wrap) return;
    wrap.innerHTML = DATA.pricingCategories
      .map(
        (cat) => `<button type="button" class="filter-pill ${cat === activePricingCategory ? "active" : ""}" data-price-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
      )
      .join("");

    wrap.querySelectorAll("[data-price-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activePricingCategory = btn.dataset.priceCat || "全部";
        renderPricingCategories();
        renderPricingTable();
      });
    });
  }

  function renderPricingTable(keyword = "") {
    const tbody = document.getElementById("pricing-table-body");
    if (!tbody) return;
    const q = keyword.trim().toLowerCase();
    const rows = DATA.pricingItems.filter((item) => {
      const catOk = activePricingCategory === "全部" || item.category === activePricingCategory;
      const kwOk = !q || item.part.toLowerCase().includes(q) || item.model.toLowerCase().includes(q) || item.category.includes(q);
      return catOk && kwOk;
    });

    if (rows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:28px">暂无匹配报价项，请切换分类或致电 400-800-9620 咨询。</td></tr>`;
      return;
    }

    tbody.innerHTML = rows
      .map(
        (item) => `
      <tr>
        <td><strong>${escapeHtml(item.part)}</strong></td>
        <td>${escapeHtml(item.model)}</td>
        <td class="${item.inWarranty.includes("免费") ? "price-free" : ""}">${escapeHtml(item.inWarranty)}</td>
        <td class="price-num">${escapeHtml(item.outWarranty)}</td>
        <td>${escapeHtml(item.duration)}</td>
      </tr>`
      )
      .join("");
  }

  /* ================= FAQ ================= */
  function renderFaqCategories() {
    const wrap = document.getElementById("faq-category-pills");
    if (!wrap) return;
    wrap.innerHTML = DATA.faqCategories
      .map(
        (cat) => `<button type="button" class="filter-pill ${cat === activeFaqCategory ? "active" : ""}" data-faq-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
      )
      .join("");

    wrap.querySelectorAll("[data-faq-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFaqCategory = btn.dataset.faqCat || "全部";
        renderFaqCategories();
        renderFaqs();
      });
    });
  }

  function renderFaqs() {
    const list = document.getElementById("faq-list");
    const q = (document.getElementById("faq-search-input")?.value || "").trim().toLowerCase();
    if (!list) return;

    const filtered = DATA.faqs.filter((item) => {
      const catOk = activeFaqCategory === "全部" || item.category === activeFaqCategory;
      const kwOk = !q || item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q) || item.category.toLowerCase().includes(q);
      return catOk && kwOk;
    });

    if (filtered.length === 0) {
      list.innerHTML = `
        <div class="empty-state">
          <strong>没有找到匹配的问题</strong>
          <span>您可以清空关键词查看全部问题，或点击右下角“在线客服”直接提问。</span>
        </div>`;
      return;
    }

    list.innerHTML = filtered
      .map(
        (item, idx) => `
      <div class="faq-item">
        <button type="button" class="faq-trigger" aria-expanded="${idx === 0 ? "true" : "false"}" aria-controls="faq-panel-${idx}">
          <span class="faq-q-wrap">
            <span class="faq-tag">${escapeHtml(item.category)}</span>
            <span>${escapeHtml(item.q)}</span>
          </span>
          <svg class="faq-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
        <div class="faq-panel" id="faq-panel-${idx}" ${idx === 0 ? "" : "hidden"}>
          ${escapeHtml(item.a)}
        </div>
      </div>`
      )
      .join("");

    list.querySelectorAll(".faq-trigger").forEach((btn) => {
      btn.addEventListener("click", () => {
        const expanded = btn.getAttribute("aria-expanded") === "true";
        const panelId = btn.getAttribute("aria-controls");
        const panel = panelId ? document.getElementById(panelId) : null;
        btn.setAttribute("aria-expanded", String(!expanded));
        if (panel) panel.hidden = expanded;
      });
    });
  }

  /* ================= 服务网点与预约 ================= */
  function renderCityPills() {
    const wrap = document.getElementById("city-filter-pills");
    if (!wrap) return;
    wrap.innerHTML = DATA.cities
      .map(
        (city) => `<button type="button" class="filter-pill ${city === activeCity ? "active" : ""}" data-city="${escapeHtml(city)}">${escapeHtml(city)}</button>`
      )
      .join("");

    wrap.querySelectorAll("[data-city]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCity = btn.dataset.city || "全部";
        renderCityPills();
        renderCenters();
      });
    });
  }

  function renderCenters() {
    const grid = document.getElementById("centers-grid");
    const q = (document.getElementById("center-search-input")?.value || "").trim().toLowerCase();
    if (!grid) return;

    const filtered = DATA.serviceCenters.filter((c) => {
      const cityOk = activeCity === "全部" || c.city === activeCity;
      const kwOk = !q || c.name.toLowerCase().includes(q) || c.address.toLowerCase().includes(q) || c.city.toLowerCase().includes(q);
      return cityOk && kwOk;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1">
          <strong>当前筛选条件下暂无授权网点</strong>
          <span>您可选择“双向免邮寄修”，覆盖中国大陆所有城市。</span>
        </div>`;
      return;
    }

    grid.innerHTML = filtered
      .map(
        (c) => `
      <article class="center-card">
        <div class="center-head">
          <h3>${escapeHtml(c.name)}</h3>
          <span class="center-city">${escapeHtml(c.city)}</span>
        </div>
        <div class="center-meta">
          <span>地址：${escapeHtml(c.address)}</span>
          <span>营业：${escapeHtml(c.hours)}</span>
          <span>电话：${escapeHtml(c.phone)}</span>
        </div>
        <div class="center-tags">
          ${c.tags.map((t) => `<span class="center-tag">${escapeHtml(t)}</span>`).join("")}
        </div>
        <div class="center-footer">
          <small style="color:var(--emerald-ink);font-weight:600">${escapeHtml(c.waitText)}</small>
          <button type="button" class="btn btn-primary btn-sm" data-book-center="${escapeHtml(c.id)}">预约到店</button>
        </div>
      </article>`
      )
      .join("");

    grid.querySelectorAll("[data-book-center]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const center = DATA.serviceCenters.find((c) => c.id === btn.dataset.bookCenter);
        if (!center) return;
        openBookingModal(center);
      });
    });
  }

  /* ================= 弹窗管理 ================= */
  function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    lastFocusedElement = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    const focusable = modal.querySelector("input:not([type=hidden]), button, select");
    if (focusable) focusable.focus();
  }

  function closeModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  function openBookingModal(center) {
    const nameEl = document.getElementById("booking-center-name");
    const idInput = document.getElementById("booking-center-id");
    const dateInput = document.getElementById("booking-date");
    if (nameEl) nameEl.textContent = `${center.name} · ${center.address}`;
    if (idInput) idInput.value = center.id;
    if (dateInput) {
      dateInput.min = todayIso();
      if (!dateInput.value) dateInput.value = todayIso();
    }
    openModal("booking-modal");
  }

  function renderRecordsModal() {
    const body = document.getElementById("records-modal-body");
    if (!body) return;
    const tickets = getUserTickets();
    const bookings = getBookings();

    if (tickets.length === 0 && bookings.length === 0) {
      body.innerHTML = `
        <div class="empty-state">
          <strong>暂无本地提交记录</strong>
          <span>您提交的报修工单和门店预约会自动保存在此处，方便随时查阅。</span>
        </div>`;
      return;
    }

    const ticketsHtml = tickets.length
      ? `
      <div class="records-section">
        <h4>我提交的工单（${tickets.length}）</h4>
        ${tickets
          .map((t) => {
            const meta = statusMeta(t.status);
            return `
            <div class="record-row">
              <div>
                <strong>${escapeHtml(t.id)} · ${escapeHtml(t.serviceType)}</strong>
                <small>${escapeHtml(t.model)} · ${escapeHtml(t.createdAt)}</small>
              </div>
              <div style="display:flex;align-items:center;gap:8px">
                <span class="status-badge ${meta.cls}">${meta.label}</span>
                <button type="button" class="btn btn-ghost btn-sm" data-open-ticket="${escapeHtml(t.id)}">查看详情</button>
              </div>
            </div>`;
          })
          .join("")}
      </div>`
      : "";

    const bookingsHtml = bookings.length
      ? `
      <div class="records-section">
        <h4>我的门店预约（${bookings.length}）</h4>
        ${bookings
          .map(
            (b) => `
          <div class="record-row">
            <div>
              <strong>${escapeHtml(b.centerName)}</strong>
              <small>${escapeHtml(b.date)} ${escapeHtml(b.slot)} · 联系人：${escapeHtml(b.name)}（${escapeHtml(b.phone)}）</small>
            </div>
            <span class="status-badge done">已预约</span>
          </div>`
          )
          .join("")}
      </div>`
      : "";

    body.innerHTML = ticketsHtml + bookingsHtml;

    body.querySelectorAll("[data-open-ticket]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.openTicket || "";
        closeModal("records-modal");
        activateTab("track", true);
        const input = document.getElementById("track-input");
        if (input) input.value = id;
        searchTickets(id);
      });
    });
  }

  function bindModals() {
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
    });

    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeModal(backdrop.id);
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal-backdrop:not([hidden])").forEach((m) => closeModal(m.id));
        const chatDrawer = document.getElementById("chat-drawer");
        if (chatDrawer && !chatDrawer.hidden) toggleChat(false);
      }
    });

    document.getElementById("booking-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const centerId = document.getElementById("booking-center-id")?.value;
      const center = DATA.serviceCenters.find((c) => c.id === centerId);
      const date = document.getElementById("booking-date")?.value || "";
      const slot = document.getElementById("booking-slot")?.value || "";
      const name = (document.getElementById("booking-name")?.value || "").trim();
      const phone = (document.getElementById("booking-phone")?.value || "").trim();
      const note = (document.getElementById("booking-note")?.value || "").trim();

      if (!/^1\d{10}$/.test(phone)) {
        showToast("请输入正确的 11 位手机号码", "error");
        return;
      }

      saveBooking({
        id: `BK-${Date.now().toString().slice(-6)}`,
        centerName: center ? center.name : "官方授权服务中心",
        date,
        slot,
        name,
        phone,
        note
      });

      e.target.reset();
      closeModal("booking-modal");
      showToast(`已成功预约 ${date} ${slot} 到店服务`, "success");
    });

    document.getElementById("btn-my-records")?.addEventListener("click", () => {
      renderRecordsModal();
      openModal("records-modal");
    });
  }

  /* ================= 在线客服助手 ================= */
  function appendChatMsg(text, role) {
    const box = document.getElementById("chat-messages");
    if (!box) return;
    const div = document.createElement("div");
    div.className = `chat-msg ${role}`;
    div.textContent = text;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  function getBotReply(q) {
    const s = q.toLowerCase();
    if (s.includes("报修") || s.includes("维修") || s.includes("寄修")) {
      return "您可在页面上方“在线报修”填写设备型号与故障描述，提交后会立即生成工单号。保修期内非人为故障支持顺丰双向免邮寄修！";
    }
    if (s.includes("保修") || s.includes("质保") || s.includes("过保")) {
      return "星澜全系整机默认享 1 年官方联保，维修更换配件另享 90 天延保。您可在“保修查询”输入 SN 序列号查看剩余天数。";
    }
    if (s.includes("运费") || s.includes("上门") || s.includes("收费")) {
      return "保修期内非人为故障享受双向免邮；保外检测若您放弃维修，不会产生任何检测费或人工费，详情可查阅“配件价格”板块。";
    }
    if (s.includes("退") || s.includes("换")) {
      return "支持签收后 7 天无理由退货、15 天质量问题换货。点击“退换货申请”卡片即可快速发起审核。";
    }
    if (s.includes("人工") || s.includes("电话") || s.includes("客服")) {
      return "已为您标记转接需求。当前也可直接拨打官方服务热线 400-800-9620（每日 08:30–20:30），或提交工单并备注“加急回电”。";
    }
    return "收到您的问题！建议您尝试在顶部搜索框输入工单号（WO-...）、序列号（XL...）或关键词。如需进一步协助，点击“联系人工”即可查看热线与加急渠道。";
  }

  function toggleChat(forceState) {
    const drawer = document.getElementById("chat-drawer");
    const fab = document.getElementById("chat-fab");
    if (!drawer || !fab) return;
    const nextOpen = typeof forceState === "boolean" ? forceState : drawer.hidden;
    drawer.hidden = !nextOpen;
    fab.setAttribute("aria-expanded", String(nextOpen));
    if (nextOpen) {
      const msgs = document.getElementById("chat-messages");
      if (msgs && msgs.children.length === 0) {
        appendChatMsg("您好，欢迎来到星澜智造售后服务中心！请问有什么可以帮您？", "bot");
      }
      document.getElementById("chat-input")?.focus();
    }
  }

  function bindChat() {
    document.getElementById("chat-fab")?.addEventListener("click", () => toggleChat());
    document.getElementById("footer-open-chat")?.addEventListener("click", () => toggleChat(true));
    document.getElementById("chat-close")?.addEventListener("click", () => toggleChat(false));

    document.querySelectorAll("[data-chat-q]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const q = btn.dataset.chatQ || "";
        appendChatMsg(q, "user");
        setTimeout(() => appendChatMsg(getBotReply(q), "bot"), 260);
      });
    });

    document.getElementById("chat-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("chat-input");
      const q = (input?.value || "").trim();
      if (!q) return;
      appendChatMsg(q, "user");
      input.value = "";
      setTimeout(() => appendChatMsg(getBotReply(q), "bot"), 280);
    });
  }

  /* ================= 初始化 ================= */
  function init() {
    bindNavigation();
    bindHeroSearch();
    bindRepairForm();
    bindTrackPanel();
    bindWarrantyPanel();
    renderPricingCategories();
    renderPricingTable();
    renderFaqCategories();
    renderFaqs();
    renderCityPills();
    renderCenters();
    bindModals();
    bindChat();
    updateRecordsBadge();

    document.getElementById("faq-search-input")?.addEventListener("input", renderFaqs);
    document.getElementById("center-search-input")?.addEventListener("input", renderCenters);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
