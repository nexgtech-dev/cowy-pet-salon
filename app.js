/* Cowy Pet Salon - separate grooming and supplies counters, local-only */
(function () {
  "use strict";

  var form = document.getElementById("pet-form");
  if (!form) return;

  var groomPet = document.getElementById("groom-pet");
  var groomPetError = document.getElementById("groom-pet-error");
  var groomCoat = document.getElementById("groom-coat");
  var groomCoatError = document.getElementById("groom-coat-error");
  var groomSlot = document.getElementById("groom-slot");
  var supplyItem = document.getElementById("supply-item");
  var supplyItemError = document.getElementById("supply-item-error");
  var supplyVariant = document.getElementById("supply-variant");
  var preferredDay = document.getElementById("preferred-day");
  var dayError = document.getElementById("day-error");
  var flexible = document.getElementById("flexible");
  var dayFields = document.querySelector("[data-day-fields]");
  var petNote = document.getElementById("pet-note");
  var summaryNote = document.querySelector("[data-summary-note]");
  var summaryCard = document.querySelector(".summary");
  var resetButton = document.querySelector("[data-reset]");
  var submitButton = form.querySelector('button[type="submit"]');
  var fallbackNote = document.querySelector("[data-js-fallback]");

  var summary = {
    groomPet: document.querySelector('[data-summary="groomPet"]'),
    groomCoat: document.querySelector('[data-summary="groomCoat"]'),
    groomSlot: document.querySelector('[data-summary="groomSlot"]'),
    groomDay: document.querySelector('[data-summary="groomDay"]'),
    groomFlex: document.querySelector('[data-summary="groomFlex"]'),
    supplyItem: document.querySelector('[data-summary="supplyItem"]'),
    supplyVariant: document.querySelector('[data-summary="supplyVariant"]')
  };

  var today = startOfDay(new Date());
  var maxDate = new Date(today.getFullYear() + 2, today.getMonth(), today.getDate());
  preferredDay.min = toISODate(today);
  preferredDay.max = toISODate(maxDate);

  document.querySelectorAll(".error").forEach(function (node) {
    node.setAttribute("role", "alert");
  });

  function startOfDay(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  function toISODate(date) {
    return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
  }

  function parseISODate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    var parts = value.split("-").map(Number);
    var date = new Date(parts[0], parts[1] - 1, parts[2]);
    if (date.getFullYear() !== parts[0] || date.getMonth() !== parts[1] - 1 || date.getDate() !== parts[2]) return null;
    return startOfDay(date);
  }

  function formatDate(date) {
    var weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return weekdays[date.getDay()] + ", " + date.getDate() + " " + months[date.getMonth()] + " " + date.getFullYear();
  }

  function routeValue() {
    var checked = form.querySelector('input[name="route"]:checked');
    return checked ? checked.value : "Grooming";
  }

  function setError(input, node, message) {
    if (message) {
      node.textContent = message;
      node.hidden = false;
      if (input) input.setAttribute("aria-invalid", "true");
    } else {
      node.textContent = "";
      node.hidden = true;
      if (input) input.removeAttribute("aria-invalid");
    }
  }

  function validateText(input, node, message) {
    var ok = Boolean(input.value.trim());
    setError(input, node, ok ? "" : message);
    return ok;
  }

  function validateDay(report) {
    if (routeValue() === "Supplies" || flexible.checked || !preferredDay.value) {
      if (report) setError(preferredDay, dayError, "");
      return true;
    }
    var parsed = parseISODate(preferredDay.value);
    var message = "";
    if (!parsed) message = "Enter a valid calendar date.";
    else if (parsed < today) message = "Choose today or a later date.";
    else if (parsed > maxDate) message = "Choose a date within the next two years.";
    setError(preferredDay, dayError, message);
    return !message;
  }

  function dayLabel() {
    if (flexible.checked) return "Flexible";
    var parsed = parseISODate(preferredDay.value);
    return parsed ? formatDate(parsed) : "Not given";
  }

  function setText(node, value) {
    if (!node) return;
    node.textContent = value;
    node.classList.toggle("is-empty", value === "Not given" || value === "Not entered" || value === "No question text");
  }

  function updateSummary() {
    var route = routeValue();
    var day = dayLabel();
    var flex = flexible.checked ? "Yes, any day" : "No";

    if (route === "Supplies") {
      setText(summary.supplyItem, supplyItem.value.trim() || "Not given");
      setText(summary.supplyVariant, supplyVariant.value.trim() || "Not given");
    } else {
      setText(summary.groomPet, groomPet.value.trim() || "Not given");
      setText(summary.groomCoat, groomCoat.value.trim() || "Not given");
      setText(summary.groomSlot, groomSlot.value);
      setText(summary.groomDay, day);
      setText(summary.groomFlex, flex);
    }
  }

  function applyRoute(route) {
    var isGrooming = route === "Grooming";
    dayFields.hidden = !isGrooming;
    flexible.disabled = !isGrooming;
    preferredDay.disabled = !isGrooming || flexible.checked;

    form.querySelectorAll("[data-route-panel]").forEach(function (panel) {
      var active = panel.getAttribute("data-route-panel") === route;
      panel.hidden = !active;
      panel.querySelectorAll("input, select, textarea").forEach(function (input) {
        input.disabled = !active || (input === preferredDay && flexible.checked);
      });
    });
    document.querySelectorAll("[data-summary-group]").forEach(function (group) {
      group.hidden = group.getAttribute("data-summary-group") !== route;
    });
    setError(groomPet, groomPetError, "");
    setError(groomCoat, groomCoatError, "");
    setError(supplyItem, supplyItemError, "");
    updateSummary();
  }

  form.querySelectorAll('input[name="route"]').forEach(function (radio) {
    radio.addEventListener("change", function () {
      applyRoute(radio.value);
      summaryNote.textContent = "Pick a counter and fill the visible fields to build a sample.";
      summaryCard.removeAttribute("data-state");
    });
  });

  [groomPet, groomCoat, supplyItem, supplyVariant, groomSlot, petNote].forEach(function (input) {
    input.addEventListener("input", updateSummary);
    input.addEventListener("change", updateSummary);
  });

  preferredDay.addEventListener("input", function () {
    validateDay(true);
    updateSummary();
  });

  flexible.addEventListener("change", function () {
    if (flexible.checked) {
      preferredDay.value = "";
      preferredDay.disabled = true;
      setError(preferredDay, dayError, "");
    } else {
      preferredDay.disabled = false;
    }
    updateSummary();
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var route = routeValue();

    if (route === "Grooming") {
      var petOK = validateText(groomPet, groomPetError, "Add the pet type and size.");
      var coatOK = validateText(groomCoat, groomCoatError, "Describe the coat or grooming needs.");
      if (!petOK) { groomPet.focus(); return; }
      if (!coatOK) { groomCoat.focus(); return; }
    } else {
      var itemOK = validateText(supplyItem, supplyItemError, "Add the product you want to check.");
      if (!itemOK) { supplyItem.focus(); return; }
    }

    if (!validateDay(true)) { preferredDay.focus(); return; }

    summaryNote.textContent = "Sample enquiry prepared locally. Nothing was sent or booked. The salon confirms services, products and the actual day directly.";
    updateSummary();
    summaryCard.setAttribute("data-state", "complete");
  });

  if (resetButton) {
    resetButton.addEventListener("click", function () {
      form.reset();
      preferredDay.disabled = false;
      flexible.disabled = false;
      setError(groomPet, groomPetError, "");
      setError(groomCoat, groomCoatError, "");
      setError(supplyItem, supplyItemError, "");
      setError(preferredDay, dayError, "");
      applyRoute("Grooming");
      summaryNote.textContent = "Pick a counter and fill the visible fields to build a sample.";
      summaryCard.removeAttribute("data-state");
      document.getElementById("route-grooming").focus();
    });
  }

  applyRoute("Grooming");

  submitButton.disabled = false;
  if (fallbackNote) fallbackNote.hidden = true;
})();
