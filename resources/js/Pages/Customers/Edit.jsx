import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import CustomerForm from '@/Components/CustomerForm';
import { Head, useForm } from '@inertiajs/react';

export default function Edit({ customer }) {
    const { data, setData, put, processing, errors } = useForm({
        name: customer.name || '',
        email: customer.email || '',
        phone: customer.phone || '',
        address: customer.address || '',
        status: customer.status || 'active',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        put(route('customers.update', customer.id));
    };

    const addresses = customer.addresses || [];

    return (
        <AuthenticatedLayout header="Müşteri Düzenle">
            <Head title="Müşteri Düzenle" />

            <div className="max-w-xl rounded-lg bg-white p-6 shadow">
                <CustomerForm
                    data={data}
                    setData={setData}
                    errors={errors}
                    processing={processing}
                    onSubmit={handleSubmit}
                    submitLabel="Güncelle"
                />
            </div>

            <div className="mt-6 max-w-xl rounded-lg bg-white p-6 shadow">
                <h3 className="text-sm font-semibold text-gray-800">Kayıtlı Adresler</h3>
                {addresses.length === 0 ? (
                    <p className="mt-2 text-sm text-gray-500">
                        Kayıtlı adres yok. Adresler sipariş oluştururken eklenebilir.
                    </p>
                ) : (
                    <ul className="mt-3 space-y-3">
                        {addresses.map((address) => (
                            <li key={address.id} className="rounded-lg border border-gray-200 p-3 text-sm">
                                <p className="font-medium text-gray-900">
                                    {address.title}
                                    {address.is_default && (
                                        <span className="ml-2 rounded-full bg-indigo-100 px-2 py-0.5 text-xs text-indigo-700">
                                            Varsayılan
                                        </span>
                                    )}
                                </p>
                                <p className="mt-1 text-gray-600">
                                    {address.full_address}, {address.district} / {address.city}
                                </p>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
