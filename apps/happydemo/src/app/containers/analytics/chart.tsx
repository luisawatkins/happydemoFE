'use client';

import { parse, format, isValid } from 'date-fns';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  XAxis,
  Tooltip,
  YAxis,
} from 'recharts';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  NewCard,
} from '@hd/ui-components';
import {
  ChartConfig,
} from '@hd/ui-components';
import React, { useState } from 'react';

export const description = 'A line chart';

const chartConfig = {
  Viewers: {
    label: 'Viewers',
    color: '#4FB552',
  },
  Engagement: {
    label: 'Engagement',
    color: '#7B2CBF',
  },
} satisfies ChartConfig;


export interface ChartDataPoint {
  date: string;
  views: number;
  engagementPercentage: number;
}

export interface ChartProps {
  data: ChartDataPoint[];
}
export function Component(props: ChartProps) {
  const [visibleLines, setVisibleLines] = useState({
    Viewers: true,
    Engagement: true,
  });

  const transformedData = React.useMemo(() => {
    return props.data.map((item) => ({
      date: item.date,
      Viewers: item.views,
      Engagement: (item.views * item.engagementPercentage) / 100,
    }));
  }, [props.data]);

  const toggleLine = (eventType: keyof typeof visibleLines) => {
    setVisibleLines((prev) => ({
      ...prev,
      [eventType]: !prev[eventType],
    }));
  };

  return (
    <NewCard>
      <CardHeader>
        <div className="flex gap-4 mt-2">
          {Object.entries(chartConfig).map(([key, config]) => (
            <div key={key} className="flex align-items-baseline space-x-2">
              <Checkbox
                checked={visibleLines[key as keyof typeof visibleLines]}
                onClick={() => toggleLine(key as keyof typeof visibleLines)}
                id={`line-${key}`}
              />
              <label
                htmlFor={`line-${key}`}
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                {config.label}
              </label>
            </div>
          ))}
        </div>
      </CardHeader>
      <CardContent className="!pr-3 px-0">
        <ResponsiveContainer width="100%" height={300}>
          <LineChart
            data={transformedData}
            margin={{
              left: 32,
              right: 12,
              top: 12,
              bottom: 12,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={12}
              tickFormatter={(value) => format(new Date(value), 'MMM dd, yyyy')}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => value.toLocaleString()}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #ccc',
                borderRadius: '4px',
                padding: '10px',
              }}
            />
            {Object.entries(chartConfig).map(
              ([key, config]) =>
                visibleLines[key as keyof typeof visibleLines] && (
                  <Line
                    key={key}
                    dataKey={key}
                    type="monotone"
                    stroke={config.color}
                    strokeWidth={2}
                    dot={{ r: 4, strokeWidth: 2 }}
                    activeDot={{ r: 8, strokeWidth: 2 }}
                  />
                )
            )}
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </NewCard>
  );
}
