// useAutoResize.js
import { useEffect } from "react";

export default function useAutoResize() {
  useEffect(() => {
    const resize = () => {
      const width = document.documentElement.scrollWidth;
      const height = document.documentElement.scrollHeight;
      window.resizeTo(width, height);
    };

    // roda uma vez no início
    resize();

    // observa mudanças no DOM
    const observer = new MutationObserver(resize);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true });

    // também redimensiona se a janela mudar
    window.addEventListener("resize", resize);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);
}
