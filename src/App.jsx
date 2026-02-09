import { ReactFlowProvider } from '@xyflow/react';
import RoadmapBuilder from './components/roadmap-builder';

function App() {
  return (
    <ReactFlowProvider>
      <RoadmapBuilder />
    </ReactFlowProvider>
  );
}

export default App;
