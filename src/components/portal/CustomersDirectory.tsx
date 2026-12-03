import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Plus,
  Edit2,
  Trash2,
  Phone,
  Mail,
  MapPin,
  Clock,
  CheckCircle2,
  AlertCircle,
  X,
  Loader2,
  ShoppingBag,
  FileText,
} from 'lucide-react';
import type { CustomerRecord, StoreItem } from '../../lib/types';

interface CustomersDirectoryProps {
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

export const CustomersDirectory: React.FC<CustomersDirectoryProps> = ({
  currentUser,
  authToken,
  stores,
}) => {
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStoreId, setSelectedStoreId] = useState<string>(
    currentUser.role === 'store' ? currentUser.storeId || '' : ''
  );

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerRecord | null>(null);

  // Form State
  const [formStoreId, setFormStoreId] = useState(
    currentUser.role === 'store' ? currentUser.storeId || '' : stores[0]?.id || ''
  );
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchCustomers = async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const params = new URLSearchParams();
      if (currentUser.role === 'store' && currentUser.storeId) {
        params.append('storeId', currentUser.storeId);
      } else if (selectedStoreId) {
        params.append('storeId', selectedStoreId);
      }
      if (searchQuery.trim()) {
        params.append('search', searchQuery.trim());
      }

      const res = await fetch(`/api/customers?${params.toString()}`, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setCustomers(data.customers || []);
      } else {
        setErrorMessage(data.error || 'Failed to fetch customer directory');
      }
    } catch (err) {
      console.error(err);
      setErrorMessage('Network error connecting to database');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [selectedStoreId, searchQuery]);

  const handleOpenAdd = () => {
    setEditingCustomer(null);
    setFormStoreId(currentUser.role === 'store' ? currentUser.storeId || '' : stores[0]?.id || '');
    setFormName('');
    setFormPhone('');
    setFormEmail('');
    setFormAddress('');
    setFormNotes('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (c: CustomerRecord) => {
    setEditingCustomer(c);
    setFormStoreId(c.storeId);
    setFormName(c.fullName);
    setFormPhone(c.phone);
    setFormEmail(c.email || '');
    setFormAddress(c.address || '');
    setFormNotes(c.notes || '');
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to remove this customer record?')) return;

    try {
      const res = await fetch(`/api/customers/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setCustomers((prev) => prev.filter((c) => c.id !== id));
      } else {
        alert(data.error || 'Failed to delete customer');
      }
    } catch (err) {
      console.error(err);
      alert('Network error deleting customer');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formPhone.trim()) {
      alert('Customer name and phone number are required.');
      return;
    }

    setIsSubmitting(true);
    try {
      const targetStoreId = currentUser.role === 'store' ? currentUser.storeId : formStoreId;
      const payload = {
        storeId: targetStoreId,
        fullName: formName.trim(),
        phone: formPhone.trim(),
        email: formEmail.trim(),
        address: formAddress.trim(),
        notes: formNotes.trim(),
      };

      const url = editingCustomer ? `/api/customers/${editingCustomer.id}` : '/api/customers';
      const method = editingCustomer ? 'PUT' : 'POST';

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
        fetchCustomers();
      } else {
        alert(data.error || 'Failed to save customer');
      }
    } catch (err) {
      console.error(err);
      alert('Network error saving customer');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#141414] p-5 rounded-xl border border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-bold text-white tracking-wide">
              {currentUser.role === 'store' ? `${currentUser.storeName} – Caller Directory` : 'Customer & Caller Directory'}
            </h3>
            <span className="px-2.5 py-0.5 text-xs font-medium bg-[#12b39a]/15 text-[#5eead4] border border-[#12b39a]/30 rounded-full">
              Live Database
            </span>
          </div>
          <p className="text-sm text-neutral-400 mt-1">
            Persisted telephone caller records, delivery addresses, and customer preference notes.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleOpenAdd}
            id="btn-add-customer"
            className="portal-button px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 cursor-pointer shadow-lg"
          >
            <Plus className="w-4 h-4" />
            <span>Add Customer</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#111] p-4 rounded-xl border border-neutral-800/80">
        <div className="relative col-span-2">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by caller name, telephone number, or address..."
            className="w-full bg-[#181818] border border-neutral-700 rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:border-[#12b39a] focus:outline-none"
          />
        </div>

        {currentUser.role !== 'store' ? (
          <div>
            <select
              value={selectedStoreId}
              onChange={(e) => setSelectedStoreId(e.target.value)}
              className="w-full bg-[#181818] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#12b39a] focus:outline-none"
            >
              <option value="">All Partner Stores</option>
              {stores.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="flex items-center px-3 py-2 bg-[#181818] border border-neutral-800 rounded-lg text-xs text-neutral-400">
            <span className="text-[#5eead4] font-semibold mr-1.5">Store:</span>
            {currentUser.storeName}
          </div>
        )}
      </div>

      {/* Error state */}
      {errorMessage && (
        <div className="p-4 bg-red-950/40 border border-red-800/60 rounded-xl text-red-300 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Customers List */}
      {isLoading ? (
        <div className="p-12 text-center bg-[#121212] rounded-xl border border-neutral-800">
          <Loader2 className="w-8 h-8 text-[#5eead4] animate-spin mx-auto mb-3" />
          <p className="text-neutral-400 text-sm">Loading customer directory...</p>
        </div>
      ) : customers.length === 0 ? (
        <div className="p-16 text-center bg-[#121212] rounded-xl border border-neutral-800">
          <div className="w-14 h-14 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center mx-auto mb-4 text-neutral-500">
            <Users className="w-6 h-6" />
          </div>
          <h4 className="text-lg font-medium text-white mb-1">No Customers Found</h4>
          <p className="text-sm text-neutral-400 max-w-md mx-auto mb-5">
            {searchQuery
              ? 'No caller records match your search criteria.'
              : 'Customer records are automatically logged when phone operators take orders, or you can add one manually.'}
          </p>
          <button
            onClick={handleOpenAdd}
            className="px-5 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
          >
            Add New Caller
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {customers.map((c) => (
            <div
              key={c.id}
              className="p-5 bg-[#141414] border border-neutral-800 hover:border-neutral-700 rounded-xl transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <h4 className="font-bold text-white text-base leading-snug">{c.fullName}</h4>
                  <span className="px-2 py-0.5 text-[11px] font-semibold bg-[#12b39a]/15 text-[#5eead4] rounded-full border border-[#12b39a]/30 shrink-0 flex items-center gap-1">
                    <ShoppingBag className="w-3 h-3" /> {c.totalOrders} {c.totalOrders === 1 ? 'Order' : 'Orders'}
                  </span>
                </div>

                <div className="space-y-2 text-xs text-neutral-300">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-[#5eead4] shrink-0" />
                    <span className="font-mono">{c.phone}</span>
                  </div>

                  {c.email && (
                    <div className="flex items-center gap-2 truncate">
                      <Mail className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                      <span className="truncate">{c.email}</span>
                    </div>
                  )}

                  {c.address && (
                    <div className="flex items-start gap-2 text-neutral-400">
                      <MapPin className="w-3.5 h-3.5 text-neutral-500 shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{c.address}</span>
                    </div>
                  )}
                </div>

                {c.notes && (
                  <div className="mt-3 p-2 bg-neutral-900/80 border border-neutral-800 rounded text-[11px] text-amber-200/90 italic">
                    Note: {c.notes}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 mt-4 border-t border-neutral-800">
                <span className="text-[10px] text-neutral-500">
                  Last active: {new Date(c.lastContactDate).toLocaleDateString()}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleOpenEdit(c)}
                    className="p-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white rounded cursor-pointer"
                    title="Edit Customer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(c.id)}
                    className="p-1.5 bg-neutral-800 hover:bg-red-900/40 text-neutral-400 hover:text-red-300 rounded cursor-pointer"
                    title="Delete Customer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Add/Edit Customer */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] border border-neutral-800 rounded-2xl w-full max-w-md shadow-2xl p-6 relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 text-neutral-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white mb-1">
              {editingCustomer ? 'Edit Customer Details' : 'Add New Customer'}
            </h3>
            <p className="text-xs text-neutral-400 mb-4">
              Saved information appears in operator caller ID screens.
            </p>

            <form onSubmit={handleSubmit} className="space-y-3">
              {currentUser.role !== 'store' && (
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1">Store *</label>
                  <select
                    value={formStoreId}
                    onChange={(e) => setFormStoreId(e.target.value)}
                    className="w-full bg-[#1c1c1c] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#12b39a] focus:outline-none"
                  >
                    {stores.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Customer full name"
                  className="w-full bg-[#1c1c1c] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#12b39a] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1">Telephone Number *</label>
                <input
                  type="tel"
                  required
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  placeholder="Customer contact number"
                  className="w-full bg-[#1c1c1c] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#12b39a] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1">Email Address</label>
                <input
                  type="email"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  placeholder="customer@email.co.uk"
                  className="w-full bg-[#1c1c1c] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#12b39a] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1">Delivery Address</label>
                <input
                  type="text"
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  placeholder="Full postal address and postcode"
                  className="w-full bg-[#1c1c1c] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#12b39a] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1">Customer Notes / Preferences</label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Special preferences, caller history notes, or delivery remarks"
                  className="w-full bg-[#1c1c1c] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#12b39a] focus:outline-none"
                />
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
                      <CheckCircle2 className="w-4 h-4" /> Save Record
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
