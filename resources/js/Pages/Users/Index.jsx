import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import Pagination from '@/Components/Pagination';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function Index({ users, filters }) {
    const { auth } = usePage().props;
    const [search, setSearch] = useState(filters.search || '');

    const handleSearch = (e) => {
        const value = e.target.value;
        setSearch(value);
        router.get(route('users.index'), { search: value }, {
            preserveState: true,
            replace: true,
        });
    };

    const handleDelete = (id) => {
        if (confirm('Bu kullanıcıyı silmek istediğinize emin misiniz?')) {
            router.delete(route('users.destroy', id));
        }
    };

    return (
        <AuthenticatedLayout header="Kullanıcılar">
            <Head title="Kullanıcılar" />

            <div className="mb-4 flex items-center justify-between">
                <input
                    type="text"
                    value={search}
                    onChange={handleSearch}
                    placeholder="Kullanıcı ara..."
                    className="w-64 rounded-lg border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />

                <Link
                    href={route('users.create')}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                    + Yeni Kullanıcı
                </Link>
            </div>

            <div className="overflow-hidden rounded-lg bg-white shadow">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                Ad
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                E-posta
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                Rol
                            </th>
                            <th className="px-6 py-3 text-right text-xs font-medium uppercase text-gray-500">
                                İşlemler
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {users.data.map((user) => (
                            <tr key={user.id}>
                                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                    {user.name}
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500">{user.email}</td>
                                <td className="px-6 py-4 text-sm">
                                    {user.roles && user.roles.length > 0 ? (
                                        <span className="rounded-full bg-indigo-100 px-2 py-1 text-xs font-medium text-indigo-800">
                                            {user.roles[0].name}
                                        </span>
                                    ) : (
                                        <span className="text-xs text-gray-400">Rol yok</span>
                                    )}
                                </td>
                                <td className="px-6 py-4 text-right text-sm">
                                    <Link
                                        href={route('users.edit', user.id)}
                                        className="mr-3 text-indigo-600 hover:text-indigo-900"
                                    >
                                        Düzenle
                                    </Link>
                                    {user.id !== auth.user.id && (
                                        <button
                                            onClick={() => handleDelete(user.id)}
                                            className="text-red-600 hover:text-red-900"
                                        >
                                            Sil
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                        {users.data.length === 0 && (
                            <tr>
                                <td colSpan={4} className="px-6 py-4 text-center text-sm text-gray-500">
                                    Kayıt bulunamadı.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            <Pagination links={users.links} />
        </AuthenticatedLayout>
    );
}