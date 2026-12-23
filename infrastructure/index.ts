import * as pulumi from "@pulumi/pulumi";
import * as vercel from "@pulumiverse/vercel";

const config = new pulumi.Config();
const vercelConfig = new pulumi.Config("vercel");

export const vercelTeamId = vercelConfig.require("team");
export const vercelTeamSlug = config.require("vercelTeamSlug");
export const vercelProjectId = config.require("vercelProjectId");
export const vercelProjectName = config.require("vercelProjectName");

const project = new vercel.Project("markuswagner-cloud", {
    autoAssignCustomDomains: true,
    automaticallyExposeSystemEnvironmentVariables: true,
    buildMachineType: "basic",
    framework: "nuxtjs",
    gitComments: {
        onCommit: false,
        onPullRequest: true,
    },
    gitForkProtection: true,
    gitRepository: {
        productionBranch: "main",
        repo: "CloudDevCrusader/my-new-homepage",
        type: "github",
    },
    installCommand: "pnpm install && pnpm rebuild better-sqlite3",
    manageDeploymentProtection: true,
    managePassport: true,
    manageTrustedSources: true,
    name: vercelProjectName,
    nodeVersion: "26.x",
    oidcTokenConfig: {
        issuerMode: "team",
    },
    prioritiseProductionBuilds: true,
    protectedSourcemaps: true,
    resourceConfig: {
        fluid: true,
        functionDefaultRegions: ["iad1"],
    },
    teamId: vercelTeamId,
    vercelAuthentication: {
        deploymentType: "standard_protection_new",
    },
}, {
    protect: true,
});

const wwwDomain = new vercel.ProjectDomain("markuswagner-cloud-www", {
    domain: "www.markuswagner.cloud",
    projectId: project.id,
    teamId: vercelTeamId,
}, {
    protect: true,
});

const apexDomain = new vercel.ProjectDomain("markuswagner-cloud-apex", {
    domain: "markuswagner.cloud",
    projectId: project.id,
    redirect: wwwDomain.domain,
    redirectStatusCode: 308,
    teamId: vercelTeamId,
}, {
    protect: true,
});

export const projectId = project.id;
export const projectName = project.name;
export const primaryDomain = wwwDomain.domain;
export const redirectApexDomain = apexDomain.domain;
