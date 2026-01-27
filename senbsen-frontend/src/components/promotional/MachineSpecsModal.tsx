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
  Maximize2,
  MoveVertical,
  Settings,
  Scale,
  Diameter,
  Bolt,
  PencilRuler,
  Wrench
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
    { icon: <Box className="w-5 h-5" />, label: 'Model', value: 'SCP48/60/1' },
    { icon: <Ruler className="w-5 h-5" />, label: 'Working Area', value: '2500 x 1250 mm or Customized' },
    { icon: <Gauge className="w-5 h-5" />, label: 'Maximum Pressure', value: '60 ton' },
    { icon: <MoveVertical className="w-5 h-5" />, label: 'Maximum Opening', value: '1000mm' },
    { icon: <BatteryCharging className="w-5 h-5" />, label: 'Installed Power', value: '4 kw' },
    { icon: <Settings className="w-5 h-5" />, label: 'Oil Cylinder', value: 'Φ90 x 2 Pcs' },
    { icon: <Scale className="w-5 h-5" />, label: 'Weight', value: '1950 KGS' },
    { icon: <Zap className="w-5 h-5" />, label: 'Voltage', value: '415V 50Hz 3Phase' },
    { icon: <Maximize2 className="w-5 h-5" />, label: 'Dimensions (L×W×H)', value: '3000×1250×2500mm' },
    { icon: <Scale className="w-5 h-5" />, label: 'Weight', value: '1935 KGS' },
  ],
  2: [ // Panel Saw Machine
    { icon: <Box className="w-5 h-5" />, label: 'Model', value: 'F45M' },
    { icon: <Zap className="w-5 h-5" />, label: 'Power Supply', value: '415V 3P 50Hz or Customized' },
    { icon: <BatteryCharging className="w-5 h-5" />, label: 'Main Spindle Power', value: '5.5kW / 7.3HP' },
    { icon: <Wind className="w-5 h-5" />, label: 'Scoring Spindle Power', value: '1.1kW' },
    { icon: <Ruler className="w-5 h-5" />, label: 'Sliding Table Length', value: '3200mm' },
    { icon: <Ruler className="w-5 h-5" />, label: 'Sliding Table Width', value: '435mm' },
    { icon: <MoveHorizontal className="w-5 h-5" />, label: 'Max Cutting Length', value: '3400mm' },
    { icon: <PencilRuler className="w-5 h-5" />, label: 'Max Cutting Thickness At 90 Degree', value: '30mm' },
    { icon: <Diameter className="w-5 h-5" />, label: 'Scoring Spindle Diameter', value: '30mm' },
    { icon: <Gauge className="w-5 h-5" />, label: 'Main Spindle Speed', value: '4500/6000 rpm' },
    { icon: <Gauge className="w-5 h-5" />, label: 'Scoring Spindle Speed', value: '8500 rpm' },
    { icon: <Settings className="w-5 h-5" />, label: 'Blade Tilting', value: 'Auto 45-90°' },
    { icon: <Settings className="w-5 h-5" />, label: 'Rip Cutting Fence', value: 'Max 1200mm' },
    { icon: <Maximize2 className="w-5 h-5" />, label: 'Machine Dimensions (L×W×H)', value: '2300×1150×1200mm' },
    { icon: <Maximize2 className="w-5 h-5" />, label: 'Sliding Table Dimensions (L×W×H)', value: '3500×500×400mm' },
    { icon: <Scale className="w-5 h-5" />, label: 'Weight', value: '950 KGS' },
    { icon: <Bolt className="w-5 h-5" />, label: 'Standard Accessories', value: 'Cross Fence DRO - 2 Nos. ,Right Fence DRO - 1 No.' },
    { icon: <Scale className="w-5 h-5" />, label: 'Weight', value: '980 KGS' }
  ],
  3: [ // Edge Banding Machine
    { icon: <Box className="w-5 h-5" />, label: 'Model', value: 'SBS 658' },
    { icon: <Ruler className="w-5 h-5" />, label: 'Panel Length', value: '>120mm' },
    { icon: <Ruler className="w-5 h-5" />, label: 'Panel Width', value: '>40mm' },
    { icon: <PencilRuler className="w-5 h-5" />, label: 'Panel Thickness', value: '10-60mm' },
    { icon: <PencilRuler className="w-5 h-5" />, label: 'Edge Thickness', value: '0.4-3mm' },
    { icon: <MoveHorizontal className="w-5 h-5" />, label: 'Feed Rate', value: '18-20-22 m/min' },
    { icon: <Zap className="w-5 h-5" />, label: 'Input Voltage', value: '415V' },
    { icon: <Wind className="w-5 h-5" />, label: 'Air Pressure', value: '0.6 MPa' },
    { icon: <BatteryCharging className="w-5 h-5" />, label: 'Total Power', value: 'About 13 kw' },
    { icon: <Maximize2 className="w-5 h-5" />, label: 'Dimensions (L×W×H)', value: '6000×710×1800mm' },
    { icon: <Scale className="w-5 h-5" />, label: 'Weight', value: '2000 KGS' },
  ],
  4: [ // Boring Machine
    { icon: <Box className="w-5 h-5" />, label: 'Model', value: 'THB3L' },
    { icon: <Ruler className="w-5 h-5" />, label: 'Max Working Length', value: '2440mm' },
    { icon: <Diameter className="w-5 h-5" />, label: 'Max Drilling Diameter', value: '35mm (single)/13mm (multi)' },
    { icon: <MoveVertical className="w-5 h-5" />, label: 'Max Drilling Depth', value: '60mm' },
    { icon: <Wrench className="w-5 h-5" />, label: 'Drill Bit Holder', value: '10mm' },
    { icon: <Gauge className="w-5 h-5" />, label: 'Spindle Speed', value: '2840 r/min' },
    { icon: <Settings className="w-5 h-5" />, label: 'Drilling Shafts', value: '63 pcs (21×3)' },
    { icon: <BatteryCharging className="w-5 h-5" />, label: 'Drilling Motor Power', value: '4.5 kw' },
    { icon: <Zap className="w-5 h-5" />, label: 'Power Supply', value: '415V, 50Hz, 3Phase' },
    { icon: <Scale className="w-5 h-5" />, label: 'Weight', value: '1080 KGS' },
    { icon: <Maximize2 className="w-5 h-5" />, label: 'Dimensions (L×W×H)', value: '3380×1130×1560mm' },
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
