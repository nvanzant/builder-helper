// A link to a question should open its answer.
const reveal = () => {
  const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  if (target instanceof HTMLDetailsElement) target.open = true;
};
addEventListener("hashchange", reveal);
document.querySelector('a[href="#agent"]').addEventListener("click", () => {
  document.getElementById("agent").open = true;
});
reveal();
for (const button of document.querySelectorAll("[data-copy]")) {
  const message = document.getElementById(button.dataset.copy);
  const said = button.parentElement.querySelector(".said");
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(message.textContent);
      said.textContent =
        button.dataset.copy === "rescue"
          ? "Copied. Open your project in your coding agent, paste and send."
          : "Copied. Open an empty folder in your coding agent, paste and send.";
    } catch {
      message.closest("details").open = true;
      message.focus();
      getSelection().selectAllChildren(message);
      said.textContent = "Your browser won’t copy it. The message is selected for you below.";
    }
  });
}
window.paper = paper;
try {
  paper(document.querySelector(".cover"));
} catch {
  // The still paper stays.
}
