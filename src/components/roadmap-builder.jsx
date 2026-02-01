import { useState, useRef } from 'react';
import { Plus, Trash2, Link, Download, Move, Palette } from 'lucide-react';

const RoadmapBuilder = () => {
  const [cards, setCards] = useState([]);
  const [connections, setConnections] = useState([]);
  const [selectedCard, setSelectedCard] = useState(null);
  const [connectingFrom, setConnectingFrom] = useState(null);
  const [draggedCard, setDraggedCard] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [viewMode, setViewMode] = useState('free'); // free, horizontal, vertical
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  const colors = [
    { name: 'Bleu', value: 'bg-blue-500' },
    { name: 'Vert', value: 'bg-green-500' },
    { name: 'Rouge', value: 'bg-red-500' },
    { name: 'Violet', value: 'bg-purple-500' },
    { name: 'Orange', value: 'bg-orange-500' },
    { name: 'Rose', value: 'bg-pink-500' },
    { name: 'Jaune', value: 'bg-yellow-500' },
    { name: 'Gris', value: 'bg-gray-500' },
  ];

  const addCard = () => {
    const newCard = {
      id: Date.now(),
      title: 'Nouvelle carte',
      description: '',
      x: 100,
      y: 100,
      color: 'bg-blue-500',
    };
    setCards([...cards, newCard]);
  };

  const deleteCard = (id) => {
    setCards(cards.filter(card => card.id !== id));
    setConnections(connections.filter(conn => conn.from !== id && conn.to !== id));
    if (selectedCard?.id === id) setSelectedCard(null);
  };

  const updateCard = (id, updates) => {
    setCards(cards.map(card => card.id === id ? { ...card, ...updates } : card));
    if (selectedCard?.id === id) {
      setSelectedCard({ ...selectedCard, ...updates });
    }
  };

  const startDrag = (e, card) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
    setDraggedCard(card);
  };

  const onDrag = (e) => {
    if (!draggedCard || e.clientX === 0) return;
    
    const canvas = canvasRef.current.getBoundingClientRect();
    const newX = e.clientX - canvas.left - dragOffset.x;
    const newY = e.clientY - canvas.top - dragOffset.y;
    
    updateCard(draggedCard.id, { x: newX, y: newY });
  };

  const endDrag = () => {
    setDraggedCard(null);
  };

  const startConnection = (cardId) => {
    if (connectingFrom === cardId) {
      setConnectingFrom(null);
    } else if (connectingFrom) {
      setConnections([...connections, { from: connectingFrom, to: cardId }]);
      setConnectingFrom(null);
    } else {
      setConnectingFrom(cardId);
    }
  };

  const deleteConnection = (index) => {
    setConnections(connections.filter((_, i) => i !== index));
  };

  const exportAsText = (format) => {
    let text = '';
    
    if (format === 'json') {
      const data = { cards, connections };
      text = JSON.stringify(data, null, 2);
    } else if (format === 'markdown') {
      text = '# Roadmap\n\n';
      cards.forEach(card => {
        text += `## ${card.title}\n`;
        if (card.description) text += `${card.description}\n`;
        
        const outgoing = connections.filter(c => c.from === card.id);
        if (outgoing.length > 0) {
          text += '\n**Connexions vers:**\n';
          outgoing.forEach(conn => {
            const targetCard = cards.find(c => c.id === conn.to);
            if (targetCard) text += `- ${targetCard.title}\n`;
          });
        }
        text += '\n';
      });
    } else {
      text = 'ROADMAP\n' + '='.repeat(50) + '\n\n';
      cards.forEach(card => {
        text += `${card.title}\n`;
        text += '-'.repeat(card.title.length) + '\n';
        if (card.description) text += `${card.description}\n`;
        
        const outgoing = connections.filter(c => c.from === card.id);
        if (outgoing.length > 0) {
          text += '\nConnexions:\n';
          outgoing.forEach(conn => {
            const targetCard = cards.find(c => c.id === conn.to);
            if (targetCard) text += `  → ${targetCard.title}\n`;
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
  };

  const importRoadmap = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (data.cards && Array.isArray(data.cards)) {
          setCards(data.cards);
          setConnections(data.connections || []);
          setSelectedCard(null);
          setConnectingFrom(null);
        } else {
          alert('Format de fichier invalide. Assurez-vous d\'importer un fichier JSON exporté.');
        }
      } catch (error) {
        alert('Erreur lors de la lecture du fichier. Assurez-vous qu\'il s\'agit d\'un fichier JSON valide.');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const drawConnections = () => {
    return connections.map((conn, index) => {
      const fromCard = cards.find(c => c.id === conn.from);
      const toCard = cards.find(c => c.id === conn.to);
      
      if (!fromCard || !toCard) return null;
      
      const x1 = fromCard.x + 125;
      const y1 = fromCard.y + 80;
      const x2 = toCard.x + 125;
      const y2 = toCard.y + 80;
      
      const midX = (x1 + x2) / 2;
      const midY = (y1 + y2) / 2;
      
      return (
        <g key={index}>
          <path
            d={`M ${x1} ${y1} Q ${midX} ${midY} ${x2} ${y2}`}
            stroke="#64748b"
            strokeWidth="2"
            fill="none"
            markerEnd="url(#arrowhead)"
          />
          <circle
            cx={midX}
            cy={midY}
            r="8"
            fill="#ef4444"
            className="cursor-pointer hover:r-10 transition-all"
            onClick={() => deleteConnection(index)}
          />
          <text
            x={midX}
            y={midY + 1}
            textAnchor="middle"
            fill="white"
            fontSize="12"
            className="pointer-events-none"
          >
            ×
          </text>
        </g>
      );
    });
  };

  return (
    <div className="w-full h-screen bg-slate-900 flex">
      {/* Sidebar */}
      <div className="w-80 bg-slate-800 p-4 overflow-y-auto border-r border-slate-700">
        <h1 className="text-2xl font-bold text-white mb-6">Roadmap Builder</h1>
        
        <button
          onClick={addCard}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg mb-4 flex items-center justify-center gap-2"
        >
          <Plus size={20} />
          Nouvelle carte
        </button>

        <div className="mb-4">
          <label className="text-white text-sm mb-2 block">Importer</label>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={importRoadmap}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2"
          >
            <Download size={16} className="rotate-180" />
            Charger JSON
          </button>
        </div>

        <div className="mb-4">
          <label className="text-white text-sm mb-2 block">Exporter</label>
          <div className="space-y-2">
            <button
              onClick={() => exportAsText('text')}
              className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2"
            >
              <Download size={16} />
              Texte (.txt)
            </button>
            <button
              onClick={() => exportAsText('markdown')}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2"
            >
              <Download size={16} />
              Markdown (.md)
            </button>
            <button
              onClick={() => exportAsText('json')}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2"
            >
              <Download size={16} />
              JSON (.json)
            </button>
          </div>
        </div>

        <div className="mb-4">
          <label className="text-white text-sm mb-2 block">Mode d'affichage</label>
          <select
            value={viewMode}
            onChange={(e) => setViewMode(e.target.value)}
            className="w-full bg-slate-700 text-white px-3 py-2 rounded-lg"
          >
            <option value="free">Libre</option>
            <option value="horizontal">Roadmap horizontale</option>
            <option value="vertical">Roadmap verticale</option>
          </select>
        </div>

        {connectingFrom && (
          <div className="bg-blue-900 border border-blue-500 text-white p-3 rounded-lg mb-4">
            <p className="text-sm">Mode connexion activé</p>
            <p className="text-xs mt-1">Clique sur une autre carte pour créer un lien</p>
            <button
              onClick={() => setConnectingFrom(null)}
              className="mt-2 text-xs underline"
            >
              Annuler
            </button>
          </div>
        )}

        {selectedCard && (
          <div className="bg-slate-700 p-4 rounded-lg">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-white font-semibold">Édition</h3>
              <button
                onClick={() => setSelectedCard(null)}
                className="text-slate-400 hover:text-white"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-3">
              <div>
                <label className="text-white text-sm mb-1 block">Titre</label>
                <input
                  type="text"
                  value={selectedCard.title}
                  onChange={(e) => updateCard(selectedCard.id, { title: e.target.value })}
                  className="w-full bg-slate-600 text-white px-3 py-2 rounded"
                />
              </div>
              
              <div>
                <label className="text-white text-sm mb-1 block">Description</label>
                <textarea
                  value={selectedCard.description}
                  onChange={(e) => updateCard(selectedCard.id, { description: e.target.value })}
                  className="w-full bg-slate-600 text-white px-3 py-2 rounded h-20 resize-none"
                />
              </div>
              
              <div>
                <label className="text-white text-sm mb-2 block">Couleur</label>
                <div className="grid grid-cols-4 gap-2">
                  {colors.map(color => (
                    <button
                      key={color.value}
                      onClick={() => updateCard(selectedCard.id, { color: color.value })}
                      className={`${color.value} w-full h-10 rounded ${selectedCard.color === color.value ? 'ring-2 ring-white' : ''}`}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>

              <button
                onClick={() => deleteCard(selectedCard.id)}
                className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded flex items-center justify-center gap-2"
              >
                <Trash2 size={16} />
                Supprimer
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Canvas */}
      <div 
        ref={canvasRef}
        className="flex-1 relative overflow-hidden bg-slate-900"
        onMouseMove={onDrag}
        onMouseUp={endDrag}
        onMouseLeave={endDrag}
      >
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          <defs>
            <marker
              id="arrowhead"
              markerWidth="10"
              markerHeight="10"
              refX="9"
              refY="3"
              orient="auto"
            >
              <polygon points="0 0, 10 3, 0 6" fill="#64748b" />
            </marker>
          </defs>
          {drawConnections()}
        </svg>

        {cards.map(card => (
          <div
            key={card.id}
            className={`absolute w-64 ${card.color} rounded-lg shadow-lg cursor-move transition-shadow hover:shadow-xl`}
            style={{ left: card.x, top: card.y }}
            onMouseDown={(e) => startDrag(e, card)}
            onClick={() => setSelectedCard(card)}
          >
            <div className="p-4 text-white">
              <h3 className="font-semibold text-lg mb-2">{card.title}</h3>
              {card.description && (
                <p className="text-sm opacity-90">{card.description}</p>
              )}
            </div>
            
            <div className="flex gap-2 p-2 bg-black bg-opacity-20 rounded-b-lg">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  startConnection(card.id);
                }}
                className={`flex-1 px-3 py-1 rounded text-sm flex items-center justify-center gap-1 ${
                  connectingFrom === card.id 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-white bg-opacity-20 hover:bg-opacity-30 text-white'
                }`}
                title="Créer une connexion"
              >
                <Link size={14} />
                Lien
              </button>
            </div>
          </div>
        ))}

        {cards.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center text-slate-500">
            <div className="text-center">
              <Plus size={48} className="mx-auto mb-4 opacity-50" />
              <p className="text-lg">Clique sur "Nouvelle carte" pour commencer</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RoadmapBuilder;
