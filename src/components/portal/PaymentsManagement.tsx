import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  Search,
  Plus,
  CheckCircle2,
  AlertCircle,
  Clock,
  Download,
  Loader2,
  X,
  Building,
  DollarSign,
} from 'lucide-react';
import type { PaymentRecord, StoreItem } from '../../lib/types';

interface PaymentsManagementProps {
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

export const PaymentsManagement: React.FC<PaymentsManagementProps> = ({
  currentUser,
  authToken,
  stores,
}) => {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // New Invoice Form
  const [formStoreId, setFormStoreId] = useState(stores[0]?.id || '');
  const [formAmount, setFormAmount] = useState<number | ''>('');
  const [formType, setFormType] = useState<PaymentRecord['type']>('Monthly Package');
  const [formStatus, setFormStatus] = useState<PaymentRecord['status']>('Pending');
  const [formInvoiceNumber, setFormInvoiceNumber] = useState(
    `INV-CD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`
  );
  const [formDueDate, setFormDueDate] = useState(
    new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchPayments = async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const url =
        currentUser.role === 'store' && currentUser.storeId
          ? `/api/payments?storeId=${currentUser.storeId}`
          : '/api/payments';

      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setPayments(data.payments || []);
      } else {
        setErrorMessage(data.error || 'Failed to load invoices');
      }
    } catch (err) {
      console.error(err);
      setErrorMessage('Network error loading payments');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const handleUpdateStatus = async (paymentId: string, newStatus: PaymentRecord['status']) => {
    try {
      const res = await fetch(`/api/payments/${paymentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setPayments((prev) =>
          prev.map((p) => (p.id === paymentId ? { ...p, status: newStatus } : p))
        );
      } else {
        alert(data.error || 'Failed to update invoice status');
      }
    } catch (err) {
      console.error(err);
      alert('Network error updating payment status');
    }
  };

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formStoreId || formAmount === '') {
      alert('Store and amount are required.');
      return;
    }

    setIsSubmitting(true);
    try {
      const targetStore = stores.find((s) => s.id === formStoreId);
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          storeId: formStoreId,
          storeName: targetStore?.name || 'Store Client',
          amount: typeof formAmount === 'number' ? formAmount : parseFloat(formAmount) || 0,
          currency: 'GBP',
          type: formType,
          status: formStatus,
          invoiceNumber: formInvoiceNumber,
          date: new Date().toISOString().split('T')[0],
          dueDate: formDueDate,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setIsCreateModalOpen(false);
        fetchPayments();
      } else {
        alert(data.error || 'Failed to create invoice');
      }
    } catch (err) {
      console.error(err);
      alert('Network error creating invoice');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredPayments = payments.filter((p) => {
    if (statusFilter === 'all') return true;
    return p.status.toLowerCase() === statusFilter.toLowerCase();
  });

  const totalBilled = filteredPayments.reduce((acc, p) => acc + p.amount, 0);
  const totalPaid = filteredPayments.filter((p) => p.status === 'Paid').reduce((acc, p) => acc + p.amount, 0);
  const totalPending = filteredPayments.filter((p) => p.status !== 'Paid').reduce((acc, p) => acc + p.amount, 0);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#141414] p-5 rounded-xl border border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-bold text-white tracking-wide">
              {currentUser.role === 'store' ? `${currentUser.storeName} – Telephony Billing & Invoices` : 'Billing, Package Subscriptions & Invoices'}
            </h3>
            <span className="px-2.5 py-0.5 text-xs font-medium bg-[#12b39a]/15 text-[#5eead4] border border-[#12b39a]/30 rounded-full">
              Live Ledger
            </span>
          </div>
          <p className="text-sm text-neutral-400 mt-1">
            Official monthly package subscriptions, call minutes billing, and payment records.
          </p>
        </div>

        {currentUser.role === 'admin' && (
          <button
            onClick={() => setIsCreateModalOpen(true)}
            id="btn-create-invoice"
            className="portal-button px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 cursor-pointer shadow-lg"
          >
            <Plus className="w-4 h-4" />
            <span>Generate Invoice</span>
          </button>
        )}
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#141414] p-4 rounded-xl border border-neutral-800">
          <span className="text-xs text-neutral-400 uppercase tracking-wider font-semibold">Total Invoiced</span>
          <div className="text-2xl font-bold text-white mt-1">£{totalBilled.toFixed(2)}</div>
          <span className="text-xs text-neutral-500 mt-1 block">{filteredPayments.length} billing statements</span>
        </div>

        <div className="bg-[#141414] p-4 rounded-xl border border-neutral-800">
          <span className="text-xs text-emerald-400 uppercase tracking-wider font-semibold">Paid & Settled</span>
          <div className="text-2xl font-bold text-emerald-400 mt-1">£{totalPaid.toFixed(2)}</div>
          <span className="text-xs text-neutral-500 mt-1 block">
            {filteredPayments.filter((p) => p.status === 'Paid').length} paid invoices
          </span>
        </div>

        <div className="bg-[#141414] p-4 rounded-xl border border-neutral-800">
          <span className="text-xs text-yellow-400 uppercase tracking-wider font-semibold">Pending / Due</span>
          <div className="text-2xl font-bold text-yellow-400 mt-1">£{totalPending.toFixed(2)}</div>
          <span className="text-xs text-neutral-500 mt-1 block">
            {filteredPayments.filter((p) => p.status !== 'Paid').length} outstanding
          </span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center justify-between gap-4 bg-[#111] p-4 rounded-xl border border-neutral-800/80">
        <div className="flex items-center gap-2">
          <span className="text-xs text-neutral-400">Filter status:</span>
          {['all', 'Paid', 'Pending', 'Overdue'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors border ${
                statusFilter === st
                  ? 'bg-[#12b39a] text-[#022c26] border-[#12b39a] font-semibold'
                  : 'bg-[#161616] text-neutral-400 border-neutral-800 hover:text-white'
              }`}
            >
              {st === 'all' ? 'All Statements' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Error state */}
      {errorMessage && (
        <div className="p-4 bg-red-950/40 border border-red-800/60 rounded-xl text-red-300 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Invoices List */}
      {isLoading ? (
        <div className="p-12 text-center bg-[#121212] rounded-xl border border-neutral-800">
          <Loader2 className="w-8 h-8 text-[#5eead4] animate-spin mx-auto mb-3" />
          <p className="text-neutral-400 text-sm">Loading billing records...</p>
        </div>
      ) : filteredPayments.length === 0 ? (
        <div className="p-16 text-center bg-[#121212] rounded-xl border border-neutral-800">
          <CreditCard className="w-10 h-10 text-neutral-600 mx-auto mb-3" />
          <h4 className="text-lg font-medium text-white mb-1">No Invoices Found</h4>
          <p className="text-sm text-neutral-400 max-w-sm mx-auto">
            {statusFilter !== 'all'
              ? 'No billing records match this status filter.'
              : 'Invoices will be recorded here when package renewals occur.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto bg-[#121212] rounded-xl border border-neutral-800">
          <table className="w-full text-left text-sm text-neutral-300">
            <thead className="bg-[#181818] text-xs uppercase tracking-wider text-neutral-400 border-b border-neutral-800">
              <tr>
                <th className="px-4 py-3.5">Invoice #</th>
                {currentUser.role !== 'store' && <th className="px-4 py-3.5">Client Store</th>}
                <th className="px-4 py-3.5">Package / Service</th>
                <th className="px-4 py-3.5">Issue & Due Date</th>
                <th className="px-4 py-3.5">Amount</th>
                <th className="px-4 py-3.5">Status</th>
                {currentUser.role !== 'store' && <th className="px-4 py-3.5 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/80">
              {filteredPayments.map((pay) => (
                <tr key={pay.id} className="hover:bg-neutral-900/50 transition-colors">
                  <td className="px-4 py-4 font-mono font-medium text-white text-xs">
                    {pay.invoiceNumber}
                  </td>

                  {currentUser.role !== 'store' && (
                    <td className="px-4 py-4">
                      <div className="font-semibold text-white">{pay.storeName}</div>
                      <div className="text-xs text-neutral-500">{pay.storeId}</div>
                    </td>
                  )}

                  <td className="px-4 py-4">
                    <span className="px-2 py-0.5 text-xs bg-neutral-800 text-neutral-300 rounded font-medium">
                      {pay.type}
                    </span>
                  </td>

                  <td className="px-4 py-4 text-xs text-neutral-400">
                    <div>Issued: {new Date(pay.date).toLocaleDateString()}</div>
                    {pay.dueDate && <div>Due: {new Date(pay.dueDate).toLocaleDateString()}</div>}
                  </td>

                  <td className="px-4 py-4 font-bold text-white text-base">
                    £{pay.amount.toFixed(2)}
                  </td>

                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full border ${
                        pay.status === 'Paid'
                          ? 'bg-emerald-950/80 text-emerald-400 border-emerald-800/60'
                          : pay.status === 'Pending'
                          ? 'bg-yellow-950/80 text-yellow-400 border-yellow-800/60'
                          : 'bg-red-950/80 text-red-400 border-red-800/60'
                      }`}
                    >
                      {pay.status === 'Paid' ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : (
                        <Clock className="w-3 h-3" />
                      )}
                      {pay.status}
                    </span>
                  </td>

                  {currentUser.role !== 'store' && (
                    <td className="px-4 py-4 text-right">
                      {pay.status !== 'Paid' ? (
                        <button
                          onClick={() => handleUpdateStatus(pay.id, 'Paid')}
                          className="px-3 py-1 bg-emerald-900/40 hover:bg-emerald-800/60 text-emerald-300 border border-emerald-700/50 rounded text-xs font-medium cursor-pointer transition-colors"
                        >
                          Mark Paid
                        </button>
                      ) : (
                        <button
                          onClick={() => handleUpdateStatus(pay.id, 'Pending')}
                          className="px-3 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-400 rounded text-xs cursor-pointer transition-colors"
                        >
                          Mark Pending
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal: Generate Invoice */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] border border-neutral-800 rounded-2xl w-full max-w-md shadow-2xl p-6 relative">
            <button
              onClick={() => setIsCreateModalOpen(false)}
              className="absolute top-5 right-5 text-neutral-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white mb-1">Generate Package Invoice</h3>
            <p className="text-xs text-neutral-400 mb-4">
              Issue a billing invoice to a partner store database ledger.
            </p>

            <form onSubmit={handleCreateInvoice} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1">Client Store *</label>
                <select
                  value={formStoreId}
                  onChange={(e) => setFormStoreId(e.target.value)}
                  className="w-full bg-[#1c1c1c] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#12b39a] focus:outline-none"
                >
                  {stores.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.businessType})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1">Invoice Number *</label>
                  <input
                    type="text"
                    required
                    value={formInvoiceNumber}
                    onChange={(e) => setFormInvoiceNumber(e.target.value)}
                    className="w-full bg-[#1c1c1c] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#12b39a] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1">Amount (£) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    value={formAmount}
                    onChange={(e) => setFormAmount(e.target.value === '' ? '' : parseFloat(e.target.value))}
                    placeholder="0.00"
                    className="w-full bg-[#1c1c1c] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#12b39a] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1">Invoice Type</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as any)}
                    className="w-full bg-[#1c1c1c] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#12b39a] focus:outline-none"
                  >
                    <option value="Monthly Package">Monthly Package</option>
                    <option value="Setup Fee">Setup Fee</option>
                    <option value="Telephony Minutes">Telephony Minutes</option>
                    <option value="Call Order">Call Order</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1">Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="w-full bg-[#1c1c1c] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#12b39a] focus:outline-none"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Paid">Paid</option>
                    <option value="Overdue">Overdue</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1">Due Date</label>
                <input
                  type="date"
                  value={formDueDate}
                  onChange={(e) => setFormDueDate(e.target.value)}
                  className="w-full bg-[#1c1c1c] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#12b39a] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-neutral-800">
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
                  className="portal-button px-5 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Saving...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" /> Issue Invoice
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
