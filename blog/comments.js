(() => {
  const GISCUS_CONFIG = {
    src: "https://giscus.app/client.js",
    "data-repo": "Unik-lif/unik-lif.github.io",
    "data-repo-id": "R_kgDONwJYXA",
    "data-category": "Announcements",
    "data-category-id": "DIC_kwDONwJYXM4DN27n",
    "data-mapping": "pathname",
    "data-strict": "0",
    "data-reactions-enabled": "1",
    "data-emit-metadata": "0",
    "data-input-position": "top",
    "data-theme": "light",
    "data-lang": "zh-CN",
    "data-loading": "lazy",
    crossorigin: "anonymous",
  };

  function setupCopyButtons() {
    const buttons = document.querySelectorAll("[data-copy-rss]");
    buttons.forEach((btn) => {
      btn.addEventListener("click", async () => {
        const url = btn.getAttribute("data-copy-rss");
        if (!url) return;
        const original = btn.textContent;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(url);
          } else {
            const input = document.createElement("input");
            input.value = url;
            document.body.appendChild(input);
            input.select();
            document.execCommand("copy");
            document.body.removeChild(input);
          }
          btn.textContent = "已复制";
          btn.classList.add("copied");
          setTimeout(() => {
            btn.textContent = original;
            btn.classList.remove("copied");
          }, 1800);
        } catch {
          window.prompt("复制 RSS 订阅地址：", url);
        }
      });
    });
  }

  function mountGiscus() {
    const mount = document.querySelector("[data-comments-mount]");
    if (!mount) return;
    const script = document.createElement("script");
    Object.entries(GISCUS_CONFIG).forEach(([key, value]) => {
      script.setAttribute(key, value);
    });
    script.async = true;
    mount.appendChild(script);
  }

  setupCopyButtons();
  mountGiscus();
})();
