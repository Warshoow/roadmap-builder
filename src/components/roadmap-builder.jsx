import { useState, useRef, useCallback, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  MarkerType,
} from '@xyflow/react';
import { Plus, Trash2, Download } from 'lucide-react';
import RoadmapCard from '../nodes/RoadmapCard';
import DeletableEdge from '../edges/DeletableEdge';
import { COLORS, COLOR_HEX_MAP } from '../utils/constants';
import { importFromLegacy } from '../utils/data-conversion';
import { exportAsText } from '../utils/export';
import { applyLayout } from '../utils/layout';

const nodeTypes = { roadmapCard: RoadmapCard };
const edgeTypes = { deletable: DeletableEdge };

const defaultEdgeOptions = {
  type: 'deletable',
  markerEnd: { type: MarkerType.ArrowClosed, color: '#64748b' },
  style: { stroke: '#64748b', strokeWidth: 2 },
};

const RoadmapBuilder = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [viewMode, setViewMode] = useState('free');
  const fileInputRef = useRef(null);

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) || null,
    [nodes, selectedNodeId]
  );

  // --- Actions ---

  const addCard = useCallback(() => {
    const newNode = {
      id: String(Date.now()),
      type: 'roadmapCard',
      position: { x: 100 + Math.random() * 200, y: 100 + Math.random() * 200 },
      data: {
        title: 'Nouvelle carte',
        description: '',
        color: 'bg-blue-500',
      },
    };
    setNodes((nds) => [...nds, newNode]);
  }, [setNodes]);

  const deleteCard = useCallback(
    (id) => {
      setNodes((nds) => nds.filter((n) => n.id !== id));
      setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
      setSelectedNodeId((prev) => (prev === id ? null : prev));
    },
    [setNodes, setEdges]
  );

  const updateCard = useCallback(
    (id, updates) => {
      setNodes((nds) =>
        nds.map((node) =>
          node.id === id ? { ...node, data: { ...node.data, ...updates } } : node
        )
      );
    },
    [setNodes]
  );

  const deleteEdge = useCallback(
    (edgeId) => {
      setEdges((eds) => eds.filter((e) => e.id !== edgeId));
    },
    [setEdges]
  );

  const onConnect = useCallback(
    (params) => {
      const newEdge = {
        ...params,
        id: `e-${params.source}-${params.target}`,
        type: 'deletable',
        markerEnd: { type: MarkerType.ArrowClosed, color: '#64748b' },
        style: { stroke: '#64748b', strokeWidth: 2 },
      };
      setEdges((eds) => addEdge(newEdge, eds));
    },
    [setEdges]
  );

  const onNodeClick = useCallback((_event, node) => {
    setSelectedNodeId(node.id);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
  }, []);

  // --- View mode ---

  const handleViewModeChange = useCallback(
    (mode) => {
      setViewMode(mode);
      if (mode === 'horizontal') {
        setNodes((nds) => applyLayout(nds, edges, 'LR'));
      } else if (mode === 'vertical') {
        setNodes((nds) => applyLayout(nds, edges, 'TB'));
      }
    },
    [edges, setNodes]
  );

  // --- Import / Export ---

  const importRoadmap = useCallback(
    (event) => {
      const file = event.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target.result);
          if (data.cards && Array.isArray(data.cards)) {
            const { nodes: newNodes, edges: newEdges } = importFromLegacy(data);
            setNodes(newNodes);
            setEdges(newEdges);
            setSelectedNodeId(null);
          } else {
            alert(
              "Format de fichier invalide. Assurez-vous d'importer un fichier JSON exporté."
            );
          }
        } catch {
          alert(
            "Erreur lors de la lecture du fichier. Assurez-vous qu'il s'agit d'un fichier JSON valide."
          );
        }
      };
      reader.readAsText(file);
      event.target.value = '';
    },
    [setNodes, setEdges]
  );

  const handleExport = useCallback(
    (format) => {
      exportAsText(nodes, edges, format);
    },
    [nodes, edges]
  );

  // --- Inject callbacks into node/edge data ---

  const nodesWithCallbacks = useMemo(
    () =>
      nodes.map((n) => ({
        ...n,
        data: { ...n.data, onSelect: setSelectedNodeId },
      })),
    [nodes]
  );

  const edgesWithCallbacks = useMemo(
    () =>
      edges.map((e) => ({
        ...e,
        data: { ...e.data, onDelete: deleteEdge },
      })),
    [edges, deleteEdge]
  );

  // --- Render ---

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
              onClick={() => handleExport('text')}
              className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2"
            >
              <Download size={16} />
              Texte (.txt)
            </button>
            <button
              onClick={() => handleExport('markdown')}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2"
            >
              <Download size={16} />
              Markdown (.md)
            </button>
            <button
              onClick={() => handleExport('json')}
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
            onChange={(e) => handleViewModeChange(e.target.value)}
            className="w-full bg-slate-700 text-white px-3 py-2 rounded-lg"
          >
            <option value="free">Libre</option>
            <option value="horizontal">Roadmap horizontale</option>
            <option value="vertical">Roadmap verticale</option>
          </select>
        </div>

        {selectedNode && (
          <div className="bg-slate-700 p-4 rounded-lg">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-white font-semibold">Édition</h3>
              <button
                onClick={() => setSelectedNodeId(null)}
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
                  value={selectedNode.data.title}
                  onChange={(e) =>
                    updateCard(selectedNode.id, { title: e.target.value })
                  }
                  className="w-full bg-slate-600 text-white px-3 py-2 rounded"
                />
              </div>

              <div>
                <label className="text-white text-sm mb-1 block">Description</label>
                <textarea
                  value={selectedNode.data.description}
                  onChange={(e) =>
                    updateCard(selectedNode.id, { description: e.target.value })
                  }
                  className="w-full bg-slate-600 text-white px-3 py-2 rounded h-20 resize-none"
                />
              </div>

              <div>
                <label className="text-white text-sm mb-2 block">Couleur</label>
                <div className="grid grid-cols-4 gap-2">
                  {COLORS.map((color) => (
                    <button
                      key={color.value}
                      onClick={() =>
                        updateCard(selectedNode.id, { color: color.value })
                      }
                      className={`${color.value} w-full h-10 rounded ${
                        selectedNode.data.color === color.value
                          ? 'ring-2 ring-white'
                          : ''
                      }`}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>

              <button
                onClick={() => deleteCard(selectedNode.id)}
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
      <div className="flex-1 h-full relative">
        <ReactFlow
          nodes={nodesWithCallbacks}
          edges={edgesWithCallbacks}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          onPaneClick={onPaneClick}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          defaultEdgeOptions={defaultEdgeOptions}
          fitView
          className="bg-slate-900"
        >
          <Background color="#334155" gap={20} size={1} />
          <Controls />
          <MiniMap
            nodeColor={(node) => COLOR_HEX_MAP[node.data?.color] || '#3b82f6'}
            maskColor="rgba(15, 23, 42, 0.7)"
          />
        </ReactFlow>

        {nodes.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center text-slate-500 pointer-events-none">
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
