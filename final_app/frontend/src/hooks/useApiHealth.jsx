import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../services/api";

const HealthContext = createContext({ state: "checking", info: null });

export function HealthProvider({ children }) {
  const [value, setValue] = useState({ state: "checking", info: null });
  useEffect(() => {
    let alive = true;
    const check = () =>
      api.health()
        .then(({ data }) => alive && setValue({ state: "online", info: data }))
        .catch(() => alive && setValue({ state: "offline", info: null }));
    check();
    const id = setInterval(check, 15000);
    return () => { alive = false; clearInterval(id); };
  }, []);
  return <HealthContext.Provider value={value}>{children}</HealthContext.Provider>;
}

export const useApiHealth = () => useContext(HealthContext);
