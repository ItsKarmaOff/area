export async function processGitlabWebhook(payload: any) {
  // Vérifie que c'est un push event
  if (payload.object_kind !== "push" || !payload.commits) {
    return { message: "Not a push event or no commits found." };
  }

  // Extrait les infos des commits
  const commitsInfo = payload.commits.map((commit: any) => ({
    id: commit.id,
    message: commit.message,
    author: commit.author,
    timestamp: commit.timestamp,
    url: commit.url,
  }));

  // Ici tu peux déclencher une action (notification, stockage, etc.)
  // Exemple : console.log(commitsInfo);
  console.log(commitsInfo);
  return { repository: payload.repository?.name, commits: commitsInfo };
}
