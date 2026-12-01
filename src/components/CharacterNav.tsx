import React from 'react';
import { useGoodsStorage } from '../context/GoodsStorageContext';
import { CHARACTER_LIST } from '../data/characters';
import { getCharacterName, t } from '../utils/i18n';

export const CharacterNav: React.FC = () => {
  const { selectedCharacter, setSelectedCharacter, currentLang } = useGoodsStorage();

  return (
    <nav className="w-full">
      {/* 1. Desktop / Tablet: Vertical Left Sidebar (Clean unified names) */}
      <div className="hidden md:flex flex-col gap-1.5 w-44 sm:w-48 flex-shrink-0">
        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 py-1">
          {t('characterLabel', currentLang)}
        </div>

        {CHARACTER_LIST.map((char) => {
          const isSelected = selectedCharacter === char.id;

          return (
            <button
              key={char.id}
              onClick={() => setSelectedCharacter(char.id)}
              className={`group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer text-left border ${
                isSelected
                  ? 'bg-white/95 text-slate-900 font-bold shadow-[0_2px_12px_rgba(0,0,0,0.06)] border-slate-200/80 backdrop-blur-md'
                  : 'bg-white/40 hover:bg-white/70 text-slate-600 border-transparent hover:border-slate-200/40 backdrop-blur-xs'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {/* Character Color Dot */}
                <span
                  className="w-2.5 h-2.5 rounded-full transition-transform duration-200 group-hover:scale-125"
                  style={{
                    backgroundColor: char.accentColor,
                    boxShadow: isSelected ? `0 0 8px ${char.glowColor}` : 'none',
                  }}
                />

                <span
                  style={{
                    color: isSelected ? char.primaryColor : undefined,
                  }}
                >
                  {getCharacterName(char.id, currentLang)}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* 2. Mobile: Horizontal Scrollable Bar */}
      <div className="flex md:hidden items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {CHARACTER_LIST.map((char) => {
          const isSelected = selectedCharacter === char.id;

          return (
            <button
              key={char.id}
              onClick={() => setSelectedCharacter(char.id)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap cursor-pointer border ${
                isSelected
                  ? 'bg-white/95 text-slate-900 font-bold shadow-xs border-slate-200'
                  : 'bg-white/40 text-slate-600 border-transparent'
              }`}
              style={{
                color: isSelected ? char.primaryColor : undefined,
              }}
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: char.accentColor }}
              />
              <span>{getCharacterName(char.id, currentLang)}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
