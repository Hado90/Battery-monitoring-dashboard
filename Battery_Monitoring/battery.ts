export interface BatteryData {
  timestamp: string;
  voltage: number;
  current: number;
  temperature: number;
  percentage: number;
  status: 'charging' | 'discharging' | 'full' | 'idle';
}
