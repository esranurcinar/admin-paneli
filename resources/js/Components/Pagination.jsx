import { Link } from '@inertiajs/react';

const translate = (label) =>
    label.replace('Previous', 'Önceki').replace('Next', 'Sonraki');

export default function Pagination({ links = [] }) {
    // Tek sayfalık sonuçlarda (önceki + 1 + sonraki) gösterme
    if (links.length <= 3) return null;

    return (
        <nav className="mt-4 flex flex-wrap items-center gap-1">
            {links.map((link, i) => {
                const base = 'rounded-lg border px-3 py-1.5 text-sm';
                const label = translate(link.label);

                if (!link.url) {
                    return (
                        <span
                            key={i}
                            className={`${base} cursor-default border-gray-200 text-gray-400`}
                            dangerouslySetInnerHTML={{ __html: label }}
                        />
                    );
                }

                return (
                    <Link
                        key={i}
                        href={link.url}
                        preserveScroll
                        className={`${base} ${
                            link.active
                                ? 'border-indigo-600 bg-indigo-600 text-white'
                                : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                        }`}
                        dangerouslySetInnerHTML={{ __html: label }}
                    />
                );
            })}
        </nav>
    );
}
