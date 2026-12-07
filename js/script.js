console.log("Portafolio iniciado correctamente.");

const accordionItems = document.querySelectorAll("#conocimientos details");

accordionItems.forEach((item) => {
    item.addEventListener("toggle", () => {
        if (!item.open) return;

        accordionItems.forEach((otherItem) => {
            if (otherItem !== item) {
                otherItem.open = false;
            }
        });
    });
});

const contentContainer = document.querySelector("#contenedor");
const complementaryAside = contentContainer?.querySelector(":scope > aside");

if (contentContainer && complementaryAside) {
    const asideToggle = document.createElement("button");
    asideToggle.type = "button";
    asideToggle.className = "aside-toggle";
    asideToggle.setAttribute("aria-expanded", "true");
    asideToggle.setAttribute("aria-controls", "complementary-aside");

    complementaryAside.id = "complementary-aside";

    const toggleIcon = document.createElement("span");
    toggleIcon.className = "aside-toggle-icon";
    toggleIcon.setAttribute("aria-hidden", "true");
    toggleIcon.textContent = "›";

    const toggleText = document.createElement("span");
    toggleText.className = "aside-toggle-text";
    toggleText.textContent = "Ocultar panel";

    asideToggle.append(toggleIcon, toggleText);

    asideToggle.addEventListener("click", () => {
        const isCollapsed = contentContainer.classList.toggle("aside-collapsed");
        asideToggle.setAttribute("aria-expanded", String(!isCollapsed));
        toggleIcon.textContent = isCollapsed ? "‹" : "›";
        toggleText.textContent = isCollapsed ? "Mostrar panel" : "Ocultar panel";
    });

    contentContainer.appendChild(asideToggle);
}