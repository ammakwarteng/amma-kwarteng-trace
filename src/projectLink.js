// A project's anchor on the page, e.g. #project-okta-mfa-sign-on-policy-lab
export const projectId = (name) => "project-" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
