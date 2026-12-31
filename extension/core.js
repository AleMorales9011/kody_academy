/* Shared, local-only configuration. No ChatGPT API calls. */
(() => {
  const HOME = "https://chatgpt.com/";
  function projectId(raw) {
    try {
      const u = new URL(raw);
      if (u.origin !== "https://chatgpt.com") return null;
      return u.pathname.match(/^\/g\/(g-p-[a-f0-9]{32})(?:-[^/]+)?(?:\/|$)/i)?.[1].toLowerCase() || null;
    } catch { return null; }
  }
  function projectUrl(raw) {
    const id=projectId(raw); if(!id) return null;
    const u=new URL(raw); return HOME + u.pathname.split("/").slice(1,3).join("/") + "/project";
  }
  function isProjectHome(raw) {
    return !!projectId(raw) && /^\/g\/[^/]+(?:\/project)?\/?$/.test(new URL(raw).pathname);
  }
  function inBoundProject(raw,cfg) { return Boolean(cfg?.projectId) && projectId(raw) === cfg.projectId; }
  globalThis.JarvisCore = Object.freeze({HOME,projectId,projectUrl,isProjectHome,inBoundProject});
})();
