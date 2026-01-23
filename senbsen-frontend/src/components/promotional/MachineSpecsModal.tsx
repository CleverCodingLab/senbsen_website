import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Box, 
  Ruler, 
  Gauge, 
  Zap, 
  Wind, 
  RotateCw, 
  BatteryCharging, 
  MoveHorizontal, 
  Maximize2 
} from 'lucide-react';

interface MachineSpec {
  icon: React.ReactNode;
  label: string;
  value: string;
}

interface MachineData {
  id: number;
  name: string;
  description: string;
  image: string;
  specs: MachineSpec[];
}

// Machine specifications data
export const machineSpecsData: Record<number, MachineSpec[]> = {
  1: [ // Cold Press Machine
    { icon: <Box className="w-5 h-5" />, label: 'Model', value: 'SBS-CP-100 Cold Press Machine' },
    { icon: <Ruler className="w-5 h-5" />, label: 'Processing Size', value: '2500 x 1300mm' },
    { icon: <Gauge className="w-5 h-5" />, label: 'Max Pressure', value: '100 Tons' },
    { icon: <Zap className="w-5 h-5" />, label: 'Motor Power', value: '7.5kw' },
    { icon: <BatteryCharging className="w-5 h-5" />, label: 'Total Power', value: '9kw' },
    { icon: <MoveHorizontal className="w-5 h-5" />, label: 'Working Speed', value: '8 - 15 cycles/hr' },
    { icon: <Maximize2 className="w-5 h-5" />, label: 'Overall Dimension', value: '3200 x 1800 x 2400mm' },
  ],
  2: [ // Panel Saw Machine
    { icon: <Box className="w-5 h-5" />, label: 'Model', value: 'SBS-PS-3200 Panel Saw' },
    { icon: <Ruler className="w-5 h-5" />, label: 'Cutting Length', value: '3200mm' },
    { icon: <Gauge className="w-5 h-5" />, label: 'Cutting Height', value: '80mm' },
    { icon: <Zap className="w-5 h-5" />, label: 'Main Saw Power', value: '5.5kw' },
    { icon: <Wind className="w-5 h-5" />, label: 'Scoring Saw Power', value: '1.1kw' },
    { icon: <RotateCw className="w-5 h-5" />, label: 'Saw Blade Speed', value: '4500 rpm' },
    { icon: <BatteryCharging className="w-5 h-5" />, label: 'Total Power', value: '8kw' },
    { icon: <Maximize2 className="w-5 h-5" />, label: 'Overall Dimension', value: '4200 x 3800 x 1200mm' },
  ],
  3: [ // Edge Banding Machine
    { icon: <Box className="w-5 h-5" />, label: 'Model', value: 'SBS-EB-468 Auto Edge Banding' },
    { icon: <Ruler className="w-5 h-5" />, label: 'Panel Thickness', value: '10 - 60mm' },
    { icon: <Gauge className="w-5 h-5" />, label: 'Edge Thickness', value: '0.4 - 3mm' },
    { icon: <MoveHorizontal className="w-5 h-5" />, label: 'Feeding Speed', value: '12 - 22m/min' },
    { icon: <Zap className="w-5 h-5" />, label: 'Motor Power', value: '6.5kw' },
    { icon: <BatteryCharging className="w-5 h-5" />, label: 'Total Power', value: '9kw' },
    { icon: <Maximize2 className="w-5 h-5" />, label: 'Overall Dimension', value: '5500 x 800 x 1600mm' },
  ],
  4: [ // Boring Machine
    { icon: <Box className="w-5 h-5" />, label: 'Model', value: 'SBS-BM-63 Triple Head Boring' },
    { icon: <Ruler className="w-5 h-5" />, label: 'Processing Size', value: '2440 x 1220mm' },
    { icon: <Gauge className="w-5 h-5" />, label: 'Drilling Heads', value: '63 Spindles (21x3)' },
    { icon: <RotateCw className="w-5 h-5" />, label: 'Spindle Speed', value: '2800 rpm' },
    { icon: <Zap className="w-5 h-5" />, label: 'Motor Power', value: '4.5kw' },
    { icon: <BatteryCharging className="w-5 h-5" />, label: 'Total Power', value: '7kw' },
    { icon: <Maximize2 className="w-5 h-5" />, label: 'Overall Dimension', value: '3600 x 1800 x 1200mm' },
  ],
};

interface MachineSpecsModalProps {
  isOpen: boolean;
  onClose: () => void;
  machine: {
    id: number;
    name: string;
    description: string;
    image: string;
  } | null;
}

const MachineSpecsModal: React.FC<MachineSpecsModalProps> = ({ isOpen, onClose, machine }) => {
  if (!machine) return null;

  const specs = machineSpecsData[machine.id] || [];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[80vh] flex flex-col pointer-events-auto">
            {/* Header */}
            <div 
              className="relative px-4 py-3 flex items-center justify-between"
              style={{ background: 'linear-gradient(135deg, #d85b00, #ff7a1f)' }}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <img 
                    src={machine.image} 
                    alt={machine.name} 
                    className="w-7 h-7 object-contain"
                  />
                </div>
                <div>
                  <h2 className="text-base md:text-lg font-bold text-white">
                    {machine.name}
                  </h2>
                  <p className="text-white/80 text-xs">{machine.description}</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center 
                           text-white hover:bg-white/30 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Specs Table */}
            <div className="flex-1 overflow-y-auto p-4">
              <div className="space-y-1.5">
                {specs.map((spec, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.03 }}
                    className="group flex items-center gap-3 px-3 py-2 rounded-xl bg-gradient-to-r from-slate-50 to-slate-100/50 
                               hover:from-orange-50 hover:to-orange-100/50 transition-all duration-300 border border-slate-100 
                               hover:border-orange-200"
                  >
                    {/* Icon */}
                    <div 
                      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 
                                 bg-gradient-to-br from-slate-200 to-slate-300 group-hover:from-orange-400 group-hover:to-orange-500 
                                 text-slate-600 group-hover:text-white transition-all duration-300"
                    >
                      {React.cloneElement(spec.icon as React.ReactElement, { className: 'w-4 h-4' })}
                    </div>

                    {/* Label & Value */}
                    <div className="flex-1 flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-slate-500 group-hover:text-orange-600 transition-colors">
                        {spec.label}
                      </span>
                      <span className="text-sm font-semibold text-slate-800 group-hover:text-slate-900 transition-colors text-right">
                        {spec.value}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default MachineSpecsModal;
