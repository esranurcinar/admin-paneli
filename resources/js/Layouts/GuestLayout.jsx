import { Link, usePage } from '@inertiajs/react';

export default function GuestLayout({ children }) {
    const { shopName } = usePage().props;

    return (
        <div className="flex min-h-screen flex-col items-center bg-gray-100 px-4 pt-10 sm:justify-center sm:pt-0">
            <div className="text-center">
                <Link href="/" className="font-display text-4xl font-extrabold lowercase tracking-tight text-pine">
                    {shopName}
                </Link>
                <p className="mt-1 text-sm text-gray-500">Yönetim paneli</p>
            </div>

            <div className="mt-6 w-full overflow-hidden bg-white px-6 py-6 shadow-md sm:max-w-md sm:rounded-lg">
                {children}
            </div>

            <Link href="/" className="mt-6 text-sm text-gray-500 underline underline-offset-4 hover:text-gray-800">
                Mağazaya dön
            </Link>
        </div>
    );
}
