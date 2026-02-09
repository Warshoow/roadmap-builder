import { memo } from 'react';
import { BaseEdge, EdgeLabelRenderer, getBezierPath } from '@xyflow/react';
import { Trash2 } from 'lucide-react';

const DeletableEdge = memo(
  ({
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    style,
    markerEnd,
    data,
  }) => {
    const [edgePath, labelX, labelY] = getBezierPath({
      sourceX,
      sourceY,
      targetX,
      targetY,
      sourcePosition,
      targetPosition,
    });

    return (
      <>
        <BaseEdge path={edgePath} markerEnd={markerEnd} style={style} />
        <EdgeLabelRenderer>
          <div
            className="absolute pointer-events-auto cursor-pointer bg-red-500 hover:bg-red-600 rounded-full w-5 h-5 flex items-center justify-center transition-colors"
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            }}
            onClick={() => data?.onDelete?.(id)}
          >
            <Trash2 size={12} className="text-white" />
          </div>
        </EdgeLabelRenderer>
      </>
    );
  }
);

DeletableEdge.displayName = 'DeletableEdge';

export default DeletableEdge;
