// Görseli olmayan ürünler için kategoriye göre renklenen, isim baş harfli yer tutucu.
// Aynı kategorideki ürünler hep aynı tonu alır.
const TONES = ['bg-pine-light', 'bg-mustard-light', 'bg-[#E3E8F0]', 'bg-[#F1E4DE]'];

function toneFor(categoryId) {
    return categoryId ? TONES[(categoryId - 1) % TONES.length] : 'bg-mist';
}

function initials(name = '') {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0].toLocaleUpperCase('tr-TR'))
        .join('');
}

export default function ProductImage({ src, name, categoryId, className = '', size = 'md' }) {
    if (src) {
        return (
            <img
                src={src}
                alt={name}
                loading="lazy"
                className={`h-full w-full object-cover ${className}`}
            />
        );
    }

    const text = { sm: 'text-xl', md: 'text-5xl', lg: 'text-8xl' }[size];

    return (
        <div
            role="img"
            aria-label={name}
            className={`flex h-full w-full items-center justify-center ${toneFor(categoryId)} ${className}`}
        >
            <span className={`font-display font-bold tracking-tight text-pine/30 ${text}`}>
                {initials(name)}
            </span>
        </div>
    );
}
