import React, { useState, useEffect } from 'react';
import {
  Utensils,
  Search,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  X,
  Loader2,
  ToggleLeft,
  ToggleRight,
  HelpCircle,
  Tag,
} from 'lucide-react';
import type { MenuItem, StoreItem } from '../../lib/types';

interface MenuManagementProps {
  currentUser: {
    id: string;
    email: string;
    name: string;
    role: 'admin' | 'staff' | 'store';
    storeId?: string;
    storeName?: string;
  };
  authToken: string;
  stores: StoreItem[];
}

export const MenuManagement: React.FC<MenuManagementProps> = ({
  currentUser,
  authToken,
  stores,
}) => {
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedStoreId, setSelectedStoreId] = useState<string>(
    currentUser.role === 'store' ? currentUser.storeId || '' : stores[0]?.id || ''
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  // Form
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPrice, setFormPrice] = useState<number | ''>('');
  const [formDietary, setFormDietary] = useState('');
  const [formIsAvailable, setFormIsAvailable] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchMenus = async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const targetStore = currentUser.role === 'store' ? currentUser.storeId : selectedStoreId;
      const url = targetStore ? `/api/menus?storeId=${targetStore}` : '/api/menus';
      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setMenus(data.menus || []);
      } else {
        setErrorMessage(data.error || 'Failed to fetch menu items');
      }
    } catch (err) {
      console.error(err);
      setErrorMessage('Network error fetching menu items');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMenus();
  }, [selectedStoreId]);

  const categories = ['all', ...Array.from(new Set(menus.map((m) => m.category).filter(Boolean)))];

  const filteredMenus = menus.filter((item) => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.dietaryNotes && item.dietaryNotes.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormName('');
    setFormCategory('Grill & Platters');
    setFormDescription('');
    setFormPrice('');
    setFormDietary('Halal');
    setFormIsAvailable(true);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: MenuItem) => {
    setEditingItem(item);
    setFormName(item.name);
    setFormCategory(item.category);
    setFormDescription(item.description);
    setFormPrice(item.price);
    setFormDietary(item.dietaryNotes || '');
    setFormIsAvailable(item.isAvailable);
    setIsModalOpen(true);
  };

  const handleToggleAvailability = async (item: MenuItem) => {
    const newStatus = !item.isAvailable;
    try {
      const res = await fetch(`/api/menus/${item.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ isAvailable: newStatus }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setMenus((prev) =>
          prev.map((m) => (m.id === item.id ? { ...m, isAvailable: newStatus } : m))
        );
      } else {
        alert(data.error || 'Failed to toggle availability');
      }
    } catch (err) {
      console.error(err);
      alert('Network error updating item');
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!confirm('Are you sure you want to remove this menu item?')) return;

    try {
      const res = await fetch(`/api/menus/${itemId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setMenus((prev) => prev.filter((m) => m.id !== itemId));
      } else {
        alert(data.error || 'Failed to delete menu item');
      }
    } catch (err) {
      console.error(err);
      alert('Network error deleting item');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || formPrice === '') {
      alert('Please fill in item name and price.');
      return;
    }

    setIsSubmitting(true);
    try {
      const targetStoreId = currentUser.role === 'store' ? currentUser.storeId : selectedStoreId;
      const payload = {
        storeId: targetStoreId,
        category: formCategory.trim() || 'General',
        name: formName.trim(),
        description: formDescription.trim(),
        price: typeof formPrice === 'number' ? formPrice : parseFloat(formPrice) || 0,
        isAvailable: formIsAvailable,
        dietaryNotes: formDietary.trim(),
      };

      const url = editingItem ? `/api/menus/${editingItem.id}` : '/api/menus';
      const method = editingItem ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setIsModalOpen(false);
        fetchMenus();
      } else {
        alert(data.error || 'Failed to save menu item');
      }
    } catch (err) {
      console.error(err);
      alert('Network error saving item');
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeStoreName =
    currentUser.role === 'store'
      ? currentUser.storeName
      : stores.find((s) => s.id === selectedStoreId)?.name || 'Store';

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#141414] p-5 rounded-xl border border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-bold text-white tracking-wide">
              {activeStoreName} – Menu Items & Operator Call Scripts
            </h3>
            <span className="px-2.5 py-0.5 text-xs font-medium bg-[#12b39a]/15 text-[#5eead4] border border-[#12b39a]/30 rounded-full">
              Live Database
            </span>
          </div>
          <p className="text-sm text-neutral-400 mt-1">
            Menu catalog used in real-time by Calling Desk phone operators when taking orders from callers.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleOpenAdd}
            id="btn-add-menu-item"
            className="portal-button px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 cursor-pointer shadow-lg"
          >
            <Plus className="w-4 h-4" />
            <span>Add Menu Item</span>
          </button>
        </div>
      </div>

      {/* Filter & Store Selector Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#111] p-4 rounded-xl border border-neutral-800/80">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search dish name, description, ingredients..."
            className="w-full bg-[#181818] border border-neutral-700 rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:border-[#12b39a] focus:outline-none"
          />
        </div>

        {/* Store Selector (Admin/Staff only) */}
        {currentUser.role !== 'store' ? (
          <div>
            <select
              value={selectedStoreId}
              onChange={(e) => setSelectedStoreId(e.target.value)}
              className="w-full bg-[#181818] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#12b39a] focus:outline-none"
            >
              {stores.map((s) => (
                <option key={s.id} value={s.id}>
                  Store: {s.name}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="flex items-center px-3 py-2 bg-[#181818] border border-neutral-800 rounded-lg text-xs text-neutral-400">
            <span className="text-[#5eead4] font-semibold mr-2">Store:</span>
            {currentUser.storeName}
          </div>
        )}

        {/* Total Count */}
        <div className="flex items-center justify-between px-3 py-2 bg-[#181818] border border-neutral-800 rounded-lg text-xs text-neutral-400">
          <span>Available Dishes:</span>
          <span className="font-semibold text-white">
            {menus.filter((m) => m.isAvailable).length} of {menus.length} In-Stock
          </span>
        </div>
      </div>

      {/* Category Tabs */}
      {categories.length > 1 && (
        <div className="flex flex-wrap items-center gap-2 pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer capitalize border ${
                selectedCategory === cat
                  ? 'bg-[#12b39a] text-[#022c26] border-[#12b39a] font-semibold'
                  : 'bg-[#141414] text-neutral-400 border-neutral-800 hover:text-white hover:border-neutral-700'
              }`}
            >
              {cat === 'all' ? `All Categories (${menus.length})` : cat}
            </button>
          ))}
        </div>
      )}

      {/* Error State */}
      {errorMessage && (
        <div className="p-4 bg-red-950/40 border border-red-800/60 rounded-xl text-red-300 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Menu Items Grid */}
      {isLoading ? (
        <div className="p-12 text-center bg-[#121212] rounded-xl border border-neutral-800">
          <Loader2 className="w-8 h-8 text-[#5eead4] animate-spin mx-auto mb-3" />
          <p className="text-neutral-400 text-sm">Loading store menu items...</p>
        </div>
      ) : filteredMenus.length === 0 ? (
        <div className="p-16 text-center bg-[#121212] rounded-xl border border-neutral-800">
          <div className="w-14 h-14 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center mx-auto mb-4 text-neutral-500">
            <Utensils className="w-6 h-6" />
          </div>
          <h4 className="text-lg font-medium text-white mb-1">No Menu Items Found</h4>
          <p className="text-sm text-neutral-400 max-w-md mx-auto mb-5">
            {searchQuery || selectedCategory !== 'all'
              ? 'No items match your active search and category filters.'
              : 'Add your first menu item or platter so telephony operators can take telephone orders.'}
          </p>
          <button
            onClick={handleOpenAdd}
            className="px-5 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
          >
            Add First Dish
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMenus.map((item) => (
            <div
              key={item.id}
              className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${
                item.isAvailable
                  ? 'bg-[#141414] border-neutral-800 hover:border-neutral-700'
                  : 'bg-[#111] border-neutral-900 opacity-60'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="px-2 py-0.5 text-[10px] uppercase font-semibold tracking-wider rounded bg-neutral-800 text-neutral-400">
                    {item.category}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleToggleAvailability(item)}
                      title={item.isAvailable ? 'Click to mark Sold Out' : 'Click to mark In Stock'}
                      className={`text-xs px-2 py-0.5 rounded flex items-center gap-1 cursor-pointer transition-colors ${
                        item.isAvailable
                          ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/60'
                          : 'bg-red-950/80 text-red-400 border border-red-800/60'
                      }`}
                    >
                      {item.isAvailable ? 'In Stock' : 'Sold Out'}
                    </button>
                  </div>
                </div>

                <div className="flex justify-between items-baseline gap-2 mb-1">
                  <h4 className="font-bold text-white text-base leading-snug">{item.name}</h4>
                  <span className="font-bold text-[#5eead4] text-base shrink-0">£{item.price.toFixed(2)}</span>
                </div>

                {item.description && (
                  <p className="text-xs text-neutral-400 mt-1 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                )}

                {item.dietaryNotes && (
                  <div className="mt-2.5 flex items-center gap-1 text-[11px] text-[#5eead4]/90 font-medium">
                    <Tag className="w-3 h-3" /> {item.dietaryNotes}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 mt-3 border-t border-neutral-800/80">
                <span className="text-[10px] text-neutral-500 font-mono">ID: {item.id}</span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleOpenEdit(item)}
                    className="p-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white rounded cursor-pointer"
                    title="Edit Item"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteItem(item.id)}
                    className="p-1.5 bg-neutral-800 hover:bg-red-900/40 text-neutral-400 hover:text-red-300 rounded cursor-pointer"
                    title="Delete Item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Add/Edit Item */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#141414] border border-neutral-800 rounded-2xl w-full max-w-md shadow-2xl p-6 relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 text-neutral-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white mb-1">
              {editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}
            </h3>
            <p className="text-xs text-neutral-400 mb-4">
              Changes persist immediately to telephone operator scripts.
            </p>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1">Item Name *</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Menu item name"
                  className="w-full bg-[#1c1c1c] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#12b39a] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1">Category</label>
                  <input
                    type="text"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    placeholder="Category (e.g. Mains, Drinks)"
                    className="w-full bg-[#1c1c1c] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#12b39a] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1">Price (£) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value === '' ? '' : parseFloat(e.target.value))}
                    placeholder="0.00"
                    className="w-full bg-[#1c1c1c] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#12b39a] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1">
                  Description & Operator Guidance
                </label>
                <textarea
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Description, caller guidance, and preparation details"
                  className="w-full bg-[#1c1c1c] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#12b39a] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1">Dietary / Allergy Flags</label>
                <input
                  type="text"
                  value={formDietary}
                  onChange={(e) => setFormDietary(e.target.value)}
                  placeholder="Dietary tags and allergen warnings"
                  className="w-full bg-[#1c1c1c] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#12b39a] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="formIsAvailable"
                  checked={formIsAvailable}
                  onChange={(e) => setFormIsAvailable(e.target.checked)}
                  className="w-4 h-4 accent-[#12b39a] cursor-pointer"
                />
                <label htmlFor="formIsAvailable" className="text-xs text-neutral-300 cursor-pointer">
                  Item is In-Stock and active for telephone orders
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-lg text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="portal-button px-5 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Saving...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" /> Save Item
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
