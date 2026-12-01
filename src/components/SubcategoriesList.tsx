'use client';

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { SubcategoryData, SectorData } from '@/types';

interface SubcategoriesListProps {
  sectorCode: string;
  sectorName: string;
  sectorData: SectorData;
  onClose: () => void;
}

export default function SubcategoriesList({
  sectorCode,
  sectorName,
  sectorData,
  onClose,
}: SubcategoriesListProps) {
  const [subcategories, setSubcategories] = useState<SubcategoryData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchSubcategories();
  }, [sectorCode]);

  const fetchSubcategories = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/api/sectors/${sectorCode}/subcategories`
      );

      if (!response.ok) {
        throw new Error('Error al cargar subcategorías');
      }

      const data = await response.json();

      if (data.success) {
        setSubcategories(data.data.subcategories);
        setError(null);
      } else {
        setError(data.message || 'Error desconocido');
      }
    } catch (err) {
      console.error('Error fetching subcategories:', err);
      setError('Error al cargar las subcategorías');
    } finally {
      setLoading(false);
    }
  };

  const getVariationColor = (yoy: number | undefined) => {
    if (yoy === undefined || yoy === null) return 'text-slate-500';
    if (yoy > 0) return 'text-green-600';
    if (yoy < 0) return 'text-red-600';
    return 'text-slate-500';
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl p-8 max-w-2xl w-full shadow-2xl border border-slate-200">
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-green-600"></div>
            <span className="ml-3 text-slate-700 font-medium">Cargando subcategorías...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl p-8 max-w-2xl w-full shadow-2xl border border-slate-200">
          <div className="text-center">
            <div className="text-red-600 text-lg font-semibold mb-2">Error</div>
            <div className="text-slate-700 mb-4">{error}</div>
            <button
              onClick={onClose}
              className="px-5 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 transition-colors"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    );
  }

  const displayYear = sectorData.year ?? subcategories[0]?.year ?? '';

  // Suma numérica explícita para evitar concatenación de strings desde PostgreSQL
  const totalSectorVal = subcategories.reduce(
    (acc, item) => acc + Number(item.value_absolute || 0),
    0
  );

  return (
    <div
      className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header con info del sector principal */}
        <div className="p-6 border-b border-slate-200 bg-gradient-to-r from-green-50/80 to-slate-50">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 bg-green-600 rounded-xl flex items-center justify-center shadow-md shrink-0">
                <span className="text-white font-bold text-base">{sectorCode}</span>
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-lg leading-snug">{sectorName}</h3>
                <span className="text-xs font-medium text-slate-500">
                  {subcategories.length}{' '}
                  {subcategories.length === 1 ? 'subcategoría' : 'subcategorías'} • Año{' '}
                  {displayYear}
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              aria-label="Cerrar"
              className="text-slate-400 hover:text-slate-700 transition-colors hover:bg-slate-200/60 rounded-full p-1.5"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-4 bg-white/80 rounded-xl p-3.5 border border-slate-200/70">
            <div>
              <div className="text-xs text-slate-500">Participación PBG</div>
              <div className="text-xl font-bold text-slate-800">
                {Number(sectorData.value).toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Valor ({displayYear})</div>
              <div className="text-xl font-bold text-slate-800">
                ${(Number(sectorData.value_absolute) / 1000000).toFixed(2)}M
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-500">Variación YoY</div>
              {sectorData.yoy !== undefined && sectorData.yoy !== null ? (
                <div className={`text-xl font-bold ${getVariationColor(Number(sectorData.yoy))}`}>
                  {Number(sectorData.yoy) > 0 ? '+' : ''}
                  {Number(sectorData.yoy).toFixed(1)}%
                </div>
              ) : (
                <div className="text-xl font-bold text-slate-400">—</div>
              )}
            </div>
          </div>
        </div>

        {/* Lista scrolleable de subcategorías */}
        <div className="overflow-y-auto divide-y divide-slate-100">
          {subcategories.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              No hay subcategorías desglosadas para este sector
            </div>
          ) : (
            subcategories.map((sub) => {
              const subVal = Number(sub.value_absolute || 0);
              const pctInSector = totalSectorVal > 0 ? (subVal / totalSectorVal) * 100 : 0;

              return (
                <div
                  key={sub.code}
                  className="px-6 py-4 hover:bg-slate-50/90 transition-colors border-l-4 border-l-green-500"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-slate-800 leading-snug">
                        {sub.subcategory}
                      </div>
                      <div className="mt-2 flex items-center gap-2.5 max-w-xs">
                        <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-green-500 rounded-full"
                            style={{ width: `${Math.min(100, pctInSector)}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-slate-500 shrink-0">
                          {pctInSector.toFixed(1)}% del sector
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-5 shrink-0 text-right">
                      <div>
                        <div className="text-sm font-bold text-slate-800">
                          ${(subVal / 1000000).toFixed(2)}M
                        </div>
                        <div className="text-xs text-slate-400">
                          ${subVal.toLocaleString('es-AR')} mil
                        </div>
                      </div>

                      <div className="min-w-[72px]">
                        {sub.yoy !== undefined && sub.yoy !== null ? (
                          <span className={`text-sm font-bold ${getVariationColor(Number(sub.yoy))}`}>
                            {Number(sub.yoy) > 0 ? '+' : ''}
                            {Number(sub.yoy).toFixed(1)}%
                          </span>
                        ) : (
                          <span className="text-sm text-slate-400">—</span>
                        )}
                        <div className="text-[11px] text-slate-400">YoY {sub.year}</div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}