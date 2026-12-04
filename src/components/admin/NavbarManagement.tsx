import React, { useState, useEffect } from 'react';
import type {
  NavbarConfig,
  NavMenuItem,
  SubMenuItem,
  NavItemTargetType,
  NavRoleVisibility,
  ActivePage,
  UserRole,
} from '../../lib/types';
import { DynamicNavIcon, AVAILABLE_NAV_ICONS } from './DynamicNavIcon';
import { OfficialLogo } from './OfficialLogo';
import {
  Plus,
  Trash2,
  Edit3,
  GripVertical,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Eye,
  EyeOff,
  RotateCcw,
  Save,
  Check,
  AlertCircle,
  ExternalLink,
  Sliders,
  Palette,
  LayoutList,
  Monitor,
  Smartphone,
  ShieldCheck,
  ArrowRight,
  HelpCircle,
  Sparkles,
  Link,
  Shield,
  Layers,
  FileText,
} from 'lucide-react';

interface NavbarManagementProps {
  navbarConfig: NavbarConfig;
  onUpdateNavbar: (newConfig: NavbarConfig) => Promise<boolean>;
  onResetNavbar: () => Promise<boolean>;
  currentUserRole?: UserRole | 'guest';
}

const AVAILABLE_PAGES: { value: ActivePage; label: string }[] = [
  { value: 'home', label: 'Home Page' },
  { value: 'about', label: 'About Us Page' },
  { value: 'services', label: 'Services Page' },
  { value: 'packages', label: 'Packages & Pricing Page' },
  { value: 'refer', label: 'Refer & Earn Page' },
  { value: 'contact', label: 'Contact Us Page' },
  { value: 'schedule-demo', label: 'Schedule Demo Page' },
  { value: 'store-portal', label: 'Store Client Portal' },
  { value: 'privacy', label: 'Privacy Policy' },
  { value: 'terms', label: 'Terms & Conditions' },
];

const AVAILABLE_SECTIONS = [
  { value: 'services-section', label: 'Services Section (#services-section)' },
  { value: 'packages-section', label: 'Packages Section (#packages-section)' },
  { value: 'solution-section', label: 'Solution Section (#solution-section)' },
  { value: 'why-choose-us-section', label: 'Why Choose Us (#why-choose-us-section)' },
  { value: 'how-it-works-section', label: 'How It Works (#how-it-works-section)' },
  { value: 'challenges-section', label: 'Challenges Section (#challenges-section)' },
  { value: 'contact-info', label: 'Contact Info Section (#contact-info)' },
];

const ROLE_OPTIONS: { value: NavRoleVisibility; label: string; desc: string }[] = [
  { value: 'all', label: 'Everyone (Public)', desc: 'Visible to all visitors' },
  { value: 'guest', label: 'Guests Only', desc: 'Visible only when not logged in' },
  { value: 'authenticated', label: 'Authenticated Users', desc: 'Visible to any logged-in user' },
  { value: 'admin', label: 'Admins Only', desc: 'Visible only to system administrators' },
  { value: 'staff', label: 'Staff & Receptionists', desc: 'Visible to staff and operators' },
  { value: 'store', label: 'Store Clients', desc: 'Visible to restaurant / retail business clients' },
];

const COLOR_PRESETS = {
  backgrounds: ['#0b2b2a', '#0a2928', '#051c1c', '#0F172A', '#0c2d2c', '#0e3230'],
  accents: ['#12b39a', '#D97706', '#E11D48', '#2563EB', '#10B981', '#CA8A04', '#F59E0B'],
  texts: ['#c9d9d7', '#FFFFFF', '#E2E8F0', '#94A3B8', '#c9d9d7'],
};

