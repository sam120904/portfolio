import { randomUUID } from "node:crypto";
import { z } from "zod";
import { tools } from "../shared/tools.js";
import { validate } from "../shared/content.js";
import { read, save } from "./store.js";
import { services, fail } from "./firebase.js";
export async function execute(uid, input) {
  const { tool, args } = z
    .strictObject({
      tool: z.enum(Object.keys(tools)),
      args: z.record(z.string(), z.unknown()),
    })
    .parse(input);
  const params = z.strictObject(tools[tool]).parse(args);
  const { revision, data } = await read();
  const project = data.projects.find((p) => p.id === params.id);
  if (params.id && !project) fail(404, "Project not found.");
  const fields = {
    get_portfolio_profile: data.identity,
    list_projects: data.projects,
    list_skills: data.skills,
    get_experience: data.experience,
    get_education: data.education,
    get_portfolio_content: data,
    get_project: project,
  };
  if (Object.hasOwn(fields, tool)) return { revision, result: fields[tool] };
  if (revision !== params.revision) fail(409, "Read the latest draft first.");
  let id = params.id;
  switch (tool) {
    case "create_project":
      id = randomUUID();
      data.projects.push({ ...params.project, id, status: "draft" });
      break;
    case "update_project":
      Object.assign(project, params.changes);
      break;
    case "delete_project":
      if (project.name !== params.confirmName)
        fail(400, "Exact project name required.");
      data.projects = data.projects.filter((p) => p.id !== id);
      break;
    case "update_profile":
      Object.assign(data.identity, params.changes);
      break;
    case "update_resume":
      data.identity.resume = params.resume;
      break;
    default: {
      const key = tool.slice(7);
      data[key] = params[key];
    }
  }
  if (
    [
      "delete_project",
      "update_skills",
      "update_experience",
      "update_education",
      "update_resume",
      "update_project",
      "update_profile",
    ].includes(tool)
  ) {
    const pending = services().db.doc("access/pending");
    const request = randomUUID();
    await pending.set({
      request,
      tool,
      uid,
      revision,
      created: Date.now(),
      changes: JSON.stringify(params),
      data: JSON.stringify(validate(data)),
    });
    return {
      request,
      revision,
      pending: true,
      message:
        "Review this request under Assistant in /admin. Draft unchanged until approval.",
    };
  }
  const result = await save(uid, revision, data, tool);
  return {
    revision: result.revision,
    id,
    message: "Draft saved. Review and publish in /admin.",
  };
}
