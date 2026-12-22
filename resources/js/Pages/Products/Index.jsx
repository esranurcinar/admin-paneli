import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import Pagination from '@/Components/Pagination';
import { formatPrice } from '@/lib/format';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function Index({ products, categories, filters }) {
    const { auth } = usePage().props;
    const isSuperAdmin = auth.isSuperAdmin;
    const [search, setSearch] = useState(filters.search || '');
    const [categoryId, setCategoryId] = useState(filters.category_id || '');
    const [lowStock, setLowStock] = useState(filters.low_stock || false);

    const applyFilters = (overrides = {}) => {
        router.get(
            route('products.index'),
            {
                search,
                category_id: categoryId,
                low_stock: lowStock,
                ...overrides,
            },
            { preserveState: true, replace: true },
        );
    };

    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearch(value);
        applyFilters({ search: value });
    };

    const handleCategoryChange = (e) => {
        const value = e.target.value;
        setCategoryId(value);
        applyFilters({ category_id: value });
    };

    const handleLowStockToggle = () => {
        const value = !lowStock;
        setLowStock(value);
        applyFilters({ low_stock: value });
    };

    const handleDelete = (id) => {
        if (confirm('Bu ürünü silmek istediğinize emin misiniz?')) {
            router.delete(route('products.destroy', id));
        }
    };

    // Kategori kritik stok seviyesini al
    const getCriticalStockLevel = (product) => {
        if (product.category && product.category.critical_stock_level) {
            return product.category.critical_stock_level;
        }
        return 10; // Fallback
    };

    // Stok kritik mi kontrol et
    const isLowStock = (product) => {
        return product.stock_quantity < getCriticalStockLevel(product);
    };

    return (
        <AuthenticatedLayout header="Ürünler">
            <Head title="Ürünler" />

            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                    <input
                        type="text"
                        value={search}
                        onChange={handleSearchChange}
                        placeholder="Ürün adı veya SKU ara..."
                        className="w-64 rounded-lg border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                    />

                    <select
                        value={categoryId}
                        onChange={handleCategoryChange}
                        className="rounded-lg border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                    >
                        <option value="">Tüm Kategoriler</option>
                        {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                                {cat.name}
                            </option>
                        ))}
                    </select>

                    <label className="flex items-center gap-2 text-sm text-gray-700">
                        <input
                            type="checkbox"
                            checked={!!lowStock}
                            onChange={handleLowStockToggle}
                            className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        Sadece kritik stok
                    </label>
                </div>

                {isSuperAdmin && (
                    <Link
                        href={route('products.create')}
                        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                        + Yeni Ürün
                    </Link>
                )}
            </div>

            <div className="overflow-hidden rounded-lg bg-white shadow">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                Görsel
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                Ad
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                SKU
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                Kategori
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                Fiyat
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                Stok
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                Durum
                            </th>
                            {isSuperAdmin && (
                                <th className="px-6 py-3 text-right text-xs font-medium uppercase text-gray-500">
                                    İşlemler
                                </th>
                            )}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {products.data.map((product) => (
                            <tr key={product.id} className={isLowStock(product) ? 'bg-red-50' : ''}>
                                <td className="px-6 py-4">
                                    {product.images && product.images.length > 0 ? (
                                        <img
                                            src={`/storage/${product.images[0].path}`}
                                            alt={product.name}
                                            className="h-12 w-12 rounded-lg object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-400">
                                            Yok
                                        </div>
                                    )}
                                </td>
                                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                    {product.name}
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500">{product.sku}</td>
                                <td className="px-6 py-4 text-sm text-gray-500">
                                    {product.category ? product.category.name : '—'}
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500">
                                    {formatPrice(product.price)}
                                </td>
                                <td className="px-6 py-4 text-sm">
                                    <div className="flex items-center gap-2">
                                        <span
                                            className={
                                                isLowStock(product)
                                                    ? 'font-semibold text-red-600'
                                                    : 'text-gray-700'
                                            }
                                        >
                                            {product.stock_quantity}
                                        </span>
                                        <span className="text-xs text-gray-500">
                                            / {getCriticalStockLevel(product)} (kritik)
                                        </span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-sm">
                                    {product.is_published ? (
                                        <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-800">
                                            Yayında
                                        </span>
                                    ) : (
                                        <span className="rounded-full bg-gray-100 px-2 py-1 text-xs font-medium text-gray-800">
                                            Taslak
                                        </span>
                                    )}
                                </td>
                                {isSuperAdmin && (
                                    <td className="px-6 py-4 text-right text-sm">
                                        <Link
                                            href={route('products.edit', product.id)}
                                            className="mr-3 text-indigo-600 hover:text-indigo-900"
                                        >
                                            Düzenle
                                        </Link>
                                        <button
                                            onClick={() => handleDelete(product.id)}
                                            className="text-red-600 hover:text-red-900"
                                        >
                                            Sil
                                        </button>
                                    </td>
                                )}
                            </tr>
                        ))}
                        {products.data.length === 0 && (
                            <tr>
                                <td colSpan="8" className="px-6 py-4 text-center text-sm text-gray-500">
                                    Kayıt bulunamadı.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            <Pagination links={products.links} />
        </AuthenticatedLayout>
    );
}
