"use client";

import * as React from "react";
import { useServerInsertedHTML } from "next/navigation";

export interface ThemeProviderProps {
  children?: React.ReactNode;
  attribute?: string | string[];
  defaultTheme?: string;
  enableSystem?: boolean;
  storageKey?: string;
  themes?: string[];
  forcedTheme?: string;
  enableColorScheme?: boolean;
  disableTransitionOnChange?: boolean;
  nonce?: string;
  value?: Record<string, string>;
  scriptProps?: React.ScriptHTMLAttributes<HTMLScriptElement>;
}

export interface UseThemeProps {
  themes: string[];
  forcedTheme?: string;
  setTheme: (theme: string) => void;
  theme?: string;
  resolvedTheme?: string;
  systemTheme?: "dark" | "light";
}

const ThemeContext = React.createContext<UseThemeProps | undefined>(undefined);

const defaultThemes = ["light", "dark"];

export function ThemeProvider({
  children,
  attribute = "class",
  defaultTheme = "dark",
  enableSystem = true,
  storageKey = "theme",
  themes = defaultThemes,
  forcedTheme,
  enableColorScheme = true,
  disableTransitionOnChange = false,
  nonce,
  value,
}: ThemeProviderProps) {
  const [theme, setThemeState] = React.useState<string>(() => {
    if (typeof window === "undefined") return defaultTheme;
    try {
      return localStorage.getItem(storageKey) || defaultTheme;
    } catch {
      return defaultTheme;
    }
  });

  const [systemTheme, setSystemTheme] = React.useState<"dark" | "light" | undefined>(() => {
    if (typeof window === "undefined") return undefined;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });

  const isInserted = React.useRef(false);

  // Inject initial blocking script into SSR HTML stream using useServerInsertedHTML
  // to prevent Flash of Unstyled Content (FOUC) without rendering a <script> tag
  // inside the React component tree (which triggers React 19 client-side errors).
  useServerInsertedHTML(() => {
    if (isInserted.current) return null;
    isInserted.current = true;
    const scriptCode = `(function(){try{var a=${JSON.stringify(
      attribute
    )},k=${JSON.stringify(storageKey)},d=${JSON.stringify(
      defaultTheme
    )},f=${JSON.stringify(forcedTheme)},th=${JSON.stringify(
      themes
    )},v=${JSON.stringify(value)},s=${JSON.stringify(
      enableSystem
    )},c=${JSON.stringify(enableColorScheme)};var el=document.documentElement;function u(t){var attrs=Array.isArray(a)?a:[a];attrs.forEach(function(att){if(att==='class'){var toRemove=v?th.map(function(x){return v[x]||x;}):th;el.classList.remove.apply(el.classList,toRemove);var val=v&&v[t]?v[t]:t;if(val)el.classList.add(val);}else{var val=v&&v[t]?v[t]:t;if(val){el.setAttribute(att,val);}else{el.removeAttribute(att);}}});if(c&&['light','dark'].indexOf(t)!==-1){el.style.colorScheme=t;}}if(f){u(f);}else{var stored;try{stored=localStorage.getItem(k);}catch(e){}var cur=stored||d;if(s&&cur==='system'){var m=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';u(m);}else{u(cur);}}}catch(e){}})();`;

    return (
      <script
        key="theme-script"
        nonce={nonce}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: scriptCode }}
      />
    );
  });

  const resolvedTheme = React.useMemo(() => {
    if (forcedTheme) return forcedTheme;
    if (theme === "system") return systemTheme;
    return theme;
  }, [forcedTheme, theme, systemTheme]);

  const applyTheme = React.useCallback(
    (targetTheme?: string) => {
      const active = targetTheme || resolvedTheme;
      if (!active || typeof window === "undefined") return;

      let cleanupTransitions: (() => void) | undefined;
      if (disableTransitionOnChange) {
        const css = document.createElement("style");
        if (nonce) css.setAttribute("nonce", nonce);
        css.appendChild(
          document.createTextNode(
            "*,*::before,*::after{-webkit-transition:none!important;-moz-transition:none!important;-o-transition:none!important;-ms-transition:none!important;transition:none!important}"
          )
        );
        document.head.appendChild(css);
        cleanupTransitions = () => {
          window.getComputedStyle(document.body);
          setTimeout(() => {
            document.head.removeChild(css);
          }, 1);
        };
      }

      const el = document.documentElement;
      const attrs = Array.isArray(attribute) ? attribute : [attribute];

      attrs.forEach((att) => {
        if (att === "class") {
          const toRemove = value ? themes.map((t) => value[t] || t) : themes;
          el.classList.remove(...toRemove);
          const val = value && value[active] ? value[active] : active;
          if (val) el.classList.add(val);
        } else {
          const val = value && value[active] ? value[active] : active;
          if (val) el.setAttribute(att, val);
          else el.removeAttribute(att);
        }
      });

      if (enableColorScheme && (active === "light" || active === "dark")) {
        el.style.colorScheme = active;
      }

      cleanupTransitions?.();
    },
    [attribute, disableTransitionOnChange, enableColorScheme, nonce, resolvedTheme, themes, value]
  );

  React.useEffect(() => {
    applyTheme();
  }, [applyTheme]);

  React.useEffect(() => {
    if (!enableSystem) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handleMedia = (e: MediaQueryListEvent | MediaQueryList) => {
      const sys = e.matches ? "dark" : "light";
      setSystemTheme(sys);
    };
    handleMedia(media);
    media.addEventListener("change", handleMedia);
    return () => media.removeEventListener("change", handleMedia);
  }, [enableSystem]);

  React.useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === storageKey) {
        const nextTheme = e.newValue || defaultTheme;
        setThemeState(nextTheme);
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [storageKey, defaultTheme]);

  const setTheme = React.useCallback(
    (newTheme: string) => {
      setThemeState(newTheme);
      try {
        localStorage.setItem(storageKey, newTheme);
      } catch {}
    },
    [storageKey]
  );

  const contextValue = React.useMemo<UseThemeProps>(
    () => ({
      themes: enableSystem ? [...themes, "system"] : themes,
      forcedTheme,
      setTheme,
      theme,
      resolvedTheme,
      systemTheme,
    }),
    [enableSystem, themes, forcedTheme, setTheme, theme, resolvedTheme, systemTheme]
  );

  return <ThemeContext.Provider value={contextValue}>{children}</ThemeContext.Provider>;
}

export function useTheme(): UseThemeProps {
  const context = React.useContext(ThemeContext);
  if (!context) {
    return {
      themes: defaultThemes,
      setTheme: () => {},
      theme: undefined,
      resolvedTheme: undefined,
      systemTheme: undefined,
    };
  }
  return context;
}
