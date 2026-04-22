import { useEffect, useState } from "react";

/**
 * Hook SSR-safe que retorna true quando a janela tem largura < 768px.
 * No servidor (SSR) sempre retorna false para evitar hidration mismatch.
 */
export default function useMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  return isMobile;
}