export const NavbarManagement: React.FC<NavbarManagementProps> = ({
  navbarConfig,
  onUpdateNavbar,
  onResetNavbar,
  currentUserRole = 'admin',
}) => {
  // Working draft state
  const [config, setConfig] = useState<NavbarConfig>(navbarConfig);
  const [activeSubTab, setActiveSubTab] = useState<'items' | 'styling' | 'preview'>('items');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Live Preview Settings
  const [previewRole, setPreviewRole] = useState<NavRoleVisibility>('all');
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [activePreviewDropdown, setActivePreviewDropdown] = useState<string | null>(null);
  const [previewMobileMenuOpen, setPreviewMobileMenuOpen] = useState(false);

  // Drag and Drop state
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  // Modal / Item Editor State
  const [editingItem, setEditingItem] = useState<NavMenuItem | null>(null);
  const [editingItemIndex, setEditingItemIndex] = useState<number | null>(null);
  const [isNewItem, setIsNewItem] = useState(false);

  // Submenu Item Editor State
  const [parentItemIdForSub, setParentItemIdForSub] = useState<string | null>(null);
  const [editingSubItem, setEditingSubItem] = useState<SubMenuItem | null>(null);
  const [isNewSubItem, setIsNewSubItem] = useState(false);

  // Sync draft when prop changes from outside
  useEffect(() => {
    setConfig(navbarConfig);
  }, [navbarConfig]);

  // Check if draft has unsaved changes
  const hasUnsavedChanges = JSON.stringify(config) !== JSON.stringify(navbarConfig);

  // Save handler
  const handleSave = async () => {
    setIsSaving(true);
    setSaveError(null);
    setSaveSuccess(false);
    try {
      const ok = await onUpdateNavbar(config);
      if (ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      } else {
        setSaveError('Failed to save navigation bar changes to backend.');
      }
    } catch (err: any) {
      setSaveError(err?.message || 'Failed to save navigation bar');
    } finally {
      setIsSaving(false);
    }
  };

  // Reset to default handler
  const handleReset = async () => {
    if (window.confirm('Are you sure you want to reset the navigation bar to the default Calling Desk Global configuration? All custom links and styles will be restored.')) {
      setIsSaving(true);
      setSaveError(null);
      try {
        await onResetNavbar();
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      } catch (err: any) {
        setSaveError('Failed to reset navbar.');
      } finally {
        setIsSaving(false);
      }
    }
  };

  // Revert draft to saved prop
  const handleDiscard = () => {
    if (window.confirm('Discard all unsaved changes and reload saved settings?')) {
      setConfig(navbarConfig);
    }
  };

  // Drag and Drop reordering
  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    const newItems = [...config.items];
    const dragged = newItems[draggedIndex];
    newItems.splice(draggedIndex, 1);
    newItems.splice(index, 0, dragged);
    // Update order numbers
    newItems.forEach((item, idx) => {
      item.order = idx + 1;
    });
    setDraggedIndex(index);
    setConfig({ ...config, items: newItems });
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  // Move item up / down
  const moveItem = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= config.items.length) return;
    const newItems = [...config.items];
    const temp = newItems[index];
    newItems[index] = newItems[targetIdx];
    newItems[targetIdx] = temp;
    newItems.forEach((item, idx) => {
      item.order = idx + 1;
    });
    setConfig({ ...config, items: newItems });
  };

  // Toggle item visibility
  const toggleItemEnabled = (id: string) => {
    const newItems = config.items.map((it) => {
      if (it.id === id) {
        return { ...it, enabled: !it.enabled };
      }
      return it;
    });
    setConfig({ ...config, items: newItems });
  };

  // Delete top-level item
  const deleteItem = (id: string) => {
    if (window.confirm('Delete this menu item? Any submenus inside it will also be removed.')) {
      const newItems = config.items.filter((it) => it.id !== id);
      newItems.forEach((it, idx) => {
        it.order = idx + 1;
      });
      setConfig({ ...config, items: newItems });
    }
  };

  // Open Edit Top-Level Item Modal
  const openEditItemModal = (item?: NavMenuItem, index?: number) => {
    if (item && typeof index === 'number') {
      setEditingItem({ ...JSON.parse(JSON.stringify(item)) });
      setEditingItemIndex(index);
      setIsNewItem(false);
    } else {
      // New item
      const newItem: NavMenuItem = {
        id: `nav-${Date.now()}`,
        label: 'New Link',
        targetType: 'page',
        page: 'home',
        icon: 'Link',
        enabled: true,
        order: config.items.length + 1,
        roles: ['all'],
        children: [],
      };
      setEditingItem(newItem);
      setEditingItemIndex(config.items.length);
      setIsNewItem(true);
    }
  };

  // Save Top-Level Item from Modal
  const handleSaveModalItem = (itemToSave: NavMenuItem) => {
    let newItems = [...config.items];
    if (isNewItem) {
      newItems.push(itemToSave);
    } else if (editingItemIndex !== null && editingItemIndex >= 0) {
      newItems[editingItemIndex] = itemToSave;
    }
    // ensure orders
    newItems.forEach((it, idx) => {
      it.order = idx + 1;
    });
    setConfig({ ...config, items: newItems });
    setEditingItem(null);
    setEditingItemIndex(null);
  };

  // Submenu management
  const openEditSubItemModal = (parentItemId: string, sub?: SubMenuItem) => {
    setParentItemIdForSub(parentItemId);
    if (sub) {
      setEditingSubItem({ ...JSON.parse(JSON.stringify(sub)) });
      setIsNewSubItem(false);
    } else {
      const parent = config.items.find((it) => it.id === parentItemId);
      const subCount = parent?.children?.length || 0;
      const newSub: SubMenuItem = {
        id: `sub-${Date.now()}`,
        label: 'New Submenu Item',
        description: 'Brief description of this service or subpage',
        targetType: 'page',
        page: 'services',
        icon: 'Sparkles',
        enabled: true,
        order: subCount + 1,
        roles: ['all'],
      };
      setEditingSubItem(newSub);
      setIsNewSubItem(true);
    }
  };

  const handleSaveSubItem = (subToSave: SubMenuItem) => {
    if (!parentItemIdForSub) return;
    const newItems = config.items.map((it) => {
      if (it.id !== parentItemIdForSub) return it;
      const children = [...(it.children || [])];
      if (isNewSubItem) {
        children.push(subToSave);
      } else {
        const idx = children.findIndex((s) => s.id === subToSave.id);
        if (idx !== -1) {
          children[idx] = subToSave;
        } else {
          children.push(subToSave);
        }
      }
      children.forEach((s, i) => {
        s.order = i + 1;
      });
      return { ...it, children };
    });
    setConfig({ ...config, items: newItems });
    setEditingSubItem(null);
    setParentItemIdForSub(null);
  };

  const deleteSubItem = (parentItemId: string, subId: string) => {
    if (window.confirm('Delete this submenu item?')) {
      const newItems = config.items.map((it) => {
        if (it.id !== parentItemId) return it;
        const children = (it.children || []).filter((s) => s.id !== subId);
        children.forEach((s, idx) => {
          s.order = idx + 1;
        });
        return { ...it, children };
      });
      setConfig({ ...config, items: newItems });
    }
  };

  const moveSubItem = (parentItemId: string, subIndex: number, direction: 'up' | 'down') => {
    const parent = config.items.find((it) => it.id === parentItemId);
    if (!parent || !parent.children) return;
    const targetIdx = direction === 'up' ? subIndex - 1 : subIndex + 1;
    if (targetIdx < 0 || targetIdx >= parent.children.length) return;

    const newChildren = [...parent.children];
    const temp = newChildren[subIndex];
    newChildren[subIndex] = newChildren[targetIdx];
    newChildren[targetIdx] = temp;
    newChildren.forEach((s, idx) => {
      s.order = idx + 1;
    });

    const newItems = config.items.map((it) => (it.id === parentItemId ? { ...it, children: newChildren } : it));
    setConfig({ ...config, items: newItems });
  };

  // Helper: Filter visible items based on simulated role in Live Preview
  const getPreviewFilteredItems = () => {
    return config.items
      .filter((item) => item.enabled)
      .filter((item) => {
        if (!item.roles || item.roles.length === 0 || item.roles.includes('all')) return true;
        if (previewRole === 'all') return true;
        if (previewRole === 'guest') return item.roles.includes('guest') || item.roles.includes('all');
        if (previewRole === 'admin') return item.roles.includes('admin') || item.roles.includes('authenticated') || item.roles.includes('all');
        if (previewRole === 'staff') return item.roles.includes('staff') || item.roles.includes('authenticated') || item.roles.includes('all');
        if (previewRole === 'store') return item.roles.includes('store') || item.roles.includes('authenticated') || item.roles.includes('all');
        return item.roles.includes(previewRole);
      });
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Action Controls */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 p-5 rounded-2xl bg-[#0a2928] border border-neutral-800">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold uppercase tracking-wider text-white font-display">
              NAVBAR & HEADER MANAGEMENT
            </h2>
            {hasUnsavedChanges && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-400 border border-amber-500/40 animate-pulse">
                Unsaved Changes
              </span>
            )}
          </div>
          <p className="text-xs text-neutral-400 mt-1 max-w-2xl">
            Configure menu items, drag & drop order, submenus/dropdowns, user role visibility, brand typography, colors, and layout. Changes reflect immediately across the entire site.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {hasUnsavedChanges && (
            <button
              onClick={handleDiscard}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-neutral-400 hover:text-white bg-neutral-800 hover:bg-neutral-700 transition-colors cursor-pointer"
            >
              Discard Changes
            </button>
          )}

          <button
            onClick={handleReset}
            disabled={isSaving}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-neutral-300 hover:text-white bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Restore default Calling Desk Global navigation"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#5eead4]" />
            <span>Reset to Default</span>
          </button>

          <button
            onClick={handleSave}
            disabled={isSaving}
            className="gold-button px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg cursor-pointer transition-transform hover:scale-[1.02]"
          >
            {isSaving ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                <span>Saving...</span>
              </>
            ) : saveSuccess ? (
              <>
                <Check className="w-4 h-4 text-emerald-950" />
                <span>Saved & Live!</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Changes</span>
              </>
            )}
          </button>
        </div>
      </div>

      {saveError && (
        <div className="p-4 rounded-xl bg-red-950/40 border border-red-800/60 text-red-300 text-xs flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{saveError}</span>
        </div>
      )}

      {/* Subtabs for Menu Items, Styling, and Live Preview */}
      <div className="flex items-center gap-2 border-b border-neutral-800 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('items')}
          className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'items'
              ? 'bg-[#12b39a] text-[#022c26] shadow-md'
              : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
          }`}
        >
          <LayoutList className="w-3.5 h-3.5" />
          <span>Menu Items & Submenus ({config.items.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('styling')}
          className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'styling'
              ? 'bg-[#12b39a] text-[#022c26] shadow-md'
              : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
          }`}
        >
          <Palette className="w-3.5 h-3.5" />
          <span>Colors, Fonts & Actions</span>
        </button>

        <button
          onClick={() => setActiveSubTab('preview')}
          className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'preview'
              ? 'bg-[#12b39a] text-[#022c26] shadow-md'
              : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Interactive Live Preview</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: MENU ITEMS & SUBMENUS TREE (DRAG & DROP, ROLES, CRUD)             */}
      {/* ========================================================================= */}
      {activeSubTab === 'items' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-[#082524] border border-neutral-800 text-xs">
            <div className="text-neutral-300">
              <span className="font-semibold text-white">Drag & Drop:</span> Click and drag any item using the grip handle, or use the arrows to reposition. Click on <span className="text-[#5eead4] font-semibold">+ Submenu</span> to add dropdown menus.
            </div>
            <button
              onClick={() => openEditItemModal()}
              className="gold-button px-4 py-2 rounded-xl font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-2 cursor-pointer shrink-0 shadow-md"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Menu Item</span>
            </button>
          </div>

          {/* Menu Items List */}
          <div className="space-y-3">
            {config.items.map((item, index) => {
              const hasChildren = item.children && item.children.length > 0;
              return (
                <div
                  key={item.id}
                  draggable
                  onDragStart={() => handleDragStart(index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDragEnd={handleDragEnd}
                  className={`p-4 rounded-2xl border transition-all ${
                    draggedIndex === index
                      ? 'border-[#12b39a] bg-[#0b2b2a] shadow-xl scale-[1.01]'
                      : item.enabled
                      ? 'border-neutral-800 bg-[#082524] hover:border-neutral-700'
                      : 'border-neutral-800/60 bg-[#061e1e] opacity-60'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    {/* Left: Drag Handle, Icon, Label & Badges */}
                    <div className="flex items-center gap-3">
                      <div
                        className="cursor-grab active:cursor-grabbing p-1.5 rounded-lg text-neutral-500 hover:text-white hover:bg-neutral-800"
                        title="Drag to reorder"
                      >
                        <GripVertical className="w-4 h-4" />
                      </div>

                      <div className="w-9 h-9 rounded-xl bg-[#0b2b2a] border border-neutral-700 flex items-center justify-center text-[#5eead4] shrink-0">
                        <DynamicNavIcon name={item.icon || 'Link'} className="w-4 h-4" />
                      </div>

                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-sm text-white">{item.label}</span>
                          {item.badge && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#12b39a]/20 text-[#5eead4] border border-[#12b39a]/30">
                              {item.badge}
                            </span>
                          )}
                          {!item.enabled && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-neutral-800 text-neutral-400">
                              Hidden
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-3 text-xs text-neutral-400 mt-1 flex-wrap">
                          <span className="text-neutral-500">
                            Target: <strong className="text-neutral-300">
                              {item.targetType === 'page'
                                ? `Page (${item.page})`
                                : item.targetType === 'section'
                                ? `Anchor (#${item.sectionId})`
                                : `URL (${item.externalUrl})`}
                            </strong>
                          </span>
                          <span className="text-neutral-600">•</span>
                          <span className="text-neutral-500">
                            Roles: <strong className="text-[#5eead4]">
                              {(!item.roles || item.roles.includes('all')) ? 'Everyone' : item.roles.join(', ')}
                            </strong>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Actions (Move, Toggle, Add Submenu, Edit, Delete) */}
                    <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                      <button
                        onClick={() => moveItem(index, 'up')}
                        disabled={index === 0}
                        className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                        title="Move Up"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => moveItem(index, 'down')}
                        disabled={index === config.items.length - 1}
                        className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                        title="Move Down"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => toggleItemEnabled(item.id)}
                        className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                          item.enabled
                            ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-800/50 hover:bg-emerald-900/60'
                            : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'
                        }`}
                        title={item.enabled ? 'Click to hide from navbar' : 'Click to show in navbar'}
                      >
                        {item.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>

                      <button
                        onClick={() => openEditSubItemModal(item.id)}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#12b39a]/15 hover:bg-[#12b39a]/25 text-[#5eead4] border border-[#12b39a]/30 flex items-center gap-1 cursor-pointer"
                        title="Add dropdown submenu"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Submenu</span>
                      </button>

                      <button
                        onClick={() => openEditItemModal(item, index)}
                        className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 cursor-pointer"
                        title="Edit Menu Item"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => deleteItem(item.id)}
                        className="p-1.5 rounded-lg bg-red-950/40 hover:bg-red-900/60 text-red-400 border border-red-800/40 cursor-pointer"
                        title="Delete Item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Submenu Dropdown Items Area */}
                  {hasChildren && (
                    <div className="mt-4 pt-3 border-t border-neutral-800/70 pl-3 sm:pl-8 space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-widest text-[#5eead4] flex items-center gap-1.5 mb-2">
                        <Layers className="w-3 h-3" />
                        <span>Dropdown Submenu Items ({item.children!.length})</span>
                      </div>

                      <div className="space-y-2">
                        {item.children!.map((sub, subIdx) => (
                          <div
                            key={sub.id}
                            className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                              sub.enabled
                                ? 'bg-[#0b2b2a] border-neutral-800 hover:border-neutral-700'
                                : 'bg-[#072322] border-neutral-900 opacity-60'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 rounded-lg bg-[#0b2b2a] border border-neutral-700 flex items-center justify-center text-[#5eead4] shrink-0">
                                <DynamicNavIcon name={sub.icon || 'Sparkles'} className="w-3.5 h-3.5" />
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-bold text-white">{sub.label}</span>
                                  {sub.badge && (
                                    <span className="px-1.5 py-0.2 rounded text-[9px] font-semibold bg-[#12b39a]/20 text-[#5eead4]">
                                      {sub.badge}
                                    </span>
                                  )}
                                </div>
                                {sub.description && (
                                  <p className="text-[11px] text-neutral-400 line-clamp-1">{sub.description}</p>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0 self-end sm:self-center">
                              <button
                                onClick={() => moveSubItem(item.id, subIdx, 'up')}
                                disabled={subIdx === 0}
                                className="p-1 rounded bg-neutral-800 text-neutral-300 disabled:opacity-30 cursor-pointer"
                                title="Move Submenu Up"
                              >
                                <ChevronUp className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => moveSubItem(item.id, subIdx, 'down')}
                                disabled={subIdx === item.children!.length - 1}
                                className="p-1 rounded bg-neutral-800 text-neutral-300 disabled:opacity-30 cursor-pointer"
                                title="Move Submenu Down"
                              >
                                <ChevronDown className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => openEditSubItemModal(item.id, sub)}
                                className="p-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 cursor-pointer"
                                title="Edit Submenu"
                              >
                                <Edit3 className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => deleteSubItem(item.id, sub.id)}
                                className="p-1 rounded bg-red-950/40 hover:bg-red-900/60 text-red-400 border border-red-800/40 cursor-pointer"
                                title="Delete Submenu Item"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: NAVBAR STYLING, COLORS, FONTS, TOGGLES                             */}
      {/* ========================================================================= */}
      {activeSubTab === 'styling' && (
        <div className="space-y-6">
          {/* Section 1: Colors */}
          <div className="p-5 rounded-2xl bg-[#082524] border border-neutral-800 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <Palette className="w-4 h-4 text-[#5eead4]" />
              <span>Navbar Color Palette</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {/* Background Color */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-neutral-300">Default Background Color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={config.styles.backgroundColor}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        styles: { ...config.styles, backgroundColor: e.target.value },
                      })
                    }
                    className="w-9 h-9 rounded-lg border border-neutral-700 bg-transparent cursor-pointer p-0.5"
                  />
                  <input
                    type="text"
                    value={config.styles.backgroundColor}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        styles: { ...config.styles, backgroundColor: e.target.value },
                      })
                    }
                    className="flex-1 px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white"
                  />
                </div>
                <div className="flex gap-1 pt-1">
                  {COLOR_PRESETS.backgrounds.map((col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() =>
                        setConfig({
                          ...config,
                          styles: { ...config.styles, backgroundColor: col },
                        })
                      }
                      className="w-5 h-5 rounded-full border border-white/20"
                      style={{ backgroundColor: col }}
                      title={col}
                    />
                  ))}
                </div>
              </div>

              {/* Scrolled Background */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-neutral-300">Scrolled Background Color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={config.styles.scrolledBackgroundColor}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        styles: { ...config.styles, scrolledBackgroundColor: e.target.value },
                      })
                    }
                    className="w-9 h-9 rounded-lg border border-neutral-700 bg-transparent cursor-pointer p-0.5"
                  />
                  <input
                    type="text"
                    value={config.styles.scrolledBackgroundColor}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        styles: { ...config.styles, scrolledBackgroundColor: e.target.value },
                      })
                    }
                    className="flex-1 px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white"
                  />
                </div>
              </div>

              {/* Active Item Color */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-neutral-300">Active Link Highlight Color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={config.styles.activeColor}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        styles: { ...config.styles, activeColor: e.target.value },
                      })
                    }
                    className="w-9 h-9 rounded-lg border border-neutral-700 bg-transparent cursor-pointer p-0.5"
                  />
                  <input
                    type="text"
                    value={config.styles.activeColor}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        styles: { ...config.styles, activeColor: e.target.value },
                      })
                    }
                    className="flex-1 px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white"
                  />
                </div>
                <div className="flex gap-1 pt-1">
                  {COLOR_PRESETS.accents.map((col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() =>
                        setConfig({
                          ...config,
                          styles: { ...config.styles, activeColor: col },
                        })
                      }
                      className="w-5 h-5 rounded-full border border-white/20"
                      style={{ backgroundColor: col }}
                      title={col}
                    />
                  ))}
                </div>
              </div>

              {/* Inactive Text Color */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-neutral-300">Menu Text Color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={config.styles.textColor}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        styles: { ...config.styles, textColor: e.target.value },
                      })
                    }
                    className="w-9 h-9 rounded-lg border border-neutral-700 bg-transparent cursor-pointer p-0.5"
                  />
                  <input
                    type="text"
                    value={config.styles.textColor}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        styles: { ...config.styles, textColor: e.target.value },
                      })
                    }
                    className="flex-1 px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white"
                  />
                </div>
              </div>

              {/* Hover Color */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-neutral-300">Link Hover Color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={config.styles.hoverColor}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        styles: { ...config.styles, hoverColor: e.target.value },
                      })
                    }
                    className="w-9 h-9 rounded-lg border border-neutral-700 bg-transparent cursor-pointer p-0.5"
                  />
                  <input
                    type="text"
                    value={config.styles.hoverColor}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        styles: { ...config.styles, hoverColor: e.target.value },
                      })
                    }
                    className="flex-1 px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white"
                  />
                </div>
              </div>

              {/* Dropdown Background Color */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-neutral-300">Submenu Dropdown Background</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={config.styles.dropdownBgColor}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        styles: { ...config.styles, dropdownBgColor: e.target.value },
                      })
                    }
                    className="w-9 h-9 rounded-lg border border-neutral-700 bg-transparent cursor-pointer p-0.5"
                  />
                  <input
                    type="text"
                    value={config.styles.dropdownBgColor}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        styles: { ...config.styles, dropdownBgColor: e.target.value },
                      })
                    }
                    className="flex-1 px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Typography & Sizing */}
          <div className="p-5 rounded-2xl bg-[#082524] border border-neutral-800 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#5eead4]" />
              <span>Typography, Font Sizes & Layout</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Font Family */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300">Font Family</label>
                <select
                  value={config.styles.fontFamily}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      styles: { ...config.styles, fontFamily: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white"
                >
                  <option value="inherit">Default (Plus Jakarta Sans)</option>
                  <option value="display">Display (Cinzel / Brand Heading)</option>
                  <option value="sans">System Sans-Serif</option>
                  <option value="serif">Classic Serif</option>
                </select>
              </div>

              {/* Font Size */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300">Menu Font Size</label>
                <select
                  value={config.styles.fontSize}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      styles: { ...config.styles, fontSize: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white"
                >
                  <option value="14px">14px (Compact)</option>
                  <option value="15px">15px (Standard)</option>
                  <option value="16.5px">16.5px (Enhanced - Recommended)</option>
                  <option value="17px">17px (Prominent)</option>
                </select>
              </div>

              {/* Font Weight */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300">Font Weight</label>
                <select
                  value={config.styles.fontWeight}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      styles: { ...config.styles, fontWeight: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white"
                >
                  <option value="400">Regular (400)</option>
                  <option value="500">Medium (500 - Recommended)</option>
                  <option value="600">Semi-Bold (600)</option>
                  <option value="700">Bold (700)</option>
                </select>
              </div>

              {/* Navbar Height */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300">Navbar Height</label>
                <select
                  value={config.styles.height}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      styles: { ...config.styles, height: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white"
                >
                  <option value="72px">Compact (72px)</option>
                  <option value="80px">Standard (80px)</option>
                  <option value="88px">Spacious (88px)</option>
                </select>
              </div>

              {/* Headings Equal Spacing */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300">Headings Spacing</label>
                <select
                  value={config.styles.itemSpacing || 'normal'}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      styles: { ...config.styles, itemSpacing: e.target.value as any },
                    })
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white"
                >
                  <option value="compact">Compact (14px - 18px)</option>
                  <option value="normal">Balanced & Equal (24px - Recommended)</option>
                  <option value="relaxed">Spacious (32px - 36px)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Header Actions & Element Toggles */}
          <div className="p-5 rounded-2xl bg-[#082524] border border-neutral-800 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#5eead4]" />
              <span>Right-Side Buttons & Element Toggles</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Show Icons in Desktop Menu */}
              <div className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-xs text-white">Show Icons Beside Menu Links</div>
                  <div className="text-[11px] text-neutral-400">Display mini Lucide icons next to desktop top-level links</div>
                </div>
                <input
                  type="checkbox"
                  checked={config.styles.showIcons}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      styles: { ...config.styles, showIcons: e.target.checked },
                    })
                  }
                  className="w-5 h-5 accent-[#12b39a] rounded cursor-pointer"
                />
              </div>

              {/* Sticky Navbar */}
              <div className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-xs text-white">Sticky Navigation Bar</div>
                  <div className="text-[11px] text-neutral-400">Keeps the header fixed at the top of the viewport when scrolling</div>
                </div>
                <input
                  type="checkbox"
                  checked={config.styles.isSticky}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      styles: { ...config.styles, isSticky: e.target.checked },
                    })
                  }
                  className="w-5 h-5 accent-[#12b39a] rounded cursor-pointer"
                />
              </div>

              {/* Schedule Demo CTA Button */}
              <div className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-xs text-white">Schedule Demo CTA Button</div>
                    <div className="text-[11px] text-neutral-400">Primary gold action button in header</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={config.styles.showDemoButton}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        styles: { ...config.styles, showDemoButton: e.target.checked },
                      })
                    }
                    className="w-5 h-5 accent-[#12b39a] rounded cursor-pointer"
                  />
                </div>
                {config.styles.showDemoButton && (
                  <div className="pt-2">
                    <label className="text-[11px] text-neutral-400">Button CTA Label</label>
                    <input
                      type="text"
                      value={config.styles.demoButtonText}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          styles: { ...config.styles, demoButtonText: e.target.value },
                        })
                      }
                      placeholder="SCHEDULE A DEMO"
                      className="w-full mt-1 px-3 py-1.5 rounded-lg bg-neutral-950 border border-neutral-700 text-xs text-white uppercase"
                    />
                  </div>
                )}
              </div>

              {/* Admin Access Lock Icon */}
              <div className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-xs text-white">Admin Portal Lock Icon</div>
                  <div className="text-[11px] text-neutral-400">Discreet portal access icon button on the right edge</div>
                </div>
                <input
                  type="checkbox"
                  checked={config.styles.showAdminLock}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      styles: { ...config.styles, showAdminLock: e.target.checked },
                    })
                  }
                  className="w-5 h-5 accent-[#12b39a] rounded cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: LIVE INTERACTIVE PREVIEW                                           */}
      {/* ========================================================================= */}
      {activeSubTab === 'preview' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-[#082524] border border-neutral-800">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-white">Preview Role:</span>
              <select
                value={previewRole}
                onChange={(e) => setPreviewRole(e.target.value as NavRoleVisibility)}
                className="px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-700 text-xs text-white"
              >
                <option value="all">Everyone (Public Visitor)</option>
                <option value="guest">Guest (Logged Out)</option>
                <option value="admin">Administrator (Logged In)</option>
                <option value="staff">Staff / Receptionist</option>
                <option value="store">Store Client</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-white">Device Viewport:</span>
              <div className="flex rounded-lg border border-neutral-700 overflow-hidden">
                <button
                  onClick={() => setPreviewDevice('desktop')}
                  className={`px-3 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer ${
                    previewDevice === 'desktop' ? 'bg-[#12b39a] text-[#022c26]' : 'bg-neutral-900 text-neutral-400'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Desktop</span>
                </button>
                <button
                  onClick={() => setPreviewDevice('mobile')}
                  className={`px-3 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer ${
                    previewDevice === 'mobile' ? 'bg-[#12b39a] text-[#022c26]' : 'bg-neutral-900 text-neutral-400'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Mobile</span>
                </button>
              </div>
            </div>
          </div>

          {/* Preview Container Mockup */}
          <div className="p-6 rounded-2xl bg-neutral-950 border border-neutral-800 overflow-hidden relative min-h-[300px]">
            <div className="text-[10px] uppercase font-bold tracking-widest text-neutral-500 mb-3 flex items-center justify-between">
              <span>Interactive Live Preview Mockup</span>
              <span className="text-amber-400">
                {previewDevice === 'desktop' ? 'Desktop Viewport (1200px)' : 'Mobile Viewport (390px)'}
              </span>
            </div>

            {/* Desktop Mockup */}
            {previewDevice === 'desktop' && (
              <div
                className="w-full rounded-2xl border border-neutral-800 transition-all px-6 py-4 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center shadow-2xl relative"
                style={{
                  backgroundColor: config.styles.backgroundColor,
                  minHeight: config.styles.height,
                  fontFamily:
                    config.styles.fontFamily === 'display'
                      ? 'Cinzel, serif'
                      : config.styles.fontFamily === 'serif'
                      ? 'serif'
                      : 'inherit',
                }}
              >
                {/* Logo (Track 1: Start aligned) */}
                <div className="flex items-center shrink-0 justify-self-start">
                  <OfficialLogo size="navbar" showTagline={false} />
                </div>

                {/* Center Nav Links: Perfectly Center-Aligned Between Both Sides */}
                <nav
                  className={`flex items-center justify-center justify-self-center mx-auto transition-all ${
                    config.styles.itemSpacing === 'compact'
                      ? 'gap-3.5'
                      : config.styles.itemSpacing === 'relaxed'
                      ? 'gap-7'
                      : 'gap-5'
                  }`}
                >
                  {getPreviewFilteredItems().map((item) => {
                    const hasSub = item.children && item.children.length > 0;
                    const isOpen = activePreviewDropdown === item.id;
                    return (
                      <div
                        key={item.id}
                        className="relative flex items-center justify-center shrink-0"
                        onMouseEnter={() => hasSub && setActivePreviewDropdown(item.id)}
                        onMouseLeave={() => hasSub && setActivePreviewDropdown(null)}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (hasSub) {
                              setActivePreviewDropdown(isOpen ? null : item.id);
                            }
                          }}
                          className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg cursor-pointer transition-colors relative hover:bg-white/[0.04] text-center"
                          style={{
                            color: item.order === 1 ? config.styles.activeColor : config.styles.textColor,
                            fontSize: config.styles.fontSize,
                            fontWeight: Number(config.styles.fontWeight) || 500,
                          }}
                        >
                          {config.styles.showIcons && item.icon && (
                            <DynamicNavIcon name={item.icon} className="w-4 h-4 opacity-80" />
                          )}
                          <span className="tracking-[0.015em]">{item.label}</span>
                          {item.badge && (
                            <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-[#12b39a]/20 text-[#5eead4] border border-[#12b39a]/40 leading-none inline-flex items-center ml-1">
                              {item.badge}
                            </span>
                          )}
                          {hasSub && <ChevronDown className={`w-3.5 h-3.5 transition-transform ml-0.5 ${isOpen ? 'rotate-180 text-[#5eead4]' : ''}`} />}
                          {item.order === 1 && (
                            <span
                              className="absolute -bottom-1 left-2.5 right-2.5 h-[2px] rounded-full shadow-[0_0_8px_rgba(18,179,154,0.7)]"
                              style={{ backgroundColor: config.styles.activeColor }}
                            />
                          )}
                        </button>

                        {/* Interactive Dropdown Preview Centered Under Heading */}
                        {hasSub && isOpen && (
                          <div
                            className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-64 rounded-xl border border-neutral-700/80 p-2 space-y-1 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2"
                            style={{ backgroundColor: config.styles.dropdownBgColor }}
                          >
                            {item.children!
                              .filter((s) => s.enabled)
                              .map((sub) => (
                                <div
                                  key={sub.id}
                                  className="p-2 rounded-lg hover:bg-white/5 transition-colors cursor-pointer flex items-start gap-2.5"
                                >
                                  <div className="w-6 h-6 rounded-md bg-white/5 flex items-center justify-center text-[#5eead4] shrink-0 mt-0.5">
                                    <DynamicNavIcon name={sub.icon || 'Sparkles'} className="w-3 h-3" />
                                  </div>
                                  <div>
                                    <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                                      <span>{sub.label}</span>
                                      {sub.badge && (
                                        <span className="text-[9px] px-1 bg-[#12b39a]/30 text-[#5eead4] rounded">
                                          {sub.badge}
                                        </span>
                                      )}
                                    </div>
                                    {sub.description && (
                                      <p className="text-[10px] text-neutral-400 line-clamp-1">{sub.description}</p>
                                    )}
                                  </div>
                                </div>
                              ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </nav>

                {/* Right Actions (Track 3: End aligned) */}
                <div className="flex items-center justify-end justify-self-end gap-3 shrink-0">
                  {config.styles.showDemoButton && (
                    <button className="gold-button px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-md">
                      <span>{config.styles.demoButtonText || 'SCHEDULE A DEMO'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {config.styles.showAdminLock && (
                    <div className="p-2 rounded-full border border-[#12b39a] bg-[#12b39a]/20 text-[#5eead4]">
                      <ShieldCheck className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Mobile Mockup */}
            {previewDevice === 'mobile' && (
              <div className="max-w-[390px] mx-auto rounded-3xl border border-neutral-800 bg-[#072322] overflow-hidden shadow-2xl">
                {/* Mobile Header Bar */}
                <div
                  className="px-4 py-3 flex items-center justify-between border-b border-neutral-800"
                  style={{ backgroundColor: config.styles.backgroundColor }}
                >
                  <div className="scale-90 origin-left">
                    <OfficialLogo size="navbar" showTagline={false} />
                  </div>

                  <div className="flex items-center gap-2">
                    {config.styles.showDemoButton && (
                      <button className="gold-button px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider whitespace-nowrap">
                        <span>DEMO</span>
                      </button>
                    )}
                    <button
                      onClick={() => setPreviewMobileMenuOpen(!previewMobileMenuOpen)}
                      className="p-1.5 rounded-lg bg-neutral-800 text-neutral-300"
                    >
                      <ChevronDown className={`w-4 h-4 transition-transform ${previewMobileMenuOpen ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                </div>

                {/* Mobile Menu Drawer */}
                {previewMobileMenuOpen && (
                  <div className="p-4 space-y-2 bg-[#0b2b2a] border-b border-neutral-800 animate-in fade-in">
                    {getPreviewFilteredItems().map((item) => (
                      <div key={item.id} className="space-y-1">
                        <div className="p-2 rounded-lg bg-white/5 text-xs font-semibold text-white flex items-center justify-between">
                          <span className="flex items-center gap-2">
                            {item.icon && <DynamicNavIcon name={item.icon} className="w-3.5 h-3.5 text-[#5eead4]" />}
                            {item.label}
                          </span>
                          {item.badge && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#12b39a]/30 text-[#5eead4]">
                              {item.badge}
                            </span>
                          )}
                        </div>

                        {item.children && item.children.length > 0 && (
                          <div className="pl-4 space-y-1 pt-1">
                            {item.children
                              .filter((s) => s.enabled)
                              .map((sub) => (
                                <div
                                  key={sub.id}
                                  className="p-1.5 rounded text-[11px] text-neutral-400 hover:text-white flex items-center gap-2"
                                >
                                  <DynamicNavIcon name={sub.icon || 'Sparkles'} className="w-3 h-3 text-[#5eead4]" />
                                  <span>{sub.label}</span>
                                </div>
                              ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="p-8 text-center text-xs text-neutral-500">
                  Click the toggle icon above to test the mobile navigation drawer.
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: EDIT TOP-LEVEL MENU ITEM                                           */}
      {/* ========================================================================= */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-xl rounded-3xl bg-[#0a2928] border border-neutral-800 p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <h3 className="text-base font-bold uppercase tracking-wider text-white flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-[#5eead4]" />
                <span>{isNewItem ? 'Add New Menu Item' : `Edit Menu Item: ${editingItem.label}`}</span>
              </h3>
              <button
                onClick={() => setEditingItem(null)}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* Item Label & Badge */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="font-semibold text-neutral-300">Menu Label *</label>
                  <input
                    type="text"
                    value={editingItem.label}
                    onChange={(e) => setEditingItem({ ...editingItem, label: e.target.value })}
                    placeholder="e.g. Services, About Us"
                    className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-white font-medium"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-neutral-300">Optional Badge</label>
                  <input
                    type="text"
                    value={editingItem.badge || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, badge: e.target.value })}
                    placeholder="e.g. NEW, 24/7, HOT"
                    className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-white font-medium uppercase"
                  />
                </div>
              </div>

              {/* Destination Target Type */}
              <div className="space-y-1.5">
                <label className="font-semibold text-neutral-300">Destination Type</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingItem({ ...editingItem, targetType: 'page' })}
                    className={`py-2 rounded-xl font-bold uppercase text-[11px] transition-all cursor-pointer ${
                      editingItem.targetType === 'page'
                        ? 'bg-[#12b39a] text-[#022c26]'
                        : 'bg-neutral-900 text-neutral-400 border border-neutral-800 hover:text-white'
                    }`}
                  >
                    Internal Page
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingItem({ ...editingItem, targetType: 'section' })}
                    className={`py-2 rounded-xl font-bold uppercase text-[11px] transition-all cursor-pointer ${
                      editingItem.targetType === 'section'
                        ? 'bg-[#12b39a] text-[#022c26]'
                        : 'bg-neutral-900 text-neutral-400 border border-neutral-800 hover:text-white'
                    }`}
                  >
                    Section Anchor
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingItem({ ...editingItem, targetType: 'external' })}
                    className={`py-2 rounded-xl font-bold uppercase text-[11px] transition-all cursor-pointer ${
                      editingItem.targetType === 'external'
                        ? 'bg-[#12b39a] text-[#022c26]'
                        : 'bg-neutral-900 text-neutral-400 border border-neutral-800 hover:text-white'
                    }`}
                  >
                    External Link
                  </button>
                </div>
              </div>

              {/* Target Selector */}
              {editingItem.targetType === 'page' && (
                <div className="space-y-1.5">
                  <label className="font-semibold text-neutral-300">Select Page</label>
                  <select
                    value={editingItem.page || 'home'}
                    onChange={(e) => setEditingItem({ ...editingItem, page: e.target.value as ActivePage })}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-white"
                  >
                    {AVAILABLE_PAGES.map((pg) => (
                      <option key={pg.value} value={pg.value}>
                        {pg.label} ({pg.value})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {editingItem.targetType === 'section' && (
                <div className="space-y-1.5">
                  <label className="font-semibold text-neutral-300">Select Section Anchor</label>
                  <select
                    value={editingItem.sectionId || 'services-section'}
                    onChange={(e) => setEditingItem({ ...editingItem, sectionId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-white"
                  >
                    {AVAILABLE_SECTIONS.map((sec) => (
                      <option key={sec.value} value={sec.value}>
                        {sec.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {editingItem.targetType === 'external' && (
                <div className="space-y-2">
                  <label className="font-semibold text-neutral-300">External URL</label>
                  <input
                    type="url"
                    value={editingItem.externalUrl || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, externalUrl: e.target.value })}
                    placeholder="https://example.com"
                    className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-white font-mono"
                  />
                  <label className="flex items-center gap-2 text-neutral-400 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={editingItem.openInNewTab || false}
                      onChange={(e) => setEditingItem({ ...editingItem, openInNewTab: e.target.checked })}
                      className="accent-[#12b39a]"
                    />
                    <span>Open in new browser tab</span>
                  </label>
                </div>
              )}

              {/* Icon Selector Grid */}
              <div className="space-y-1.5">
                <label className="font-semibold text-neutral-300 flex items-center justify-between">
                  <span>Menu Icon</span>
                  <span className="text-[#5eead4] font-normal">Selected: {editingItem.icon || 'None'}</span>
                </label>
                <div className="grid grid-cols-6 sm:grid-cols-8 gap-2 max-h-36 overflow-y-auto p-2 bg-neutral-900 rounded-xl border border-neutral-800">
                  {AVAILABLE_NAV_ICONS.map((icon) => (
                    <button
                      key={icon.name}
                      type="button"
                      onClick={() => setEditingItem({ ...editingItem, icon: icon.name })}
                      className={`p-2 rounded-lg flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                        editingItem.icon === icon.name
                          ? 'bg-[#12b39a] text-[#022c26]'
                          : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
                      }`}
                      title={icon.label}
                    >
                      <DynamicNavIcon name={icon.name} className="w-4 h-4" />
                    </button>
                  ))}
                </div>
              </div>

              {/* User Role Visibility */}
              <div className="space-y-1.5">
                <label className="font-semibold text-neutral-300">Role Visibility</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {ROLE_OPTIONS.map((role) => {
                    const isSelected =
                      (!editingItem.roles || editingItem.roles.length === 0)
                        ? role.value === 'all'
                        : editingItem.roles.includes(role.value);

                    return (
                      <button
                        key={role.value}
                        type="button"
                        onClick={() => {
                          if (role.value === 'all') {
                            setEditingItem({ ...editingItem, roles: ['all'] });
                          } else {
                            let current = (editingItem.roles || []).filter((r) => r !== 'all');
                            if (current.includes(role.value)) {
                              current = current.filter((r) => r !== role.value);
                            } else {
                              current.push(role.value);
                            }
                            if (current.length === 0) current = ['all' as (typeof current)[number]];
                            setEditingItem({ ...editingItem, roles: current });
                          }
                        }}
                        className={`p-2.5 rounded-xl text-left border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#12b39a]/15 border-[#12b39a] text-white'
                            : 'bg-neutral-900/60 border-neutral-800 text-neutral-400 hover:text-white'
                        }`}
                      >
                        <div className="font-bold text-[11px]">{role.label}</div>
                        <div className="text-[9px] text-neutral-500 line-clamp-1">{role.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Status Toggle */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-neutral-900 border border-neutral-800">
                <div>
                  <div className="font-semibold text-white">Item Enabled</div>
                  <div className="text-[11px] text-neutral-400">Show this item in the navigation bar</div>
                </div>
                <input
                  type="checkbox"
                  checked={editingItem.enabled}
                  onChange={(e) => setEditingItem({ ...editingItem, enabled: e.target.checked })}
                  className="w-5 h-5 accent-[#12b39a] rounded cursor-pointer"
                />
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-800">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-400 hover:text-white hover:bg-neutral-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleSaveModalItem(editingItem)}
                className="gold-button px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Save Item
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: EDIT SUBMENU ITEM                                                  */}
      {/* ========================================================================= */}
      {editingSubItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl bg-[#0a2928] border border-neutral-800 p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <h3 className="text-base font-bold uppercase tracking-wider text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#5eead4]" />
                <span>{isNewSubItem ? 'Add Submenu Dropdown Item' : `Edit Submenu: ${editingSubItem.label}`}</span>
              </h3>
              <button
                onClick={() => setEditingSubItem(null)}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-semibold text-neutral-300">Submenu Label *</label>
                <input
                  type="text"
                  value={editingSubItem.label}
                  onChange={(e) => setEditingSubItem({ ...editingSubItem, label: e.target.value })}
                  placeholder="e.g. Call Answering, Order Taking"
                  className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-white font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-neutral-300">Short Description</label>
                <input
                  type="text"
                  value={editingSubItem.description || ''}
                  onChange={(e) => setEditingSubItem({ ...editingSubItem, description: e.target.value })}
                  placeholder="e.g. 24/7 receptionist coverage and call relay"
                  className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-white"
                />
              </div>

              {/* Target Type */}
              <div className="space-y-1.5">
                <label className="font-semibold text-neutral-300">Target Page or Anchor</label>
                <select
                  value={editingSubItem.page || 'services'}
                  onChange={(e) => setEditingSubItem({ ...editingSubItem, page: e.target.value as ActivePage })}
                  className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-white"
                >
                  {AVAILABLE_PAGES.map((pg) => (
                    <option key={pg.value} value={pg.value}>
                      {pg.label} ({pg.value})
                    </option>
                  ))}
                </select>
              </div>

              {/* Submenu Icon */}
              <div className="space-y-1.5">
                <label className="font-semibold text-neutral-300">Submenu Icon</label>
                <div className="grid grid-cols-6 gap-2 max-h-32 overflow-y-auto p-2 bg-neutral-900 rounded-xl border border-neutral-800">
                  {AVAILABLE_NAV_ICONS.map((icon) => (
                    <button
                      key={icon.name}
                      type="button"
                      onClick={() => setEditingSubItem({ ...editingSubItem, icon: icon.name })}
                      className={`p-2 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
                        editingSubItem.icon === icon.name
                          ? 'bg-[#12b39a] text-[#022c26]'
                          : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
                      }`}
                    >
                      <DynamicNavIcon name={icon.name} className="w-4 h-4" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Optional Badge */}
              <div className="space-y-1.5">
                <label className="font-semibold text-neutral-300">Optional Badge</label>
                <input
                  type="text"
                  value={editingSubItem.badge || ''}
                  onChange={(e) => setEditingSubItem({ ...editingSubItem, badge: e.target.value })}
                  placeholder="e.g. POPULAR, 24/7"
                  className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-white uppercase"
                />
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-800">
              <button
                type="button"
                onClick={() => setEditingSubItem(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-400 hover:text-white hover:bg-neutral-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleSaveSubItem(editingSubItem)}
                className="gold-button px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Save Submenu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
