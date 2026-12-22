import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import Pagination from '@/Components/Pagination';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function Index({ categories, filters }) {
    const { auth } = usePage().props;
    const [search, setSearch] = useState(filters.search || '');

    const handleSearch = (e) => {
        const value = e.target.value;
        setSearch(value);
        router.get(route('categories.index'), { search: value }, {
            preserveState: true,
            replace: true,
        });
    };

    const handleDelete = (id) => {
        if (confirm('Bu kategoriyi silmek istediğinize emin misiniz?')) {
            router.delete(route('categories.destroy', id));
        }
    };

    return (
        <AuthenticatedLayout header="Kategoriler">
            <Head title="Kategoriler" />

            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <input
                    type="text"
                    value={search}
                    onChange={handleSearch}
                    placeholder="Kategori ara..."
                    className="w-64 rounded-lg border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />

                {auth.user.roles?.some(role => role.name === 'Süper Admin') && (
                    <Link
                        href={route('categories.create')}
                        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                        + Yeni Kategori
                    </Link>
                )}
            </div>

            <div className="overflow-hidden rounded-lg bg-white shadow">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                Kategori Adı
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                Üst Kategori
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                Kritik Stok
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                Öznitelikler
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                Durum
                            </th>
                            {auth.user.roles?.some(role => role.name === 'Süper Admin') && (
                                <th className="px-6 py-3 text-right text-xs font-medium uppercase text-gray-500">
                                    İşlemler
                                </th>
                            )}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {categories.data.map((category) => (
                            <tr key={category.id}>
                                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                    {category.name}
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500">
                                    {category.parent ? category.parent.name : '—'}
                                </td>
                                <td className="px-6 py-4 text-sm">
                                    <span className="inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-800">
                                        {category.critical_stock_level}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-sm">
                                    {category.attributes && category.attributes.length > 0 ? (
                                        <div className="flex flex-wrap gap-1">
                                            {category.attributes.slice(0, 2).map((attr, idx) => (
                                                <span
                                                    key={idx}
                                                    className="inline-flex items-center rounded-full bg-purple-100 px-2 py-1 text-xs font-medium text-purple-800"
                                                >
                                                    {attr}
                                                </span>
                                            ))}
                                            {category.attributes.length > 2 && (
                                                <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600">
                                                    +{category.attributes.length - 2}
                                                </span>
                                            )}
                                        </div>
                                    ) : (
                                        <span className="text-gray-400">—</span>
                                    )}
                                </td>
                                <td className="px-6 py-4 text-sm">
                                    {category.is_active ? (
                                        <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-800">
                                            Aktif
                                        </span>
                                    ) : (
                                        <span className="rounded-full bg-gray-100 px-2 py-1 text-xs font-medium text-gray-800">
                                            Pasif
                                        </span>
                                    )}
                                </td>
                                {auth.user.roles?.some(role => role.name === 'Süper Admin') && (
                                    <td className="px-6 py-4 text-right text-sm">
                                        <Link
                                            href={route('categories.edit', category.id)}
                                            className="mr-3 text-indigo-600 hover:text-indigo-900"
                                        >
                                            Düzenle
                                        </Link>
                                        <button
                                            onClick={() => handleDelete(category.id)}
                                            className="text-red-600 hover:text-red-900"
                                        >
                                            Sil
                                        </button>
                                    </td>
                                )}
                            </tr>
                        ))}
                        {categories.data.length === 0 && (
                            <tr>
                                <td colSpan="6" className="px-6 py-4 text-center text-sm text-gray-500">
                                    Kayıt bulunamadı.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            <Pagination links={categories.links} />
        </AuthenticatedLayout>
    );
}
