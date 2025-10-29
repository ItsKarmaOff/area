/**
 * Find all descendant node IDs starting from a given node ID in a directed graph.
 *
 * @param startNodeId - The node ID to start from
 * @param nextBySource - A map where keys are source node IDs and values are arrays of target node IDs
 * @returns A set of all descendant node IDs
 */
export function findAllDescendants(
  startNodeId: string,
  nextBySource: Map<string, string[]>
): Set<string> {
  const descendants = new Set<string>();
  const queue: string[] = nextBySource.get(startNodeId) ?? [];

  while (queue.length > 0) {
    const nodeId = queue.shift()!;
    if (descendants.has(nodeId)) continue;
    descendants.add(nodeId);

    const children = nextBySource.get(nodeId) ?? [];
    queue.push(...children);
  }

  return descendants;
}
