import { z } from "zod";
import { profile, project, experience, education, skills } from "./content.js";
const id = project.shape.id,
  revision = z.number().int().nonnegative();
const reads = [
  "get_portfolio_profile",
  "list_projects",
  "list_skills",
  "get_experience",
  "get_education",
  "get_portfolio_content",
];
export const tools = {
  ...Object.fromEntries(reads.map((k) => [k, {}])),
  get_project: { id },
  create_project: {
    revision,
    project: project.omit({ id: true, status: true }),
  },
  update_project: {
    revision,
    id,
    changes: project.omit({ id: true, status: true }).partial(),
  },
  delete_project: { revision, id, confirmName: z.string().min(1) },
  update_profile: {
    revision,
    changes: profile.omit({ resume: true }).partial(),
  },
  update_skills: { revision, skills },
  update_experience: { revision, experience },
  update_education: { revision, education },
  update_resume: { revision, resume: profile.shape.resume },
};
