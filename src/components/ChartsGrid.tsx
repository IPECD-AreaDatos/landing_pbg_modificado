'use client';

import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { ChartDataPoint, SectorData } from '@/types';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface ChartsGridProps {
  evolutionData: ChartDataPoint[];
  sectorsData: SectorData[];
}

const SHORT_SECTOR_LABELS: Record<string, string> = {
  K: 'Act. inmobiliarias y emp.',
  A: 'Agricultura y ganadería',
  G: 'Comercio mayorista y min.',
  L: 'Adm. gubernamental',
  D: 'Industria manufacturera',
  I: 'Transporte y comunic.',
  E: 'Electricidad, gas y agua',
  H: 'Hotelería y restaurantes',
  N: 'Serv. sociales y de salud',
  O: 'Serv. comunitarios y pers.',
  J: 'Intermediación financiera',
  C: 'Minas y canteras',
};

export default function ChartsGrid({ evolutionData, sectorsData }: ChartsGridProps) {
  if (!Array.isArray(evolutionData) || !Array.isArray(sectorsData)) {
    console.error('ChartsGrid: Invalid data props', { evolutionData, sectorsData });
    return null;
  }

  const latestYear =
    sectorsData[0]?.year ??
    (evolutionData.length > 0 ? Math.max(...evolutionData.map(d => d.year)) : new Date().getFullYear());

  // Gráfico de evolución del PBG en verde esmeralda institucional (#10b981)
  const evolutionChartData = {
    labels: evolutionData.map(item => item.year.toString()),
    datasets: [
      {
        label: 'PBG Total (Miles de millones)',
        data: evolutionData.map(item => item.value),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.12)',
        tension: 0.4,
        borderWidth: 3,
        pointBackgroundColor: '#10b981',
        pointBorderColor: 'white',
        pointBorderWidth: 2,
        pointRadius: 6,
        pointHoverRadius: 8,
      },
    ],
  };

  const evolutionOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          font: {
            size: 11,
            weight: 'bold' as const,
          },
          padding: 15,
        },
      },
      title: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: function (context: any) {
            const valueInMillions = context.parsed.y / 1000000;
            const valueComplete = context.parsed.y.toLocaleString('es-AR');
            return [
              `${context.dataset.label}: $${valueInMillions.toFixed(2)}M`,
              `Valor completo: $${valueComplete}`,
              `Año: ${context.label}`,
            ];
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: false,
        grid: {
          color: 'rgba(0, 0, 0, 0.08)',
        },
        ticks: {
          font: {
            size: 10,
          },
          callback: function (value: any) {
            return `$${(value / 1000000).toFixed(2)}M`;
          },
        },
      },
      x: {
        grid: {
          color: 'rgba(0, 0, 0, 0.08)',
        },
        ticks: {
          font: {
            size: 9,
          },
          maxRotation: 75,
          minRotation: 30,
        },
      },
    },
  };

  const allSectors = sectorsData
    .filter(sector => sector.code !== 'T' && sector.code !== 'PBG')
    .sort((a, b) => b.value - a.value);

  const sectorsChartData = {
    labels: allSectors.map(sector => SHORT_SECTOR_LABELS[sector.code] ?? sector.sector),
    datasets: [
      {
        label: 'Participación (%)',
        data: allSectors.map(sector => sector.value),
        backgroundColor: '#10b981',
        borderColor: '#059669',
        borderWidth: 1,
        borderRadius: 4,
      },
    ],
  };

  const sectorsOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: false,
      },
      subtitle: {
        display: true,
        text: 'Participación porcentual en el PBG total',
        font: {
          size: 12,
        },
        color: '#6b7280',
      },
      tooltip: {
        callbacks: {
          title: function (context: any) {
            const index = context[0]?.dataIndex;
            return index !== undefined ? allSectors[index]?.sector : '';
          },
          label: function (context: any) {
            const sectorData = allSectors[context.dataIndex];
            const percentage = context.parsed.y;
            const valueInMillions = sectorData.value_absolute / 1000000;
            const valueComplete = sectorData.value_absolute.toLocaleString('es-AR');
            return [
              `Participación: ${percentage.toFixed(2)}%`,
              `Valor: $${valueInMillions.toFixed(2)}M`,
              `Valor completo: $${valueComplete}`,
              `Año: ${sectorData.year ?? latestYear}`,
            ];
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          font: {
            size: 10,
          },
          callback: function (value: any) {
            return `${Number(value).toFixed(1)}%`;
          },
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.08)',
        },
      },
      x: {
        ticks: {
          maxRotation: 75,
          minRotation: 45,
          font: {
            size: 9,
          },
        },
        grid: {
          display: false,
        },
      },
    },
  };

  return (
    <div className="py-12 bg-white">
      <div className="container mx-auto px-4">
        <h2 className="text-2xl md:text-3xl font-bold text-slate-800 text-center mb-10">
          Análisis Gráfico
        </h2>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 lg:gap-8">
          {/* Gráfico de Evolución */}
          <div className="bg-slate-50 rounded-2xl border border-slate-200/80 p-4 md:p-6 shadow-[0_10px_28px_rgba(27,40,57,0.05)]">
            <h3 className="text-lg font-semibold text-slate-800 mb-4 text-center">
              Evolución del PBG Total
            </h3>
            <div className="h-64 md:h-80">
              <Line data={evolutionChartData} options={evolutionOptions} />
            </div>
          </div>

          {/* Gráfico de Sectores */}
          <div className="bg-slate-50 rounded-2xl border border-slate-200/80 p-4 md:p-6 shadow-[0_10px_28px_rgba(27,40,57,0.05)]">
            <h3 className="text-lg font-semibold text-slate-800 mb-4 text-center">
              Distribución Sectorial {latestYear}
            </h3>
            <div className="h-64 md:h-80">
              <Bar data={sectorsChartData} options={sectorsOptions} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}