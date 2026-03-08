import { useState, useEffect } from 'react';
import { Plus, Trash2, Search, Coins, Camera as CameraIcon, Loader2, History, Info, MapPin, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CameraCapture } from './components/CameraCapture';
import { identifyCoins } from './services/geminiService';
import { Coin } from './types';

export default function App() {
  const [coins, setCoins] = useState<Coin[]>([]);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCoin, setSelectedCoin] = useState<Coin | null>(null);

  useEffect(() => {
    fetchCoins();
  }, []);

  const fetchCoins = async () => {
    try {
      const response = await fetch('/api/coins');
      const data = await response.json();
      setCoins(data);
    } catch (error) {
      console.error('Error fetching coins:', error);
    }
  };

  const handleCapture = async (base64: string) => {
    setIsCameraOpen(false);
    setIsProcessing(true);
    try {
      const result = await identifyCoins(base64);
      
      // Add each identified coin to the database
      for (const coinData of result.coins) {
        await fetch('/api/coins', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...coinData,
            imageUrl: base64
          })
        });
      }
      
      await fetchCoins();
    } catch (error) {
      console.error('Error identifying coins:', error);
      alert('Failed to identify coins. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const deleteCoin = async (id: number) => {
    if (!confirm('Are you sure you want to remove this coin from your collection?')) return;
    try {
      await fetch(`/api/coins/${id}`, { method: 'DELETE' });
      setCoins(coins.filter(c => c.id !== id));
      if (selectedCoin?.id === id) setSelectedCoin(null);
    } catch (error) {
      console.error('Error deleting coin:', error);
    }
  };

  const filteredCoins = coins.filter(coin => 
    coin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    coin.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
    coin.year.includes(searchQuery)
  );

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-zinc-900 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-zinc-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center text-white">
              <Coins size={24} />
            </div>
            <h1 className="text-xl font-semibold tracking-tight">NumisTrack</h1>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
              <input
                type="text"
                placeholder="Search collection..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 bg-zinc-100 border-transparent focus:bg-white focus:ring-2 focus:ring-zinc-900 rounded-lg transition-all w-64 outline-none text-sm"
              />
            </div>
            <button
              onClick={() => setIsCameraOpen(true)}
              className="bg-zinc-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-zinc-800 transition-colors text-sm font-medium shadow-sm"
            >
              <Plus size={18} />
              <span>Add Coin</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {isProcessing && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 p-6 bg-white rounded-2xl border border-zinc-200 flex items-center justify-center gap-4 shadow-sm"
          >
            <Loader2 className="animate-spin text-zinc-900" size={24} />
            <div className="text-center">
              <p className="font-medium">Identifying coins with AI...</p>
              <p className="text-sm text-zinc-500">This usually takes a few seconds.</p>
            </div>
          </motion.div>
        )}

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm">
            <p className="text-sm text-zinc-500 font-medium uppercase tracking-wider mb-1">Total Coins</p>
            <p className="text-3xl font-light">{coins.length}</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm">
            <p className="text-sm text-zinc-500 font-medium uppercase tracking-wider mb-1">Countries</p>
            <p className="text-3xl font-light">{new Set(coins.map(c => c.country)).size}</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm">
            <p className="text-sm text-zinc-500 font-medium uppercase tracking-wider mb-1">Latest Addition</p>
            <p className="text-xl font-medium truncate">
              {coins.length > 0 ? coins[0].name : 'None yet'}
            </p>
          </div>
        </div>

        {/* Collection Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredCoins.map((coin) => (
              <motion.div
                layout
                key={coin.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                onClick={() => setSelectedCoin(coin)}
                className="group bg-white rounded-2xl border border-zinc-200 overflow-hidden hover:shadow-md transition-all cursor-pointer relative"
              >
                <div className="aspect-square bg-zinc-100 relative overflow-hidden">
                  <img
                    src={coin.imageUrl}
                    alt={coin.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-3 right-3">
                    <span className="bg-white/90 backdrop-blur px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-tighter">
                      {coin.year}
                    </span>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-zinc-900 truncate">{coin.name}</h3>
                  <div className="flex items-center gap-1 text-zinc-500 text-xs mt-1">
                    <MapPin size={12} />
                    <span>{coin.country}</span>
                    <span className="mx-1">•</span>
                    <span>{coin.denomination}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {filteredCoins.length === 0 && !isProcessing && (
            <div className="col-span-full py-20 flex flex-col items-center justify-center text-zinc-400">
              <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center mb-4">
                <CameraIcon size={32} />
              </div>
              <p className="text-lg font-medium text-zinc-600">No coins found</p>
              <p className="text-sm">Start by adding a coin to your collection</p>
              <button
                onClick={() => setIsCameraOpen(true)}
                className="mt-6 text-zinc-900 font-medium flex items-center gap-2 hover:underline"
              >
                <Plus size={18} />
                <span>Add your first coin</span>
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedCoin && (
          <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedCoin(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-3xl overflow-hidden shadow-2xl"
            >
              <div className="grid grid-cols-1 md:grid-cols-2">
                <div className="aspect-square bg-zinc-100">
                  <img
                    src={selectedCoin.imageUrl}
                    alt={selectedCoin.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="p-8 flex flex-col">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h2 className="text-2xl font-bold text-zinc-900">{selectedCoin.name}</h2>
                      <p className="text-zinc-500 font-medium">{selectedCoin.denomination}</p>
                    </div>
                    <button
                      onClick={() => deleteCoin(selectedCoin.id)}
                      className="p-2 text-zinc-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>

                  <div className="space-y-4 flex-1">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-zinc-50 p-3 rounded-xl">
                        <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider mb-1">Year</p>
                        <div className="flex items-center gap-2">
                          <Calendar size={14} className="text-zinc-400" />
                          <span className="font-medium">{selectedCoin.year}</span>
                        </div>
                      </div>
                      <div className="bg-zinc-50 p-3 rounded-xl">
                        <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider mb-1">Country</p>
                        <div className="flex items-center gap-2">
                          <MapPin size={14} className="text-zinc-400" />
                          <span className="font-medium">{selectedCoin.country}</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-zinc-50 p-3 rounded-xl">
                      <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider mb-1">Estimated Value</p>
                      <p className="font-medium text-emerald-600">{selectedCoin.estimatedValue}</p>
                    </div>

                    <div className="bg-zinc-50 p-3 rounded-xl">
                      <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider mb-1">Description</p>
                      <p className="text-sm text-zinc-600 leading-relaxed">{selectedCoin.description}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedCoin(null)}
                    className="mt-8 w-full py-3 bg-zinc-900 text-white rounded-xl font-medium hover:bg-zinc-800 transition-colors"
                  >
                    Close Details
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Camera Overlay */}
      {isCameraOpen && (
        <CameraCapture
          onCapture={handleCapture}
          onClose={() => setIsCameraOpen(false)}
        />
      )}
    </div>
  );
}
