import Dagre from '@dagrejs/dagre';
import { DEFAULT_NODE_WIDTH, DEFAULT_NODE_HEIGHT } from './constants';

export function applyLayout(nodes, edges, direction) {
  const g = new Dagre.graphlib.Graph().setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: direction, nodesep: 80, ranksep: 120 });

  nodes.forEach((node) => {
    g.setNode(node.id, { width: DEFAULT_NODE_WIDTH, height: DEFAULT_NODE_HEIGHT });
  });

  edges.forEach((edge) => {
    g.setEdge(edge.source, edge.target);
  });

  Dagre.layout(g);

  return nodes.map((node) => {
    const pos = g.node(node.id);
    return {
      ...node,
      position: {
        x: pos.x - DEFAULT_NODE_WIDTH / 2,
        y: pos.y - DEFAULT_NODE_HEIGHT / 2,
      },
    };
  });
}
