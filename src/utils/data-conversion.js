export function cardToNode(card) {
  return {
    id: String(card.id),
    type: 'roadmapCard',
    position: { x: card.x, y: card.y },
    data: {
      title: card.title,
      description: card.description,
      color: card.color,
    },
  };
}

export function nodeToCard(node) {
  return {
    id: Number(node.id),
    title: node.data.title,
    description: node.data.description,
    x: node.position.x,
    y: node.position.y,
    color: node.data.color,
  };
}

export function connectionToEdge(conn) {
  return {
    id: `e-${conn.from}-${conn.to}`,
    source: String(conn.from),
    target: String(conn.to),
    type: 'deletable',
  };
}

export function edgeToConnection(edge) {
  return {
    from: Number(edge.source),
    to: Number(edge.target),
  };
}

export function importFromLegacy(data) {
  const nodes = data.cards.map(cardToNode);
  const edges = (data.connections || []).map(connectionToEdge);
  return { nodes, edges };
}

export function exportToLegacy(nodes, edges) {
  const cards = nodes.map(nodeToCard);
  const connections = edges.map(edgeToConnection);
  return { cards, connections };
}
