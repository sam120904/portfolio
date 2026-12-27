import Search from "./components/Search";
import { useEffect, useState } from "react";
import App from "./App";
import { portfolio } from "./data/portfolio";
export default function Public() {
  const [data, set] = useState(portfolio);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/content", { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((x) => {
        if (x?.identity && x?.seo && Array.isArray(x.projects)) set(x);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  useEffect(() => {
    document.title = data.seo.title;
    document.querySelector("meta[name=description]").content =
      data.seo.description;
  }, [data]);
  return <App portfolio={data} search={<Search data={data} />} />;
}
