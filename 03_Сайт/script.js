/* ==========================================================================
   Интерактивность сайта фитнес-клуба «Грация»
   1. Мобильное меню (включая 360x800px)
   2. Анимация появления блоков при прокрутке
   3. Слайдер отзывов (index.html)
   4. Калькулятор абонемента на месяц (services.html) по точной матрице цен
   5. Маска телефона +7(XXX)-XXX-XX-XX и валидация формы (signup.html)
      + отправка в MySQL (submit_signup.php) с резервным сохранением в localStorage
   ========================================================================== */

(function () {
  "use strict";

  // 1. Мобильное меню
  const navToggle = document.getElementById("navToggle");
  const mainNav = document.getElementById("mainNav");
  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // 2. Анимация появления
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  // 3. Слайдер отзывов
  const track = document.getElementById("reviewsTrack");
  const prevBtn = document.getElementById("sliderPrev");
  const nextBtn = document.getElementById("sliderNext");
  const dotsWrap = document.getElementById("sliderDots");

  if (track && dotsWrap) {
    const slides = Array.from(track.children);
    let current = 0;
    let timer = null;

    const dots = slides.map((_, idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "slider-dot" + (idx === 0 ? " active" : "");
      dot.setAttribute("aria-label", `Отзыв ${idx + 1}`);
      dot.addEventListener("click", () => {
        goTo(idx);
        restartAuto();
      });
      dotsWrap.appendChild(dot);
      return dot;
    });

    function goTo(index) {
      current = (index + slides.length) % slides.length;
      track.style.transform = `translateX(-${current * 100}%)`;
      dots.forEach((d, i) => d.classList.toggle("active", i === current));
    }

    function restartAuto() {
      clearInterval(timer);
      timer = setInterval(() => goTo(current + 1), 5200);
    }

    if (prevBtn) prevBtn.addEventListener("click", () => { goTo(current - 1); restartAuto(); });
    if (nextBtn) nextBtn.addEventListener("click", () => { goTo(current + 1); restartAuto(); });

    track.addEventListener("mouseenter", () => clearInterval(timer));
    track.addEventListener("mouseleave", restartAuto);
    restartAuto();
  }

  // 4. Калькулятор примерной стоимости абонемента на месяц (services.html)
  // Точная таблица из файла «расчет примерной стоимости абонемента.txt»
  const calcForm = document.getElementById("costCalculator");
  if (calcForm) {
    const serviceSelect = document.getElementById("calcService");
    const lessonsRange = document.getElementById("calcLessonsRange");
    const lessonsValue = document.getElementById("calcLessonsValue");
    const totalEl = document.getElementById("calcTotal");
    const metaEl = document.getElementById("calcMeta");
    const serviceNameEl = document.getElementById("calcServiceName");
    const tariffNameEl = document.getElementById("calcTariffName");
    const perLessonEl = document.getElementById("calcPerLesson");

    const priceMatrix = {
      1: { name: "Йога", budget: 600, comfort: 650, intensive: 700 },
      2: { name: "Стретчинг", budget: 500, comfort: 550, intensive: 600 },
      3: { name: "Джампинг", budget: 650, comfort: 700, intensive: 750 },
      4: { name: "Пилатес", budget: 560, comfort: 600, intensive: 660 }
    };

    const tariffLabels = {
      budget: "Выгодный",
      comfort: "Комфортный",
      intensive: "Усиленный"
    };

    function formatRub(val) {
      return new Intl.NumberFormat("ru-RU").format(val) + " ₽";
    }

    function updateCalc() {
      const sId = serviceSelect.value;
      const service = priceMatrix[sId] || priceMatrix[1];
      const lessons = Math.min(12, Math.max(4, Number(lessonsRange.value) || 8));
      const tariffInput = calcForm.querySelector('input[name="tariff"]:checked');
      const tariffKey = tariffInput ? tariffInput.value : "budget";
      const onePrice = service[tariffKey];
      const total = onePrice * lessons;

      lessonsValue.textContent = String(lessons);
      totalEl.textContent = formatRub(total);
      serviceNameEl.textContent = service.name;
      tariffNameEl.textContent = tariffLabels[tariffKey];
      perLessonEl.textContent = formatRub(onePrice);
      metaEl.textContent = `${service.name} · ${lessons} зан. · тариф «${tariffLabels[tariffKey]}»`;
    }

    calcForm.addEventListener("input", updateCalc);
    calcForm.addEventListener("change", updateCalc);
    updateCalc();
  }

  // 5. Форма записи на пробное занятие (signup.html)
  const signupForm = document.getElementById("signupForm");
  if (signupForm) {
    const fullNameInput = document.getElementById("fullName");
    const phoneInput = document.getElementById("phone");
    const emailInput = document.getElementById("email");
    const serviceInput = document.getElementById("serviceId");
    const policyInput = document.getElementById("policy");
    const statusBox = document.getElementById("formStatus");
    const savedBody = document.getElementById("savedSignupsBody");
    const savedSection = document.getElementById("savedSignupsSection");

    const STORAGE_KEY = "gracia_trial_signups_v1";

    // Подстановка услуги из URL (?service=2)
    const params = new URLSearchParams(window.location.search);
    const presetService = params.get("service");
    if (presetService && serviceInput.querySelector(`option[value="${presetService}"]`)) {
      serviceInput.value = presetService;
    }

    // Маска +7(XXX)-XXX-XX-XX
    function formatPhone(raw) {
      let d = raw.replace(/\D/g, "");
      if (d.startsWith("8")) d = "7" + d.slice(1);
      if (d.length > 0 && !d.startsWith("7")) d = "7" + d;
      d = d.slice(0, 11);

      if (!d.length) return "";
      let res = "+7";
      if (d.length > 1) res += "(" + d.slice(1, 4);
      if (d.length >= 4) res += ")";
      if (d.length > 4) res += "-" + d.slice(4, 7);
      if (d.length > 7) res += "-" + d.slice(7, 9);
      if (d.length > 9) res += "-" + d.slice(9, 11);
      return res;
    }

    phoneInput.addEventListener("input", () => {
      phoneInput.value = formatPhone(phoneInput.value);
      clearErr("phone");
    });

    function setErr(field, msg) {
      const wrap = document.querySelector(`[data-field="${field}"]`);
      if (!wrap) return;
      wrap.classList.add("has-error");
      const errEl = wrap.querySelector(".field-error");
      if (errEl) errEl.textContent = msg;
    }

    function clearErr(field) {
      const wrap = document.querySelector(`[data-field="${field}"]`);
      if (wrap) wrap.classList.remove("has-error");
    }

    function showStatus(type, msg) {
      statusBox.className = "form-status " + type;
      statusBox.textContent = msg;
    }

    function validate() {
      let ok = true;
      const name = fullNameInput.value.trim();
      const phone = phoneInput.value.trim();
      const email = emailInput.value.trim();
      const serviceId = serviceInput.value;
      const policy = policyInput.checked;

      // ФИО: только кириллица и пробелы (минимум два слова)
      if (!/^[А-Яа-яЁё]+(?:\s+[А-Яа-яЁё]+)+$/.test(name)) {
        setErr("fullName", "Введите ФИО только кириллицей и пробелами (например: Иванова Анна).");
        ok = false;
      } else {
        clearErr("fullName");
      }

      // Телефон: строго +7(XXX)-XXX-XX-XX
      if (!/^\+7\(\d{3}\)-\d{3}-\d{2}-\d{2}$/.test(phone)) {
        setErr("phone", "Введите телефон в формате +7(XXX)-XXX-XX-XX.");
        ok = false;
      } else {
        clearErr("phone");
      }

      // Email
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        setErr("email", "Введите корректный адрес электронной почты.");
        ok = false;
      } else {
        clearErr("email");
      }

      // Услуга
      if (!serviceId) {
        setErr("serviceId", "Выберите интересующую услугу.");
        ok = false;
      } else {
        clearErr("serviceId");
      }

      // Согласие с политикой клуба
      if (!policy) {
        setErr("policy", "Необходимо согласиться с политикой клуба.");
        ok = false;
      } else {
        clearErr("policy");
      }

      return ok;
    }

    fullNameInput.addEventListener("input", () => clearErr("fullName"));
    emailInput.addEventListener("input", () => clearErr("email"));
    serviceInput.addEventListener("change", () => clearErr("serviceId"));
    policyInput.addEventListener("change", () => clearErr("policy"));

    function loadSaved() {
      try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); }
      catch { return []; }
    }

    function escapeHtml(s) {
      return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }

    function renderSaved() {
      if (!savedBody || !savedSection) return;
      const items = loadSaved();
      if (!items.length) {
        savedSection.style.display = "none";
        return;
      }
      savedSection.style.display = "block";
      savedBody.innerHTML = items.map(item => `
        <tr>
          <td>${escapeHtml(item.fullName)}</td>
          <td>${escapeHtml(item.phone)}</td>
          <td>${escapeHtml(item.email)}</td>
          <td>${escapeHtml(item.serviceTitle)}</td>
          <td>${escapeHtml(item.createdAt)}</td>
        </tr>
      `).join("");
    }

    signupForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      statusBox.className = "form-status";
      statusBox.textContent = "";

      if (!validate()) {
        showStatus("error", "Исправьте ошибки в форме и попробуйте отправить заявку снова.");
        return;
      }

      const serviceTitle = serviceInput.options[serviceInput.selectedIndex].text;
      const formData = new FormData(signupForm);
      formData.set("policy", policyInput.checked ? "1" : "0");

      const rec = {
        fullName: fullNameInput.value.trim(),
        phone: phoneInput.value.trim(),
        email: emailInput.value.trim(),
        serviceTitle,
        createdAt: new Date().toLocaleString("ru-RU")
      };

      let savedToDb = false;
      try {
        const resp = await fetch(signupForm.getAttribute("action"), {
          method: "POST",
          body: formData
        });
        if (resp.ok) {
          const data = await resp.json();
          if (data && data.ok) {
            savedToDb = true;
          } else if (data && data.errors) {
            Object.entries(data.errors).forEach(([k, msg]) => setErr(k, msg));
            showStatus("error", "Сервер отклонил заявку. Проверьте отмеченные поля.");
            return;
          }
        }
      } catch {
        // При открытии без PHP/XAMPP сохраняем локально
      }

      const list = loadSaved();
      list.unshift(rec);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 15)));
      renderSaved();

      signupForm.reset();
      if (savedToDb) {
        showStatus("success", "Заявка успешно отправлена и сохранена в базу данных MySQL! Администратор скоро свяжется с вами.");
      } else {
        showStatus("success", "Заявка прошла проверку и сохранена локально (для записи в MySQL откройте сайт через XAMPP/Apache).");
      }
    });

    renderSaved();
  }
})();
