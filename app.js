document.addEventListener("DOMContentLoaded", () => {
  // 1. Đóng/mở menu điều hướng trên màn hình điện thoại
  const navToggle = document.getElementById("navToggle");
  const primaryNav = document.getElementById("primaryNav");

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = primaryNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    // Tự động thu gọn menu sau khi người dùng chọn một mục
    primaryNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        primaryNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Lọc thẻ kỹ năng theo nhóm (Tất cả / Web / Văn phòng)
  const filterButtons = document.querySelectorAll(".filter-btn");
  const skillCards = document.querySelectorAll("#skillsGrid .info-card");

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedFilter = button.dataset.filter || "all";

      filterButtons.forEach((btn) => btn.classList.remove("is-active"));
      button.classList.add("is-active");

      skillCards.forEach((card) => {
        const category = card.dataset.category;
        const shouldShow = selectedFilter === "all" || category === selectedFilter;
        card.classList.toggle("is-hidden", !shouldShow);
      });
    });
  });

  // 3. Sao chép đoạn giới thiệu ngắn và báo trạng thái trực tiếp trên UI (không dùng alert)
  const copyInfoBtn = document.getElementById("copyInfoBtn");
  const copyFeedback = document.getElementById("copyFeedback");
  const introText =
    "Nguyễn Thị Lệ Tuyên — Sinh viên tại VNUF2 (Đồng Nai). Đang rèn luyện HTML5, CSS3, JavaScript thuần và kỹ năng tin học văn phòng.";

  if (copyInfoBtn && copyFeedback) {
    copyInfoBtn.addEventListener("click", async () => {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(introText);
        } else {
          // Dự phòng khi mở file trực tiếp qua giao thức file://
          const tempInput = document.createElement("textarea");
          tempInput.value = introText;
          tempInput.setAttribute("readonly", "");
          tempInput.style.position = "absolute";
          tempInput.style.left = "-9999px";
          document.body.appendChild(tempInput);
          tempInput.select();
          document.execCommand("copy");
          document.body.removeChild(tempInput);
        }
        copyFeedback.textContent = "Đã sao chép đoạn giới thiệu vào bộ nhớ tạm.";
      } catch (error) {
        copyFeedback.textContent = "Không thể sao chép tự động, bạn có thể chọn và sao chép thủ công.";
      }
    });
  }

  // 4. Cập nhật năm hiện tại ở chân trang
  const currentYearEl = document.getElementById("currentYear");
  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  // 5. Xử lý form gửi lời chúc (validate + gửi fetch tới Google Apps Script Web App)
  // Dán URL Web App của Google Apps Script vào biến bên dưới khi bạn triển khai backend
  const GAS_WEB_APP_URL = "";

  const wishForm = document.getElementById("wishForm");
  const senderNameInput = document.getElementById("senderName");
  const senderRelationInput = document.getElementById("senderRelation");
  const wishMessageInput = document.getElementById("wishMessage");
  const senderNameError = document.getElementById("senderNameError");
  const wishMessageError = document.getElementById("wishMessageError");
  const wishSubmitBtn = document.getElementById("wishSubmitBtn");
  const wishStatus = document.getElementById("wishStatus");

  // Hiển thị thông báo trạng thái ngay trên giao diện (không dùng alert)
  function showWishStatus(message, type) {
    if (!wishStatus) return;
    wishStatus.textContent = message;
    wishStatus.className = "form-status is-visible";
    if (type) {
      wishStatus.classList.add(type === "error" ? "is-error" : "is-success");
    }
  }

  // Kiểm tra dữ liệu đầu vào trước khi gửi
  function validateWishForm() {
    let isValid = true;
    const nameValue = senderNameInput ? senderNameInput.value.trim() : "";
    const messageValue = wishMessageInput ? wishMessageInput.value.trim() : "";

    if (nameValue.length < 2) {
      if (senderNameError) senderNameError.textContent = "Vui lòng nhập tên của bạn (ít nhất 2 ký tự).";
      if (senderNameInput) senderNameInput.classList.add("is-invalid");
      isValid = false;
    } else {
      if (senderNameError) senderNameError.textContent = "";
      if (senderNameInput) senderNameInput.classList.remove("is-invalid");
    }

    if (messageValue.length < 5) {
      if (wishMessageError) wishMessageError.textContent = "Vui lòng nhập lời chúc (ít nhất 5 ký tự).";
      if (wishMessageInput) wishMessageInput.classList.add("is-invalid");
      isValid = false;
    } else {
      if (wishMessageError) wishMessageError.textContent = "";
      if (wishMessageInput) wishMessageInput.classList.remove("is-invalid");
    }

    return isValid;
  }

  // Hàm gửi dữ liệu bằng FormData tương thích với doPost(e) của Google Apps Script
  async function submitWishToAppsScript(payload) {
    const formData = new FormData();
    formData.append("senderName", payload.senderName);
    formData.append("senderRelation", payload.senderRelation);
    formData.append("wishMessage", payload.wishMessage);
    formData.append("submittedAt", new Date().toISOString());

    const response = await fetch(GAS_WEB_APP_URL, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return response;
  }

  if (wishForm) {
    // Xóa thông báo lỗi ngay khi người dùng gõ lại
    [senderNameInput, wishMessageInput].forEach((field) => {
      if (!field) return;
      field.addEventListener("input", () => {
        field.classList.remove("is-invalid");
        if (field === senderNameInput && senderNameError) senderNameError.textContent = "";
        if (field === wishMessageInput && wishMessageError) wishMessageError.textContent = "";
      });
    });

    wishForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      if (!validateWishForm()) {
        showWishStatus("Vui lòng kiểm tra lại các trường còn thiếu trước khi gửi.", "error");
        return;
      }

      const payload = {
        senderName: senderNameInput.value.trim(),
        senderRelation: senderRelationInput ? senderRelationInput.value.trim() : "",
        wishMessage: wishMessageInput.value.trim(),
      };

      if (wishSubmitBtn) {
        wishSubmitBtn.disabled = true;
        wishSubmitBtn.textContent = "Đang gửi...";
      }

      try {
        if (GAS_WEB_APP_URL) {
          await submitWishToAppsScript(payload);
          showWishStatus(
            `Cảm ơn ${payload.senderName}! Lời chúc của bạn đã được gửi thành công.`,
            "success"
          );
        } else {
          // Chế độ chạy thử trên máy khi chưa gắn URL Google Apps Script
          showWishStatus(
            `Cảm ơn ${payload.senderName}! Lời chúc của bạn đã được ghi nhận thành công.`,
            "success"
          );
        }
        wishForm.reset();
      } catch (error) {
        showWishStatus(
          "Không thể gửi lời chúc lúc này. Vui lòng kiểm tra kết nối mạng và thử lại.",
          "error"
        );
      } finally {
        if (wishSubmitBtn) {
          wishSubmitBtn.disabled = false;
          wishSubmitBtn.textContent = "Gửi lời chúc";
        }
      }
    });
  }

  // 6. Xử lý form tạo màu cho trang (cập nhật biến :root theo thời gian thực & lưu trình duyệt)
  const THEME_STORAGE_KEY = "lt_page_theme";
  const THEME_PRESETS = {
    forest: {
      primary: "#1f4e3d",
      accent: "#b45309",
      pageBg: "#f4f6f0",
      surfaceBg: "#ffffff",
      textMain: "#18261f",
    },
    ocean: {
      primary: "#1d4ed8",
      accent: "#0f766e",
      pageBg: "#f2f6fb",
      surfaceBg: "#ffffff",
      textMain: "#172536",
    },
    warm: {
      primary: "#9a3412",
      accent: "#1f4e3d",
      pageBg: "#fbf6f0",
      surfaceBg: "#ffffff",
      textMain: "#2b1e16",
    },
    dark: {
      primary: "#2d8a68",
      accent: "#e08e45",
      pageBg: "#111815",
      surfaceBg: "#1a2420",
      textMain: "#eef3ef",
    },
  };

  const themeForm = document.getElementById("themeForm");
  const resetThemeBtn = document.getElementById("resetThemeBtn");
  const themeStatus = document.getElementById("themeStatus");
  const presetButtons = document.querySelectorAll(".preset-btn");

  const themeFields = [
    { key: "primary", colorEl: document.getElementById("primaryColor"), hexEl: document.getElementById("primaryColorHex") },
    { key: "accent", colorEl: document.getElementById("accentColor"), hexEl: document.getElementById("accentColorHex") },
    { key: "pageBg", colorEl: document.getElementById("pageBgColor"), hexEl: document.getElementById("pageBgColorHex") },
    { key: "surfaceBg", colorEl: document.getElementById("surfaceBgColor"), hexEl: document.getElementById("surfaceBgColorHex") },
    { key: "textMain", colorEl: document.getElementById("textColor"), hexEl: document.getElementById("textColorHex") },
  ];

  // Kiểm tra định dạng mã màu hex 6 ký tự (#RRGGBB)
  function isValidHex(value) {
    return /^#[0-9a-fA-F]{6}$/.test(value);
  }

  // Pha trộn 2 mã màu hex để tự tạo màu phụ hài hòa (viền, nền nhẹ, hover)
  function mixHex(hexA, hexB, weightA) {
    const parse = (hex) => [
      parseInt(hex.slice(1, 3), 16),
      parseInt(hex.slice(3, 5), 16),
      parseInt(hex.slice(5, 7), 16),
    ];
    const [r1, g1, b1] = parse(hexA);
    const [r2, g2, b2] = parse(hexB);
    const w2 = 1 - weightA;
    const toHex = (num) => Math.round(num).toString(16).padStart(2, "0");
    return `#${toHex(r1 * weightA + r2 * w2)}${toHex(g1 * weightA + g2 * w2)}${toHex(b1 * weightA + b2 * w2)}`;
  }

  // Hiển thị thông báo trạng thái của form tạo màu ngay trên UI
  function showThemeStatus(message, type) {
    if (!themeStatus) return;
    themeStatus.textContent = message;
    themeStatus.className = "form-status is-visible";
    themeStatus.classList.add(type === "error" ? "is-error" : "is-success");
  }

  // Áp dụng bảng màu vào các biến CSS trong :root
  function applyTheme(theme) {
    const rootStyle = document.documentElement.style;
    rootStyle.setProperty("--brand-primary", theme.primary);
    rootStyle.setProperty("--brand-primary-hover", mixHex(theme.primary, "#000000", 0.82));
    rootStyle.setProperty("--brand-accent", theme.accent);
    rootStyle.setProperty("--bg-page", theme.pageBg);
    rootStyle.setProperty("--bg-surface", theme.surfaceBg);
    rootStyle.setProperty("--text-main", theme.textMain);

    // Tự động tính màu chữ phụ, viền và nền thẻ phụ theo độ tương phản
    rootStyle.setProperty("--text-muted", mixHex(theme.textMain, theme.surfaceBg, 0.7));
    rootStyle.setProperty("--border-color", mixHex(theme.textMain, theme.surfaceBg, 0.16));
    rootStyle.setProperty("--bg-subtle", mixHex(theme.primary, theme.surfaceBg, 0.08));
    rootStyle.setProperty("--tag-bg", mixHex(theme.primary, theme.surfaceBg, 0.14));
    rootStyle.setProperty("--tag-text", mixHex(theme.primary, theme.textMain, 0.72));
  }

  // Đồng bộ giá trị giữa ô chọn màu và ô nhập mã hex
  function syncThemeInputs(theme) {
    themeFields.forEach(({ key, colorEl, hexEl }) => {
      if (colorEl) colorEl.value = theme[key];
      if (hexEl) {
        hexEl.value = theme[key].toUpperCase();
        hexEl.classList.remove("is-invalid");
      }
    });
  }

  function clearActivePresets() {
    presetButtons.forEach((btn) => btn.classList.remove("is-active"));
  }

  if (themeForm) {
    // Khôi phục màu đã lưu từ lần trước (nếu có)
    try {
      const savedRaw = localStorage.getItem(THEME_STORAGE_KEY);
      if (savedRaw) {
        const savedTheme = JSON.parse(savedRaw);
        const allValid = themeFields.every(({ key }) => isValidHex(savedTheme[key]));
        if (allValid) {
          applyTheme(savedTheme);
          syncThemeInputs(savedTheme);
          clearActivePresets();
        }
      }
    } catch (error) {
      // Bỏ qua nếu dữ liệu lưu trữ bị lỗi định dạng
    }

    // Chọn nhanh bảng màu gợi ý
    presetButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const presetKey = button.dataset.preset;
        const preset = THEME_PRESETS[presetKey];
        if (!preset) return;

        clearActivePresets();
        button.classList.add("is-active");
        applyTheme(preset);
        syncThemeInputs(preset);
        showThemeStatus(`Đã chuyển sang bảng màu "${button.textContent.trim()}". Bấm "Áp dụng & Lưu màu" để giữ lại.`, "success");
      });
    });

    // Cập nhật xem trước trực tiếp khi thay đổi từng ô màu hoặc gõ mã hex
    themeFields.forEach(({ colorEl, hexEl }) => {
      if (colorEl) {
        colorEl.addEventListener("input", () => {
          if (hexEl) {
            hexEl.value = colorEl.value.toUpperCase();
            hexEl.classList.remove("is-invalid");
          }
          clearActivePresets();
          const currentTheme = {};
          themeFields.forEach((f) => {
            currentTheme[f.key] = f.colorEl ? f.colorEl.value : THEME_PRESETS.forest[f.key];
          });
          applyTheme(currentTheme);
        });
      }

      if (hexEl) {
        hexEl.addEventListener("input", () => {
          const val = hexEl.value.trim();
          if (isValidHex(val)) {
            hexEl.classList.remove("is-invalid");
            if (colorEl) colorEl.value = val;
            clearActivePresets();
            const currentTheme = {};
            themeFields.forEach((f) => {
              currentTheme[f.key] = f.colorEl ? f.colorEl.value : THEME_PRESETS.forest[f.key];
            });
            applyTheme(currentTheme);
          } else {
            hexEl.classList.add("is-invalid");
          }
        });
      }
    });

    // Lưu màu khi submit form
    themeForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const nextTheme = {};
      let hasInvalidHex = false;

      themeFields.forEach(({ key, hexEl, colorEl }) => {
        const rawVal = hexEl ? hexEl.value.trim() : (colorEl ? colorEl.value : "");
        if (!isValidHex(rawVal)) {
          hasInvalidHex = true;
          if (hexEl) hexEl.classList.add("is-invalid");
        } else {
          if (hexEl) hexEl.classList.remove("is-invalid");
          nextTheme[key] = rawVal;
        }
      });

      if (hasInvalidHex) {
        showThemeStatus("Mã màu không hợp lệ. Vui lòng nhập đúng định dạng #RRGGBB (ví dụ: #1F4E3D).", "error");
        return;
      }

      applyTheme(nextTheme);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(nextTheme));
      } catch (error) {
        // Bỏ qua nếu trình duyệt chặn localStorage
      }
      showThemeStatus("Đã áp dụng và lưu bảng màu mới cho trang web.", "success");
    });

    // Đặt lại màu mặc định
    if (resetThemeBtn) {
      resetThemeBtn.addEventListener("click", () => {
        try {
          localStorage.removeItem(THEME_STORAGE_KEY);
        } catch (error) {
          // Bỏ qua nếu không truy cập được localStorage
        }
        applyTheme(THEME_PRESETS.forest);
        syncThemeInputs(THEME_PRESETS.forest);
        clearActivePresets();
        const defaultBtn = document.querySelector('.preset-btn[data-preset="forest"]');
        if (defaultBtn) defaultBtn.classList.add("is-active");
        showThemeStatus("Đã khôi phục bảng màu Rừng xanh mặc định.", "success");
      });
    }
  }
});
