import { useEffect, useState } from "react";

export function ThemeProvider({
  children,
  defaultTheme = "dark",
  storageKey = "vite-ui-theme",
}: {
  children: React.ReactNode;
  defaultTheme?: "dark" | "light" | "system";
  storageKey?: string;
}) {
  const [theme, setTheme] = useState<"dark" | "light" | "system">(
    () => (localStorage.getItem(storageKey) as "dark" | "light" | "system") || defaultTheme
  );

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");

    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
      root.classList.add(systemTheme);
      return;
    }

    root.classList.add(theme);
  }, [theme]);

  const value = {
    theme,
    setTheme: (theme: "dark" | "light" | "system") => {
      localStorage.setItem(storageKey, theme);
      setTheme(theme);
    },
  };

  return <div className="contents">{children}</div>;
}
