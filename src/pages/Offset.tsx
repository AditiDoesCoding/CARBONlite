import { motion } from 'motion/react';
import { useUserData } from '../hooks/useUserData';
import { LoadingSpinner } from '../components/LoadingSpinner';

const PROJECTS = [
  {
    id: 1,
    name: 'Tree Planting Initiative',
    location: 'Karnataka, India',
    costPerTonne: '$15',
    totalOffset: '500,000 tonnes',
    fundedPercent: 78,
    image: '🌳',
    color: 'bg-green-100 text-green-600',
  },
  {
    id: 2,
    name: 'Bhadla Solar Park Expansion',
    location: 'Rajasthan, India',
    costPerTonne: '$12',
    totalOffset: '1.2M tonnes',
    fundedPercent: 92,
    image: '☀️',
    color: 'bg-amber-100 text-amber-600',
  },
  {
    id: 3,
    name: 'Wind Energy Development',
    location: 'Gujarat, India',
    costPerTonne: '$14',
    totalOffset: '850,000 tonnes',
    fundedPercent: 45,
    image: '🌬️',
    color: 'bg-blue-100 text-blue-600',
  },
  {
    id: 4,
    name: 'Clean Cookstoves for Rural Homes',
    location: 'Madhya Pradesh, India',
    costPerTonne: '$8',
    totalOffset: '200,000 tonnes',
    fundedPercent: 60,
    image: '🔥',
    color: 'bg-orange-100 text-orange-600',
  },
  {
    id: 5,
    name: 'Mangrove Restoration Project',
    location: 'Sundarbans, India',
    costPerTonne: '$22',
    totalOffset: '350,000 tonnes',
    fundedPercent: 30,
    image: '🌱',
    color: 'bg-emerald-100 text-emerald-600',
  },
  {
    id: 6,
    name: 'Community Biogas Plants',
    location: 'Punjab, India',
    costPerTonne: '$10',
    totalOffset: '150,000 tonnes',
    fundedPercent: 85,
    image: '♻️',
    color: 'bg-purple-100 text-purple-600',
  },
];

export default function Offset() {
  const { userData, loading } = useUserData();

  if (loading) return <LoadingSpinner fullScreen />;

  const baseline = userData?.baseline || 5.2;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Carbon Offsets</h1>
        <p className="text-gray-500 mt-1">
          Fund certified projects to offset your unavoidable emissions.
        </p>
      </div>

      {/* Target Notice */}
      <div className="card bg-[#ecfdf5] border border-[#a7f3d0] flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 bg-primary/20 rounded-full flex items-center justify-center text-2xl">
            🎯
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">Your Target: {baseline.toFixed(1)} Tonnes</h2>
            <p className="text-sm text-primary font-medium">Offset your annual footprint to reach Net-Zero.</p>
          </div>
        </div>
        <button className="btn-primary w-full sm:w-auto">Offset All ($ {(baseline * 15).toFixed(2)})</button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {PROJECTS.map((project, idx) => (
          <motion.div
            key={project.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="card flex flex-col h-full"
          >
            <div className={`h-32 w-full rounded-lg mb-4 flex items-center justify-center text-5xl ${project.color}`}>
              {project.image}
            </div>
            
            <h3 className="font-bold text-lg text-gray-900 leading-tight">{project.name}</h3>
            <p className="text-sm text-gray-500 mt-1 mb-4 flex items-center gap-1">
              <span>📍</span> {project.location}
            </p>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-[#F8FAF9] p-3 rounded-xl border border-gray-100">
                <div className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-1">Cost</div>
                <div className="font-bold text-gray-900">{project.costPerTonne} <span className="text-xs font-normal text-gray-500">/ tonne</span></div>
              </div>
              <div className="bg-[#F8FAF9] p-3 rounded-xl border border-gray-100">
                <div className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-1">Capacity</div>
                <div className="font-bold text-gray-900">{project.totalOffset}</div>
              </div>
            </div>

            <div className="mt-auto">
              <div className="flex justify-between text-xs font-bold text-gray-900 mb-2">
                <span>Funding Progress</span>
                <span className="text-primary">{project.fundedPercent}%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                <div className="bg-primary h-2.5 rounded-full" style={{ width: `${project.fundedPercent}%` }}></div>
              </div>
            </div>

            <button className="btn-secondary w-full mt-6">Support Project</button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
