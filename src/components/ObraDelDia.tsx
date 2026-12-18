import { useState } from 'react';
import type { ObraArte } from '../data/arquitectura';

interface ObraConDisciplina extends ObraArte {
  disciplina: 'Arquitectura' | 'Pintura' | 'Escultura';
}

interface ObraDelDiaProps {
  obras: ObraConDisciplina[];
  onAbrirExposicion?: () => void;
}

export function ObraDelDia({ obras, onAbrirExposicion }: ObraDelDiaProps) {
  const [mostrarInfo, setMostrarInfo] = useState(false);

  if (obras.length === 0) return null;

  // Selecciona una obra distinta cada día según la fecha actual
  const hoy = new Date();
  const semilla = hoy.getFullYear() * 1000 + (hoy.getMonth() + 1) * 40 + hoy.getDate();
  const obra = obras[semilla % obras.length];

  const reproducirAudio = () => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const texto = `${obra.obraDestacada}. ${obra.estilo}. ${obra.resumen}`;
    const utterance = new SpeechSynthesisUtterance(texto);
    utterance.lang = 'es-ES';
    window.speechSynthesis.speak(utterance);
  };

  return (
    <section className="obra-dia-banner">
      <div className="obra-dia-img-wrap">
        <img src={obra.imagen} alt={obra.obraDestacada} className="obra-dia-img" />
        <span className="obra-dia-badge">✨ Obra del Día</span>
      </div>

      <div className="obra-dia-body">
        <div className="obra-dia-meta">
          <span className="epoca-tag">{obra.disciplina}</span>
          <span className="epoca-tag">{obra.epoca}</span>
        </div>

        <h2>{obra.obraDestacada}</h2>
        <p className="obra-dia-sub">
          {obra.estilo} · {obra.autor ? `${obra.autor} · ` : ''}{obra.siglos} · {obra.ubicacion}
        </p>

        {mostrarInfo && (
          <div className="obra-dia-resumen">
            <p>{obra.resumen}</p>
            {obra.caracteristicas && obra.caracteristicas.length > 0 && (
              <ul>
                {obra.caracteristicas.map((c, idx) => (
                  <li key={idx}>{c}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="obra-dia-acciones">
          <button
            type="button"
            className="btn-desplegable"
            onClick={() => setMostrarInfo(!mostrarInfo)}
          >
            {mostrarInfo ? 'Ocultar detalles' : 'Ver ficha completa'}
          </button>
          <button
            type="button"
            className="btn-audio"
            onClick={reproducirAudio}
            title="Escuchar audioguía"
          >
            🔊 Audioguía
          </button>
          {onAbrirExposicion && (
            <button
              type="button"
              className="btn-filtro"
              onClick={onAbrirExposicion}
            >
              🖼️ Modo Exposición
            </button>
          )}
        </div>
      </div>
    </section>
  );
}