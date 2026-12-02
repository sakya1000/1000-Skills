/* ===== 共用功能 + 預約系統 + 定價 ===== */

(function () {
  function initVisitorCounter() {
    const key = "thousand_skills_visits";
    let count = parseInt(localStorage.getItem(key) || "0", 10);
    count += 1;
    localStorage.setItem(key, String(count));
    const el = document.getElementById("visitor-count");
    if (el) el.textContent = count.toLocaleString("zh-HK");
  }

  function initSearch() {
    const input = document.getElementById("skill-search");
    const grid = document.getElementById("skills-grid");
    if (!input || !grid) return;

    input.addEventListener("input", function () {
      const q = this.value.trim().toLowerCase();
      const cards = grid.querySelectorAll(".skill-card");
      let visible = 0;

      cards.forEach((card) => {
        const name = (card.dataset.name || "").toLowerCase();
        const cat = (card.dataset.category || "").toLowerCase();
        const match = !q || name.includes(q) || cat.includes(q);
        card.style.display = match ? "" : "none";
        if (match) visible++;
      });

      let empty = grid.querySelector(".no-results");
      if (visible === 0) {
        if (!empty) {
          empty = document.createElement("div");
          empty.className = "no-results";
          empty.textContent = "找不到符合的技能";
          grid.appendChild(empty);
        }
      } else if (empty) {
        empty.remove();
      }
    });
  }

  function initReveal() {
    document.querySelectorAll(".skill-card").forEach((card) => {
      card.addEventListener("click", function () {
        if (window.matchMedia("(hover: none)").matches) {
          this.classList.toggle("revealed");
        }
      });
    });
  }

  function formatPrice(skill) {
    if (!skill.price) return "";
    return `HK$${skill.price}<span> / ${skill.unit || "小時"}</span>`;
  }

  function renderSkillsGrid() {
    const grid = document.getElementById("skills-grid");
    if (!grid || !window.SKILLS) return;

    grid.innerHTML = "";
    window.SKILLS.forEach((skill) => {
      const a = document.createElement("a");
      a.href = `pages/skill.html?id=${encodeURIComponent(skill.id)}`;
      a.className = "skill-card";
      a.dataset.name = skill.name;
      a.dataset.category = skill.category;
      a.setAttribute("aria-label", skill.name);

      const priceHtml = skill.price
        ? `<span class="skill-price"><strong>HK$${skill.price}</strong> / ${skill.unit || "小時"}</span>`
        : "";

      a.innerHTML = `
        <div class="img-wrap">
          <div class="placeholder">◈</div>
        </div>
        <div class="label">
          <div class="category-tag">${skill.category}</div>
          <div>${skill.name}</div>
          ${priceHtml}
        </div>
      `;
      grid.appendChild(a);
    });
  }

  function initSkillDetail() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    if (!id || !window.SKILLS) return;

    const skill = window.SKILLS.find((s) => s.id === id);
    if (!skill) {
      const titleEl = document.getElementById("skill-title");
      if (titleEl) titleEl.textContent = "找不到此技能";
      return;
    }

    document.getElementById("skill-title").textContent = skill.name;
    document.getElementById("skill-category").textContent = skill.category;
    document.getElementById("skill-desc").textContent = skill.desc;
    document.title = `${skill.name} · 千技能`;

    // 定價顯示
    const priceEl = document.getElementById("skill-price");
    if (priceEl && skill.price) {
      priceEl.innerHTML = `HK$${skill.price} <span>/ ${skill.unit || "小時"}</span>`;
      priceEl.style.display = "";
    }

    const photoSlot = document.getElementById("photo-slot");
    const videoSlot = document.getElementById("video-slot");
    if (photoSlot) {
      photoSlot.innerHTML = `
        <span class="slot-label">案例照片</span>
        <div style="text-align:center;padding:1rem;">
          <div style="font-size:2rem;margin-bottom:0.5rem;opacity:0.35;">◈</div>
          <div>請放入 assets/${skill.id}.jpg</div>
        </div>
      `;
    }
    if (videoSlot) {
      videoSlot.innerHTML = `
        <span class="slot-label">案例影片</span>
        <div style="text-align:center;padding:1rem;">
          <div style="font-size:2rem;margin-bottom:0.5rem;opacity:0.35;">▶</div>
          <div>請放入 assets/${skill.id}.mp4</div>
        </div>
      `;
    }

    const bookBtn = document.getElementById("btn-book");
    if (bookBtn) {
      bookBtn.dataset.skillId = skill.id;
      bookBtn.dataset.skillName = skill.name;
    }
  }

  // ---------- 預約系統 ----------
  const BOOKINGS_KEY = "thousand_skills_bookings";

  function getBookings() {
    try {
      return JSON.parse(localStorage.getItem(BOOKINGS_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function saveBooking(data) {
    const list = getBookings();
    list.unshift({
      ...data,
      id: "bk_" + Date.now(),
      createdAt: new Date().toISOString(),
      status: "pending",
    });
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(list));
  }

  function openBookingModal(skillId, skillName) {
    const overlay = document.getElementById("booking-modal");
    if (!overlay) return;

    const form = document.getElementById("booking-form");
    const success = document.getElementById("booking-success");
    form.style.display = "block";
    success.classList.remove("show");
    form.reset();
    form.querySelectorAll(".form-group").forEach((g) => g.classList.remove("has-error"));

    document.getElementById("booking-skill-name").textContent = skillName || "選定技能";
    document.getElementById("booking-skill-id").value = skillId || "";

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateInput = document.getElementById("booking-date");
    if (dateInput) {
      dateInput.min = new Date().toISOString().split("T")[0];
      dateInput.value = tomorrow.toISOString().split("T")[0];
    }

    overlay.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeBookingModal() {
    const overlay = document.getElementById("booking-modal");
    if (overlay) {
      overlay.classList.remove("open");
      document.body.style.overflow = "";
    }
  }

  function validateBookingForm(form) {
    let valid = true;
    const fields = [
      { id: "booking-name", required: true },
      { id: "booking-contact", required: true },
      { id: "booking-date", required: true },
      { id: "booking-time", required: true },
      { id: "booking-mode", required: true },
    ];

    fields.forEach(({ id, required }) => {
      const el = document.getElementById(id);
      const group = el?.closest(".form-group");
      if (!group) return;
      const value = (el.value || "").trim();
      if (required && !value) {
        group.classList.add("has-error");
        valid = false;
      } else {
        group.classList.remove("has-error");
      }
    });
    return valid;
  }

  function handleBookingSubmit(e) {
    e.preventDefault();
    const form = e.target;
    if (!validateBookingForm(form)) return;

    const data = {
      skillId: document.getElementById("booking-skill-id").value,
      skillName: document.getElementById("booking-skill-name").textContent,
      name: document.getElementById("booking-name").value.trim(),
      contact: document.getElementById("booking-contact").value.trim(),
      date: document.getElementById("booking-date").value,
      time: document.getElementById("booking-time").value,
      mode: document.getElementById("booking-mode").value,
      note: document.getElementById("booking-note").value.trim(),
    };

    saveBooking(data);

    form.style.display = "none";
    document.getElementById("booking-success").classList.add("show");

    const subject = encodeURIComponent(`【預約】${data.skillName} · ${data.date} ${data.time}`);
    const body = encodeURIComponent(
      `技能：${data.skillName}\n` +
        `姓名：${data.name}\n` +
        `聯絡：${data.contact}\n` +
        `日期：${data.date}\n` +
        `時段：${data.time}\n` +
        `形式：${data.mode}\n` +
        `備註：${data.note || "無"}\n`
    );
    const mailBtn = document.getElementById("btn-mailto");
    if (mailBtn) {
      mailBtn.href = `mailto:hello@example.com?subject=${subject}&body=${body}`;
    }
  }

  function initBooking() {
    document.querySelectorAll("[data-open-booking]").forEach((btn) => {
      btn.addEventListener("click", function () {
        const id = this.dataset.skillId || "";
        const name = this.dataset.skillName || this.dataset.openBooking || "技能";
        openBookingModal(id, name);
      });
    });

    const overlay = document.getElementById("booking-modal");
    if (overlay) {
      overlay.addEventListener("click", function (e) {
        if (e.target === overlay) closeBookingModal();
      });
      const closeBtn = overlay.querySelector(".modal-close");
      if (closeBtn) closeBtn.addEventListener("click", closeBookingModal);
    }

    const form = document.getElementById("booking-form");
    if (form) form.addEventListener("submit", handleBookingSubmit);

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeBookingModal();
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initVisitorCounter();
    initSearch();
    renderSkillsGrid();
    initReveal();
    initSkillDetail();
    initBooking();
  });
})();
