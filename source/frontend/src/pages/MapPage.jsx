import { useState, useEffect, useCallback } from 'react';
import client from '../api/client';
import Map from '../components/map/Map';
import AssetSidebar from '../components/assets/AssetSidebar';
import AssetDetail from '../components/assets/AssetDetail';
import DamagePointForm from '../components/assets/DamagePointForm';

export default function MapPage() {
  const [assets, setAssets] = useState([]);
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const [filters, setFilters] = useState({ assetType: '', status: '', search: '' });
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isPickingLocation, setIsPickingLocation] = useState(false);
  const [presetLocation, setPresetLocation] = useState(null);

  const fetchAssets = useCallback(async () => {
    try {
      setLoading(true);
      const params = { limit: 200 };
      if (filters.assetType) params.assetType = filters.assetType;
      if (filters.status) params.status = filters.status;
      if (filters.search) params.search = filters.search;
      const res = await client.get('/assets', { params });
      setAssets(res.data.items);
    } catch (err) {
      console.error('Failed to fetch assets:', err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const fetchAreas = useCallback(async () => {
    try {
      const res = await client.get('/areas');
      setAreas(res.data.items || []);
    } catch (err) {
      console.error('Failed to fetch areas:', err);
    }
  }, []);

  useEffect(() => {
    fetchAssets();
    fetchAreas();
  }, [fetchAssets, fetchAreas]);

  const handleAssetClick = (asset) => {
    setSelectedAsset(asset);
    setShowForm(false);
    setEditingAsset(null);
    setIsPickingLocation(false);
  };

  const handleCreateNew = () => {
    setEditingAsset(null);
    setShowForm(true);
    setSelectedAsset(null);
    setPresetLocation(null);
    setIsPickingLocation(true);
  };

  const handleEdit = (asset) => {
    setEditingAsset(asset);
    setShowForm(true);
    setSelectedAsset(null);
    setIsPickingLocation(false);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingAsset(null);
    setIsPickingLocation(false);
    setPresetLocation(null);
  };

  const handleFormSaved = () => {
    setShowForm(false);
    setEditingAsset(null);
    setIsPickingLocation(false);
    setPresetLocation(null);
    fetchAssets();
  };

  const handleDetailClose = () => {
    setSelectedAsset(null);
  };

  const handleLocationPicked = (latLng) => {
    setPresetLocation(latLng);
    setIsPickingLocation(false);
  };

  const handleStartPickingLocation = () => {
    setIsPickingLocation(true);
  };

  return (
    <div className="h-full flex relative min-w-0 min-h-0">
      {/* Sidebar toggle button */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="absolute top-3 left-3 z-[1000] p-2 bg-surface-800/90 backdrop-blur-xl border border-surface-700/50 rounded-lg text-surface-300 hover:text-white hover:bg-surface-700/90 transition-all duration-200 shadow-lg"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          {sidebarOpen ? (
            <path strokeLinecap="round" strokeLinejoin="round" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
          ) : (
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
          )}
        </svg>
      </button>

      {/* Left sidebar */}
      <div className={`transition-all duration-300 flex-shrink-0 ${sidebarOpen ? 'w-80' : 'w-0'} overflow-hidden`}>
        <AssetSidebar
          assets={assets}
          loading={loading}
          filters={filters}
          onFilterChange={setFilters}
          onAssetClick={handleAssetClick}
          onCreateNew={handleCreateNew}
          selectedAssetId={selectedAsset?.id}
        />
      </div>

      {/* Map */}
      <div className="flex-1 relative min-w-0 min-h-0">
        <Map
          assets={assets}
          areas={areas}
          onAssetClick={handleAssetClick}
          selectedAssetId={selectedAsset?.id}
          focusAsset={selectedAsset}
          isPickingLocation={isPickingLocation}
          onLocationPicked={handleLocationPicked}
          pickerPosition={presetLocation}
          showAreaLayer={false}
        />

        {isPickingLocation && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-[1000] px-4 py-2 bg-blue-600/90 backdrop-blur-sm rounded-full text-white text-sm font-medium shadow-lg animate-bounce">
            Click vao ban do de danh dau diem hu hong
          </div>
        )}
      </div>

      {/* Right panel - Asset detail or form */}
      {(selectedAsset || showForm) && (
        <div className="w-96 min-w-0 flex-shrink-0 border-l border-surface-700/50 bg-surface-900/95 backdrop-blur-xl overflow-y-auto animate-slide-right">
          {showForm ? (
            <DamagePointForm
              asset={editingAsset}
              onClose={handleFormClose}
              onSaved={handleFormSaved}
              presetLocation={presetLocation}
              isPickingLocation={isPickingLocation}
              onStartPickingLocation={handleStartPickingLocation}
            />
          ) : (
            <AssetDetail
              asset={selectedAsset}
              onClose={handleDetailClose}
              onEdit={handleEdit}
              onRefresh={fetchAssets}
            />
          )}
        </div>
      )}
    </div>
  );
}
