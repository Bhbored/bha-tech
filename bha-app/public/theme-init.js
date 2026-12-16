(() => {
  let theme = "dark";
  try {
    if (localStorage.getItem("bha-theme") === "light") theme = "light";
  } catch {
    // Private browsing can disable local storage.
  }
  document.documentElement.dataset.theme = theme;
  document.documentElement.classList.toggle("light", theme === "light");
  if (theme === "light") document.querySelector('meta[name="theme-color"]').content = "#f8f8f7";
})();
