import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { EEGDataPoint } from '../types';

interface EEGChartProps {
  data: EEGDataPoint[];
  accentColor: string;
}

const EEGChart: React.FC<EEGChartProps> = ({ data, accentColor }) => {
  return (
    <div className="w-full h-full min-h-[300px] select-none">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
          <XAxis 
            dataKey="timestamp" 
            hide={true} 
            tick={false}
          />
          <YAxis 
            domain={[0, 100]} 
            stroke="rgba(255,255,255,0.5)" 
            tick={{ fontSize: 12 }}
            width={30}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'rgba(15, 23, 42, 0.9)', 
              borderColor: 'rgba(255,255,255,0.2)',
              borderRadius: '8px',
              backdropFilter: 'blur(4px)'
            }}
            itemStyle={{ color: '#fff' }}
            labelStyle={{ display: 'none' }}
          />
          <Legend wrapperStyle={{ paddingTop: '10px' }}/>
          
          <Line 
            type="monotone" 
            dataKey="alpha" 
            stroke="#a78bfa" // Purple
            strokeWidth={2} 
            dot={false} 
            isAnimationActive={false}
            name="Alpha (Relax)"
          />
          <Line 
            type="monotone" 
            dataKey="beta" 
            stroke={accentColor} // Dynamic Accent
            strokeWidth={2} 
            dot={false} 
            isAnimationActive={false}
            name="Beta (Focus)"
          />
          <Line 
            type="monotone" 
            dataKey="theta" 
            stroke="#2dd4bf" // Teal
            strokeWidth={2} 
            dot={false} 
            isAnimationActive={false}
            name="Theta (Calm)"
          />
          <Line 
            type="monotone" 
            dataKey="delta" 
            stroke="#94a3b8" // Slate
            strokeWidth={1} 
            strokeDasharray="5 5"
            dot={false} 
            isAnimationActive={false}
            name="Delta (Sleep)"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default EEGChart;
