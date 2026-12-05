import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { setSelectedCity, closeCityModal } from '../../redux/slices/citySlice';
import { FiMapPin, FiSearch, FiX, FiCheck } from 'react-icons/fi';

const POPULAR_CITIES = [
  { name: 'Mumbai', image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=200' },
  { name: 'Delhi NCR', image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=200' },
  { name: 'Bengaluru', image: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=200' },
  { name: 'Hyderabad', image: 'https://images.unsplash.com/photo-1605379399642-870262d3d051?w=200' },
  { name: 'Chennai', image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=200' },
  { name: 'Kolkata', image: 'https://images.unsplash.com/photo-1558431382-27e303142255?w=200' },
  { name: 'Pune', image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=200' },
  { name: 'Ahmedabad', image: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=200' },
  { name: 'Kochi', image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=200' },
  { name: 'Jaipur', image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=200' },
];

const CityModal = () => {
  const dispatch = useDispatch();
  const { isCityModalOpen, selectedCity } = useSelector((state) => state.city);
  const [search, setSearch] = useState('');

  if (!isCityModalOpen) return null;

  const filteredCities = POPULAR_CITIES.filter((city) =>
    city.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl glass-dropdown p-6 rounded-3xl border border-white/10 shadow-2xl overflow-hidden">
        {/* Close Button */}
        <button
          onClick={() => dispatch(closeCityModal())}
          className="absolute top-5 right-5 p-2 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <FiX className="w-6 h-6" />
        </button>

        {/* Title */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-[#E50914]/10 text-[#E50914] flex items-center justify-center border border-[#E50914]/30">
            <FiMapPin className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Select Your City</h2>
            <p className="text-xs text-gray-400">Discover movies & theatres available in your location</p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative mb-6">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search for your city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#0F172A] text-white pl-12 pr-4 py-3.5 rounded-2xl border border-white/10 focus:outline-none focus:border-[#E50914] transition-all placeholder:text-gray-500 text-sm"
          />
        </div>

        {/* Popular Cities */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-4">Popular Cities</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {filteredCities.map((city) => {
              const isSelected = selectedCity?.name === city.name;
              return (
                <button
                  key={city.name}
                  onClick={() => dispatch(setSelectedCity({ name: city.name, state: 'India' }))}
                  className={`group relative flex items-center gap-3 p-3 rounded-2xl border transition-all text-left ${
                    isSelected
                      ? 'bg-[#E50914]/10 border-[#E50914] text-white shadow-lg shadow-red-600/20'
                      : 'bg-white/5 border-white/5 text-gray-300 hover:border-white/20 hover:bg-white/10'
                  }`}
                >
                  <img
                    src={city.image}
                    alt={city.name}
                    className="w-10 h-10 rounded-xl object-cover border border-white/10"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{city.name}</p>
                    <p className="text-[10px] text-gray-400">India</p>
                  </div>
                  {isSelected && <FiCheck className="text-[#E50914] w-4 h-4 flex-shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CityModal;
