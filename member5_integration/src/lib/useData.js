import { useEffect, useState } from "react";

// Reads public/data/<file>. Returns undefined while loading, null if missing or invalid.
export default function useData(file) {
  const [data, setData] = useState(undefined);
  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/${file}`)
      .then((r) => (r.ok ? r.json() : null))
      .then(setData)
      .catch(() => setData(null));
  }, [file]);
  return data;
}
