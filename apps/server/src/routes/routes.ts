import express from "express";
import areaServicesR from "./areaServices.routes";
import usersR from "./users.routes";
import authR from "./auth.routes";
import flowR from "./flows.routes";
import triggerR from "./triggers.routes";
import statusR from "./status.routes";
import microsoftServicesR from "./microsoft.routes";
import discordServicesR from "./discord.routes";
import githubServicesR from "./github.routes";
import gitlabServicesR from "./gitlab.routes";
import googleServiceR from "./google.routes";
import spotifyServicesR from "./spotify.routes";
import passwordResetR from "./passwordReset.routes";
import adminR from "./admin.routes";

export function launchRoutes(app: express.Express) {
  app.use("/triggers", triggerR);
  app.use("/flows", flowR);
  app.use("/services", areaServicesR);
  app.use("/services/microsoft_api", microsoftServicesR);
  app.use("/services/discord_api", discordServicesR);
  app.use("/services/github_api", githubServicesR);
  app.use("/services/gitlab_api", gitlabServicesR);
  app.use("/services/google_api", googleServiceR);
  app.use("/services/spotify_api", spotifyServicesR);
  app.use("/users", usersR);
  app.use("/auth", passwordResetR);
  app.use("/admin", adminR);
  app.use("/", authR);
  app.use("/", statusR);
}
