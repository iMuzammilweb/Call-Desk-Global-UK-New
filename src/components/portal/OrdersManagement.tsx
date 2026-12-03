import React, { useState, useEffect } from 'react';
import {
  PhoneCall,
  Search,
  Filter,
  Plus,
  Clock,
  CheckCircle2,
  AlertCircle,
  Truck,
  ChefHat,
  X,
  Trash2,
  Edit2,
  Printer,
  ChevronRight,
  User,
  MapPin,
  FileText,
  Loader2,
  Phone,
  DollarSign,
} from 'lucide-react';
import type { OrderItem, StoreItem, UserAccount } from '../../lib/types';

interface OrdersManagementProps {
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

export const OrdersManagement: React.FC<OrdersManagementProps> = ({
  currentUser,
  authToken,
  stores,
}) => {
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedStoreId, setSelectedStoreId] = useState<string>(
    currentUser.role === 'store' ? currentUser.storeId || '' : ''
  );
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedOrderForDetails, setSelectedOrderForDetails] = useState<OrderItem | null>(null);

  // New Order Form state
  const [formStoreId, setFormStoreId] = useState(
    currentUser.role === 'store' ? currentUser.storeId || '' : stores[0]?.id || ''
  );
  const [formCustomerName, setFormCustomerName] = useState('');
  const [formCustomerPhone, setFormCustomerPhone] = useState('');
  const [formCustomerAddress, setFormCustomerAddress] = useState('');
  const [formOrderType, setFormOrderType] = useState<OrderItem['orderType']>('Telephone Order');
  const [formPaymentStatus, setFormPaymentStatus] = useState<OrderItem['paymentStatus']>('Pending');
  const [formNotes, setFormNotes] = useState('');
  const [formItems, setFormItems] = useState<{ name: string; quantity: number; price: number; notes?: string }[]>([
    { name: '', quantity: 1, price: 0 },
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchOrders = async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const params = new URLSearchParams();
      if (currentUser.role === 'store' && currentUser.storeId) {
        params.append('storeId', currentUser.storeId);
      } else if (selectedStoreId) {
        params.append('storeId', selectedStoreId);
      }
      if (statusFilter !== 'all') {
        params.append('status', statusFilter);
      }
      if (searchQuery.trim()) {
        params.append('search', searchQuery.trim());
      }

      const res = await fetch(`/api/orders?${params.toString()}`, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setOrders(data.orders || []);
      } else {
        setErrorMessage(data.error || 'Failed to fetch orders.');
      }
    } catch (err) {
      console.error('Fetch orders error:', err);
      setErrorMessage('Network error fetching orders.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter, selectedStoreId, searchQuery]);

  const handleUpdateStatus = async (orderId: string, newStatus: OrderItem['status']) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
        );
        if (selectedOrderForDetails?.id === orderId) {
          setSelectedOrderForDetails((prev) => (prev ? { ...prev, status: newStatus } : null));
        }
      } else {
        alert(data.error || 'Failed to update order status');
      }
    } catch (err) {
      console.error(err);
      alert('Network error updating status');
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!confirm('Are you sure you want to delete this order record?')) return;

    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setOrders((prev) => prev.filter((o) => o.id !== orderId));
        if (selectedOrderForDetails?.id === orderId) {
          setSelectedOrderForDetails(null);
        }
      } else {
        alert(data.error || 'Failed to delete order');
      }
    } catch (err) {
      console.error(err);
      alert('Network error deleting order');
    }
  };

  const handleAddItemRow = () => {
    setFormItems([...formItems, { name: '', quantity: 1, price: 0 }]);
  };

  const handleRemoveItemRow = (index: number) => {
    setFormItems(formItems.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    const updated = [...formItems];
    updated[index] = { ...updated[index], [field]: value };
    setFormItems(updated);
  };

  const calculateTotal = () => {
    return formItems.reduce((acc, item) => acc + (item.price || 0) * (item.quantity || 1), 0);
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCustomerName.trim() || !formCustomerPhone.trim()) {
      alert('Customer name and telephone number are required.');
      return;
    }

    const validItems = formItems.filter((it) => it.name.trim().length > 0);
    if (validItems.length === 0) {
      alert('Please add at least one order item.');
      return;
    }

    setIsSubmitting(true);
    try {
      const targetStore = stores.find((s) => s.id === formStoreId);
      const totalAmount = calculateTotal();

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          storeId: formStoreId,
          storeName: targetStore ? targetStore.name : currentUser.storeName || 'Store Client',
          customerName: formCustomerName,
          customerPhone: formCustomerPhone,
          customerAddress: formCustomerAddress,
          orderType: formOrderType,
          items: validItems,
          totalAmount,
          status: 'Received',
          paymentStatus: formPaymentStatus,
          notes: formNotes,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setIsCreateModalOpen(false);
        // Reset form
        setFormCustomerName('');
        setFormCustomerPhone('');
        setFormCustomerAddress('');
        setFormNotes('');
        setFormItems([{ name: '', quantity: 1, price: 0 }]);
        fetchOrders();
      } else {
        alert(data.error || 'Failed to place order');
      }
    } catch (err) {
      console.error(err);
      alert('Network error saving order');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (status: OrderItem['status']) => {
    switch (status) {
      case 'Received':
        return (
          <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-blue-500/15 text-blue-400 border border-blue-500/30 flex items-center gap-1">
            <PhoneCall className="w-3 h-3" /> Received
          </span>
        );
      case 'Confirmed':
        return (
          <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-yellow-500/15 text-yellow-400 border border-yellow-500/30 flex items-center gap-1">
            <Clock className="w-3 h-3" /> Confirmed
          </span>
        );
      case 'In Kitchen':
        return (
          <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30 flex items-center gap-1">
            <ChefHat className="w-3 h-3" /> In Kitchen
          </span>
        );
      case 'Dispatched':
        return (
          <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-purple-500/15 text-purple-400 border border-purple-500/30 flex items-center gap-1">
            <Truck className="w-3 h-3" /> Dispatched
          </span>
        );
      case 'Completed':
        return (
          <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Completed
          </span>
        );
      case 'Cancelled':
        return (
          <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-red-500/15 text-red-400 border border-red-500/30 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" /> Cancelled
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#141414] p-5 rounded-xl border border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-bold text-white tracking-wide">
              {currentUser.role === 'store'
                ? `${currentUser.storeName || 'Store'} – Live Telephone Orders`
                : 'Telephony & Live Store Orders'}
            </h3>
            <span className="px-2.5 py-0.5 text-xs font-medium bg-[#12b39a]/15 text-[#5eead4] border border-[#12b39a]/30 rounded-full">
              Production Database Active
            </span>
          </div>
          <p className="text-sm text-neutral-400 mt-1">
            {currentUser.role === 'store'
              ? 'Real-time orders received from Calling Desk Global telephone operators. Isolated to your store.'
              : 'Multi-store call handling dispatch desk. Operator logging and customer management.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsCreateModalOpen(true)}
            id="btn-take-telephone-order"
            className="portal-button px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 cursor-pointer shadow-lg"
          >
            <Plus className="w-4 h-4" />
            <span>Take Telephone Order</span>
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-[#111] p-4 rounded-xl border border-neutral-800/80">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search customer, phone, order ID..."
            className="w-full bg-[#181818] border border-neutral-700 rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:border-[#12b39a] focus:outline-none"
          />
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-neutral-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full bg-[#181818] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#12b39a] focus:outline-none"
          >
            <option value="all">All Statuses ({orders.length})</option>
            <option value="Received">Received</option>
            <option value="Confirmed">Confirmed</option>
            <option value="In Kitchen">In Kitchen</option>
            <option value="Dispatched">Dispatched</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {/* Store Filter (Only visible to Admin & Staff) */}
        {currentUser.role !== 'store' ? (
          <div>
            <select
              value={selectedStoreId}
              onChange={(e) => setSelectedStoreId(e.target.value)}
              className="w-full bg-[#181818] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#12b39a] focus:outline-none"
            >
              <option value="">All Partner Stores ({stores.length})</option>
              {stores.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.businessType})
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="flex items-center px-3 py-2 bg-[#181818] border border-neutral-800 rounded-lg text-xs text-neutral-400">
            <span className="text-neutral-200 font-medium mr-1.5">Store Isolated:</span>
            {currentUser.storeName || 'My Store'}
          </div>
        )}

        {/* Refresh / Count */}
        <div className="flex items-center justify-between px-3 py-2 bg-[#181818] border border-neutral-800 rounded-lg text-xs text-neutral-400">
          <span>Active View:</span>
          <span className="font-semibold text-white">
            {orders.length} {orders.length === 1 ? 'Order' : 'Orders'}
          </span>
        </div>
      </div>

      {/* Error state */}
      {errorMessage && (
        <div className="p-4 bg-red-950/40 border border-red-800/60 rounded-xl text-red-300 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Orders Table / List */}
      {isLoading ? (
        <div className="p-12 text-center bg-[#121212] rounded-xl border border-neutral-800">
          <Loader2 className="w-8 h-8 text-[#5eead4] animate-spin mx-auto mb-3" />
          <p className="text-neutral-400 text-sm">Loading live order records from database...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="p-16 text-center bg-[#121212] rounded-xl border border-neutral-800">
          <div className="w-14 h-14 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center mx-auto mb-4 text-neutral-500">
            <PhoneCall className="w-6 h-6" />
          </div>
          <h4 className="text-lg font-medium text-white mb-1">No Orders Found</h4>
          <p className="text-sm text-neutral-400 max-w-md mx-auto mb-5">
            {searchQuery || statusFilter !== 'all'
              ? 'No live orders match your active filter criteria. Try adjusting filters or search.'
              : 'There are currently no telephone orders logged for this store. Click "Take Telephone Order" to log an incoming customer call.'}
          </p>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="px-5 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
          >
            Create First Order
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto bg-[#121212] rounded-xl border border-neutral-800">
          <table className="w-full text-left text-sm text-neutral-300">
            <thead className="bg-[#181818] text-xs uppercase tracking-wider text-neutral-400 border-b border-neutral-800">
              <tr>
                <th className="px-4 py-3.5">Order ID & Date</th>
                {currentUser.role !== 'store' && <th className="px-4 py-3.5">Client Store</th>}
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Items Summary</th>
                <th className="px-4 py-3.5">Total & Payment</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/80">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-neutral-900/50 transition-colors">
                  <td className="px-4 py-4">
                    <div className="font-mono text-xs text-[#5eead4] font-medium">{order.id}</div>
                    <div className="text-xs text-neutral-500 mt-1">
                      {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })},{' '}
                      {new Date(order.createdAt).toLocaleDateString()}
                    </div>
                    <div className="inline-block mt-1 px-1.5 py-0.5 text-[10px] font-medium bg-neutral-800 text-neutral-300 rounded">
                      {order.orderType}
                    </div>
                  </td>

                  {currentUser.role !== 'store' && (
                    <td className="px-4 py-4">
                      <div className="font-medium text-white">{order.storeName}</div>
                      <div className="text-xs text-neutral-500">ID: {order.storeId}</div>
                    </td>
                  )}

                  <td className="px-4 py-4">
                    <div className="font-semibold text-white flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-neutral-400" />
                      {order.customerName}
                    </div>
                    <div className="text-xs text-neutral-400 flex items-center gap-1.5 mt-0.5">
                      <Phone className="w-3.5 h-3.5 text-neutral-500" />
                      {order.customerPhone}
                    </div>
                    {order.customerAddress && (
                      <div className="text-xs text-neutral-500 flex items-center gap-1.5 mt-0.5 max-w-[200px] truncate">
                        <MapPin className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                        {order.customerAddress}
                      </div>
                    )}
                  </td>

                  <td className="px-4 py-4">
                    <div className="text-xs text-neutral-300">
                      {order.items.slice(0, 2).map((it, idx) => (
                        <div key={idx} className="truncate max-w-[220px]">
                          <span className="text-[#5eead4] font-medium">{it.quantity}x</span> {it.name}
                        </div>
                      ))}
                      {order.items.length > 2 && (
                        <span className="text-[11px] text-neutral-500">+{order.items.length - 2} more items</span>
                      )}
                    </div>
                    {order.notes && (
                      <div className="text-[11px] text-amber-300/80 italic mt-1 truncate max-w-[200px]">
                        Note: {order.notes}
                      </div>
                    )}
                  </td>

                  <td className="px-4 py-4">
                    <div className="font-bold text-white">£{order.totalAmount.toFixed(2)}</div>
                    <div className="text-xs mt-0.5">
                      <span
                        className={`inline-block px-1.5 py-0.5 rounded text-[10px] ${
                          order.paymentStatus === 'Paid'
                            ? 'bg-emerald-950/80 text-emerald-400'
                            : 'bg-neutral-800 text-neutral-400'
                        }`}
                      >
                        {order.paymentStatus}
                      </span>
                    </div>
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex flex-col gap-1.5">
                      {getStatusBadge(order.status)}

                      {/* Quick Status transition select */}
                      <select
                        value={order.status}
                        onChange={(e) => handleUpdateStatus(order.id, e.target.value as OrderItem['status'])}
                        className="bg-[#1a1a1a] text-xs text-neutral-300 border border-neutral-700 rounded px-2 py-1 focus:border-[#12b39a] focus:outline-none cursor-pointer mt-1"
                      >
                        <option value="Received">Received</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="In Kitchen">In Kitchen</option>
                        <option value="Dispatched">Dispatched</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                  </td>

                  <td className="px-4 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setSelectedOrderForDetails(order)}
                        title="View Full Order Receipt"
                        className="p-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white rounded transition-colors cursor-pointer"
                      >
                        <FileText className="w-4 h-4" />
                      </button>

                      {currentUser.role !== 'store' && (
                        <button
                          onClick={() => handleDeleteOrder(order.id)}
                          title="Delete Order"
                          className="p-1.5 bg-neutral-800 hover:bg-red-900/50 text-neutral-400 hover:text-red-300 rounded transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal: Create Telephone Order */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#141414] border border-neutral-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 relative">
            <button
              onClick={() => setIsCreateModalOpen(false)}
              className="absolute top-5 right-5 text-neutral-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-5 border-b border-neutral-800 pb-4">
              <div className="w-10 h-10 rounded-lg bg-[#12b39a]/15 border border-[#12b39a]/30 flex items-center justify-center text-[#5eead4]">
                <PhoneCall className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Log Telephone Order</h3>
                <p className="text-xs text-neutral-400">
                  Take caller order and dispatch to store database in real-time.
                </p>
              </div>
            </div>

            <form onSubmit={handleCreateOrder} className="space-y-4">
              {/* Store selection (for Admin/Staff) */}
              {currentUser.role !== 'store' ? (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">
                    Target Partner Store *
                  </label>
                  <select
                    value={formStoreId}
                    onChange={(e) => setFormStoreId(e.target.value)}
                    required
                    className="w-full bg-[#1c1c1c] border border-neutral-700 rounded-lg px-3 py-2.5 text-sm text-white focus:border-[#12b39a] focus:outline-none"
                  >
                    {stores.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} – {s.businessType} ({s.phone})
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="p-3 bg-[#1c1c1c] rounded-lg border border-neutral-800 text-xs text-neutral-300">
                  <span className="font-semibold text-[#5eead4]">Ordering for:</span> {currentUser.storeName}
                </div>
              )}

              {/* Customer Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1">Customer Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formCustomerName}
                    onChange={(e) => setFormCustomerName(e.target.value)}
                    placeholder="Customer full name"
                    className="w-full bg-[#1c1c1c] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#12b39a] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1">Telephone Number *</label>
                  <input
                    type="tel"
                    required
                    value={formCustomerPhone}
                    onChange={(e) => setFormCustomerPhone(e.target.value)}
                    placeholder="Contact telephone number"
                    className="w-full bg-[#1c1c1c] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#12b39a] focus:outline-none"
                  />
                </div>
              </div>

              {/* Delivery Address */}
              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1">
                  Delivery Address / Collection Note
                </label>
                <input
                  type="text"
                  value={formCustomerAddress}
                  onChange={(e) => setFormCustomerAddress(e.target.value)}
                  placeholder="Delivery address or collection note"
                  className="w-full bg-[#1c1c1c] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#12b39a] focus:outline-none"
                />
              </div>

              {/* Order Type and Payment Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1">Order Type</label>
                  <select
                    value={formOrderType}
                    onChange={(e) => setFormOrderType(e.target.value as any)}
                    className="w-full bg-[#1c1c1c] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#12b39a] focus:outline-none"
                  >
                    <option value="Telephone Order">Telephone Order (General)</option>
                    <option value="Delivery">Delivery</option>
                    <option value="Collection">Collection</option>
                    <option value="Table Booking">Table Booking</option>
                    <option value="Call Inquiry">Call Inquiry</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1">Payment Status</label>
                  <select
                    value={formPaymentStatus}
                    onChange={(e) => setFormPaymentStatus(e.target.value as any)}
                    className="w-full bg-[#1c1c1c] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#12b39a] focus:outline-none"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Paid">Paid (Card on Phone)</option>
                    <option value="Cash on Delivery">Cash on Delivery</option>
                  </select>
                </div>
              </div>

              {/* Item Rows */}
              <div className="border border-neutral-800 rounded-xl p-3 bg-[#181818]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">Ordered Items</span>
                  <button
                    type="button"
                    onClick={handleAddItemRow}
                    className="text-xs text-[#5eead4] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Item
                  </button>
                </div>

                <div className="space-y-2">
                  {formItems.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Item name (e.g. Mixed Grill Platter)"
                        value={item.name}
                        onChange={(e) => handleItemChange(idx, 'name', e.target.value)}
                        className="flex-1 bg-[#121212] border border-neutral-700 rounded-md px-2.5 py-1.5 text-xs text-white focus:border-[#12b39a] focus:outline-none"
                      />
                      <input
                        type="number"
                        min="1"
                        placeholder="Qty"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(idx, 'quantity', parseInt(e.target.value) || 1)}
                        className="w-16 bg-[#121212] border border-neutral-700 rounded-md px-2 py-1.5 text-xs text-white text-center focus:border-[#12b39a] focus:outline-none"
                      />
                      <div className="relative w-24">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-neutral-500 text-xs">£</span>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="Price"
                          value={item.price}
                          onChange={(e) => handleItemChange(idx, 'price', parseFloat(e.target.value) || 0)}
                          className="w-full bg-[#121212] border border-neutral-700 rounded-md pl-5 pr-2 py-1.5 text-xs text-white focus:border-[#12b39a] focus:outline-none"
                        />
                      </div>
                      {formItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveItemRow(idx)}
                          className="text-neutral-500 hover:text-red-400 p-1 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex justify-between items-center mt-3 pt-2 border-t border-neutral-800 text-sm">
                  <span className="text-neutral-400">Total Calculation:</span>
                  <span className="font-bold text-[#5eead4] text-base">£{calculateTotal().toFixed(2)}</span>
                </div>
              </div>

              {/* Kitchen / Allergy Notes */}
              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1">
                  Kitchen / Allergy / Driver Notes
                </label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Special instructions, caller preferences, or dietary notes"
                  className="w-full bg-[#1c1c1c] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#12b39a] focus:outline-none"
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end gap-3 pt-3 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-lg text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="portal-button px-6 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Saving Order...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" /> Save & Dispatch Order
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Order Details / Receipt View */}
      {selectedOrderForDetails && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] border border-neutral-800 rounded-2xl w-full max-w-lg shadow-2xl p-6 relative">
            <button
              onClick={() => setSelectedOrderForDetails(null)}
              className="absolute top-5 right-5 text-neutral-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center pb-4 border-b border-neutral-800">
              <span className="text-xs uppercase tracking-widest text-[#5eead4] font-semibold">
                Calling Desk Global • Official Order Voucher
              </span>
              <h3 className="text-xl font-bold text-white mt-1">{selectedOrderForDetails.storeName}</h3>
              <p className="text-xs text-neutral-500 font-mono mt-0.5">Order Ref: {selectedOrderForDetails.id}</p>
            </div>

            <div className="py-4 space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-2 text-xs bg-[#181818] p-3 rounded-lg border border-neutral-800">
                <div>
                  <span className="text-neutral-500 block">Customer:</span>
                  <span className="font-semibold text-white">{selectedOrderForDetails.customerName}</span>
                </div>
                <div>
                  <span className="text-neutral-500 block">Telephone:</span>
                  <span className="font-semibold text-white">{selectedOrderForDetails.customerPhone}</span>
                </div>
                {selectedOrderForDetails.customerAddress && (
                  <div className="col-span-2 mt-1">
                    <span className="text-neutral-500 block">Delivery Address:</span>
                    <span className="text-neutral-300">{selectedOrderForDetails.customerAddress}</span>
                  </div>
                )}
                <div className="mt-1">
                  <span className="text-neutral-500 block">Order Placed:</span>
                  <span className="text-neutral-300">
                    {new Date(selectedOrderForDetails.createdAt).toLocaleString()}
                  </span>
                </div>
                <div className="mt-1">
                  <span className="text-neutral-500 block">Operator Log:</span>
                  <span className="text-neutral-300">{selectedOrderForDetails.operatorName || 'Telephony Desk'}</span>
                </div>
              </div>

              {/* Items */}
              <div className="border border-neutral-800 rounded-lg overflow-hidden">
                <div className="bg-[#181818] px-3 py-2 text-xs font-semibold text-neutral-400 uppercase tracking-wider flex justify-between">
                  <span>Item & Qty</span>
                  <span>Price</span>
                </div>
                <div className="divide-y divide-neutral-800/60 p-2">
                  {selectedOrderForDetails.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between py-1.5 text-xs">
                      <div>
                        <span className="text-[#5eead4] font-semibold">{item.quantity}x</span>{' '}
                        <span className="text-white">{item.name}</span>
                        {item.notes && <p className="text-[10px] text-neutral-500 italic">{item.notes}</p>}
                      </div>
                      <span className="text-neutral-300 font-mono">£{(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="bg-[#181818] px-3 py-2.5 flex justify-between items-center text-sm font-bold border-t border-neutral-800">
                  <span className="text-white">Total Amount</span>
                  <span className="text-[#5eead4]">£{selectedOrderForDetails.totalAmount.toFixed(2)}</span>
                </div>
              </div>

              {selectedOrderForDetails.notes && (
                <div className="p-3 bg-amber-950/20 border border-amber-800/40 rounded-lg text-xs text-amber-300">
                  <span className="font-semibold">Special Instructions:</span> {selectedOrderForDetails.notes}
                </div>
              )}
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-neutral-800">
              <div className="flex items-center gap-2">
                <span className="text-xs text-neutral-500">Status:</span>
                {getStatusBadge(selectedOrderForDetails.status)}
              </div>
              <button
                onClick={() => window.print()}
                className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs rounded-lg flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Print Ticket
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
