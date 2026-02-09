import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';

const RoadmapCard = memo(({ id, data, selected }) => {
  const { title, description, color, onSelect } = data;

  return (
    <div
      className={`w-64 ${color} rounded-lg shadow-lg transition-shadow hover:shadow-xl ${
        selected ? 'ring-2 ring-white' : ''
      }`}
      onClick={() => onSelect?.(id)}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-slate-300 !w-3 !h-3 !border-2 !border-slate-600"
      />

      <div className="p-4 text-white">
        <h3 className="font-semibold text-lg mb-2">{title}</h3>
        {description && <p className="text-sm opacity-90">{description}</p>}
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-slate-300 !w-3 !h-3 !border-2 !border-slate-600"
      />
    </div>
  );
});

RoadmapCard.displayName = 'RoadmapCard';

export default RoadmapCard;
