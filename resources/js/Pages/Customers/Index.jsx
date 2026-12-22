import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import Pagination from '@/Components/Pagination';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

export default function Index({ customers, filters }) {
    const [search, setSearch] = useState(filters.search || '');

    const handleSearch = (e) => {
        setSearch(e.target.value);
        router.get(
            route('customers.index'),
            { search: e.target.value },
            { preserveState: true, replace: true }
        );
    };

    const handleDelete = (id) => {
        if (confirm('Bu müşteriyi silmek istediğinize emin misiniz?')) {
            router.delete(route('customers.destroy', id));
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Müşteriler
                    </h2>
                    <Link
                        href={route('customers.create')}
                        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                        + Yeni Müşteri
                    </Link>
                </div>
            }
        >
            <Head title="Müşteriler" />

            <div className="mb-4">
                <input
                    type="text"
                    value={search}
                    onChange={handleSearch}
                    placeholder="Müşteri adı, e-posta veya telefon ara..."
                    className="w-72 rounded-lg border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
            </div>

            <div className="overflow-hidden rounded-lg bg-white shadow">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Müşteri Adı</th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">İletişim</th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Durum</th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Kayıt Tarihi</th>
                            <th className="px-6 py-3 text-right text-xs font-medium uppercase text-gray-500">İşlemler</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {customers.data.map((customer) => (
                            <tr key={customer.id}>
                                <td className="px-6 py-4 text-sm font-medium text-gray-900">{customer.name}</td>
                                <td className="px-6 py-4 text-sm text-gray-500">
                                    {customer.email} <br />
                                    <span className="text-xs text-gray-400">{customer.phone}</span>
                                </td>
                                <td className="px-6 py-4 text-sm">
                                    <span className={`rounded-full px-2 py-1 text-xs font-medium ${customer.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                        {customer.status === 'active' ? 'Aktif' : 'Pasif'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500">
                                    {new Date(customer.created_at).toLocaleDateString('tr-TR')}
                                </td>
                                <td className="px-6 py-4 text-right text-sm">
                                    <Link
                                        href={route('customers.edit', customer.id)}
                                        className="text-indigo-600 hover:text-indigo-900"
                                    >
                                        Düzenle
                                    </Link>
                                    <button
                                        onClick={() => handleDelete(customer.id)}
                                        className="ml-4 text-red-600 hover:text-red-900"
                                    >
                                        Sil
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {customers.data.length === 0 && (
                            <tr>
                                <td colSpan={5} className="px-6 py-4 text-center text-sm text-gray-500">Müşteri bulunamadı.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            <Pagination links={customers.links} />
        </AuthenticatedLayout>
    );
}