const defaultSettings = {
  displayName: "",
  email: "",
  language: "en",
  username: "",
  password: "",
  twoFactor: false,
  darkMode: false,
  accent: "blue",
  fontSize: "medium",
  emailNotifications: true,
  pushNotifications: false,
  notificationFrequency: "daily",
};

const storageKey = "settingsManagementUI";
const sections = document.querySelectorAll(".nav-item");
const panels = document.querySelectorAll(".settings-panel");
const saveButton = document.getElementById("saveButton");
const resetButton = document.getElementById("resetButton");
const statusMessage = document.getElementById("statusMessage");

function getSavedSettings() {
  try {
    const saved = localStorage.getItem(storageKey);
    return saved ? JSON.parse(saved) : null;
  } catch (error) {
    console.warn("Unable to read settings from storage", error);
    return null;
  }
}

function saveSettings(settings) {
  localStorage.setItem(storageKey, JSON.stringify(settings));
}

function showMessage(message) {
  statusMessage.textContent = message;
  statusMessage.classList.add("visible");
  window.setTimeout(() => {
    statusMessage.classList.remove("visible");
  }, 2800);
}

function setActiveSection(sectionId) {
  sections.forEach((button) => {
    const active = button.dataset.section === sectionId;
    button.classList.toggle("active", active);
  });
  panels.forEach((panel) => {
    panel.classList.toggle("active", panel.id === sectionId);
  });
}

function applyTheme(settings) {
  document.body.dataset.theme = settings.darkMode ? "dark" : "light";
  document.body.style.color = settings.darkMode ? "#e2e8f0" : "var(--text)";
  document.body.style.background = settings.darkMode
    ? "#0f172a"
    : "linear-gradient(180deg, #eef2ff 0%, #f8fafc 100%)";
}

function populateForm(settings) {
  const forms = document.querySelectorAll("form");
  forms.forEach((form) => {
    Object.entries(settings).forEach(([key, value]) => {
      const field = form.elements[key];
      if (!field) return;
      if (field.type === "checkbox") {
        field.checked = Boolean(value);
      } else {
        field.value = value;
      }
    });
  });
  applyTheme(settings);
}

function collectSettings() {
  const collected = { ...defaultSettings };
  const forms = document.querySelectorAll("form");
  forms.forEach((form) => {
    Array.from(form.elements).forEach((element) => {
      if (!element.name) return;
      if (element.type === "checkbox") {
        collected[element.name] = element.checked;
      } else {
        collected[element.name] = element.value;
      }
    });
  });
  return collected;
}

function validateSettings(settings) {
  const errors = [];
  if (settings.displayName.trim().length === 0) {
    errors.push("Display name cannot be empty.");
  }
  if (settings.email && !settings.email.includes("@")) {
    errors.push("Enter a valid email address.");
  }
  if (settings.username.trim().length === 0) {
    errors.push("Username cannot be empty.");
  }
  return errors;
}

sections.forEach((button) => {
  button.addEventListener("click", () => {
    setActiveSection(button.dataset.section);
  });
});

saveButton.addEventListener("click", () => {
  const settings = collectSettings();
  const errors = validateSettings(settings);
  if (errors.length) {
    showMessage(errors[0]);
    return;
  }
  saveSettings(settings);
  applyTheme(settings);
  showMessage("Settings saved successfully.");
});

resetButton.addEventListener("click", () => {
  populateForm(defaultSettings);
  saveSettings(defaultSettings);
  showMessage("Settings reset to defaults.");
});

window.addEventListener("DOMContentLoaded", () => {
  const saved = getSavedSettings();
  populateForm(saved || defaultSettings);
});
