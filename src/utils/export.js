import { exportToLegacy } from './data-conversion';

export function exportAsText(nodes, edges, format) {
  const { cards, connections } = exportToLegacy(nodes, edges);
  let text = '';

  if (format === 'json') {
    text = JSON.stringify({ cards, connections }, null, 2);
  } else if (format === 'markdown') {
    text = '# Roadmap\n\n';
    cards.forEach((card) => {
      text += `## ${card.title}\n`;
      if (card.description) text += `${card.description}\n`;

      const outgoing = connections.filter((c) => c.from === card.id);
      if (outgoing.length > 0) {
        text += '\n**Connexions vers:**\n';
        outgoing.forEach((conn) => {
          const target = cards.find((c) => c.id === conn.to);
          if (target) text += `- ${target.title}\n`;
        });
      }
      text += '\n';
    });
  } else {
    text = 'ROADMAP\n' + '='.repeat(50) + '\n\n';
    cards.forEach((card) => {
      text += `${card.title}\n`;
      text += '-'.repeat(card.title.length) + '\n';
      if (card.description) text += `${card.description}\n`;

      const outgoing = connections.filter((c) => c.from === card.id);
      if (outgoing.length > 0) {
        text += '\nConnexions:\n';
        outgoing.forEach((conn) => {
          const target = cards.find((c) => c.id === conn.to);
          if (target) text += `  → ${target.title}\n`;
        });
      }
      text += '\n';
    });
  }

  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `roadmap.${format === 'json' ? 'json' : format === 'markdown' ? 'md' : 'txt'}`;
  a.click();
  URL.revokeObjectURL(url);
}
