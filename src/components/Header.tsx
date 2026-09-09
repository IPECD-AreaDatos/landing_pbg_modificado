import Link from 'next/link';
import Image from 'next/image';
import logoNegro from '@/../public/LOGO-Negro (IMI+Gob+Gerencia)_1.png';
import { BarChart3 } from 'lucide-react';

export default function Header() {
  return (
    <header className="bg-white shadow-sm border-b border-slate-200">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo Institucional IMI + Gerencia */}
          <div className="flex items-center">
            <Image 
              src={logoNegro} 
              alt="Instituto de Modernización e Innovación — Gerencia de Inteligencia Artificial y Ciencia de Datos" 
              className="h-14 w-auto max-w-[340px] mr-4 object-contain" 
              priority
            />
          </div>
          
          {/* Título y acceso al dashboard */}
          <Link href="/" className="flex items-center space-x-3 hover:opacity-80 transition-opacity">
            <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
              <BarChart3 className="h-6 w-6 text-white" />
            </div>
            <div className="hidden md:block">
              <h1 className="text-xl font-bold text-slate-800">PBG Corrientes</h1>
              <p className="text-xs text-slate-600">Dashboard Económico</p>
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
}