(() => {
  const loginUrl = new URL("login/login.html", document.currentScript.src).href;
  const logoutButtons = Array.from(document.querySelectorAll(".prof-but"))
    .filter(button => button.textContent.trim().toUpperCase() === "LOG-OUT");

  for (const button of logoutButtons) {
    button.addEventListener("click", async () => {
      button.disabled = true;

      try {
        const response = await fetch("/users/logout", {
          method: "POST",
          credentials: "include",
        });
        if (!response.ok) {
          throw new Error(`Logout request failed (${response.status}).`);
        }

        sessionStorage.clear();
        window.location.href = loginUrl;
      } catch (error) {
        console.error("Failed to log out:", error);
        alert("Unable to log out. Please try again.");
        button.disabled = false;
      }
    });
  }
})();
