import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, Lightbulb, Footprints, Globe, AlertTriangle } from 'lucide-react';
import type { ExplanationSection } from '../data/phenomena';

const iconMap = {
  insight: Lightbulb,
  walkthrough: Footprints,
  'real-world': Globe,
  'edge-case': AlertTriangle,
};

const colorMap = {
  insight: { border: 'border-amber-500/30', bg: 'bg-amber-950/20', text: 'text-amber-300', icon: 'text-amber-400' },
  walkthrough: { border: 'border-blue-500/30', bg: 'bg-blue-950/20', text: 'text-blue-300', icon: 'text-blue-400' },
  'real-world': { border: 'border-emerald-500/30', bg: 'bg-emerald-950/20', text: 'text-emerald-300', icon: 'text-emerald-400' },
  'edge-case': { border: 'border-pink-500/30', bg: 'bg-pink-950/20', text: 'text-pink-300', icon: 'text-pink-400' },
};

const ExplanationAccordion: React.FC<{ sections: ExplanationSection[] }> = ({ sections }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  if (!sections.length) return null;

  return (
    <div className="rounded-2xl border border-white/8 overflow-hidden">
      <div className="px-4 py-3 flex items-center gap-2 text-slate-200 border-b border-white/5">
        <Lightbulb className="w-4 h-4 text-amber-400" />
        <span className="text-[11px] font-bold uppercase tracking-wider">How It Works</span>
      </div>
      <div className="divide-y divide-white/5">
        {sections.map((section, i) => {
          const Icon = iconMap[section.type];
          const colors = colorMap[section.type];
          const isOpen = openIndex === i;

          return (
            <div key={i}>
              <div
                role="button"
                tabIndex={0}
                onClick={() => setOpenIndex(isOpen ? null : i)}
                onKeyDown={e => e.key === 'Enter' && setOpenIndex(isOpen ? null : i)}
                className={`flex items-center justify-between px-4 py-2.5 cursor-pointer hover:bg-white/5 transition-colors ${colors.bg}`}
              >
                <div className="flex items-center gap-2">
                  <Icon className={`w-3.5 h-3.5 ${colors.icon}`} />
                  <span className={`text-xs font-semibold ${colors.text}`}>{section.title}</span>
                </div>
                {isOpen ? (
                  <ChevronUp className="w-3.5 h-3.5 text-slate-500" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                )}
              </div>
              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className={`px-4 py-3 text-xs text-slate-400 leading-relaxed ${colors.bg} border-t border-white/5`}>
                      {section.content}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ExplanationAccordion;
