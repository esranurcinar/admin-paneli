import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';

export default function Create({ parentCategories }) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        parent_id: '',
        is_active: true,
        critical_stock_level: 10,
        attributes: [],
    });

    const [newAttribute, setNewAttribute] = useState('');

    const handleAddAttribute = () => {
        if (newAttribute.trim()) {
            setData('attributes', [...data.attributes, newAttribute.trim()]);
            setNewAttribute('');
        }
    };

    const handleRemoveAttribute = (index) => {
        setData('attributes', data.attributes.filter((_, i) => i !== index));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('categories.store'));
    };

    return (
        <AuthenticatedLayout header="Yeni Kategori">
            <Head title="Yeni Kategori" />

            <div className="max-w-2xl rounded-lg bg-white p-6 shadow">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Kategori Adı */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Kategori Adı
                        </label>
                        <input
                            type="text"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="Örn: Mouse, TV, Laptop..."
                            className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                        />
                        {errors.name && (
                            <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                        )}
                    </div>

                    {/* Üst Kategori */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Üst Kategori
                        </label>
                        <select
                            value={data.parent_id}
                            onChange={(e) => setData('parent_id', e.target.value)}
                            className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                        >
                            <option value="">— Yok (Ana Kategori) —</option>
                            {parentCategories.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.name}
                                </option>
                            ))}
                        </select>
                        {errors.parent_id && (
                            <p className="mt-1 text-sm text-red-600">{errors.parent_id}</p>
                        )}
                    </div>

                    {/* Kritik Stok Seviyesi */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Kritik Stok Seviyesi
                        </label>
                        <input
                            type="number"
                            value={data.critical_stock_level}
                            onChange={(e) => setData('critical_stock_level', parseInt(e.target.value))}
                            min="1"
                            className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                        />
                        <p className="mt-1 text-xs text-gray-500">
                            💡 Mouse: 200, TV: 10, Laptop: 5, Kabloları: 50 vb.
                        </p>
                        {errors.critical_stock_level && (
                            <p className="mt-1 text-sm text-red-600">{errors.critical_stock_level}</p>
                        )}
                    </div>

                    {/* Kategori Öznitelikleri */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Kategori Öznitelikleri (Ürün Özellikleri)
                        </label>
                        <p className="mb-3 text-xs text-gray-500">
                            📝 Örnek TV: Ekran Boyutu, Çözünürlük, Panel Tipi, Hızı, Smart TV
                        </p>
                        <p className="mb-3 text-xs text-gray-500">
                            📝 Örnek Mouse: Bağlantı Tipi, Sensor, DPI, Pil Süresi, Renk
                        </p>

                        <div className="mb-3 flex gap-2">
                            <input
                                type="text"
                                value={newAttribute}
                                onChange={(e) => setNewAttribute(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleAddAttribute()}
                                placeholder="Örn: Ekran Boyutu, DPI, Renk..."
                                className="flex-1 rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            />
                            <button
                                type="button"
                                onClick={handleAddAttribute}
                                className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
                            >
                                + Ekle
                            </button>
                        </div>

                        {/* Eklenen Öznitelikler */}
                        <div className="space-y-2">
                            {data.attributes.length === 0 ? (
                                <p className="text-xs text-gray-400">Henüz öznitelik eklenmedi</p>
                            ) : (
                                data.attributes.map((attr, idx) => (
                                    <div
                                        key={idx}
                                        className="flex items-center justify-between rounded-lg bg-indigo-50 p-3 border border-indigo-200"
                                    >
                                        <span className="text-sm font-medium text-indigo-900">
                                            {idx + 1}. {attr}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveAttribute(idx)}
                                            className="text-xs font-medium text-red-600 hover:text-red-900"
                                        >
                                            ✕ Kaldır
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                        {errors.attributes && (
                            <p className="mt-2 text-sm text-red-600">{errors.attributes}</p>
                        )}
                    </div>

                    {/* Durum */}
                    <div className="flex items-center">
                        <input
                            type="checkbox"
                            checked={data.is_active}
                            onChange={(e) => setData('is_active', e.target.checked)}
                            className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        <label className="ml-2 text-sm font-medium text-gray-700">
                            Aktif (Ürünlerde bu kategori kullanılabilir)
                        </label>
                    </div>

                    {/* Butonlar */}
                    <div className="flex items-center gap-3 pt-4 border-t border-gray-200">
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-lg bg-indigo-600 px-6 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                        >
                            Kategoriyi Oluştur
                        </button>
                        <Link
                            href={route('categories.index')}
                            className="text-sm font-medium text-gray-600 hover:text-gray-900"
                        >
                            İptal
                        </Link>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
