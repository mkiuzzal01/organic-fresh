export function showToast({
  message,
  type = "success",
  position = "top",
  alignment = "right",
  duration = 3000,
}: {
  message: string;
  type?: "success" | "error" | "warning" | "info";
  position?: "top" | "bottom";
  alignment?: "left" | "center" | "right";
  duration?: number;
}) {
  if (typeof document === "undefined") return;

  let container = document.getElementById("toast-container");

  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.style.position = "fixed";
    container.style.display = "flex";
    container.style.flexDirection = "column";
    container.style.gap = "8px";
    container.style.zIndex = "9999";
    container.style.maxWidth = "90vw";

    container.style[position] = "20px";

    if (alignment === "left") container.style.left = "20px";
    if (alignment === "right") container.style.right = "20px";
    if (alignment === "center") {
      container.style.left = "50%";
      container.style.transform = "translateX(-50%)";
    }

    document.body.appendChild(container);
  }

  const typeStyles: Record<string, { bg: string; icon: string }> = {
    success: { bg: "#d1fae5", icon: "✓" },
    error: { bg: "#fee2e2", icon: "✕" },
    warning: { bg: "#fef3c7", icon: "!" },
    info: { bg: "#dbeafe", icon: "i" },
  };

  const { bg, icon } = typeStyles[type] || typeStyles.info;

  const toast = document.createElement("div");
  toast.style.background = bg;
  toast.style.border = "1px solid rgba(0,0,0,0.1)";
  toast.style.padding = "12px 16px";
  toast.style.borderRadius = "8px";
  toast.style.display = "flex";
  toast.style.alignItems = "center";
  toast.style.gap = "12px";
  toast.style.boxShadow = "0 4px 12px rgba(0,0,0,0.08)";
  toast.style.transform = "translateY(-10px) scale(0.95)";
  toast.style.opacity = "0";
  toast.style.transition = "all 0.25s ease";

  const iconEl = document.createElement("div");
  iconEl.style.fontWeight = "bold";
  iconEl.style.fontSize = "18px";
  iconEl.textContent = icon;

  const messageEl = document.createElement("div");
  messageEl.style.flex = "1";
  messageEl.style.fontSize = "14px";
  messageEl.style.color = "#111";
  messageEl.textContent = message;

  const btn = document.createElement("button");
  btn.type = "button";
  btn.style.background = "none";
  btn.style.border = "none";
  btn.style.color = "#888";
  btn.style.fontSize = "14px";
  btn.style.cursor = "pointer";
  btn.textContent = "✕";

  const dismiss = () => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(-10px) scale(0.95)";
    setTimeout(() => toast.remove(), 200);
  };

  btn.addEventListener("click", dismiss);

  toast.appendChild(iconEl);
  toast.appendChild(messageEl);
  toast.appendChild(btn);

  container.appendChild(toast);

  requestAnimationFrame(() => {
    toast.style.opacity = "1";
    toast.style.transform = "translateY(0) scale(1)";
  });

  setTimeout(dismiss, duration);
}
