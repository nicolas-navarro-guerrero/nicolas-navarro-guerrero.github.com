const icon = document.getElementById("darkmode-icon");

function showIcon(theme) {
  icon.classList.toggle("fa-moon", theme === "light");
  icon.classList.toggle("fa-sun", theme === "dark");
}

showIcon(localStorage.getItem("theme") || "dark");

document.getElementById("darkModeToggle").addEventListener("click", function () {
  const currentTheme = document.documentElement.getAttribute("data-bs-theme");
  const newTheme = currentTheme === "dark" ? "light" : "dark";

  document.documentElement.setAttribute("data-bs-theme", newTheme);
  localStorage.setItem("theme", newTheme);
  showIcon(newTheme);
});
